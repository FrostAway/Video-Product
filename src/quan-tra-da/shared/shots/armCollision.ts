import type { CharacterAppearance, CharacterView } from '@pinla/character-kit/types';
import {
  solveArmIkTarget,
  type ArmIkOptions,
  type ArmTarget,
  type Vec2,
} from './armIk';

export interface Capsule2D {
  a: Vec2;
  b: Vec2;
  radius: number;
}

export interface Circle2D {
  center: Vec2;
  radius: number;
}

export interface CollisionCheckContext {
  shotId: string;
  frame: number;
  characterId: string;
  view: CharacterView;
  proportions: CharacterAppearance['proportions'];
  /** Set true ONLY for gestures that explicitly touch the face/mouth/head (e.g. cracking seeds, helmet bump). */
  allowFaceTouch?: boolean;
  /** Set true for gestures that intentionally tuck hands near hips/pockets or rest on thighs. */
  allowTorsoProximity?: boolean;
  /**
   * When true (default for non-pocket far-arm gestures in 3/4 & side views), checks far forearm/hand
   * against the near thigh, knee, and shin capsules to prevent unintended hand–leg overlap.
   */
  checkNearLegCollision?: boolean;
  /** Optional explicit near-leg capsules (pelvis-relative) for thigh & shin. */
  nearLegCapsules?: readonly Capsule2D[];
  /** Optional other arm target (shoulder-relative) to check forearm-vs-forearm interpenetration. */
  otherArmTarget?: ArmTarget;
  /** Optional custom logger (defaults to console.warn, deduplicated per shot+char+arm+reason). */
  onWarning?: (message: string) => void;
}

/**
 * Returns the canonical outward horizontal sign (`+1` = screen-right, `-1` = screen-left)
 * and depth role (`near` vs `far`) for a character's left/right arm in a given view.
 *
 * Direction lock:
 * - `front`: character's left = screen-right (+1), character's right = screen-left (-1).
 * - `three_quarter_left` / `side_left` (facing screen-left, e.g. Tuấn):
 *   character's LEFT is near (screen-right, +1); character's RIGHT is far (screen-left, -1).
 * - `three_quarter_right` / `side_right` (facing screen-right, e.g. Hùng):
 *   character's RIGHT is near (screen-left, -1); character's LEFT is far (screen-right, +1).
 */
export function getArmSideMeta(
  view: CharacterView,
  side: 'left' | 'right'
): { outwardX: 1 | -1; depth: 'near' | 'far' | 'symmetric' } {
  if (view === 'back') {
    return {
      outwardX: side === 'left' ? -1 : 1,
      depth: 'symmetric',
    };
  }
  if (view === 'front') {
    return {
      outwardX: side === 'left' ? 1 : -1,
      depth: 'symmetric',
    };
  }
  if (view === 'three_quarter_left' || view === 'side_left') {
    return side === 'left'
      ? { outwardX: 1, depth: 'near' }
      : { outwardX: -1, depth: 'far' };
  }
  // three_quarter_right / side_right
  return side === 'right'
    ? { outwardX: -1, depth: 'near' }
    : { outwardX: 1, depth: 'far' };
}

/** Minimum squared distance between a point `p` and line segment `a-b`. */
function distSqPointToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const wx = p.x - a.x;
  const wy = p.y - a.y;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return wx * wx + wy * wy;
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    return dx * dx + dy * dy;
  }
  const t = c1 / c2;
  const px = a.x + t * vx;
  const py = a.y + t * vy;
  const dx = p.x - px;
  const dy = p.y - py;
  return dx * dx + dy * dy;
}

/** Minimum distance between two 2D line segments `a1-b1` and `a2-b2`. */
function distSegments2D(a1: Vec2, b1: Vec2, a2: Vec2, b2: Vec2): number {
  // Check exact intersection first
  const cross = (p: Vec2, q: Vec2, r: Vec2) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = cross(a2, b2, a1);
  const d2 = cross(a2, b2, b1);
  const d3 = cross(a1, b1, a2);
  const d4 = cross(a1, b1, b2);
  if (
    ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  ) {
    return 0;
  }
  return Math.sqrt(
    Math.min(
      distSqPointToSegment(a1, a2, b2),
      distSqPointToSegment(b1, a2, b2),
      distSqPointToSegment(a2, a1, b1),
      distSqPointToSegment(b2, a1, b1)
    )
  );
}

export function capsuleIntersectsCircle(
  cap: Capsule2D,
  circle: Circle2D
): boolean {
  const dSq = distSqPointToSegment(circle.center, cap.a, cap.b);
  const minD = cap.radius + circle.radius;
  return dSq < minD * minD;
}

export function capsuleIntersectsCapsule(
  c1: Capsule2D,
  c2: Capsule2D
): boolean {
  return distSegments2D(c1.a, c1.b, c2.a, c2.b) < c1.radius + c2.radius;
}

/** Shoulder anchor in pelvis-relative character space. */
function getShoulderPos(
  view: CharacterView,
  side: 'left' | 'right',
  proportions: CharacterAppearance['proportions']
): Vec2 {
  const halfW = proportions.shoulderWidth * 0.44;
  const shoulderY = -proportions.torsoHeight * 0.92;
  const { outwardX } = getArmSideMeta(view, side);
  const xScale =
    view === 'side_left' || view === 'side_right'
      ? 0.25
      : view === 'three_quarter_left' || view === 'three_quarter_right'
        ? 0.72
        : 0.88;
  return { x: outwardX * halfW * xScale, y: shoulderY };
}

const loggedWarnings = new Set<string>();

/**
 * Solves a 2-bone arm IK target and validates it against 2D body collision volumes
 * (head circle, opposite forearm capsule, torso/thigh proximity).
 *
 * If an intersection is detected, offsets the hand target outward on that limb's own side
 * until clear and logs a warning with `shotId` + `frame`.
 */
export function solveCollisionSafeArmIk(
  side: 'left' | 'right',
  desiredHandTarget: Vec2,
  poleHint: Vec2,
  ctx: CollisionCheckContext,
  ikOptions: ArmIkOptions = {}
): { target: ArmTarget; warning?: string } {
  const { proportions, view } = ctx;
  const { outwardX, depth } = getArmSideMeta(view, side);
  const shoulder = getShoulderPos(view, side, proportions);
  const otherSide: 'left' | 'right' = side === 'left' ? 'right' : 'left';
  const otherShoulder = getShoulderPos(view, otherSide, proportions);

  // Build seated near-leg thigh & shin capsules (pelvis-relative) when checking far-arm vs near-leg
  const shouldCheckNearLeg =
    depth === 'far' &&
    (ctx.checkNearLegCollision ?? !ctx.allowTorsoProximity);
  let nearLegCaps: readonly Capsule2D[] = [];
  if (shouldCheckNearLeg) {
    if (ctx.nearLegCapsules) {
      nearLegCaps = ctx.nearLegCapsules;
    } else {
      const legDir =
        view === 'three_quarter_left' || view === 'side_left' ? -1 : 1;
      const L = proportions.legLength;
      const hip: Vec2 = { x: -legDir * 10, y: 0 };
      const knee: Vec2 = { x: legDir * L * 0.44, y: -L * 0.16 };
      const ankle: Vec2 = { x: legDir * L * 0.36, y: L * 0.42 };
      nearLegCaps = [
        { a: hip, b: knee, radius: 14 }, // near thigh + knee
        { a: knee, b: ankle, radius: 12 }, // near shin
      ];
    }
  }

  // Head silhouette circle in pelvis-relative space
  const headCircle: Circle2D = {
    center: {
      x: 0,
      y: -(proportions.torsoHeight + proportions.headRadius * 0.92),
    },
    radius: proportions.headRadius * 0.98,
  };

  // Optional other forearm capsule in pelvis-relative space
  let otherForearm: Capsule2D | null = null;
  if (ctx.otherArmTarget) {
    const oElbow = ctx.otherArmTarget.elbowPoint
      ? {
          x: otherShoulder.x + ctx.otherArmTarget.elbowPoint.x,
          y: otherShoulder.y + ctx.otherArmTarget.elbowPoint.y,
        }
      : {
          x: otherShoulder.x + ctx.otherArmTarget.x * 0.5,
          y: otherShoulder.y + ctx.otherArmTarget.y * 0.5,
        };
    const oHand = {
      x: otherShoulder.x + ctx.otherArmTarget.x,
      y: otherShoulder.y + ctx.otherArmTarget.y,
    };
    otherForearm = { a: oElbow, b: oHand, radius: 9 };
  }

  let candidateHand: Vec2 = { ...desiredHandTarget };
  let solved = solveArmIkTarget(
    candidateHand,
    proportions.armLength,
    poleHint,
    ikOptions
  );

  let hitReason: string | null = null;
  let totalOffsetPx = 0;

  for (let iter = 0; iter < 12; iter++) {
    const elbowWorld: Vec2 = solved.elbowPoint
      ? {
          x: shoulder.x + solved.elbowPoint.x,
          y: shoulder.y + solved.elbowPoint.y,
        }
      : {
          x: shoulder.x + solved.x * 0.5,
          y: shoulder.y + solved.y * 0.5,
        };
    const handWorld: Vec2 = {
      x: shoulder.x + solved.x,
      y: shoulder.y + solved.y,
    };
    const forearmCap: Capsule2D = { a: elbowWorld, b: handWorld, radius: 9 };

    let collided: string | null = null;
    if (!ctx.allowFaceTouch && capsuleIntersectsCircle(forearmCap, headCircle)) {
      collided = 'head';
    } else if (
      otherForearm &&
      capsuleIntersectsCapsule(forearmCap, otherForearm)
    ) {
      collided = 'other_forearm';
    } else if (
      nearLegCaps.some((legCap) => capsuleIntersectsCapsule(forearmCap, legCap))
    ) {
      collided = 'near_leg';
    }

    if (!collided) {
      break;
    }

    if (!hitReason) hitReason = collided;
    totalOffsetPx += 10;
    candidateHand = {
      x: candidateHand.x + outwardX * 10,
      y: candidateHand.y,
    };
    solved = solveArmIkTarget(
      candidateHand,
      proportions.armLength,
      poleHint,
      ikOptions
    );
  }

  let warning: string | undefined;
  if (hitReason) {
    warning = `[collision] shot=${ctx.shotId} frame=${ctx.frame} char=${ctx.characterId} arm=${side} hit=${hitReason} -> offset outward ${totalOffsetPx}px`;
    const dedupeKey = `${ctx.shotId}:${ctx.characterId}:${side}:${hitReason}`;
    if (ctx.onWarning) {
      ctx.onWarning(warning);
    } else if (!loggedWarnings.has(dedupeKey)) {
      loggedWarnings.add(dedupeKey);
      console.warn(warning);
    }
  }

  return { target: solved, warning };
}
