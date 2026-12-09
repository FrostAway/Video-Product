import { Easing, interpolate } from 'remotion';
import { getCharacterWorldSockets, solveWorldArmTarget } from '@pinla/character-kit/interaction';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import { computeLocomotionPose } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { CharacterView, HandGesture } from '@pinla/character-kit/types';
import {
  lucDefinition,
  lucOutfits,
  minhDefinition,
  minhOutfits,
  tuanLegacyDefinition as tuanDefinition,
  tuanLegacyOutfits as tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { FPS } from '../../series.config';
import {
  clamp01,
  elbowPoleNear,
  naturalElbowBend,
  naturalElbowPole,
  type Vec2,
} from '../../shared/shots/armIk';
import { ep06Expressions } from './appearance';
import {
  EP06_CAST_POSES,
  EP06_GROUND_Y,
  EP06_HUG_LANE_GROUND_Y,
  type Ep06StageActing,
} from './MasterStage';
import type { Ep06Timeline } from './timeline';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };

const mix = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const ramp = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : interpolate(t, [start, end], [0, 1], EASE);

const TUAN_PROPS = tuanDefinition.baseAppearance.proportions;
const MINH_PROPS = minhDefinition.baseAppearance.proportions;
const LUC_PROPS = lucDefinition.baseAppearance.proportions;
const TUAN_ARM_LEN = TUAN_PROPS.armLength;
const MINH_ARM_LEN = MINH_PROPS.armLength;
const LUC_ARM_LEN = LUC_PROPS.armLength;

/** Standing pelvis Y values for the S08 standing group hug lane behind the foreground low table. */
const MINH_STAND_SCALE = EP06_CAST_POSES.minh.scale;
const TUAN_STAND_SCALE = EP06_CAST_POSES.tuanSeated.scale;
const LUC_STAND_SCALE = EP06_CAST_POSES.luc.scale;

const MINH_STAND_Y = EP06_HUG_LANE_GROUND_Y - (MINH_PROPS.legLength + 10) * MINH_STAND_SCALE;
const TUAN_STAND_Y = EP06_HUG_LANE_GROUND_Y - (TUAN_PROPS.legLength + 10) * TUAN_STAND_SCALE;
const LUC_STAND_Y = EP06_HUG_LANE_GROUND_Y - (LUC_PROPS.legLength + 10) * LUC_STAND_SCALE;

/** Foreground walk-off lane for Tuấn's farewell exit in S08 Step 9. */
const TUAN_EXIT_SCALE = 1.26;
const TUAN_EXIT_Y = EP06_GROUND_Y + 20 - (TUAN_PROPS.legLength + 12) * TUAN_EXIT_SCALE;

export type Scene3ShotId = 'S06' | 'S07' | 'S08';

export interface PreparedScene3 {
  timeline: Ep06Timeline;
  tracks: Map<string, VisemeTrack>;
}

export function prepareScene3(timeline: Ep06Timeline): PreparedScene3 {
  const tracks = new Map<string, VisemeTrack>();
  for (const beat of timeline.beats) {
    const words = timeline.wordsByBeat.get(beat.id);
    if (words && words.length > 0) {
      tracks.set(
        beat.id,
        fromWordTimings(
          words.map((w) => ({ word: w.word, start: w.startSec, end: w.endSec })),
          beat.endSec
        )
      );
    } else {
      tracks.set(beat.id, fromTextAndDuration(beat.textVn, beat.startSec, beat.endSec));
    }
  }
  return { timeline, tracks };
}

function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
}

/**
 * Reads world coordinates of a character's left & right shoulders from their live pose.
 */
function getWorldShoulders(
  definition: typeof tuanDefinition | typeof minhDefinition | typeof lucDefinition,
  outfits: Record<string, any>,
  props: CastComponentProps
) {
  const { appearance, performance } = buildCastState(definition, outfits, props);
  const rig = computeCharacterRig(appearance, performance);
  const scale = props.scale ?? 1;
  const originX = props.x ?? 0;
  const originY = (props.y ?? 0) + (performance.seatDrop ?? 0) * scale;
  return {
    left: { x: originX + rig.leftShoulder.x * scale, y: originY + rig.leftShoulder.y * scale },
    right: { x: originX + rig.rightShoulder.x * scale, y: originY + rig.rightShoulder.y * scale },
  };
}

export interface Scene3Sample {
  shotId: Scene3ShotId;
  acting: Ep06StageActing;
  activeText?: string;
  /** 0..1 warm golden backlight behind Tuấn / trio in S07 & S08. */
  warmBacklightIntensity: number;
  /** 0..1 controlled camera push-in during S07. */
  s07Push: number;
  /** 0..1 subtle camera push-in at the peak of the S08 standing group hug. */
  s08HugPush: number;
  /** 0..1 camera settle progress into `EP06_S08_S09_LOCKED_VIEWPORT` during S08 Step 9. */
  s08LockProgress: number;
}

export function sampleScene3(timeSec: number, prepared: PreparedScene3): Scene3Sample {
  const { timeline, tracks } = prepared;
  const s06 = timeline.shots[8];
  const s07 = timeline.shots[9];
  const s08 = timeline.shots[10];

  const b09 = timeline.beats[8]; // Hùng: "Thôi! Những ngày tháng khó khăn nhất rồi cũng sẽ qua."
  const b10 = timeline.beats[9]; // Lực: "Đúng đấy! Một trận thắng có thể là khởi đầu cho tất cả."
  const b11 = timeline.beats[10]; // Hùng: "Cố lên! Anh em tin mùa này MU nhất định sẽ trụ hạng thành công!"
  const b12 = timeline.beats[11]; // Tuấn: "Cảm ơn chúng mày! Những lúc thế này mới biết thế nào là bạn bè!"

  const activeBeat = timeline.beats.find((b) => timeSec >= b.startSec && timeSec < b.endSec);
  const track = activeBeat ? tracks.get(activeBeat.id) : undefined;
  const activeMouth = track ? sampleMouth(track, timeSec) : NEUTRAL_MOUTH;
  const activeCoupling = track ? sampleSpeechCoupling(track, timeSec) : undefined;

  const shotId: Scene3ShotId =
    timeSec < s06.endSec ? 'S06' : timeSec < s07.endSec ? 'S07' : 'S08';

  const baseMinh = EP06_CAST_POSES.minh;
  const baseTuan = EP06_CAST_POSES.tuanSeated;
  const baseLuc = EP06_CAST_POSES.luc;

  // ---- S06: Sincere emotional support — Minh (Left) & Lực (Right) reach Tuấn's (Center) shoulders -------
  if (shotId === 'S06') {
    const minhSpeakingB09 = activeBeat?.id === b09.id;
    const lucSpeakingB10 = activeBeat?.id === b10.id;
    const minhSpeakingB11 = activeBeat?.id === b11.id;

    // Beat 1 (b09): Minh leans warmly right and places his near (right) hand gently on Tuấn's right shoulder
    const minhPat =
      ramp(timeSec, b09.startSec + 0.14, b09.startSec + 0.55) *
      (1 - ramp(timeSec, b09.endSec - 0.15, b09.endSec + 0.3));

    // Beat 2 (b10): Lực leans warmly left and places his near (left) hand gently on Tuấn's left shoulder
    const lucPat =
      ramp(timeSec, b10.startSec + 0.14, b10.startSec + 0.55) *
      (1 - ramp(timeSec, b10.endSec - 0.12, b10.endSec + 0.28));

    // Beat 3 (b11): Minh builds sincere conviction ("trụ hạng thành công!") with subtle encouraging fist + nod
    const convictionBuild = ramp(timeSec, b11.startSec, timeline.cues.s06RelegationSec);
    const convictionNod =
      ramp(timeSec, b11.endSec - 0.35, b11.endSec - 0.12) *
      (1 - ramp(timeSec, b11.endSec - 0.08, s06.endSec));
    const lucSupportNod =
      ramp(timeSec, timeline.cues.s06RelegationSec + 0.1, b11.endSec - 0.1) *
      (1 - ramp(timeSec, b11.endSec - 0.05, s06.endSec));

    // Tuấn seated center: recovers from S05 -> gazes left at Minh -> right at Lực -> left at Minh
    const recoverFromS05 = ramp(timeSec, s06.startSec, s06.startSec + 0.65);
    const lookRightAtLuc =
      ramp(timeSec, b10.startSec - 0.08, b10.startSec + 0.24) *
      (1 - ramp(timeSec, b11.startSec - 0.1, b11.startSec + 0.22));
    const touchedByPromise = ramp(timeSec, timeline.cues.s06RelegationSec, s06.endSec);

    const tuanProps: CastComponentProps = {
      ...baseTuan,
      ...(touchedByPromise > 0.4
        ? ep06Expressions.tuan.moved_surprise
        : ep06Expressions.tuan.vulnerable_recovering),
      headPitchOffset: mix(7, 1, recoverFromS05),
      headTiltOffset: mix(-4 * minhPat, 4 * lucPat, lookRightAtLuc),
      eyeLookX: mix(-0.38, 0.38, lookRightAtLuc),
      eyeLookY: mix(0.18, 0.02, recoverFromS05),
      squashYOffset: Math.sin((timeSec - s06.startSec) * 2.2) * 0.01 * recoverFromS05,
      leftHandGesture: 'idle',
      handGesture: 'idle',
    };

    // Compute exact live world coordinates of Tuấn's shoulders for anatomical contact!
    const tuanShoulders = getWorldShoulders(tuanDefinition, tuanOutfits, tuanProps);

    // Solve Minh's LEFT (near-Tuấn) arm reaching cleanly onto Tuấn's right (screen-left) shoulder
    const minhLean = 10 * minhPat + 5 * convictionBuild;
    const minhBaseProbe: CastComponentProps = {
      ...baseMinh,
      bodyLeanOffset: minhLean,
    };
    const minhState = buildCastState(minhDefinition, minhOutfits, minhBaseProbe);
    const minhToShoulder = solveWorldArmTarget(
      minhState.appearance,
      minhState.performance,
      { x: baseMinh.x, y: baseMinh.y, scale: baseMinh.scale },
      'left',
      { x: tuanShoulders.right.x - 4, y: tuanShoulders.right.y - 4 },
      naturalElbowBend('three_quarter_right', 'left', 0.45),
      { palmInset: 4 }
    );
    const minhLeftRest: Vec2 = baseMinh.leftArmTarget ?? { x: 52, y: 72 };
    const minhLeftHandNow = lerpVec(minhLeftRest, minhToShoulder, minhPat);
    const minhLeftElbowNow = naturalElbowPole(
      minhLeftHandNow,
      MINH_ARM_LEN,
      'three_quarter_right',
      'left'
    );

    const minhRightRest: Vec2 = { x: 52, y: 72 };
    const minhFistHand: Vec2 = { x: 88, y: -4 };
    const minhRightHandNow =
      timeSec >= b11.startSec ? lerpVec(minhRightRest, minhFistHand, convictionBuild) : minhRightRest;
    const minhRightElbowNow = naturalElbowPole(
      minhRightHandNow,
      MINH_ARM_LEN,
      'three_quarter_right',
      'right'
    );

    const minhProps: Partial<CastComponentProps> = {
      ...(minhSpeakingB11 || convictionBuild > 0.35
        ? ep06Expressions.minh.sincere_conviction
        : ep06Expressions.minh.sincere_comfort),
      bodyLeanOffset: minhLean,
      headPitchOffset: mix(2, -2, convictionBuild) + 6 * convictionNod,
      eyeLookX: 0.56,
      mouthParams: minhSpeakingB09 || minhSpeakingB11 ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: minhSpeakingB09 || minhSpeakingB11 ? activeCoupling : undefined,
      leftArmTarget: { ...minhLeftHandNow, elbowBend: 0, elbowPoint: minhLeftElbowNow },
      leftHandGesture: (minhPat > 0.25 ? 'open' : 'idle') as HandGesture,
      rightArmTarget: { ...minhRightHandNow, elbowBend: 0, elbowPoint: minhRightElbowNow },
      handGesture: (timeSec >= b11.startSec && convictionBuild > 0.3 ? 'fist' : 'idle') as HandGesture,
    };

    // Solve Lực's RIGHT (near-Tuấn) arm reaching cleanly onto Tuấn's left (screen-right) shoulder
    const lucLean = -11 * lucPat;
    const lucBaseProbe: CastComponentProps = {
      ...baseLuc,
      bodyLeanOffset: lucLean,
    };
    const lucState = buildCastState(lucDefinition, lucOutfits, lucBaseProbe);
    const lucToShoulder = solveWorldArmTarget(
      lucState.appearance,
      lucState.performance,
      { x: baseLuc.x, y: baseLuc.y, scale: baseLuc.scale },
      'right',
      { x: tuanShoulders.left.x + 4, y: tuanShoulders.left.y - 4 },
      naturalElbowBend('three_quarter_left', 'right', 0.45),
      { palmInset: 4 }
    );
    const lucRightRest: Vec2 = baseLuc.rightArmTarget ?? { x: -48, y: 66 };
    const lucRightHandNow = lerpVec(lucRightRest, lucToShoulder, lucPat);
    const lucRightElbowNow = naturalElbowPole(
      lucRightHandNow,
      LUC_ARM_LEN,
      'three_quarter_left',
      'right'
    );

    const lucProps: Partial<CastComponentProps> = {
      ...(lucSpeakingB10 || lucSupportNod > 0.2
        ? ep06Expressions.luc.warm_encouraging
        : ep06Expressions.luc.concerned_sympathetic),
      bodyLeanOffset: lucLean,
      headPitchOffset: 2 + 7 * lucSupportNod,
      eyeLookX: -0.54,
      eyeLookY: 0.04,
      mouthParams: lucSpeakingB10 ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: lucSpeakingB10 ? activeCoupling : undefined,
      rightArmTarget: { ...lucRightHandNow, elbowBend: 0, elbowPoint: lucRightElbowNow },
      handGesture: (lucPat > 0.25 ? 'open' : 'idle') as HandGesture,
    };

    return {
      shotId: 'S06',
      acting: {
        cast: { minh: minhProps, luc: lucProps, tuan: tuanProps },
        tuanSeatedMode: true,
        tuanGlassSpilled: true,
        hugArmsOverTuan: minhPat > 0.15 || lucPat > 0.15,
        warmWashOpacity: 0.03 * touchedByPromise,
      },
      activeText: activeBeat?.textVn,
      warmBacklightIntensity: 0,
      s07Push: 0,
      s08HugPush: 0,
      s08LockProgress: 0,
    };
  }

  // ---- S07: Tuấn (Center) is deeply moved (CRITICAL EMOTIONAL HIGHLIGHT) --------------------------------
  if (shotId === 'S07') {
    const speaking = activeBeat?.id === b12.id;
    const { s07ThankYouSec, s07FriendsSec } = timeline.cues;

    const silentProcess = ramp(timeSec, s07.startSec, b12.startSec);
    const chestHandIn = ramp(timeSec, s07ThankYouSec - 0.1, s07ThankYouSec + 0.35);
    const chestHandOut = ramp(timeSec, s07FriendsSec + 0.45, s07.endSec);
    const chestTouch = chestHandIn * (1 - 0.35 * chestHandOut);
    const peakEmotion = ramp(timeSec, s07FriendsSec - 0.35, s07FriendsSec + 0.25);

    // Front-view hand-to-chest gratitude gesture (CHAR-RIGHT hand gently placed over center chest)
    const restRight: Vec2 = baseTuan.rightArmTarget ?? { x: -24, y: 78 };
    const chestRight: Vec2 = { x: 10, y: 20 };
    const rightNow = lerpVec(restRight, chestRight, chestTouch);
    const rightElbow = naturalElbowPole(rightNow, TUAN_ARM_LEN, 'front', 'right');

    const tuanExpr =
      peakEmotion > 0.45
        ? ep06Expressions.tuan.grateful_tears
        : silentProcess > 0.6
          ? ep06Expressions.tuan.deeply_choked_up
          : ep06Expressions.tuan.moved_surprise;

    // Appreciative gaze taking in both Hùng (left) and Lực (right)
    const gazeSweep = Math.sin(clamp01((timeSec - b12.startSec) / 2.4) * Math.PI * 2) * 0.28;

    const tuanProps: Partial<CastComponentProps> = {
      ...baseTuan,
      ...tuanExpr,
      headPitchOffset: mix(2, -3, peakEmotion),
      eyeLookX: gazeSweep,
      eyeLookY: mix(0.06, -0.04, peakEmotion),
      squashYOffset: Math.sin((timeSec - s07.startSec) * 3.1) * 0.012,
      mouthParams: speaking ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: speaking ? activeCoupling : undefined,
      rightArmTarget: { ...rightNow, elbowBend: 0, elbowPoint: rightElbow },
      handGesture: (chestTouch > 0.3 ? 'open' : 'idle') as HandGesture,
      secondary: {
        chinWobble: speaking ? mix(0.35, 0.55, peakEmotion) : 0.25 * silentProcess,
        scarfSway: 0.08 * Math.sin((timeSec - s07.startSec) * 2.5),
      },
    };

    const s07Push = ramp(timeSec, s07.startSec, s07.endSec - 0.15);

    return {
      shotId: 'S07',
      acting: {
        cast: {
          tuan: tuanProps,
          minh: {
            ...ep06Expressions.minh.sincere_conviction,
            eyeLookX: 0.56,
            mouthParams: NEUTRAL_MOUTH,
          },
          luc: {
            ...ep06Expressions.luc.warm_encouraging,
            eyeLookX: -0.54,
            mouthParams: NEUTRAL_MOUTH,
          },
        },
        tuanSeatedMode: true,
        tuanGlassSpilled: true,
        warmWashOpacity: 0.03 + 0.06 * peakEmotion,
      },
      activeText: activeBeat?.textVn,
      warmBacklightIntensity: clamp01(0.25 + 0.65 * peakEmotion),
      s07Push,
      s08HugPush: 0,
      s08LockProgress: 0,
    };
  }

  // ---- S08: Staggered 9-step STANDING 3-person group hug -> return to stools -> Tuấn exits --------------
  const t = Math.max(0, timeSec - s08.startSec);

  // Staggered stand-up & approach curves
  const tuanStand = ramp(t, 0.0, 0.48);
  const tuanOpenArms = ramp(t, 0.32, 0.72) * (1 - ramp(t, 1.05, 1.3));
  const minhStand = ramp(t, 0.34, 0.8);
  const minhStepIn = ramp(t, 0.62, 1.2);
  const lucStand = ramp(t, 0.5, 0.96);
  const lucStepIn = ramp(t, 0.76, 1.3);

  // Group hug hold (1.22 -> 2.65s) & release (2.65 -> 3.15s)
  const hugHold = ramp(t, 1.12, 1.42) * (1 - ramp(t, 2.62, 3.08));
  const s08HugPush = ramp(t, 1.15, 1.65) * (1 - ramp(t, 2.75, 3.45));

  // Staggered return to stools (Minh: 3.15 -> 3.95s, Lực: 3.30 -> 4.10s)
  const minhStepBack = ramp(t, 3.12, 3.68);
  const minhSitBack = ramp(t, 3.58, 3.98);
  const lucStepBack = ramp(t, 3.28, 3.84);
  const lucSitBack = ramp(t, 3.74, 4.14);

  // Tuấn farewell walk-off (4.00 -> 5.95s) & camera lock into `EP06_S08_S09_LOCKED_VIEWPORT`
  const tuanWalkAway = ramp(t, 4.02, 5.92);
  const s08LockProgress = ramp(t, 3.85, 4.85);
  const farewellWave = ramp(t, 4.05, 4.45);

  // -- 1. Compute Minh's state (Left: sits at 278 <-> stands & steps to 382 for hug) --
  const minhHugX = 382;
  const minhCurX =
    t < 3.0 ? mix(baseMinh.x, minhHugX, minhStepIn) : mix(minhHugX, baseMinh.x, minhStepBack);
  const minhIsStanding = t >= 0.52 && t < 3.8;
  const minhWalkDist =
    t < 3.0 ? (minhCurX - baseMinh.x) / MINH_STAND_SCALE : (minhHugX - minhCurX) / MINH_STAND_SCALE;
  const minhIsWalking = (t >= 0.62 && t < 1.2) || (t >= 3.12 && t < 3.68);
  const minhWalkView: CharacterView = t >= 3.12 && t < 3.68 ? 'three_quarter_left' : 'three_quarter_right';
  const minhVParams = resolveViewParameters(minhWalkView);
  const minhWalk = computeLocomotionPose(
    'walk',
    Math.round(t * FPS),
    FPS,
    minhVParams.turnX,
    minhVParams.isBack,
    MINH_PROPS,
    undefined,
    0,
    minhWalkDist
  );

  const minhY =
    t < 3.0
      ? mix(baseMinh.y, MINH_STAND_Y, minhStand) + (minhIsWalking ? minhWalk.bounceY * MINH_STAND_SCALE * 0.4 : 0)
      : mix(MINH_STAND_Y, baseMinh.y, minhSitBack) + (minhIsWalking ? minhWalk.bounceY * MINH_STAND_SCALE * 0.4 : 0);

  // -- 2. Compute Lực's state (Right: sits at 712 <-> stands & steps to 608 for hug) --
  const lucHugX = 608;
  const lucCurX =
    t < 3.0 ? mix(baseLuc.x, lucHugX, lucStepIn) : mix(lucHugX, baseLuc.x, lucStepBack);
  const lucIsStanding = t >= 0.68 && t < 3.96;
  const lucWalkDist =
    t < 3.0 ? (baseLuc.x - lucCurX) / LUC_STAND_SCALE : (lucCurX - lucHugX) / LUC_STAND_SCALE;
  const lucIsWalking = (t >= 0.76 && t < 1.3) || (t >= 3.28 && t < 3.84);
  const lucWalkView: CharacterView = t >= 3.28 && t < 3.84 ? 'three_quarter_right' : 'three_quarter_left';
  const lucVParams = resolveViewParameters(lucWalkView);
  const lucWalk = computeLocomotionPose(
    'walk',
    Math.round(t * FPS),
    FPS,
    lucVParams.turnX,
    lucVParams.isBack,
    LUC_PROPS,
    undefined,
    0.35,
    lucWalkDist
  );

  const lucY =
    t < 3.0
      ? mix(baseLuc.y, LUC_STAND_Y, lucStand) + (lucIsWalking ? lucWalk.bounceY * LUC_STAND_SCALE * 0.4 : 0)
      : mix(LUC_STAND_Y, baseLuc.y, lucSitBack) + (lucIsWalking ? lucWalk.bounceY * LUC_STAND_SCALE * 0.4 : 0);

  // -- 3. Compute Tuấn's state (Center: stands at 495 -> group hug -> steps out behind Lực & exits right) --
  let tuanProps: CastComponentProps;
  const tuanBehindAisle = t >= 3.95;

  if (!tuanBehindAisle) {
    const tuanY = mix(baseTuan.y, TUAN_STAND_Y, tuanStand) + 5 * hugHold;
    const baseStandTuan: CastComponentProps = {
      x: baseTuan.x,
      y: tuanY,
      scale: TUAN_STAND_SCALE,
      view: 'front',
      gesture: tuanStand < 0.45 ? 'sit_low_stool' : 'idle',
      seatDropOverride: tuanStand < 0.45 ? undefined : 0,
      ...ep06Expressions.tuan.grateful_tears,
      headPitchOffset: 4 * hugHold,
      squashYOffset: -0.02 * hugHold,
      mouthParams: NEUTRAL_MOUTH,
      leftHandGesture: 'open',
      handGesture: 'open',
    };

    // Open arms wide (Step 2) -> wrap around Hùng (left) & Lực (right) shoulders (Step 4-6) -> relax (Step 7)
    const restRight: Vec2 = { x: -24, y: 108 };
    const restLeft: Vec2 = { x: 24, y: 108 };
    const openRight: Vec2 = { x: -102, y: 10 };
    const openLeft: Vec2 = { x: 102, y: 10 };
    const wrapRight: Vec2 = { x: -94, y: -16 }; // Reaches Hùng's shoulder at 382
    const wrapLeft: Vec2 = { x: 70, y: -6 }; // Bent elbow so Tuấn's left hand gently touches Lực's cheek

    const rHand =
      hugHold > 0.01
        ? lerpVec(lerpVec(restRight, openRight, tuanOpenArms), wrapRight, hugHold)
        : lerpVec(restRight, openRight, tuanOpenArms);
    const lHand =
      hugHold > 0.01
        ? lerpVec(lerpVec(restLeft, openLeft, tuanOpenArms), wrapLeft, hugHold)
        : lerpVec(restLeft, openLeft, tuanOpenArms);

    tuanProps = {
      ...baseStandTuan,
      rightArmTarget: { ...rHand, elbowBend: 0, elbowPoint: naturalElbowPole(rHand, TUAN_ARM_LEN, 'front', 'right') },
      leftArmTarget: { ...lHand, elbowBend: 0, elbowPoint: naturalElbowPole(lHand, TUAN_ARM_LEN, 'front', 'left') },
      secondary: { scarfSway: 0.1 * Math.sin(t * 4) },
    };
  } else {
    // Step 9: Tuấn turns right, waves goodbye warmly, and walks off screen-right behind Lực & table (495 -> 1125)
    const curX = mix(baseTuan.x, 1125, tuanWalkAway);
    const stepBackDepth = ramp(t, 3.95, 4.45);
    const exitScale = mix(TUAN_STAND_SCALE, 1.14, stepBackDepth);
    const distPx = curX - baseTuan.x;
    const view: CharacterView = 'three_quarter_right';
    const { turnX, isBack } = resolveViewParameters(view);
    const loco = computeLocomotionPose(
      'walk',
      Math.round(t * FPS),
      FPS,
      turnX,
      isBack,
      TUAN_PROPS,
      undefined,
      0,
      distPx / exitScale
    );

    const waveFactor = ramp(t, 4.15, 4.42) * (1 - ramp(t, 5.25, 5.55));
    const waveHand: Vec2 = {
      x: 42 + Math.sin(t * 14) * 14,
      y: -64 + Math.cos(t * 14) * 6,
    };
    const waveElbow = elbowPoleNear(waveHand, TUAN_ARM_LEN, { x: -16, y: 14 });
    const locoRight = loco.pose.rightArmTarget ?? { x: 16, y: 98 };
    const rightHandNow = lerpVec(locoRight, waveHand, waveFactor);
    const rightElbowNow = elbowPoleNear(
      rightHandNow,
      TUAN_ARM_LEN,
      lerpVec(
        naturalElbowPole(locoRight, TUAN_ARM_LEN, 'three_quarter_right', 'right'),
        waveElbow,
        waveFactor
      )
    );

    tuanProps = {
      x: curX,
      y: TUAN_STAND_Y - 38 * stepBackDepth + loco.bounceY * exitScale * 0.5,
      scale: exitScale,
      view,
      gesture: 'idle',
      seatDropOverride: 0,
      ...ep06Expressions.tuan.happy_farewell,
      bodyLeanOffset: 6,
      headTiltOffset: -5 * waveFactor,
      eyeLookX: -0.4 * waveFactor,
      mouthParams: NEUTRAL_MOUTH,
      leftLegTarget: loco.pose.leftLegTarget,
      rightLegTarget: loco.pose.rightLegTarget,
      leftArmTarget: loco.pose.leftArmTarget,
      rightArmTarget:
        waveFactor > 0.02
          ? { ...rightHandNow, elbowBend: 0, elbowPoint: rightElbowNow }
          : loco.pose.rightArmTarget,
      handGesture: (waveFactor > 0.25 ? 'wave' : 'idle') as HandGesture,
      leftHandGesture: 'idle',
      farArmOverFarLeg: false,
      secondary: { scarfSway: -0.58 },
    };
  }

  // -- 4. Finalize Minh & Lực arms for standing embrace & final locked farewell wave --
  const minhRest: Vec2 = { x: 52, y: 72 };
  const minhHugHand: Vec2 = { x: 102, y: -6 };
  const minhFarewell: Vec2 = {
    x: 74 + Math.sin(t * 11) * 10 * farewellWave,
    y: -58 + Math.cos(t * 11) * 5 * farewellWave,
  };
  const minhArm = minhIsWalking
    ? minhWalk.pose.rightArmTarget
    : (() => {
        const h =
          farewellWave > 0.01
            ? lerpVec(minhRest, minhFarewell, farewellWave)
            : lerpVec(minhRest, minhHugHand, hugHold);
        const e = elbowPoleNear(
          h,
          MINH_ARM_LEN,
          farewellWave > 0.3 ? { x: 20, y: 24 } : { x: 12, y: 58 }
        );
        return { ...h, elbowBend: 0, elbowPoint: e };
      })();

  const minhProps: Partial<CastComponentProps> = {
    x: minhCurX,
    y: minhY,
    view: minhIsWalking ? minhWalkView : 'three_quarter_right',
    gesture: minhIsStanding ? 'idle' : 'sit_low_stool',
    seatDropOverride: minhIsStanding ? 0 : undefined,
    ...(farewellWave > 0.2
      ? ep06Expressions.minh.warm_farewell
      : ep06Expressions.minh.sincere_conviction),
    mouthParams: NEUTRAL_MOUTH,
    bodyLeanOffset: 7 * hugHold,
    headTiltOffset: 6 * hugHold,
    leftLegTarget: minhIsWalking ? minhWalk.pose.leftLegTarget : undefined,
    rightLegTarget: minhIsWalking ? minhWalk.pose.rightLegTarget : undefined,
    leftArmTarget: minhIsWalking ? minhWalk.pose.leftArmTarget : baseMinh.leftArmTarget,
    rightArmTarget: minhArm,
    handGesture: (farewellWave > 0.25 ? 'wave' : hugHold > 0.25 ? 'open' : 'idle') as HandGesture,
    secondary: { scarfSway: minhIsWalking ? -0.35 : 0.08 * Math.sin(t * 3.5) },
  };

  const lucRest: Vec2 = { x: -48, y: 66 };
  const lucHugHand: Vec2 = { x: -94, y: -8 };
  const lucFarewell: Vec2 = {
    x: -66 + Math.sin(t * 10 + 0.6) * 9 * farewellWave,
    y: -48 + Math.cos(t * 10 + 0.6) * 5 * farewellWave,
  };
  const lucArm = lucIsWalking
    ? lucWalk.pose.leftArmTarget
    : (() => {
        const h =
          farewellWave > 0.01
            ? lerpVec(lucRest, lucFarewell, farewellWave)
            : lerpVec(lucRest, lucHugHand, hugHold);
        const e = elbowPoleNear(
          h,
          LUC_ARM_LEN,
          farewellWave > 0.3 ? { x: -18, y: 22 } : { x: -10, y: 52 }
        );
        return { ...h, elbowBend: 0, elbowPoint: e };
      })();

  const lucProps: Partial<CastComponentProps> = {
    x: lucCurX,
    y: lucY,
    view: lucIsWalking ? lucWalkView : 'three_quarter_left',
    gesture: lucIsStanding ? 'idle' : 'sit_low_stool',
    seatDropOverride: lucIsStanding ? 0 : undefined,
    ...(farewellWave > 0.2
      ? ep06Expressions.luc.warm_farewell
      : ep06Expressions.luc.warm_encouraging),
    mouthParams: NEUTRAL_MOUTH,
    eyeLookX: -0.54,
    bodyLeanOffset: -7 * hugHold,
    headTiltOffset: -6 * hugHold,
    leftLegTarget: lucIsWalking ? lucWalk.pose.leftLegTarget : undefined,
    rightLegTarget: lucIsWalking ? lucWalk.pose.rightLegTarget : undefined,
    rightArmTarget: lucIsWalking ? lucWalk.pose.rightArmTarget : baseLuc.rightArmTarget,
    leftArmTarget: lucArm,
    leftHandGesture: (farewellWave > 0.25 ? 'wave' : hugHold > 0.25 ? 'open' : 'idle') as HandGesture,
  };

  return {
    shotId: 'S08',
    acting: {
      cast: { tuan: tuanProps, minh: minhProps, luc: lucProps },
      tuanSeatedMode: true,
      tuanGlassSpilled: true,
      tuanBehindSideCast: tuanBehindAisle,
      tuanInFrontOfTable: false,
      hugArmsOverTuan: hugHold > 0.2,
      warmWashOpacity: 0.08 * hugHold + 0.03 * (1 - s08LockProgress),
    },
    activeText: undefined,
    warmBacklightIntensity: 0.85 * hugHold,
    s07Push: 0,
    s08HugPush,
    s08LockProgress,
  };
}

/**
 * Seated head center of Tuấn on his center blue stool (for S07 MCU framing).
 */
export function getTuanSeatedHeadCenter() {
  const base = EP06_CAST_POSES.tuanSeated;
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, base);
  const sockets = getCharacterWorldSockets(appearance, performance, {
    x: base.x,
    y: base.y,
    scale: base.scale,
  });
  return sockets.faceCenter;
}
