/**
 * Project-side pose builders (solved with the kit's own PoseConfig fields — no kit change).
 *
 * lyingOnSide: Huy/Mai lying on their side in bed, drawn as the FRONT view rotated −90° (head toward
 * frame-left). In the unrotated pose, local +x (the kit's LEFT side) becomes world UP (the top of the body)
 * and local −x (the kit's RIGHT side) becomes world DOWN (toward the mattress). So:
 *  - kit RIGHT arm = the LOWER arm: tucked up under the pillow beside the head (elbow out, hand by the head);
 *  - kit LEFT arm = the UPPER arm: resting along the body (elbow down toward the hip, on top of the duvet),
 *    forearm folded back so the hand rests near the face — the frameRight hand node (phone) sits there;
 *  - knees slightly bent (the duvet shows the bump).
 */
import { resolvePoseForView, type PoseConfig } from '@pinla/character-kit/presets/poses';
import type { CharacterAppearance } from '@pinla/character-kit/types';

export function lyingOnSide(proportions: CharacterAppearance['proportions']): PoseConfig {
  const base = resolvePoseForView('lying_sleep', 0, proportions, false);
  const A = proportions.armLength;
  const sh = proportions.shoulderWidth / 2;
  const L = proportions.legLength;
  return {
    ...base,
    bodyLean: 0,
    headTilt: -4,
    // lower arm: under the pillow (toward the head = local −y, slightly outward = local −x)
    rightArmTarget: { x: -A * 0.14, y: -A * 0.58, elbowBend: 0, elbowPoint: { x: -A * 0.36, y: -A * 0.12 } },
    // upper arm: elbow down along the body, hand back up near the chin
    leftArmTarget: { x: -sh * 0.75, y: -A * 0.1, elbowBend: 0, elbowPoint: { x: A * 0.12, y: A * 0.4 } },
    leftLegTarget: { x: L * 0.12, y: L * 0.86, kneeBend: 0.38, ankleAngle: 10 },
    rightLegTarget: { x: L * 0.06, y: L * 0.9, kneeBend: 0.3, ankleAngle: 12 },
    leftHand: 'open',
    rightHand: 'open',
  };
}

/** Local (unrotated, pelvis-relative, unscaled) points of the upper arm of lyingOnSide, for masks. */
export function lyingUpperArmLocal(proportions: CharacterAppearance['proportions']) {
  const A = proportions.armLength;
  const sh = proportions.shoulderWidth / 2;
  const shoulder = { x: sh, y: -proportions.torsoHeight * 0.92 };
  return { shoulder, elbow: { x: shoulder.x + A * 0.12, y: shoulder.y + A * 0.4 } };
}
