import {
  blendPoseConfigsFull,
  computeSlamTable,
  computeSquatToStand,
  computeThighSlap,
  resolvePoseForView,
  type PoseConfig,
  type PoseResolveOptions,
  type PosePresetName,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { CharacterView } from '@pinla/character-kit/types';
import { chuBayDefinition } from '../../characters/chuBay';
import { khaiDefinition } from '../../characters/khai';
import { tuanDefinition } from '../../characters/tuan';
import type { CharacterDefinition } from '../../characters/base';
import { easeInOut } from './props/util';

export const resolveFor = (
  def: CharacterDefinition,
  view: CharacterView,
  name: PosePresetName,
  options?: PoseResolveOptions
): PoseConfig => {
  const { proportions, accessories } = def.baseAppearance;
  const { turnX, isBack } = resolveViewParameters(view);
  return resolvePoseForView(name, turnX, proportions, isBack, accessories, options);
};

const actionView = (def: CharacterDefinition, view: CharacterView) => ({
  turnX: resolveViewParameters(view).turnX,
  proportions: def.baseAppearance.proportions,
  accessories: def.baseAppearance.accessories,
});

/** Khải's poses for the acting pass. All resolve for his proportions; only the overhead one is used so far. */
export const KHAI_POSES = {
  holdStackFlip: (flipProgress: number) =>
    resolveFor(khaiDefinition, 'front', 'hold_stack_flip', { flipProgress }),
  holdOverhead: (shake = 0) => resolveFor(khaiDefinition, 'front', 'hold_overhead_two_hands', { shake }),
  /** Front view: the CHAR-LEFT hand is on the SCREEN-RIGHT side (toward the sign on the pole). */
  thumbOverShoulderSeated: () =>
    resolveFor(khaiDefinition, 'front', 'thumb_over_shoulder', { seated: true, side: 'left' }),
  /** Pair with `performanceOverride: { shoulderRaise: 6 }`. */
  fingersPoke: (progress: number) =>
    resolveFor(khaiDefinition, 'front', 'fingers_poke', { progress, seated: true }),
  slamSeated: (progress: number) =>
    computeSlamTable(progress, { ...actionView(khaiDefinition, 'front'), side: 'left', seated: true }),
  slamStanding: (progress: number) =>
    computeSlamTable(progress, { ...actionView(khaiDefinition, 'front'), side: 'left' }),
  hugBriefcase: () => resolveFor(khaiDefinition, 'front', 'hug_object_chest'),
};

/** Tuấn: laughing thigh slap (CHAR-LEFT hand, ~20° forward bend), keeping his low-stool legs. */
export const tuanThighSlap = (progress: number): PoseConfig => {
  const slap = computeThighSlap(progress, { ...actionView(tuanDefinition, 'three_quarter_left'), side: 'left' });
  const seated = resolveFor(tuanDefinition, 'three_quarter_left', 'sit_low_stool');
  return {
    ...slap,
    leftLegTarget: seated.leftLegTarget,
    rightLegTarget: seated.rightLegTarget,
    leftAnkleRotationOverride: seated.leftAnkleRotationOverride,
    rightAnkleRotationOverride: seated.rightAnkleRotationOverride,
    seatDrop: undefined,
  };
};

/** While writing, his body slides along the counter so the forearm keeps a natural length. */
const bodyXForTip = (tipX: number) => Math.max(680, Math.min(850, tipX - 120));
/** Lowers the whole action so the bottom row of the board stays within reach. */
const WRITE_DIP = 40;
const RISE_SEC = 0.5;
const SINK_SEC = 0.4;

/**
 * Chú Bảy fixing the sign: from a squat behind the counter he rises (0.5 s), writes with the CHAR-LEFT
 * hand (torso leaning toward SCREEN-RIGHT), then sinks back (0.4 s). Rising lifts him by the squat's
 * seat drop, ending just above his normal counter height.
 *
 * `penTip` is the wanted marker tip in frame px; it is converted to the kit's character-root space.
 */
export function chuBayWriting(args: {
  /** Seconds since he starts to rise. */
  riseT: number;
  /** Seconds since he starts to sink (negative while still writing). */
  sinkT: number;
  base: { x: number; y: number; scale: number };
  penTip: { x: number; y: number };
}): { pose: PoseConfig; x: number; y: number } {
  const { riseT, sinkT, base, penTip } = args;
  const view = actionView(chuBayDefinition, 'front');
  const { legLength } = chuBayDefinition.baseAppearance.proportions;
  const squatDrop = computeSquatToStand(0, view).seatDrop ?? 0;
  const standing = sinkT > 0 ? 1 - easeInOut(sinkT / SINK_SEC) : easeInOut(riseT / RISE_SEC);
  const x = base.x + (bodyXForTip(penTip.x) - base.x) * standing;
  const y = base.y - squatDrop * base.scale + WRITE_DIP;

  if (sinkT > 0) return { pose: computeSquatToStand(1 - sinkT / SINK_SEC, view), x, y };
  if (riseT < RISE_SEC) return { pose: computeSquatToStand(riseT / RISE_SEC, view), x, y };

  const tipRoot = {
    x: (penTip.x - x) / base.scale,
    y: (penTip.y - y) / base.scale - legLength - 14,
  };
  const write = resolveFor(chuBayDefinition, 'front', 'write_on_surface', {
    side: 'left',
    penPath: [tipRoot],
    writeProgress: 0,
  });
  const idle = computeSquatToStand(1, view);
  const blend = (riseT - RISE_SEC) / 0.15;
  const pose = blend < 1 ? blendPoseConfigsFull(idle, write, blend, view.proportions) : write;
  return { pose: { ...pose, penTipSide: 'left', seatDrop: 0 }, x, y };
}
