import { Easing, interpolate } from 'remotion';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import type { HandGesture } from '@pinla/character-kit/types';
import { lucDefinition, minhDefinition } from '../../characters';
import type { CastComponentProps } from '../../characters/base';
import { clamp01, elbowPoleNear, naturalElbowPole, type Vec2 } from '../../shared/shots/armIk';
import { ep06Expressions } from './appearance';
import { EP06_CAST_POSES, type Ep06StageActing } from './MasterStage';
import type { Ep06Timeline } from './timeline';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };
const SNAP = { ...CLAMP, easing: Easing.out(Easing.cubic) };

const mix = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const ramp = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : interpolate(t, [start, end], [0, 1], EASE);
const snapRamp = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : interpolate(t, [start, end], [0, 1], SNAP);

const MINH_ARM_LEN = minhDefinition.baseAppearance.proportions.armLength;
const LUC_ARM_LEN = lucDefinition.baseAppearance.proportions.armLength;

export type Scene4ShotId = 'S09' | 'S10';

export interface PreparedScene4 {
  timeline: Ep06Timeline;
  tracks: Map<string, VisemeTrack>;
}

export function prepareScene4(timeline: Ep06Timeline): PreparedScene4 {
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

export interface Scene4Sample {
  shotId: Scene4ShotId;
  acting: Ep06StageActing;
  activeText?: string;
  /** Subtle controlled camera push-in (0..1) during Hùng's final line in S10. */
  s10Push: number;
}

export function sampleScene4(timeSec: number, prepared: PreparedScene4): Scene4Sample {
  const { timeline, tracks } = prepared;
  const s09 = timeline.shots[11];
  const s10 = timeline.shots[12];
  const b13 = timeline.beats[12]; // Hùng: "Ơn giời! Cuối cùng cũng thắng được một trận!"
  const b14 = timeline.beats[13]; // Lực: "Tao chỉ mong MU mùa này trụ hạng thành công."
  const b15 = timeline.beats[14]; // Hùng: "Ừ! Cả giải trông chờ vào cái kho điểm đấy!"

  const activeBeat = timeline.beats.find((b) => timeSec >= b.startSec && timeSec < b.endSec);
  const track = activeBeat ? tracks.get(activeBeat.id) : undefined;
  const activeMouth = track ? sampleMouth(track, timeSec) : NEUTRAL_MOUTH;
  const activeCoupling = track ? sampleSpeechCoupling(track, timeSec) : undefined;

  const shotId: Scene4ShotId = timeSec < s09.endSec ? 'S09' : 'S10';

  const baseMinh = EP06_CAST_POSES.minh;
  const baseLuc = EP06_CAST_POSES.luc;

  // Keep Tuấn completely off-frame throughout Scene 4
  const offscreenTuan: Partial<CastComponentProps> = {
    x: 1450,
    y: EP06_CAST_POSES.tuanSeated.y,
    gesture: 'idle',
    seatDropOverride: 0,
    mouthParams: NEUTRAL_MOUTH,
  };

  // ---- S09: Synchronized emotional reversal (same locked camera as end of S08!) -------------------------
  if (shotId === 'S09') {
    const dropSec = timeline.cues.s09DropSec;
    // Sudden synchronized drop over 0.18s after the 0.40s frozen smile/wave hold
    const drop = snapRamp(timeSec, dropSec, dropSec + 0.18);
    const sighExhale =
      ramp(timeSec, dropSec + 0.08, dropSec + 0.35) *
      (1 - ramp(timeSec, b13.startSec - 0.12, b13.startSec + 0.15));
    const minhSpeaking = activeBeat?.id === b13.id;

    // Minh: farewell wave -> sudden heavy drop onto lap/knee, slight balanced lean back on stool
    const minhWaveHand: Vec2 = { x: 74, y: -58 };
    const minhDropHand: Vec2 = { x: 52, y: 78 };
    const minhHandNow = lerpVec(minhWaveHand, minhDropHand, drop);
    const minhElbowNow = elbowPoleNear(
      minhHandNow,
      MINH_ARM_LEN,
      lerpVec({ x: 20, y: 24 }, { x: -4, y: 54 }, drop)
    );

    const minhProps: Partial<CastComponentProps> = {
      ...(drop < 0.25
        ? ep06Expressions.minh.warm_farewell
        : minhSpeaking
          ? ep06Expressions.minh.deadpan_serious
          : ep06Expressions.minh.relief_sigh),
      bodyLeanOffset: mix(0, -6.5, drop),
      headPitchOffset:
        drop < 0.25 ? -2 : mix(-8, 1, minhSpeaking ? 1 : 0) - 2 * sighExhale,
      squashYOffset: -0.028 * drop - 0.015 * sighExhale,
      mouthParams: minhSpeaking
        ? activeMouth
        : drop >= 0.25
          ? { ...NEUTRAL_MOUTH, open: 0.32 * Math.max(0.25, sighExhale), round: 0.5 }
          : NEUTRAL_MOUTH,
      speechCoupling: minhSpeaking ? activeCoupling : undefined,
      rightArmTarget: { ...minhHandNow, elbowBend: 0, elbowPoint: minhElbowNow },
      handGesture: (drop < 0.25 ? 'wave' : 'idle') as HandGesture,
    };

    // Lực (Right, three_quarter_left): IDENTICAL synchronized timing on the drop ->
    // near (left) arm drops heavily to lap, shoulders relax, head tilts back, balanced slump on stool
    const lucWaveHand: Vec2 = { x: -66, y: -48 };
    const lucDropHand: Vec2 = { x: -48, y: 66 };
    const lucHandNow = lerpVec(lucWaveHand, lucDropHand, drop);
    const lucElbowNow = elbowPoleNear(
      lucHandNow,
      LUC_ARM_LEN,
      lerpVec({ x: -18, y: 22 }, { x: 4, y: 48 }, drop)
    );

    const lucProps: Partial<CastComponentProps> = {
      ...(drop < 0.25
        ? ep06Expressions.luc.warm_farewell
        : ep06Expressions.luc.relief_sigh),
      eyeLookX: drop < 0.25 ? -0.54 : -0.15,
      // Slight backward slump in three_quarter_left (positive lean tilts back cleanly on stool)
      bodyLeanOffset: mix(0, 6.5, drop),
      headPitchOffset: drop < 0.25 ? -2 : -7 - 2 * sighExhale,
      squashYOffset: -0.028 * drop - 0.015 * sighExhale,
      mouthParams:
        drop >= 0.25
          ? { ...NEUTRAL_MOUTH, open: 0.28 * Math.max(0.2, sighExhale), round: 0.48 }
          : NEUTRAL_MOUTH,
      leftArmTarget: { ...lucHandNow, elbowBend: 0, elbowPoint: lucElbowNow },
      leftHandGesture: (drop < 0.25 ? 'wave' : 'idle') as HandGesture,
    };

    return {
      shotId: 'S09',
      acting: {
        cast: { minh: minhProps, luc: lucProps, tuan: offscreenTuan },
        tuanSeatedMode: true,
        tuanGlassSpilled: true,
      },
      activeText: activeBeat?.textVn,
      s10Push: 0,
    };
  }

  // ---- S10: Reveal the real motivation (Medium two-shot + subtle push-in on Minh's final line) ----------
  const lucSpeaking = activeBeat?.id === b14.id;
  const minhSpeaking = activeBeat?.id === b15.id;
  const s10Push = ramp(timeSec, b15.startSec, s10.endSec - 0.04);

  // Lực (Right, three_quarter_left) clasps both hands together in front of chest, looking upward earnestly
  const claspFrac = ramp(timeSec, b14.startSec, b14.startSec + 0.35);
  const lucLeftRest: Vec2 = { x: -48, y: 66 };
  const lucRightRest: Vec2 = baseLuc.rightArmTarget ?? { x: -34, y: 72 };
  const lucLeftClasp: Vec2 = { x: -44, y: 24 };
  const lucRightClasp: Vec2 = { x: -50, y: 22 };
  const lNow = lerpVec(lucLeftRest, lucLeftClasp, claspFrac);
  const rNow = lerpVec(lucRightRest, lucRightClasp, claspFrac);

  const lucProps: Partial<CastComponentProps> = {
    ...ep06Expressions.luc.praying_concerned,
    eyeLookX: -0.32,
    eyeLookY: -0.38,
    bodyLeanOffset: -2 * claspFrac,
    mouthParams: lucSpeaking ? activeMouth : NEUTRAL_MOUTH,
    speechCoupling: lucSpeaking ? activeCoupling : undefined,
    leftArmTarget: {
      ...lNow,
      elbowBend: 0,
      elbowPoint: naturalElbowPole(lNow, LUC_ARM_LEN, 'three_quarter_left', 'left'),
    },
    rightArmTarget: {
      ...rNow,
      elbowBend: 0,
      elbowPoint: naturalElbowPole(rNow, LUC_ARM_LEN, 'three_quarter_left', 'right'),
    },
    leftHandGesture: (claspFrac > 0.35 ? 'open' : 'idle') as HandGesture,
    handGesture: (claspFrac > 0.35 ? 'open' : 'idle') as HandGesture,
  };

  // Minh nods slowly with completely serious deadpan expression (NO smirk, NO laughter)
  const nod1 =
    ramp(timeSec, b15.startSec, b15.startSec + 0.25) *
    (1 - ramp(timeSec, b15.startSec + 0.35, b15.startSec + 0.65));
  const nod2 =
    ramp(timeSec, timeline.cues.s10KhoDiemSec - 0.15, timeline.cues.s10KhoDiemSec + 0.18) *
    (1 - ramp(timeSec, timeline.cues.s10KhoDiemSec + 0.25, s10.endSec));
  const slowNod = Math.max(nod1, nod2);

  const minhProps: Partial<CastComponentProps> = {
    ...ep06Expressions.minh.deadpan_serious,
    bodyLeanOffset: -3,
    headPitchOffset: 1 + 8 * slowNod,
    eyeLookX: 0.48,
    eyeLookY: 0.02,
    mouthParams: minhSpeaking ? activeMouth : NEUTRAL_MOUTH,
    speechCoupling: minhSpeaking ? activeCoupling : undefined,
    rightArmTarget: baseMinh.rightArmTarget,
    handGesture: 'idle',
  };

  return {
    shotId: 'S10',
    acting: {
      cast: { minh: minhProps, luc: lucProps, tuan: offscreenTuan },
      tuanSeatedMode: true,
      tuanGlassSpilled: true,
    },
    activeText: activeBeat?.textVn,
    s10Push,
  };
}
