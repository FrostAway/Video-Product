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
