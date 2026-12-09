import { Easing, interpolate } from 'remotion';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import type { HandGesture } from '@pinla/character-kit/types';
import { minhDefinition, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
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
  EP06_TUAN_GLASS,
  type Ep06StageActing,
} from './MasterStage';
import { MATCH_ROOM_ANCHORS, type MatchDeteriorationStage } from './MatchRoomSet';
import type { Ep06Timeline } from './timeline';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };

const mix = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const ramp = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : interpolate(t, [start, end], [0, 1], EASE);

const TUAN_ARM_LEN = tuanDefinition.baseAppearance.proportions.armLength;
const MINH_ARM_LEN = minhDefinition.baseAppearance.proportions.armLength;
const MATCH_TUAN_SCALE = 1.34;

export type Scene2ShotId = 'S04_intro' | 'S04a' | 'S04b' | 'S04c' | 'S05';

export interface PreparedScene2 {
  timeline: Ep06Timeline;
  tracks: Map<string, VisemeTrack>;
}

export function prepareScene2(timeline: Ep06Timeline): PreparedScene2 {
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

export interface Scene2Sample {
  shotId: Scene2ShotId;
  mode: 'tea_stall' | 'match_room';
  /** Tea-stall stage acting (when mode === 'tea_stall'). */
  teaStallActing?: Ep06StageActing;
  /** Match-room stage props (when mode === 'match_room'). */
  matchRoom?: {
    stage: MatchDeteriorationStage;
    matchLabel: string;
    matchScore: string;
    tuanProps: CastComponentProps;
    /** 0..1 progress of the single rolling tear in Match 11 (S04c). */
    singleTearProgress: number;
  };
  activeText?: string;
}

export function sampleScene2(timeSec: number, prepared: PreparedScene2): Scene2Sample {
  const { timeline, tracks } = prepared;
  const s04Intro = timeline.shots[3];
  const s04a = timeline.shots[4];
  const s04b = timeline.shots[5];
  const s04c = timeline.shots[6];
  const b04 = timeline.beats[3];
  const b05 = timeline.beats[4];
  const b06 = timeline.beats[5];
  const b07 = timeline.beats[6];
  const b08 = timeline.beats[7];

  const activeBeat = timeline.beats.find((b) => timeSec >= b.startSec && timeSec < b.endSec);
  const track = activeBeat ? tracks.get(activeBeat.id) : undefined;
  const activeMouth = track ? sampleMouth(track, timeSec) : NEUTRAL_MOUTH;
  const activeCoupling = track ? sampleSpeechCoupling(track, timeSec) : undefined;

  const shotId: Scene2ShotId =
    timeSec < s04Intro.endSec
      ? 'S04_intro'
      : timeSec < s04a.endSec
        ? 'S04a'
        : timeSec < s04b.endSec
          ? 'S04b'
          : timeSec < s04c.endSec
            ? 'S04c'
            : 'S05';

  // ---- S04_intro: Minh invites Tuấn to tell his story; Tuấn's smile fades into emotional reflection -----
  if (shotId === 'S04_intro') {
    const minhSpeaking = activeBeat?.id === b04.id;
    const tuanSpeaking = activeBeat?.id === b05.id;
    const reflectFrac = ramp(timeSec, b05.startSec, b05.endSec - 0.15);

    // Minh's warm inviting gesture toward Tuấn (right near arm, low elbow pole tailored to MINH_ARM_LEN)
    const inviteWave =
      ramp(timeSec, b04.startSec + 0.05, b04.startSec + 0.32) *
      (1 - ramp(timeSec, b04.endSec - 0.15, b04.endSec + 0.2));
    const minhRestHand: Vec2 = { x: 52, y: 72 };
    const minhInviteHand: Vec2 = { x: 94, y: 26 };
    const minhHandNow = lerpVec(minhRestHand, minhInviteHand, inviteWave);
    const minhElbowNow = naturalElbowPole(minhHandNow, MINH_ARM_LEN, 'three_quarter_right', 'right');

    const minhProps: Partial<CastComponentProps> = {
      ...(minhSpeaking
        ? ep06Expressions.minh.inviting_warm
        : ep06Expressions.minh.attentive_listening),
      mouthParams: minhSpeaking ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: minhSpeaking ? activeCoupling : undefined,
      rightArmTarget: { ...minhHandNow, elbowBend: 0, elbowPoint: minhElbowNow },
      handGesture: inviteWave > 0.3 ? 'open' : 'idle',
    };

    const lucProps: Partial<CastComponentProps> = {
      ...ep06Expressions.luc.attentive_listening,
      eyeLookX: -0.45,
      eyeLookY: 0.04,
    };

    // Tuấn seated on center blue stool (front view, between Hùng on left and Lực on right);
    // transitions from lingering cheer to serious reflection
    const slowBreath = Math.sin((timeSec - s04Intro.startSec) * 2.4) * 0.012 * reflectFrac;
    const tuanLeftRest = EP06_CAST_POSES.tuanSeated.leftArmTarget ?? { x: 24, y: 78 };
    const tuanRightRest = EP06_CAST_POSES.tuanSeated.rightArmTarget ?? { x: -24, y: 78 };

    const tuanProps: Partial<CastComponentProps> = {
      ...EP06_CAST_POSES.tuanSeated,
      ...(reflectFrac > 0.35
        ? ep06Expressions.tuan.reflective_sad
        : ep06Expressions.tuan.cheerful_order),
      bodyLeanOffset: mix(0, 2, reflectFrac),
      headPitchOffset: mix(-2, 6, reflectFrac),
      eyeLookX: mix(0, -0.18, reflectFrac),
      eyeLookY: mix(-0.04, 0.16, reflectFrac),
      squashYOffset: slowBreath,
      mouthParams: tuanSpeaking ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: tuanSpeaking ? activeCoupling : undefined,
      leftArmTarget: tuanLeftRest,
      rightArmTarget: tuanRightRest,
      leftHandGesture: 'idle',
      handGesture: 'idle',
    };

    return {
      shotId: 'S04_intro',
      mode: 'tea_stall',
      teaStallActing: {
        cast: { minh: minhProps, luc: lucProps, tuan: tuanProps },
        tuanSeatedMode: true,
      },
      activeText: activeBeat?.textVn,
    };
  }

  // ---- S04a: Match 1 — Hope and confidence --------------------------------------------------------------
  if (shotId === 'S04a') {
    const whistleSec = timeline.cues.s04aWhistleSec;
    const dipIn = ramp(timeSec, whistleSec + 0.06, whistleSec + 0.24);
    const recover = ramp(timeSec, b06.startSec - 0.08, b06.startSec + 0.22);
    const briefDip = dipIn * (1 - recover);
    const speaking = activeBeat?.id === b06.id;

    // Anticipation fists -> brief dip -> dismissive optimistic open-hand wave on "Không sao!"
    const leftEager: Vec2 = { x: -72, y: 24 };
    const leftWave: Vec2 = {
      x: -78 + Math.sin((timeSec - b06.startSec) * 8) * 5 * recover,
      y: 2,
    };
    const leftNow = lerpVec(leftEager, leftWave, recover);
    const leftElbow = naturalElbowPole(leftNow, TUAN_ARM_LEN, 'three_quarter_left', 'left');

    const rightEager: Vec2 = { x: -64, y: 34 };
    const rightRelax: Vec2 = { x: -38, y: 74 };
    const rightNow = lerpVec(rightEager, rightRelax, recover);
    const rightElbow = naturalElbowPole(rightNow, TUAN_ARM_LEN, 'three_quarter_left', 'right');

    const tuanProps: CastComponentProps = {
      x: MATCH_ROOM_ANCHORS.sofaSeatX,
      y: MATCH_ROOM_ANCHORS.sofaSeatY - 58,
      scale: MATCH_TUAN_SCALE,
      view: 'three_quarter_left',
      gesture: 'sit_chair',
      ...(briefDip > 0.4
        ? ep06Expressions.tuan.match1_brief_dip
        : ep06Expressions.tuan.match1_hopeful),
      bodyLeanOffset: mix(-11, -3, recover) - 3 * briefDip,
      headPitchOffset: mix(-3, 5, briefDip) - 2 * recover,
      squashYOffset: -0.02 * briefDip + 0.015 * Math.sin(timeSec * 5) * (1 - dipIn),
      mouthParams: speaking ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: speaking ? activeCoupling : undefined,
      leftArmTarget: { ...leftNow, elbowBend: 0, elbowPoint: leftElbow },
      rightArmTarget: { ...rightNow, elbowBend: 0, elbowPoint: rightElbow },
      leftHandGesture: (recover > 0.35 ? 'open' : 'fist') as HandGesture,
      handGesture: (recover > 0.35 ? 'idle' : 'fist') as HandGesture,
      farArmOverFarLeg: false,
      secondary: { scarfSway: 0.14 * Math.sin(timeSec * 4) },
    };

    return {
      shotId: 'S04a',
      mode: 'match_room',
      matchRoom: {
        stage: 1,
        matchLabel: 'TRẬN 1',
        matchScore: 'EVERTON 2–2 MU',
        tuanProps,
        singleTearProgress: 0,
      },
      activeText: activeBeat?.textVn,
    };
  }

  // ---- S04b: Match 5 — Emotional exhaustion -------------------------------------------------------------
  if (shotId === 'S04b') {
    const whistleSec = timeline.cues.s04bWhistleSec;
    const afterWhistle = ramp(timeSec, whistleSec + 0.08, whistleSec + 0.36);
    const speaking = activeBeat?.id === b07.id;

    // One hand supporting forehead/chin (facepalm-adjacent seated exhaustion), other resting heavy on knee
    const leftChinHand: Vec2 = { x: -46, y: -26 };
    const leftSlumpHand: Vec2 = { x: -50, y: -12 };
    const leftNow = lerpVec(leftChinHand, leftSlumpHand, afterWhistle);
    const leftElbow = elbowPoleNear(leftNow, TUAN_ARM_LEN, { x: -16, y: 42 });

    const rightHeavyHand: Vec2 = { x: -34, y: 82 };
    const rightElbow = naturalElbowPole(rightHeavyHand, TUAN_ARM_LEN, 'three_quarter_left', 'right');

    const tuanProps: CastComponentProps = {
      x: MATCH_ROOM_ANCHORS.sofaSeatX,
      y: MATCH_ROOM_ANCHORS.sofaSeatY - 46,
      scale: MATCH_TUAN_SCALE,
      view: 'three_quarter_left',
      gesture: 'sit_chair',
      ...(afterWhistle > 0.45 && !speaking
        ? ep06Expressions.tuan.match5_stressed
        : ep06Expressions.tuan.match5_exhausted),
      bodyLeanOffset: mix(-13, -17, afterWhistle),
      headPitchOffset: mix(7, 12, afterWhistle),
      headTiltOffset: -4,
      squashYOffset: -0.025 * afterWhistle + Math.sin(timeSec * 2) * 0.008,
      mouthParams: speaking ? activeMouth : NEUTRAL_MOUTH,
      speechCoupling: speaking ? activeCoupling : undefined,
      leftArmTarget: { ...leftNow, elbowBend: 0, elbowPoint: leftElbow },
      rightArmTarget: { ...rightHeavyHand, elbowBend: 0, elbowPoint: rightElbow },
      leftHandGesture: 'open',
      handGesture: 'idle',
      farArmOverFarLeg: false,
      secondary: { scarfSway: -0.28 },
    };

    return {
      shotId: 'S04b',
      mode: 'match_room',
      matchRoom: {
        stage: 5,
        matchLabel: 'TRẬN 6',
        matchScore: 'MU 0–3 BOURNEMOUTH',
        tuanProps,
        singleTearProgress: 0,
      },
      activeText: activeBeat?.textVn,
    };
  }

  // ---- S04c: Match 11 — Complete emotional collapse (CRITICAL MONTAGE HIGHLIGHT, silent) ----------------
  if (shotId === 'S04c') {
    const whistleSec = timeline.cues.s04cWhistleSec;
    // Slow single blink shortly after the 3rd whistle
    const blinkCenter = whistleSec + 0.58;
    const blinkDist = Math.abs(timeSec - blinkCenter);
    const slowBlink = blinkDist < 0.22 ? Math.cos((blinkDist / 0.22) * (Math.PI / 2)) : 0;
    const blinkOverride = Math.max(0.38, slowBlink);

    // Single tear rolls gently down cheek after the 3rd whistle
    const singleTearProgress = ramp(timeSec, whistleSec + 0.35, s04c.endSec - 0.15);

    // Collapsed deeply into the sofa backrest, arms hanging lifelessly
    const leftLimb: Vec2 = { x: -8, y: 106 };
    const rightLimb: Vec2 = { x: -24, y: 102 };
    const leftElbow = naturalElbowPole(leftLimb, TUAN_ARM_LEN, 'three_quarter_left', 'left');
    const rightElbow = naturalElbowPole(rightLimb, TUAN_ARM_LEN, 'three_quarter_left', 'right');

    const tuanProps: CastComponentProps = {
      x: MATCH_ROOM_ANCHORS.sofaSeatX + 18,
      y: MATCH_ROOM_ANCHORS.sofaSeatY - 34,
      scale: MATCH_TUAN_SCALE,
      view: 'three_quarter_left',
      gesture: 'sit_chair',
      ...ep06Expressions.tuan.match11_hollow,
      blinkOverride,
      bodyLeanOffset: 17,
      headPitchOffset: 10,
      headTiltOffset: 6,
      squashYOffset: -0.03,
      mouthParams: { ...NEUTRAL_MOUTH, open: 0.14, width: 0.22 },
      leftArmTarget: { ...leftLimb, elbowBend: 0, elbowPoint: leftElbow },
      rightArmTarget: { ...rightLimb, elbowBend: 0, elbowPoint: rightElbow },
      leftHandGesture: 'idle',
      handGesture: 'idle',
      farArmOverFarLeg: false,
      secondary: { scarfSway: 0.35 },
    };

    return {
      shotId: 'S04c',
      mode: 'match_room',
      matchRoom: {
        stage: 11,
        matchLabel: 'TRẬN 11',
        matchScore: 'NEWCASTLE 2–1 MU',
        tuanProps,
        singleTearProgress,
      },
      activeText: undefined,
    };
  }

  // ---- S05: Return to tea stall — Sudden vehicle horn reaction & awkward silence ------------------------
  const hornSec = timeline.cues.s05HornSec;
  const spillSec = timeline.cues.s05SpillSec;
  const speaking = activeBeat?.id === b08.id;

  // Fast startle jump right after the horn -> rapid balance recovery -> awkward freeze
  const jumpUp = ramp(timeSec, hornSec + 0.02, hornSec + 0.14);
  const landDown = ramp(timeSec, hornSec + 0.2, hornSec + 0.52);
  const jumpArc = jumpUp * (1 - landDown);
  const freezePhase = ramp(timeSec, hornSec + 0.52, hornSec + 0.72);
  const isSpilled = timeSec >= spillSec;

  const baseSeated = EP06_CAST_POSES.tuanSeated;
  const tuanY = baseSeated.y - 24 * jumpArc;
  const bodyLeanOffset = mix(0, 4, jumpArc);

  // Involuntary arm fling in FRONT view (center stool): right hand (-X) sweeps across center glass then recoils
  const restLeft: Vec2 = baseSeated.leftArmTarget ?? { x: 24, y: 78 };
  const restRight: Vec2 = baseSeated.rightArmTarget ?? { x: -24, y: 78 };
  const knockProbe: CastComponentProps = {
    ...baseSeated,
    y: tuanY,
    bodyLeanOffset,
  };
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, knockProbe);
  const glassHitRaw = solveWorldArmTarget(
    appearance,
    performance,
    { x: baseSeated.x, y: tuanY, scale: baseSeated.scale },
    'right',
    { x: EP06_TUAN_GLASS.x - 4, y: EP06_TUAN_GLASS.y - 14 },
    naturalElbowBend('front', 'right', 0.45),
    { palmInset: 4 }
  );
  const flingRight: Vec2 = { x: -64, y: -12 };
  const freezeRight: Vec2 = { x: -46, y: 38 };

  const hitPhase = ramp(timeSec, hornSec + 0.03, spillSec);
  const recoilPhase = ramp(timeSec, spillSec, hornSec + 0.34);
  const rightHandNow =
    timeSec < hornSec + 0.02
      ? restRight
      : timeSec < spillSec
        ? lerpVec(restRight, glassHitRaw, hitPhase)
        : timeSec < hornSec + 0.34
          ? lerpVec(glassHitRaw, flingRight, recoilPhase)
          : lerpVec(flingRight, freezeRight, freezePhase);
  const rightElbowNow = naturalElbowPole(rightHandNow, TUAN_ARM_LEN, 'front', 'right');

  const flingLeft: Vec2 = { x: 64, y: -10 };
  const freezeLeft: Vec2 = { x: 46, y: 40 };
  const leftHandNow =
    timeSec < hornSec + 0.02
      ? restLeft
      : timeSec < hornSec + 0.34
        ? lerpVec(restLeft, flingLeft, jumpUp)
        : lerpVec(flingLeft, freezeLeft, freezePhase);
  const leftElbowNow = naturalElbowPole(leftHandNow, TUAN_ARM_LEN, 'front', 'left');

  const tuanExpr =
    timeSec < hornSec + 0.02
      ? ep06Expressions.tuan.horn_setup_worn
      : freezePhase > 0.55
        ? ep06Expressions.tuan.awkward_freeze
        : ep06Expressions.tuan.horn_shock;

  const tuanProps: Partial<CastComponentProps> = {
    ...baseSeated,
    y: tuanY,
    ...tuanExpr,
    eyeLookX: 0,
    bodyLeanOffset,
    squashYOffset: 0.045 * jumpArc - 0.015 * freezePhase,
    mouthParams: speaking
      ? activeMouth
      : jumpArc > 0.35
        ? { ...NEUTRAL_MOUTH, open: 0.58, round: 0.45 }
        : NEUTRAL_MOUTH,
    speechCoupling: speaking ? activeCoupling : undefined,
    leftArmTarget: { ...leftHandNow, elbowBend: 0, elbowPoint: leftElbowNow },
    rightArmTarget: { ...rightHandNow, elbowBend: 0, elbowPoint: rightElbowNow },
    leftHandGesture: (jumpArc > 0.2 || freezePhase > 0.2 ? 'open' : 'idle') as HandGesture,
    handGesture: (jumpArc > 0.2 || freezePhase > 0.2 ? 'open' : 'idle') as HandGesture,
    secondary: {
      scarfSway: jumpArc > 0.05 ? 0.8 * jumpArc : -0.14 * (1 - freezePhase),
      hairSway: 0.5 * jumpArc,
    },
  };

  // Glass jump right at contact before settling spilled
  const spillAge = Math.max(0, timeSec - spillSec);
  const tuanGlassJump =
    isSpilled && spillAge < 0.22 ? Math.sin((spillAge / 0.22) * Math.PI) * 14 : 0;

  // Secondary reactions: distinct, genuinely surprised & concerned (NO suspicious smiles!)
  // Minh (Left, three_quarter_right) looks right toward Tuấn
  const minhReact = ramp(timeSec, hornSec + 0.08, hornSec + 0.24);
  const minhSympathy = ramp(timeSec, hornSec + 0.65, hornSec + 1.0);
  const minhProps: Partial<CastComponentProps> = {
    ...(minhSympathy > 0.4
      ? ep06Expressions.minh.concerned_sympathetic
      : minhReact > 0.4
        ? ep06Expressions.minh.concerned_startled
        : ep06Expressions.minh.attentive_listening),
    eyeLookX: 0.56,
    bodyLeanOffset: -3 * minhReact * (1 - minhSympathy),
  };

  // Lực (Right, three_quarter_left) widens eyes looking left toward Tuấn, glances DOWN at spilled glass, then back
  const lucReact = ramp(timeSec, hornSec + 0.1, hornSec + 0.26);
  const lucLookGlass =
    ramp(timeSec, spillSec + 0.12, spillSec + 0.35) *
    (1 - ramp(timeSec, spillSec + 0.78, spillSec + 1.05));
  const lucSympathy = ramp(timeSec, spillSec + 0.9, spillSec + 1.2);
  const lucProps: Partial<CastComponentProps> = {
    ...(lucSympathy > 0.4
      ? ep06Expressions.luc.concerned_sympathetic
      : lucReact > 0.4
        ? ep06Expressions.luc.concerned_startled
        : ep06Expressions.luc.attentive_listening),
    eyeLookX: mix(-0.52, -0.36, lucLookGlass),
    eyeLookY: mix(0.06, 0.46, lucLookGlass),
    hatTiltOffset: 3 * lucReact * (1 - lucSympathy),
  };

  return {
    shotId: 'S05',
    mode: 'tea_stall',
    teaStallActing: {
      cast: { tuan: tuanProps, minh: minhProps, luc: lucProps },
      tuanSeatedMode: true,
      tuanArmsOverTable: timeSec >= hornSec && timeSec < hornSec + 0.35,
      tuanGlassJump,
      tuanGlassSpilled: isSpilled,
    },
    activeText: activeBeat?.textVn,
  };
}
