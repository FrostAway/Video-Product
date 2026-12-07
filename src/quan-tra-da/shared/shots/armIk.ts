import type { CharacterPerformance, CharacterView } from '@pinla/character-kit/types';

export type ArmTarget = CharacterPerformance['leftArmTarget'];

/**
 * Returns the anatomically natural `elbowBend` sign (elbow bending backward/downward,
 * never flaring upward above the wrist) for a character's `view` when no explicit `elbowPoint` is given:
 * - `three_quarter_right` / `side_right` (facing SCREEN-RIGHT): `+magnitude` for BOTH arms.
 * - `three_quarter_left` / `side_left` (facing SCREEN-LEFT): `-magnitude` for BOTH arms.
 * - `front` (arm pointing down): `-magnitude` for CHAR-LEFT (`+X`), `+magnitude` for CHAR-RIGHT (`-X`) so elbows open outward.
 */
export function naturalElbowBend(
  view: CharacterView,
  side: 'left' | 'right',
  magnitude: number = 0.55
): number {
  const m = Math.abs(magnitude);
  if (view === 'three_quarter_right' || view === 'side_right') return m;
  if (view === 'three_quarter_left' || view === 'side_left') return -m;
  return side === 'left' ? -m : m;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface ArmIkOptions {
  /** Upper-arm fraction of `armLength` (default 0.48). */
  upperRatio?: number;
  /** Forearm fraction of `armLength` (default 0.52). */
  forearmRatio?: number;
  /**
   * Minimum allowed elbow Y relative to the shoulder (px; +Y is down).
   * Default `0` ensures the elbow never rises above shoulder height during transitions.
   */
  minElbowY?: number;
  /**
   * Optional horizontal clamp keeping the elbow on one side of the shoulder:
   * `'right'` enforces `elbow.x >= 0` (screen-right, e.g. front-view character's left arm);
   * `'left'` enforces `elbow.x <= 0` (screen-left, e.g. front-view character's right arm).
   */
  keepElbowSide?: 'left' | 'right';
}

export interface HandToTargetGestureSpec {
  /** Starting hand offset relative to shoulder (px). */
  from: Vec2;
  /** Contact target offset relative to shoulder (px). */
  to: Vec2;
  /** Character's `proportions.armLength`. */
  armLength: number;
  /** Preferred elbow bend direction (e.g. `{ x: 0.7, y: 1.0 }` = down & outward screen-right). */
  poleHint: Vec2;
  /** Elapsed time (s) since the gesture began. */
  elapsedSec: number;
  /** Time (s) to travel from `from` to `to` (ease-in-out). */
  travelSec: number;
  /** Hold time (s) at `to` after contact (minimum 0.4 s enforced). */
  holdSec: number;
  /** Time (s) to return from `to` to `from` (ease-in-out). */
  returnSec: number;
  /** Optional outward arc offset (px) applied at mid-travel so the hand clears the torso/head. */
  arcOffset?: Vec2;
  /** IK constraint options (elbow height / side clamps). */
  ikOptions?: ArmIkOptions;
}

export const MIN_TOUCH_HOLD_SEC = 0.4;

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** Smooth cubic ease-in-out with zero overshoot. */
export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Evaluates a point along a smooth quadratic arc from `from` to `to`
 * with ease-in-out timing and zero overshoot.
 */
export function evalHandArc(
  from: Vec2,
  to: Vec2,
  rawT: number,
  arcOffset: Vec2 = { x: 0, y: 0 }
): Vec2 {
  const t = easeInOutCubic(rawT);
  const inv = 1 - t;
  const ctrlX = (from.x + to.x) * 0.5 + arcOffset.x;
  const ctrlY = (from.y + to.y) * 0.5 + arcOffset.y;
  return {
    x: inv * inv * from.x + 2 * inv * t * ctrlX + t * t * to.x,
    y: inv * inv * from.y + 2 * inv * t * ctrlY + t * t * to.y,
  };
}

/**
 * Analytical 2-bone arm IK solver producing an explicit `{ x, y, elbowBend: 0, elbowPoint }`
 * for `@pinla/character-kit`'s `computeLimbBezier`.
 *
 * - Animates the hand position directly toward an IK target (never blends joint angles).
 * - Uses `poleHint` to select the elbow solution pointing down and slightly outward.
 * - Clamps elbow height (`y >= minElbowY`, default `0` = shoulder line) so elbows
 *   never flare above the shoulder ("chicken wings") during transitions.
 */
export function solveArmIkTarget(
  handTarget: Vec2,
  armLength: number,
  poleHint: Vec2,
  options: ArmIkOptions = {}
): ArmTarget {
  const {
    upperRatio = 0.48,
    forearmRatio = 0.52,
    minElbowY = 0,
    keepElbowSide,
  } = options;

  const l1 = armLength * upperRatio;
  const l2 = armLength * forearmRatio;
  const maxReach = (l1 + l2) * 0.985;
  const minReach = Math.abs(l1 - l2) + 4;

  let tx = handTarget.x;
  let ty = handTarget.y;
  let d = Math.hypot(tx, ty);

  if (d < 0.001) {
    tx = poleHint.x * minReach;
    ty = Math.max(minElbowY, poleHint.y * minReach);
    d = Math.hypot(tx, ty);
  } else if (d > maxReach) {
    const s = maxReach / d;
    tx *= s;
    ty *= s;
    d = maxReach;
  } else if (d < minReach) {
    const s = minReach / d;
    tx *= s;
    ty *= s;
    d = minReach;
  }

  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const hSq = Math.max(0, l1 * l1 - a * a);
  const h = Math.sqrt(hSq);

  const ux = tx / d;
  const uy = ty / d;
  const mx = a * ux;
  const my = a * uy;

  // Two exact 2-bone intersection candidates
  const e1: Vec2 = { x: mx - uy * h, y: my + ux * h };
  const e2: Vec2 = { x: mx + uy * h, y: my - ux * h };

  // Choose candidate aligned with the downward/outward pole hint
  const dot1 = e1.x * poleHint.x + e1.y * poleHint.y;
  const dot2 = e2.x * poleHint.x + e2.y * poleHint.y;
  let elbow = dot1 >= dot2 ? e1 : e2;

  // Enforce elbow-below-shoulder and torso-side guards while preserving exact bone lengths (l1, l2)
  let clamped = false;
  if (elbow.y < minElbowY) {
    elbow = { x: elbow.x, y: minElbowY };
    clamped = true;
  }
  if (keepElbowSide === 'right' && elbow.x < 4) {
    elbow = { x: 4, y: elbow.y };
    clamped = true;
  } else if (keepElbowSide === 'left' && elbow.x > -4) {
    elbow = { x: -4, y: elbow.y };
    clamped = true;
  }

  if (clamped) {
    // Re-project elbow onto upper-arm circle of radius l1 so upper arm never shrinks
    const eLen = Math.hypot(elbow.x, elbow.y);
    if (eLen > 0.001) {
      elbow = { x: (elbow.x / eLen) * l1, y: (elbow.y / eLen) * l1 };
      if (elbow.y < minElbowY) {
        const yClamped = Math.min(l1 * 0.98, minElbowY);
        const xMag = Math.sqrt(Math.max(0, l1 * l1 - yClamped * yClamped));
        const xSign = elbow.x >= 0 ? 1 : -1;
        elbow = { x: xSign * xMag, y: yClamped };
      }
    } else {
      elbow = { x: 0, y: l1 };
    }
    // Keep forearm <= l2 so forearm never stretches beyond natural length
    const fx = tx - elbow.x;
    const fy = ty - elbow.y;
    const fLen = Math.hypot(fx, fy);
    if (fLen > l2) {
      tx = elbow.x + (fx / fLen) * l2;
      ty = elbow.y + (fy / fLen) * l2;
    }
  }

  return {
    x: tx,
    y: ty,
    elbowBend: 0,
    elbowPoint: { x: elbow.x, y: elbow.y },
  };
}

/**
 * Evaluates a complete hand-to-target touch gesture (travel -> hold -> return)
 * with enforced minimum hold duration (`>= 0.4 s`), smooth arc path, and pole-locked 2-bone IK.
 */
export function evalHandToTargetGesture(spec: HandToTargetGestureSpec): {
  armTarget: ArmTarget;
  inContact: boolean;
  timeSinceContactSec: number;
} {
  const {
    from,
    to,
    armLength,
    poleHint,
    elapsedSec,
    travelSec,
    returnSec,
    arcOffset,
    ikOptions,
  } = spec;
  const holdSec = Math.max(MIN_TOUCH_HOLD_SEC, spec.holdSec);

  let handPos: Vec2;
  let inContact = false;
  let timeSinceContactSec = -1;

  if (elapsedSec <= 0) {
    handPos = from;
  } else if (elapsedSec < travelSec) {
    handPos = evalHandArc(from, to, elapsedSec / travelSec, arcOffset);
  } else if (elapsedSec < travelSec + holdSec) {
    handPos = to;
    inContact = true;
    timeSinceContactSec = elapsedSec - travelSec;
  } else if (elapsedSec < travelSec + holdSec + returnSec) {
    const retT = (elapsedSec - travelSec - holdSec) / returnSec;
    handPos = evalHandArc(to, from, retT, arcOffset);
    timeSinceContactSec = elapsedSec - travelSec;
  } else {
    handPos = from;
    timeSinceContactSec = elapsedSec - travelSec;
  }

  return {
    armTarget: solveArmIkTarget(handPos, armLength, poleHint, ikOptions),
    inContact,
    timeSinceContactSec,
  };
}

/**
 * Elbow pole for a FRONT- (or back-) view arm target that is raised, reaching or gesturing: the elbow point that
 * keeps the upper arm and forearm at their lengths, taking the LOWER of the two solutions. Without an explicit
 * `elbowPoint` the kit's IK may pick the upper branch for these targets, which flares the elbow above the shoulder
 * while the hand hangs below it (the "chicken wing").
 *
 * `hand` and the result are shoulder-relative rig units (+Y down), the frame of `leftArmTarget`/`rightArmTarget`.
 * `side` is CHAR side: in front view CHAR-RIGHT is on SCREEN-LEFT, so its outward direction is −X. The elbow is
 * allowed at most `maxInward` units across the shoulder toward the body so it never tucks into the torso.
 */
export function lowElbowPole(
  hand: Vec2,
  armLength: number,
  side: 'left' | 'right',
  { upperRatio = 0.5, maxInward = 8 }: { upperRatio?: number; maxInward?: number } = {}
): Vec2 {
  const upper = armLength * upperRatio;
  const fore = armLength - upper;
  const d = Math.hypot(hand.x, hand.y);
  const outward = side === 'right' ? -1 : 1;
  let elbow: Vec2;
  if (d < 1e-6 || d <= Math.abs(upper - fore)) elbow = { x: 0, y: upper };
  else if (d >= upper + fore) elbow = { x: hand.x * upper / d, y: hand.y * upper / d };
  else {
    const a = (upper * upper - fore * fore + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, upper * upper - a * a));
    const base = { x: hand.x * a / d, y: hand.y * a / d };
    const perp = { x: -hand.y / d, y: hand.x / d };
    const one = { x: base.x + h * perp.x, y: base.y + h * perp.y };
    const two = { x: base.x - h * perp.x, y: base.y - h * perp.y };
    elbow = one.y >= two.y ? one : two;
  }
  // Keep the elbow from crossing the body line; slide it along the upper-arm circle instead.
  if (elbow.x * outward < -maxInward) {
    const x = -maxInward * outward;
    elbow = { x, y: Math.sqrt(Math.max(0, upper * upper - x * x)) };
  }
  return elbow;
}

/** Adds `lowElbowPole` to a front-view arm target that has no explicit `elbowPoint`. */
export function withLowElbowPole<T extends { x: number; y: number; elbowPoint?: Vec2 }>(
  arm: T,
  armLength: number,
  side: 'left' | 'right'
): T & { elbowPoint: Vec2 } {
  return { ...arm, elbowPoint: arm.elbowPoint ?? lowElbowPole(arm, armLength, side) };
}

/**
 * Anatomically natural elbow pole across all character views (keeps upper = forearm = armLength/2):
 * - `front` / `back`: picks the solution pointing OUTWARD away from the torso (`+X` for front char-left,
 *   `-X` for front char-right), preventing elbows from tucking inward or crossing in front of the chest.
 *   Still rejects solutions above shoulder height (`y < 0`) when the hand is below shoulder level.
 * - `three_quarter_*` / `side_*`: when the hand is in front of the body (`hand.x * facing >= 0`), picks
 *   the lower elbow (`y` larger) so the elbow points backward below shoulder height AND stays downward
 *   when reaching/raising above shoulder height (no chicken-wing flip at `hand.y < 0`). When the hand
 *   is behind the torso (`hand.x * facing < 0`), picks the solution pointing toward the back.
 */
export function naturalElbowPole(
  hand: Vec2,
  armLength: number,
  view: CharacterView,
  side: 'left' | 'right',
  { upperRatio = 0.5 }: { upperRatio?: number } = {}
): Vec2 {
  const upper = armLength * upperRatio;
  const fore = armLength - upper;
  const d = Math.hypot(hand.x, hand.y);
  if (d < 1e-6 || d <= Math.abs(upper - fore)) {
    return { x: 0, y: upper };
  }
  if (d >= upper + fore) {
    return { x: (hand.x * upper) / d, y: (hand.y * upper) / d };
  }

  const a = (upper * upper - fore * fore + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - a * a));
  const base = { x: (hand.x * a) / d, y: (hand.y * a) / d };
  const perp = { x: -hand.y / d, y: hand.x / d };
  const one = { x: base.x + h * perp.x, y: base.y + h * perp.y };
  const two = { x: base.x - h * perp.x, y: base.y - h * perp.y };

  if (
    view === 'three_quarter_right' ||
    view === 'side_right' ||
    view === 'three_quarter_left' ||
    view === 'side_left'
  ) {
    const facing = view === 'three_quarter_right' || view === 'side_right' ? 1 : -1;
    if (hand.x * facing >= 0) {
      return one.y >= two.y ? one : two;
    }
    if (hand.y > 10) {
      if (one.y >= 0 && two.y < 0) return one;
      if (two.y >= 0 && one.y < 0) return two;
    }
    const backOne = one.x * -facing;
    const backTwo = two.x * -facing;
    if (Math.abs(backOne - backTwo) < 1e-3) return one.y >= two.y ? one : two;
    return backOne >= backTwo ? one : two;
  }

  // Front / back view: keep elbow outward from the body and below shoulder unless the hand is raised high overhead
  const outward = (view === 'back' ? -1 : 1) * (side === 'left' ? 1 : -1);
  const maxInward = 8;
  const preventChickenWing = hand.y > -40;
  const isOk = (p: Vec2) => (!preventChickenWing || p.y >= 0) && p.x * outward >= -maxInward;
  const okOne = isOk(one);
  const okTwo = isOk(two);
  if (okOne !== okTwo) return okOne ? one : two;

  const scoreOne = one.x * outward;
  const scoreTwo = two.x * outward;
  if (okOne && okTwo) {
    if (Math.abs(scoreOne - scoreTwo) < 1e-3) return one.y >= two.y ? one : two;
    return scoreOne >= scoreTwo ? one : two;
  }

  // Neither branch is both below-shoulder and non-crossing: pick the lower elbow and clamp inward crossing
  let picked = preventChickenWing
    ? one.y >= two.y
      ? one
      : two
    : scoreOne >= scoreTwo
      ? one
      : two;
  if (picked.x * outward < -maxInward) {
    const x = -maxInward * outward;
    picked = { x, y: Math.sqrt(Math.max(0, upper * upper - x * x)) };
  }
  return picked;
}

/**
 * Elbow on the arm's two-segment circle intersection (upper = forearm = armLength/2 by default) that is NEAREST
 * to `guide`. Use it for animated reaches with an explicit elbow: blend the hand, blend a guide elbow, then
 * solve with this so both segments keep their length every frame (an explicit `elbowPoint` is not length-
 * preserving) and the elbow never jumps between IK branches. Shoulder-relative rig units.
 */
export function elbowPoleNear(
  hand: Vec2,
  armLength: number,
  guide: Vec2,
  { upperRatio = 0.5 }: { upperRatio?: number } = {}
): Vec2 {
  const upper = armLength * upperRatio;
  const fore = armLength - upper;
  const d = Math.hypot(hand.x, hand.y);
  if (d < 1e-6 || d <= Math.abs(upper - fore)) {
    const g = Math.hypot(guide.x, guide.y) || 1;
    return { x: guide.x * upper / g, y: guide.y * upper / g };
  }
  if (d >= upper + fore) return { x: hand.x * upper / d, y: hand.y * upper / d };
  const a = (upper * upper - fore * fore + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - a * a));
  const base = { x: hand.x * a / d, y: hand.y * a / d };
  const perp = { x: -hand.y / d, y: hand.x / d };
  const one = { x: base.x + h * perp.x, y: base.y + h * perp.y };
  const two = { x: base.x - h * perp.x, y: base.y - h * perp.y };
  const dist = (p: Vec2) => Math.hypot(p.x - guide.x, p.y - guide.y);
  return dist(one) <= dist(two) ? one : two;
}

/**
 * Elbow on the two-segment circle intersection (upper = forearm by default) that stays on ONE side of the
 * shoulder→hand line: `side` is the sign of cross(hand, elbow) (shoulder-relative, +Y down). Keeping the side
 * fixed makes the elbow move continuously through a whole reach (no IK branch flip), as long as the hand stays
 * within reach; beyond reach the arm straightens toward the hand. Measure the side on the rest pose.
 */
export function elbowBySide(
  hand: Vec2,
  armLength: number,
  side: 1 | -1,
  { upperRatio = 0.5 }: { upperRatio?: number } = {}
): Vec2 {
  const upper = armLength * upperRatio;
  const fore = armLength - upper;
  const d = Math.hypot(hand.x, hand.y);
  if (d < 1e-6) return { x: 0, y: upper };
  if (d >= upper + fore || d <= Math.abs(upper - fore)) return { x: hand.x * upper / d, y: hand.y * upper / d };
  const a = (upper * upper - fore * fore + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - a * a));
  const base = { x: hand.x * a / d, y: hand.y * a / d };
  const perp = { x: -hand.y / d, y: hand.x / d };
  const one = { x: base.x + h * perp.x, y: base.y + h * perp.y };
  const two = { x: base.x - h * perp.x, y: base.y - h * perp.y };
  return Math.sign(hand.x * one.y - hand.y * one.x) === side ? one : two;
}
