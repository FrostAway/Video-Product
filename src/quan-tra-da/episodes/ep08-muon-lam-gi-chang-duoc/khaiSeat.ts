/**
 * Khải's seat in the back row (`ep_back_row_right`, front view): shared seated poses for S14b onward.
 * Resting hands are held up in front of his belly (above the tabletop's back edge) so both stay visible.
 */
import { resolvePoseForView, type PoseConfig } from '@pinla/character-kit/presets/poses';
import { manhDefinition, manhOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import type { OutfitSpec } from '../../shared/types';
import { armsOf, type CastProps } from './scene1';
import { EP08_STAGING, MANH_EP08_OUTFIT } from './staging';

export const SIT = EP08_STAGING.characters.khai.sit;
export const KHAI_SEATED_OUTFIT: OutfitSpec = { ...MANH_EP08_OUTFIT, glassesPosition: 'low' };

const { proportions, accessories } = manhDefinition.baseAppearance;

/** sit_low_stool for any `turnX` (0 = front, +0.5 = toward SCREEN-RIGHT). */
export const seatPose = (turnX: number): PoseConfig =>
  resolvePoseForView('sit_low_stool', turnX, proportions, false, accessories);

/** Kit seat drop of his low-stool pose: the pelvis sits on the cushion line. */
export const SEAT_DROP = buildCastState(manhDefinition, manhOutfits, {
  x: SIT.x,
  y: SIT.y,
  scale: SIT.scale,
  view: 'front',
  gesture: 'sit_low_stool',
}).performance.seatDrop ?? 0;

/** Resting hands: in front of his belly, above the table's back edge (frame px). */
export const REST_HANDS = { y: 1150, spread: 16 } as const;

/** Base props of the seated Khải; `turnX` is applied through `customTurnX` + a matching pose. */
export const seatedProps = (turnX = 0, over: Partial<CastProps> = {}): CastProps => ({
  x: SIT.x,
  y: SIT.y,
  scale: SIT.scale,
  view: turnX === 0 ? 'front' : turnX > 0 ? 'three_quarter_right' : 'three_quarter_left',
  poseOverride: seatPose(turnX),
  seatDropOverride: SEAT_DROP,
  farArmOverFarLeg: false,
  outfit: KHAI_SEATED_OUTFIT,
  ...(turnX !== 0 ? { performanceOverride: { customTurnX: turnX } } : {}),
  ...over,
});

/** Arm solver for the seated Khải at his base position / turn. */
export const seatedArms = (turnX = 0) =>
  armsOf({ def: manhDefinition, outfits: manhOutfits, base: seatedProps(turnX) });

/** The seated rest pose: low-stool legs, both hands held up in front of the belly. */
export const restPose = (turnX = 0): PoseConfig => {
  const arm = seatedArms(turnX);
  const base = seatPose(turnX);
  return {
    ...base,
    leftArmTarget: arm('left', { x: SIT.x + REST_HANDS.spread, y: REST_HANDS.y }, 1),
    rightArmTarget: arm('right', { x: SIT.x - REST_HANDS.spread, y: REST_HANDS.y }, 1),
  };
};
