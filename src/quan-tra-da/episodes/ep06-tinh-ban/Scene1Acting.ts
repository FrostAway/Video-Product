import { Easing, interpolate } from 'remotion';
import { solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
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
import type {
  CharacterPerformance,
  CharacterView,
  HandGesture,
  SecondaryMotion,
} from '@pinla/character-kit/types';
import { tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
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
  EP06_HUG_LANE_GROUND_Y,
  EP06_TABLE_HAND_CONTACTS,
  type Ep06StageActing,
} from './MasterStage';
import type { Ep06Timeline } from './timeline';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };

const mix = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const ramp = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : interpolate(t, [start, end], [0, 1], EASE);

const TUAN_CENTER_SCALE = EP06_CAST_POSES.tuanSeated.scale; // 1.18
const TUAN_PROPORTIONS = tuanDefinition.baseAppearance.proportions;
const TUAN_ARM_LEN = TUAN_PROPORTIONS.armLength;

/**
 * Standing pelvis Y at Tuấn's designated center position (x = 495) behind the foreground low table.
 */
const TUAN_CENTER_STAND_Y =
  EP06_HUG_LANE_GROUND_Y - (TUAN_PROPORTIONS.legLength + 10) * TUAN_CENTER_SCALE;

/**
 * S01 run & deceleration timing (relative to S01 start, in seconds).
 * Tuấn enters from screen-right along the unobstructed counter-side aisle behind Lực,
 * curving cleanly into his center position (x = 495) between Hùng (278) and Lực (712).
 */
export const S01_TIMING = {
  runStartX: 1015,
  stopX: EP06_CAST_POSES.tuanSeated.x, // 495 (center)
  runEndSec: 0.92,
  plantEndSec: 1.24,
  impactSec: 1.24,
} as const;

export interface PreparedScene1 {
  timeline: Ep06Timeline;
  tracks: Map<string, VisemeTrack>;
}

export function prepareScene1(timeline: Ep06Timeline): PreparedScene1 {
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

function lerpLeg(
  a: CharacterPerformance['leftLegTarget'],
  b: CharacterPerformance['leftLegTarget'],
  t: number
): CharacterPerformance['leftLegTarget'] {
  if (!a || !b) return b ?? a;
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    kneeBend: mix(a.kneeBend ?? 0, b.kneeBend ?? 0, t),
    ankleAngle: mix(a.ankleAngle ?? 0, b.ankleAngle ?? 0, t),
  };
}

/**
 * Solves Tuấn's standing planted legs in FRONT view at his center position (x = 495)
 * so both shoes stay solidly grounded on `EP06_HUG_LANE_GROUND_Y` with zero foot sliding.
 */
function solvePlantedCenterLegs(
  baseProps: CastComponentProps,
  stanceHalfWidth = 28,
  kneeBend = 0.14
) {
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, baseProps);
  const cx = baseProps.x ?? S01_TIMING.stopX;
  const scale = baseProps.scale ?? TUAN_CENTER_SCALE;
  const placement = { x: cx, y: baseProps.y ?? TUAN_CENTER_STAND_Y, scale };
  // Front view: CHAR-RIGHT is screen-left (-X), CHAR-LEFT is screen-right (+X)
  const rightLegTarget = solveWorldLegTarget(
    appearance,
    performance,
    placement,
    'right',
    { x: cx - stanceHalfWidth, y: EP06_HUG_LANE_GROUND_Y },
    { kneeBend }
  );
  const leftLegTarget = solveWorldLegTarget(
    appearance,
    performance,
    placement,
    'left',
    { x: cx + stanceHalfWidth, y: EP06_HUG_LANE_GROUND_Y },
    { kneeBend: -kneeBend }
  );
  return { leftLegTarget, rightLegTarget };
}

/**
 * Solves Tuấn's arms planted on the center-back aluminum tabletop (`EP06_TABLE_HAND_CONTACTS`)
 * in FRONT view with outward low elbows (`lowElbowPole`) and strict segment-length clamping
 * so forearms never stretch beyond anatomical proportions.
 */
function solveTablePlantedArms(baseProps: CastComponentProps) {
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, baseProps);
  const placement = {
    x: baseProps.x ?? S01_TIMING.stopX,
    y: baseProps.y ?? TUAN_CENTER_STAND_Y,
    scale: baseProps.scale ?? TUAN_CENTER_SCALE,
  };
  const clampToReach = (raw: { x: number; y: number }) => {
    const maxR = TUAN_ARM_LEN * 0.96;
    const d = Math.hypot(raw.x, raw.y);
    if (d <= maxR || d < 1e-6) return raw;
    const s = maxR / d;
    return { ...raw, x: raw.x * s, y: raw.y * s };
  };
  const leftRaw = clampToReach(
    solveWorldArmTarget(
      appearance,
      performance,
      placement,
      'left',
      EP06_TABLE_HAND_CONTACTS.leftPalm,
      naturalElbowBend('front', 'left', 0.4),
      { palmInset: 5 }
    )
  );
  const rightRaw = clampToReach(
    solveWorldArmTarget(
      appearance,
      performance,
      placement,
      'right',
      EP06_TABLE_HAND_CONTACTS.rightPalm,
      naturalElbowBend('front', 'right', 0.4),
      { palmInset: 5 }
    )
  );
  return {
    leftArmTarget: {
      ...leftRaw,
      elbowBend: 0,
      elbowPoint: naturalElbowPole(leftRaw, TUAN_ARM_LEN, 'front', 'left'),
    },
    rightArmTarget: {
      ...rightRaw,
      elbowBend: 0,
      elbowPoint: naturalElbowPole(rightRaw, TUAN_ARM_LEN, 'front', 'right'),
    },
  };
}

export interface Scene1Sample {
  shotId: 'S01' | 'S02' | 'S03';
  acting: Ep06StageActing;
  activeText?: string;
  /** 0..1 intensity of S02 subjective championship golden-backlight aura. */
  triumphIntensity: number;
  /** 0..1 intensity of S01 braking dust puff. */
  skidDustIntensity: number;
  skidDustX: number;
  /** S02 controlled camera push-in factor (0..1). */
  s02Push: number;
}

export function sampleScene1(timeSec: number, prepared: PreparedScene1): Scene1Sample {
  const { timeline, tracks } = prepared;
  const [s01, s02, s03] = timeline.shots;
  const activeBeat = timeline.beats.find((b) => timeSec >= b.startSec && timeSec < b.endSec);
  const track = activeBeat ? tracks.get(activeBeat.id) : undefined;
  const mouthParams = track ? sampleMouth(track, timeSec) : NEUTRAL_MOUTH;
  const speechCoupling = track ? sampleSpeechCoupling(track, timeSec) : undefined;

  const shotId: 'S01' | 'S02' | 'S03' =
    timeSec < s01.endSec ? 'S01' : timeSec < s02.endSec ? 'S02' : 'S03';

  // ---- S01: Unobstructed running entrance along counter-side aisle -> stop at center (x = 495) ----------
  if (shotId === 'S01') {
    const t = Math.max(0, timeSec - s01.startSec);
    const runFrac = clamp01(t / S01_TIMING.runEndSec);
    const runCurve = 1 - Math.pow(1 - runFrac, 1.5);
    const brakeFrac = ramp(t, S01_TIMING.runEndSec, S01_TIMING.plantEndSec);
    const impactAge = Math.max(0, t - S01_TIMING.impactSec);

    const runX = mix(S01_TIMING.runStartX, S01_TIMING.stopX + 24, runCurve);
    const curX = mix(runX, S01_TIMING.stopX, brakeFrac);
    const distancePx = S01_TIMING.runStartX - curX;

    // Smooth depth transition from slightly deeper aisle behind Lực -> center standing slot
    const curScale = mix(1.12, TUAN_CENTER_SCALE, clamp01(runFrac * 1.15));
    const aisleGroundY = mix(1372, EP06_HUG_LANE_GROUND_Y, clamp01(runFrac * 1.15));
    const baseStandY = aisleGroundY - (TUAN_PROPORTIONS.legLength + 10) * curScale;

    // Turn naturally from three_quarter_left (running) -> front (braking toward Hùng, Lực & table)
    const view: CharacterView = brakeFrac > 0.35 ? 'front' : 'three_quarter_left';
    const { turnX, isBack } = resolveViewParameters('three_quarter_left');
    const loco = computeLocomotionPose(
      'run',
      Math.round(t * FPS),
      FPS,
      turnX,
      isBack,
      TUAN_PROPORTIONS,
      undefined,
      0.15,
      distancePx / curScale
    );

    // Deep knee bend + forward lean when bracing hands onto the low table (keeps shoulders low enough
    // that palms touch the tabletop naturally with balanced 68/68 forearm proportions)
    const brakeDip = Math.sin(brakeFrac * Math.PI) * 14;
    const settleDip =
      impactAge > 0 ? Math.exp(-impactAge * 9) * Math.sin(impactAge * 24) * 4 : 0;
    const curY =
      baseStandY +
      loco.bounceY * curScale * (1 - brakeFrac) +
      brakeDip +
      28 * brakeFrac +
      settleDip;

    const bodyLeanOffset = view === 'front' ? 0 : mix(-13, -4, brakeFrac);

    const isPostImpact = t >= S01_TIMING.impactSec - 0.08;
    const tuanExpr = isPostImpact
      ? ep06Expressions.tuan.overwhelmed_arrival
      : ep06Expressions.tuan.running_joy;

    const scarfSway =
      brakeFrac < 1
        ? mix(0.88 + Math.sin(t * 22) * 0.12, -0.82, brakeFrac)
        : -0.82 * Math.exp(-impactAge * 4.5) * Math.cos(impactAge * 13);

    const secondary: SecondaryMotion = {
      scarfSway: Math.max(-1, Math.min(1, scarfSway)),
      hairSway: Math.max(-1, Math.min(1, scarfSway * 0.5)),
    };

    const baseTuan: CastComponentProps = {
      x: curX,
      y: curY,
      scale: curScale,
      view,
      gesture: 'idle',
      seatDropOverride: 0,
      bodyLeanOffset,
      squashYOffset:
        -0.055 * brakeFrac +
        (impactAge > 0 ? -0.02 * Math.exp(-impactAge * 10) * Math.cos(impactAge * 26) : 0),
      ...tuanExpr,
      headPitchOffset: mix(0, 7, brakeFrac),
      eyeLookX: view === 'front' ? 0 : -0.45,
      mouthParams,
      speechCoupling,
      secondary,
      farArmOverFarLeg: false,
      handGesture: brakeFrac > 0.35 ? 'open' : 'fist',
      leftHandGesture: brakeFrac > 0.35 ? 'open' : 'fist',
    };

    const plantedLegs = solvePlantedCenterLegs(baseTuan, 34, 0.42);
    const plantedArms = solveTablePlantedArms(baseTuan);

    const armReach = ramp(t, S01_TIMING.runEndSec - 0.06, S01_TIMING.plantEndSec);
    const blendArm = (
      fromArm: CharacterPerformance['leftArmTarget'],
      toArm: CharacterPerformance['leftArmTarget'],
      side: 'left' | 'right'
    ) => {
      if (!fromArm || !toArm) return toArm ?? fromArm;
      const runElbow = naturalElbowPole(fromArm, TUAN_ARM_LEN, 'three_quarter_left', side);
      if (armReach <= 0.001) {
        return { ...fromArm, elbowBend: 0, elbowPoint: runElbow };
      }
      const hand = lerpVec(fromArm, toArm, armReach);
      const targetElbow = toArm.elbowPoint ?? naturalElbowPole(hand, TUAN_ARM_LEN, 'front', side);
      const guide = lerpVec(runElbow, targetElbow, armReach);
      return {
        ...hand,
        elbowBend: 0,
        elbowPoint: elbowPoleNear(hand, TUAN_ARM_LEN, guide),
      };
    };

    const tuanFinal: CastComponentProps = {
      ...baseTuan,
      leftLegTarget: lerpLeg(loco.pose.leftLegTarget, plantedLegs.leftLegTarget, brakeFrac),
      rightLegTarget: lerpLeg(loco.pose.rightLegTarget, plantedLegs.rightLegTarget, brakeFrac),
      leftArmTarget: blendArm(loco.pose.leftArmTarget, plantedArms.leftArmTarget, 'left'),
      rightArmTarget: blendArm(loco.pose.rightArmTarget, plantedArms.rightArmTarget, 'right'),
    };

    const tableJolt =
      impactAge > 0 && impactAge < 0.4
        ? {
            x: Math.exp(-impactAge * 14) * Math.sin(impactAge * 55) * 2.5,
            y: Math.exp(-impactAge * 11) * Math.sin(impactAge * 42) * 4.5,
          }
        : undefined;
    const glassJump =
      impactAge > 0 && impactAge < 0.5
        ? Math.max(0, Math.exp(-impactAge * 7.5) * Math.abs(Math.sin(impactAge * 18)) * 18)
        : 0;
    const glassTilt =
      impactAge > 0 && impactAge < 0.5
        ? Math.exp(-impactAge * 7) * Math.sin(impactAge * 26) * 7
        : 0;

    // Brief natural startled reactions from Hùng (left) & Lực (right) looking inward at center Tuấn
    const reactIn = ramp(t, S01_TIMING.impactSec - 0.14, S01_TIMING.impactSec + 0.08);
    const reactSettle = ramp(t, S01_TIMING.impactSec + 0.55, S01_TIMING.impactSec + 1.05);
    const reactPeak = reactIn * (1 - reactSettle);

    const minhProps: Partial<CastComponentProps> = {
      ...(reactPeak > 0.35
        ? ep06Expressions.minh.startled_arrival
        : reactSettle > 0.3
          ? ep06Expressions.minh.amused_watching
          : ep06Expressions.minh.chill_idle),
      eyeLookX: 0.56,
      bodyLeanOffset: -4 * reactPeak,
      headPitchOffset: -4 * reactPeak,
    };

    const lucProps: Partial<CastComponentProps> = {
      ...(reactPeak > 0.35
        ? ep06Expressions.luc.startled_arrival
        : reactSettle > 0.3
          ? ep06Expressions.luc.curious_watching
          : ep06Expressions.luc.sleepy_idle),
      eyeLookX: -0.54,
      bodyLeanOffset: 4 * reactPeak,
      hatTiltOffset: 4 * reactPeak,
    };

    const skidDustIntensity =
      t >= S01_TIMING.runEndSec && t <= S01_TIMING.plantEndSec + 0.3
        ? Math.sin(clamp01((t - S01_TIMING.runEndSec) / 0.62) * Math.PI)
        : 0;

    return {
      shotId: 'S01',
      acting: {
        cast: { tuan: tuanFinal, minh: minhProps, luc: lucProps },
        tableJolt,
        glassJump,
        glassTilt,
        // Render behind Lực while passing along the counter-side aisle (x > 625)
        tuanBehindSideCast: curX > 625,
        tuanArmsOverTable: armReach > 0.65,
      },
      activeText: activeBeat?.textVn,
      triumphIntensity: 0,
      skidDustIntensity,
      skidDustX: curX + 18,
      s02Push: 0,
    };
  }

  // ---- S02: Championship-level celebration standing at center (x = 495, view = 'front') -----------------
  if (shotId === 'S02') {
    const { s02Finally, s02FeelVictory, s02Victory } = timeline.cues;
    const tFromStart = timeSec - s02.startSec;

    const buildUp = ramp(timeSec, s02Finally - 0.12, s02FeelVictory);
    const triumphRise = ramp(timeSec, s02FeelVictory, s02Victory + 0.14);
    const triumphSettle = ramp(timeSec, s02.endSec - 0.28, s02.endSec - 0.04);
    const triumphIntensity = triumphRise * (1 - triumphSettle);

    const peakAge = Math.max(0, timeSec - (s02Victory + 0.12));
    const peakRebound =
      triumphRise > 0.85 ? Math.exp(-peakAge * 6) * Math.sin(peakAge * 16) * 0.025 : 0;
    const breathlessHeave = (1 - buildUp) * Math.sin(tFromStart * 9) * 0.014;

    const standX = S01_TIMING.stopX;
    // Rise smoothly from S01's knee-bent table brace (+28 px) up to upright championship triumph (-4 px)
    const riseOutOfBrace = Math.max(buildUp, triumphRise);
    const standY = TUAN_CENTER_STAND_Y + mix(28, 4, buildUp) + mix(0, -8, triumphRise);

    const tuanExpr =
      triumphRise > 0.5
        ? ep06Expressions.tuan.championship_triumph
        : buildUp > 0.45
          ? ep06Expressions.tuan.building_joy
          : ep06Expressions.tuan.breathless_weight;

    const headPitchOffset = mix(7, -2, buildUp) + mix(0, -11, triumphRise) + 4 * triumphSettle;
    const scarfSway =
      Math.sin(tFromStart * 4) * 0.12 +
      triumphRise * (0.65 * Math.exp(-peakAge * 3.2) * Math.cos(peakAge * 9) + 0.2);

    const baseTuan: CastComponentProps = {
      x: standX,
      y: standY,
      scale: TUAN_CENTER_SCALE,
      view: 'front',
      gesture: 'idle',
      seatDropOverride: 0,
      bodyLeanOffset: 0,
      squashYOffset:
        -0.055 * (1 - riseOutOfBrace) +
        breathlessHeave +
        0.032 * triumphRise +
        peakRebound,
      ...tuanExpr,
      eyeLookX: 0,
      headPitchOffset,
      mouthParams,
      speechCoupling,
      secondary: {
        scarfSway: Math.max(-1, Math.min(1, scarfSway)),
        hairSway: Math.max(-1, Math.min(1, scarfSway * 0.5)),
      },
      handGesture: buildUp > 0.25 ? 'fist' : 'open',
      leftHandGesture: buildUp > 0.25 ? 'fist' : 'open',
    };

    const plantedLegs = solvePlantedCenterLegs(
      baseTuan,
      mix(34, 28, riseOutOfBrace),
      mix(0.42, 0.08, triumphRise)
    );
    const tableArms = solveTablePlantedArms(baseTuan);

    // Front-view symmetric anticipation coil (fists braced outward by ribs, elbows below shoulders & flared outward)
    // -> wide heroic V-shaped championship fist-pump
    const leftCoilHand: Vec2 = { x: 36, y: 64 };
    const rightCoilHand: Vec2 = { x: -36, y: 64 };
    const leftCoilElbow = naturalElbowPole(leftCoilHand, TUAN_ARM_LEN, 'front', 'left');
    const rightCoilElbow = naturalElbowPole(rightCoilHand, TUAN_ARM_LEN, 'front', 'right');

    const leftVictoryHand: Vec2 = { x: 74, y: -112 };
    const rightVictoryHand: Vec2 = { x: -74, y: -112 };
    const leftVictoryElbow = naturalElbowPole(leftVictoryHand, TUAN_ARM_LEN, 'front', 'left');
    const rightVictoryElbow = naturalElbowPole(rightVictoryHand, TUAN_ARM_LEN, 'front', 'right');

    const interpArm = (
      startHand: Vec2,
      startElbow: Vec2,
      midHand: Vec2,
      midElbow: Vec2,
      endHand: Vec2,
      endElbow: Vec2
    ) => {
      const hand =
        triumphRise > 0
          ? lerpVec(midHand, endHand, triumphRise)
          : lerpVec(startHand, midHand, buildUp);
      const guide =
        triumphRise > 0
          ? lerpVec(midElbow, endElbow, triumphRise)
          : lerpVec(startElbow, midElbow, buildUp);
      return {
        ...hand,
        elbowBend: 0,
        elbowPoint: elbowPoleNear(hand, TUAN_ARM_LEN, guide),
      };
    };

    const tuanFinal: CastComponentProps = {
      ...baseTuan,
      ...plantedLegs,
      leftArmTarget: interpArm(
        tableArms.leftArmTarget,
        tableArms.leftArmTarget.elbowPoint,
        leftCoilHand,
        leftCoilElbow,
        leftVictoryHand,
        leftVictoryElbow
      ),
      rightArmTarget: interpArm(
        tableArms.rightArmTarget,
        tableArms.rightArmTarget.elbowPoint,
        rightCoilHand,
        rightCoilElbow,
        rightVictoryHand,
        rightVictoryElbow
      ),
    };

    return {
      shotId: 'S02',
      acting: {
        cast: {
          tuan: tuanFinal,
          minh: { ...ep06Expressions.minh.amused_watching, eyeLookX: 0.56 },
          luc: { ...ep06Expressions.luc.curious_watching, eyeLookX: -0.54 },
        },
        tuanArmsOverTable: buildUp < 0.25,
      },
      activeText: activeBeat?.textVn,
      triumphIntensity,
      skidDustIntensity: 0,
      skidDustX: standX,
      s02Push: triumphRise * (1 - 0.35 * triumphSettle),
    };
  }

  // ---- S03: Order 3 glasses from Chú Bảy -> naturally sit down onto center blue stool (x = 495) ---------
  const b03 = timeline.beats[2];
  const tS03 = timeSec - s03.startSec;
  const { s03ThreeGlasses } = timeline.cues;
  const raiseOrderArm = ramp(tS03, 0.12, 0.4);
  const lowerOrderArm = ramp(timeSec, b03.endSec - 0.14, b03.endSec + 0.06);
  const orderWave = raiseOrderArm * (1 - lowerOrderArm);

  // Natural standing-to-sitting transition strictly AFTER Tuấn finishes ordering three glasses
  const sitProgress = ramp(timeSec, b03.endSec - 0.05, s03.endSec - 0.02);
  const sitCushionBounce =
    sitProgress > 0.85 ? Math.sin(((sitProgress - 0.85) / 0.15) * Math.PI) * -0.022 : 0;

  const seatedPose = EP06_CAST_POSES.tuanSeated;
  const standX = S01_TIMING.stopX;
  const curY = mix(TUAN_CENTER_STAND_Y, seatedPose.y, sitProgress);
  // Turn upper body slightly right toward Chú Bảy (x = 615) while ordering, then square to front when sitting
  const orderView: CharacterView = sitProgress < 0.35 && tS03 > 0.08 ? 'three_quarter_right' : 'front';

  // Ordering gesture: raised open hand toward Chú Bảy, then lowers smoothly onto knees as Tuấn sits down.
  // Rest coordinates adapt to view so resting arms never flip elbows forward in turned view.
  const standLeftRest: Vec2 =
    orderView === 'three_quarter_right' ? { x: 14, y: 112 } : { x: 24, y: 108 };
  const standRightRest: Vec2 =
    orderView === 'three_quarter_right' ? { x: 6, y: 110 } : { x: -24, y: 108 };
  const orderLeftHand: Vec2 = {
    x: 68 + Math.sin(tS03 * 7) * 4 * orderWave,
    y: -26 + Math.cos(tS03 * 7) * 3 * orderWave,
  };

  const seatedLeft = seatedPose.leftArmTarget ?? { x: 24, y: 78 };
  const seatedRight = seatedPose.rightArmTarget ?? { x: -24, y: 78 };

  const leftHandNow =
    sitProgress > 0.01
      ? lerpVec(lerpVec(standLeftRest, orderLeftHand, orderWave), seatedLeft, sitProgress)
      : lerpVec(standLeftRest, orderLeftHand, orderWave);
  const rightHandNow = lerpVec(standRightRest, seatedRight, sitProgress);

  const leftElbowNow = naturalElbowPole(leftHandNow, TUAN_ARM_LEN, orderView, 'left');
  const rightElbowNow = naturalElbowPole(rightHandNow, TUAN_ARM_LEN, orderView, 'right');

  const isSeatedNow = sitProgress >= 0.5;
  const baseTuan: CastComponentProps = {
    x: standX,
    y: curY,
    scale: TUAN_CENTER_SCALE,
    view: orderView,
    gesture: isSeatedNow ? 'sit_low_stool' : 'idle',
    seatDropOverride: isSeatedNow ? undefined : 0,
    ...ep06Expressions.tuan.cheerful_order,
    headPitchOffset: mix(-6, -2, sitProgress),
    eyeLookX: mix(0.42, 0, sitProgress),
    eyeLookY: mix(-0.34, 0, sitProgress),
    squashYOffset: sitCushionBounce,
    mouthParams,
    speechCoupling,
    secondary: { scarfSway: Math.sin(tS03 * 3.5) * 0.1 * (1 - sitProgress) },
    leftArmTarget: { ...leftHandNow, elbowBend: 0, elbowPoint: leftElbowNow },
    rightArmTarget: { ...rightHandNow, elbowBend: 0, elbowPoint: rightElbowNow },
    leftHandGesture: (orderWave > 0.3 ? 'open' : 'idle') as HandGesture,
    handGesture: 'idle',
  };

  // Keep feet planted while standing; let kit's `sit_low_stool` leg pose take over once seated
  const plantedLegs = !isSeatedNow ? solvePlantedCenterLegs(baseTuan, 28, mix(0.12, 0.32, sitProgress * 2)) : {};

  // Chú Bảy acknowledges the order with a subtle nod after "ba cốc" (no spoken dialogue)
  const ackIn = ramp(timeSec, s03ThreeGlasses - 0.05, s03ThreeGlasses + 0.25);
  const ackOut = ramp(timeSec, s03ThreeGlasses + 0.35, s03ThreeGlasses + 0.72);
  const nod = ackIn * (1 - 0.65 * ackOut);

  const chuBayProps: Partial<CastComponentProps> = {
    ...ep06Expressions.chu_bay.deadpan_idle,
    headPitchOffset: 9 * nod,
    eyeLookX: -0.22 * ackIn,
    eyeLookY: 0.28 * ackIn,
  };

  return {
    shotId: 'S03',
    acting: {
      cast: {
        tuan: { ...baseTuan, ...plantedLegs },
        chu_bay: chuBayProps,
        minh: { ...ep06Expressions.minh.amused_watching, eyeLookX: 0.52, eyeLookY: -0.15 * ackIn },
        luc: { ...ep06Expressions.luc.curious_watching, eyeLookX: -0.48, eyeLookY: -0.15 * ackIn },
      },
      tuanArmsOverTable: false,
    },
    activeText: activeBeat?.textVn,
    triumphIntensity: 0,
    skidDustIntensity: 0,
    skidDustX: standX,
    s02Push: 0,
  };
}

/**
 * Helper to read Tuấn's standing head center at his center position (x = 495) for S02/S03 framing.
 */
export function getTuanStandingHeadCenter() {
  const probe: CastComponentProps = {
    x: S01_TIMING.stopX,
    y: TUAN_CENTER_STAND_Y,
    scale: TUAN_CENTER_SCALE,
    view: 'front',
    gesture: 'idle',
    seatDropOverride: 0,
  };
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, probe);
  const rig = computeCharacterRig(appearance, performance);
  return {
    x: S01_TIMING.stopX + rig.headCenter.x * TUAN_CENTER_SCALE,
    y: TUAN_CENTER_STAND_Y + rig.headCenter.y * TUAN_CENTER_SCALE,
    headRadius: appearance.proportions.headRadius * TUAN_CENTER_SCALE,
  };
}
