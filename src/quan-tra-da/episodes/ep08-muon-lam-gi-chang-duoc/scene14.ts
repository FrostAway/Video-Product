/**
 * S14a / S14b: Khải leaves the frame (S14a) and is already dropping onto his chair at
 * `ep_back_right_corner` (S14b). The cut hides the path between his S04–S13 spot and the chair, so he
 * never crosses Tuấn.
 */
import {
  blendPoseConfigsFull,
  computeLocomotionPose,
  getLocomotionCycleDistance,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import { khaiDefinition, khaiOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { KHAI_POSES } from './acting';
import { restPose, seatedProps, seatPose, SIT } from './khaiSeat';
import { easeInOut } from './props/util';
import { frameOn, headSizeOf, KHAI_GRAB_X } from './scene1';
import { EP08_STAGING, KHAI_EP08_OUTFIT } from './staging';

type CastProps = CastComponentProps & { scale?: number };

const { stand } = EP08_STAGING.characters.khai;
const sit = SIT;
const proportions = khaiDefinition.baseAppearance.proportions;
const accessories = khaiDefinition.baseAppearance.accessories;

/** S14a: turn toward SCREEN-RIGHT, then two steps (one walk cycle) out of the frame. */
const TURN_SEC = 0.3;
const WALK_SEC = 1.0;
/** Frame centre of S14a: Khải starts right of centre, so his second step takes him past the right edge. */
const S14A_CENTER_X = 268;

/** S14b: the drop and the cushion squash; he lands facing the camera. */
const DROP_HEIGHT = 30;
const DROP_SEC = 0.12;
const SQUASH_PX = 8;
const SQUASH_SEC = 0.2;
const FACING_RIGHT = 0.5;

const SEATED_FACE = (() => {
  const w = buildCastState(khaiDefinition, khaiOutfits, seatedProps()).worldSockets.faceCenter;
  return { x: w.x, y: w.y };
})();

export const S14A_VIEW = frameOn(headSizeOf(khaiDefinition, stand.scale), 0.15, S14A_CENTER_X, 1109);
export const S14B_VIEW = frameOn(headSizeOf(khaiDefinition, sit.scale), 0.15, SEATED_FACE.x, SEATED_FACE.y);

/** thumb_over_shoulder (CHAR-LEFT, toward the sign on SCREEN-RIGHT) on top of the low-stool legs. */
const thumbPose = (): PoseConfig => {
  const rest = seatPose(0);
  return {
    ...KHAI_POSES.thumbOverShoulderSeated(),
    leftLegTarget: rest.leftLegTarget,
    rightLegTarget: rest.rightLegTarget,
    leftAnkleRotationOverride: rest.leftAnkleRotationOverride,
    rightAnkleRotationOverride: rest.rightAnkleRotationOverride,
    seatDrop: undefined,
  };
};

const wordSec = (
  generated: GeneratedEpisodeTimeline | undefined,
  beat: string,
  word: string,
  fallback: number
): number =>
  generated?.beats.find((b) => b.id === `ep08_${beat}`)?.words.find((w) => w.word.startsWith(word))
    ?.startSec ?? fallback;

export interface Scene14Frame {
  viewBox: string;
  khai: CastProps;
  /** Squash of the yellow cushion in px (S14b). */
  cushionSquash: number;
  /** Seated on the chair (drawn behind the table) rather than standing in front of it. */
  seated: boolean;
}

export function resolveScene14(args: {
  part: 'a' | 'b';
  /** Frames since the shot started. */
  localFrame: number;
  fps: number;
  timeSec: number;
  generated?: GeneratedEpisodeTimeline;
}): Scene14Frame {
  const { part, localFrame, fps, timeSec, generated } = args;
  const local = localFrame / fps;

  if (part === 'a') {
    const scale = stand.scale;
    const turn = easeInOut(local / TURN_SEC);
    const base: CastProps = {
      x: KHAI_GRAB_X,
      y: stand.y,
      scale,
      view: 'three_quarter_right',
      gesture: 'idle',
      outfit: { ...KHAI_EP08_OUTFIT, glassesPosition: 'low' },
      performanceOverride: { customTurnX: FACING_RIGHT * turn },
    };
    if (local < TURN_SEC) {
      return {
        viewBox: `${S14A_VIEW.x} ${S14A_VIEW.y} ${S14A_VIEW.w} ${S14A_VIEW.h}`,
        khai: base,
        cushionSquash: 0,
        seated: false,
      };
    }
    // One walk cycle = two steps; the distance is in rig units, so the feet do not slide.
    const cycle = getLocomotionCycleDistance('walk', proportions, FACING_RIGHT, false);
    const travelled = Math.min(1, (local - TURN_SEC) / WALK_SEC) * cycle;
    const walk = computeLocomotionPose(
      'walk',
      localFrame,
      fps,
      FACING_RIGHT,
      false,
      proportions,
      accessories,
      0,
      travelled
    );
    return {
      viewBox: `${S14A_VIEW.x} ${S14A_VIEW.y} ${S14A_VIEW.w} ${S14A_VIEW.h}`,
      khai: {
        ...base,
        x: KHAI_GRAB_X + travelled * scale,
        y: stand.y + walk.bounceY * scale,
        gesture: undefined,
        poseOverride: walk.pose,
        performanceOverride: undefined,
      },
      cushionSquash: 0,
      seated: false,
    };
  }

  // S14b — the hips land at DROP_SEC, the cushion squashes and springs back.
  const drop = DROP_HEIGHT * (1 - easeInOut(local / DROP_SEC));
  const sinceLand = local - DROP_SEC;
  const cushionSquash =
    sinceLand > 0 && sinceLand < SQUASH_SEC ? Math.sin((sinceLand / SQUASH_SEC) * Math.PI) * SQUASH_PX : 0;

  // "Như cái biển kia kìa": CHAR-LEFT thumb jerks back toward the sign on the pole (SCREEN-RIGHT).
  const pointFrom = wordSec(generated, 'b08', 'Như', 35.773);
  const pointTo = wordSec(generated, 'b08', 'kìa', 36.373) + 0.52;
  const point = easeInOut(
    Math.min((timeSec - pointFrom) / 0.25, 1 - Math.max(0, timeSec - pointTo) / 0.3)
  );
  const rest = restPose(0);
  const pose = point > 0 ? blendPoseConfigsFull(rest, thumbPose(), point, khaiDefinition.baseAppearance.proportions) : rest;

  return {
    viewBox: `${S14B_VIEW.x} ${S14B_VIEW.y} ${S14B_VIEW.w} ${S14B_VIEW.h}`,
    khai: seatedProps(0, { y: sit.y + cushionSquash - drop, poseOverride: pose }),
    cushionSquash,
    seated: true,
  };
}
