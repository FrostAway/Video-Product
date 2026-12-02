/**
 * Lying poses come from the KIT ONLY (KR-10, kit `presets/posesLying`). The project references presets by
 * name and never authors, edits or overrides a lying pose (no arm / leg / rotation tweaks): pose, view and
 * whole-body rotation are passed through exactly as the kit resolves them. Shots add only placement
 * (position, scale) and the duvet / pillow layering.
 * The wrapper maps the kit result to cast vocabulary (view, rotation) so shots never touch kit names.
 * Head toward frame-left (Huy's bed: pillow at the frame-left end) → the character's own LEFT hand is the
 * upper (free) hand = `hold.frameRight` / `handNodes.frameRight` in our wrapper (front view mapping).
 */
import { LYING_POSE_NAMES, resolveLyingPose, type LyingHeadToward, type LyingPoseName } from '@pinla/character-kit/presets/posesLying';
import type { CharacterAppearance, CharacterView } from '@pinla/character-kit/types';
import type { PoseConfig } from '@pinla/character-kit/presets/poses';
import type { CastView } from './CastMember';

const KIT_TO_CAST: Partial<Record<CharacterView, CastView>> = {
  front: 'front',
  back: 'back',
  three_quarter_left: '3/4-frame-left',
  three_quarter_right: '3/4-frame-right',
  side_left: 'profile-frame-left',
  side_right: 'profile-frame-right',
};

export type LyingName = LyingPoseName;

export interface CastLyingPose {
  poseConfig: PoseConfig;
  view: CastView;
  rotation: number;
  /** Wrapper hand slot of the upper (free) hand — where a phone goes. */
  freeHand: 'frameLeft' | 'frameRight';
}

export function castLying(name: LyingName, proportions: CharacterAppearance['proportions'], head: LyingHeadToward = 'frame-left'): CastLyingPose {
  // fall back to the kit's current lying preset when a requested name does not exist (yet) in the kit
  const known = (LYING_POSE_NAMES as readonly string[]).includes(name);
  const r = resolveLyingPose(known ? name : LYING_POSE_NAMES[0], proportions, head);
  // front-view mapping: kit LEFT hand = wrapper frameRight, kit RIGHT hand = wrapper frameLeft
  const upperIsKitLeft = head === 'frame-left';
  return { poseConfig: r.pose, view: KIT_TO_CAST[r.view] ?? 'front', rotation: r.rotationDeg, freeHand: upperIsKitLeft ? 'frameRight' : 'frameLeft' };
}
