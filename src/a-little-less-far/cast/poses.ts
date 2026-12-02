/**
 * Lying poses (KR-10, kit `presets/posesLying`): authored by the kit in a horizontal body frame.
 * The wrapper maps the kit result to cast vocabulary (view, rotation) so shots never touch kit names.
 * Head toward frame-left (Huy's bed: pillow at the frame-left end) → the character's own LEFT hand is the
 * upper (free) hand = `hold.frameRight` / `handNodes.frameRight` in our wrapper (front view mapping).
 */
import { resolveLyingPose, type LyingHeadToward, type LyingPoseName } from '@pinla/character-kit/presets/posesLying';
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
  const r = resolveLyingPose(name, proportions, head);
  // front-view mapping: kit LEFT hand = wrapper frameRight, kit RIGHT hand = wrapper frameLeft
  const upperIsKitLeft = head === 'frame-left';
  return { poseConfig: r.pose, view: KIT_TO_CAST[r.view] ?? 'front', rotation: r.rotationDeg, freeHand: upperIsKitLeft ? 'frameRight' : 'frameLeft' };
}
