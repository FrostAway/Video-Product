import { fromWordTimings, NEUTRAL_MOUTH, sampleMouth } from '@pinla/character-kit/lipsync';
import type { CastComponentProps } from '../../characters/base';
import { evalHandArc, naturalElbowBend, withLowElbowPole } from '../../shared/shots/armIk';
import { atKeyword } from '../../shared/shots/timing';
import { EP05_CAST_POSES } from './MasterStage';
import {
  accent, armBlend, mix, plain, portraitRigs, prepareOpeningActing, sampleOpeningActing, settle,
  type Arm, type EpisodeTiming,
} from './OpeningActing';

/**
 * Scene 3 "Người trong nghề" (S23–S35, b17–b26) acting.
 * Starts from the Scene 2 end pose so the cut from S22 holds, then layers each shot's beat.
 *
 * Hùng sits in `three_quarter_right` (facing SCREEN-RIGHT): his right arm is near, both elbows bend > 0.
 * Tuấn sits in `three_quarter_left` (facing SCREEN-LEFT): both elbows bend < 0.
 * Minh and Lực stay in their approved `front` views.
 */
const { hung, minh, luc, tuan } = EP05_CAST_POSES;
const hungBend = (m: number) => naturalElbowBend(hung.view, 'right', m);

/** Hùng's right-palm targets in his shoulder space. The pocket and chest holds follow EP01 S20. */
export const HUNG_HANDS = {
  ready: { x: 69, y: 42, elbowBend: hungBend(0.55) },
  calm: { x: 74, y: 28, elbowBend: hungBend(0.5) },
  rest: { x: 50, y: 64, elbowBend: hungBend(0.6) },
  pocket: { x: -34, y: 56, elbowBend: hungBend(0.6) },
  chest: { x: 58, y: -14, elbowBend: hungBend(0.6) },
} as const satisfies Record<string, Arm>;

const cuePlan = {
  calm: [17, 'không phải ngại'], trade: [17, 'Tao cũng là người'],
  whichPlan: [18, 'gói nào'], basic: [18, 'Gói cơ bản'], premium: [18, 'gói cao cấp'],
  told: [19, 'Tao đã bảo'], noBuy: [19, 'không mua'],
  ah: [20, 'À'], trial: [20, 'Dùng thử'], free: [20, 'miễn phí'],
  trialOver: [21, 'hết thời gian'], difference: [22, 'khác nhau'],
  penalty: [23, 'penalty'], premiumLine: [23, 'Gói cao cấp là'], goal: [23, 'ghi bàn'],
  liverpool: [24, 'Liverpool'], guess: [25, 'Chắc dùng'], deadpan: [25, 'Hôm nay'],
  upgrade: [26, 'nâng cấp'],
} as const;
type CueName = keyof typeof cuePlan;
export type Scene3Cue = { start: number; end: number };

type Gaze = readonly [number, number];
/** Eye target that settles from one key to the next. Keys are in ascending time order. */
function follow(t: number, keys: readonly (readonly [number, Gaze])[], blend = 0.16): Gaze {
  let value = keys[0][1];
  for (const [at, target] of keys.slice(1)) {
    const f = settle(t, at, at + blend);
    if (f <= 0) break;
    value = [mix(value[0], target[0], f), mix(value[1], target[1], f)];
  }
  return value;
}

export function prepareScene3Acting(timeline: EpisodeTiming) {
  const cues = Object.fromEntries(Object.entries(cuePlan).map(([name, [index, phrase]]) => {
    const beat = timeline.beats[index];
    const target = phrase.split(/\s+/).map(plain);
    const words = timeline.wordsByBeat.get(beat.id) ?? [];
    const i = words.findIndex((_, k) => target.every((token, j) => plain(words[k + j]?.word ?? '') === token));
    const start = i >= 0 ? words[i].startSec : atKeyword(timeline.beats, beat.id, phrase);
    const end = i >= 0 ? words[i + target.length - 1].endSec : start + 0.3;
    return [name, { start, end, aligned: i >= 0 }];
  })) as Record<CueName, Scene3Cue & { aligned: boolean }>;
  const tracks = new Map(timeline.beats.slice(17, 27).flatMap((beat) => {
    const words = (timeline.wordsByBeat.get(beat.id) ?? []).flatMap(({ word, startSec, endSec }) => {
      const start = Math.max(startSec, beat.startSec);
      const end = Math.min(endSec, beat.endSec);
      return end > start ? [{ word, start, end }] : [];
    });
    return words.length ? [[beat.id, fromWordTimings(words, beat.endSec)] as const] : [];
  }));
  // Scene 2 end pose: every Scene 3 layer starts from here.
  const opening = prepareOpeningActing(timeline);
  const base = sampleOpeningActing(timeline.shots[24].endSec - 1e-3, opening).cast;
  const shotStart = (id: string) => timeline.shots.find(({ shot }) => shot.id === id)!.startSec;
  return { timeline, cues, tracks, base, shotStart };
}

export type Scene3Prepared = ReturnType<typeof prepareScene3Acting>;

export type NotebookPhase =
  | { kind: 'pocket' }
  | { kind: 'closed' }
  | { kind: 'opening'; progress: number }
  | { kind: 'open' };

export function sampleScene3Acting(t: number, { timeline, cues, tracks, base, shotStart }: Scene3Prepared) {
  const b = timeline.beats;
  const active = b.slice(17, 27).find(({ startSec, endSec }) => t >= startSec && t < endSec);
  const speech = (speaker: string) => {
    const track = active?.speakerId === speaker ? tracks.get(active.id) : undefined;
    return track ? sampleMouth(track, t) : undefined;
  };
  const blink = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.075);

  // ---- Hùng -----------------------------------------------------------------------------------------
  // S23: small calming pat toward Minh, built from the elbow with the palm-down hand shape.
  const calm = accent(t, b[17].startSec - 0.06, 0.24, Math.max(0.1, cues.trade.start - b[17].startSec - 0.5), 0.3);
  const pat = calm * Math.sin(Math.max(0, t - cues.calm.start) * 2 * Math.PI / 0.42) * settle(t, cues.calm.start, cues.calm.start + 0.1);
  const calmArm: Arm = { ...HUNG_HANDS.calm, y: HUNG_HANDS.calm.y + 4 * pat };
  // S24: the arm settles on the thigh while he straightens.
  const toRest = settle(t, cues.trade.start - 0.12, cues.trade.start + 0.3);
  const straight = settle(t, cues.trade.start - 0.1, cues.trade.start + 0.32);

  // S25: dialogue-free retrieval (EP01 S20 path) and the scaleX opening, then the chest hold.
  const s25 = b[17].endSec;
  const reachEnd = s25 + 0.3;
  const liftEnd = reachEnd + 0.35;
  const openStart = liftEnd + 0.1;
  const openEnd = openStart + 0.4;
  let arm: Arm;
  if (t < s25) {
    arm = armBlend(armBlend(HUNG_HANDS.ready, calmArm, calm), HUNG_HANDS.rest, toRest);
  } else if (t < reachEnd) {
    arm = { ...evalHandArc(HUNG_HANDS.rest, HUNG_HANDS.pocket, (t - s25) / 0.3, { x: 0, y: 14 }), elbowBend: hungBend(0.6) };
  } else if (t < liftEnd) {
    // The arc swings forward and below the shoulder so the elbow branch never flips on the way up.
    arm = { ...evalHandArc(HUNG_HANDS.pocket, HUNG_HANDS.chest, (t - reachEnd) / 0.35, { x: 30, y: 30 }), elbowBend: hungBend(0.6) };
  } else {
    arm = HUNG_HANDS.chest;
  }
  const notebook: NotebookPhase = t < reachEnd ? { kind: 'pocket' } : t < openStart ? { kind: 'closed' }
    : t < openEnd ? { kind: 'opening', progress: settle(t, openStart, openEnd) } : { kind: 'open' };
  const handlingNotebook = t >= s25 && t < openEnd + 0.2;

  // S26 salesman question; S29 realization; S34 checks the plan, then deadpan to Minh.
  const salesman = settle(t, b[18].startSec - 0.15, b[18].startSec + 0.2);
  const whichTilt = accent(t, cues.whichPlan.start - 0.05, 0.15, 0.25, 0.3);
  const idea = accent(t, cues.ah.start - 0.08, 0.12, Math.max(0.2, cues.trial.start - cues.ah.start), 0.3);
  const freeNod = accent(t, cues.free.start, 0.14, 0.12, 0.25);
  const examine = accent(t, b[25].startSec - 0.12, 0.2, Math.max(0.1, cues.deadpan.start - b[25].startSec - 0.25), 0.22);
  const deadpan = settle(t, cues.deadpan.start - 0.1, cues.deadpan.start + 0.12);
  const s34 = shotStart('S34');

  const hungEyes = follow(t, [
    [-1, [0.69, -0.05]],
    [cues.trade.start + 0.25, [0.72, -0.12]],
    [s25, [0.32, 0.5]], // pocket and notebook
    [openEnd, [0.7, -0.08]], // back to Minh
    [b[21].startSec, [0.6, -0.16]], // Lực
    [b[22].startSec, [0.62, 0.05]], // Tuấn
    [b[23].startSec - 0.1, [0.34, 0.5]], // his notebook
    [cues.premiumLine.start, [0.62, 0.05]],
    [s34, [0.62, 0.05]],
    [b[25].startSec - 0.12, [0.34, 0.52]],
    [cues.deadpan.start - 0.1, [0.72, -0.1]], // Minh, not the TV
    [b[26].startSec + 0.1, [0.6, -0.16]],
  ]);
  const hungSmiles = !idea && t < cues.deadpan.start && (t < cues.trade.start || salesman > 0.5);
  const hungEmotion: CastComponentProps['emotion'] = idea > 0.3 ? 'surprised'
    : deadpan > 0.5 ? 'cold_pro' : t >= cues.trade.start && t < b[18].startSec - 0.15 ? 'smug'
    : 'soft_smile';

  const hungCast: CastComponentProps = {
    ...base.hung,
    freezePose: true,
    emotion: hungEmotion,
    rightArmTarget: arm,
    handGesture: calm > 0.3 && t < s25 ? 'typing_palm_down' : t >= reachEnd - 0.05 ? 'hold'
      : t >= s25 ? 'idle' : toRest > 0.5 ? 'idle' : 'plea_open',
    rightHandGripMode: t >= reachEnd - 0.05 ? 'grip_back' : undefined,
    bodyLeanOffset: mix(3.6, -1.5, straight) + 2 * salesman * (1 - examine) - 1 * deadpan,
    headPitchOffset: mix(-1.6, -3.5, straight) + (handlingNotebook ? 4.5 : 0) + 2 * salesman
      - 4 * idea + 2.2 * freeNod + 4 * examine - 2 * deadpan,
    headTiltOffset: 3 * calm * (1 - toRest) + 3 * whichTilt,
    browAsymmetry: 2.5 * calm * (1 - toRest) + 1.6 * straight * (1 - salesman) + 1.2 * whichTilt,
    eyeLookX: hungEyes[0],
    eyeLookY: hungEyes[1],
    mouthParams: speech('hung') ?? (hungSmiles ? undefined : NEUTRAL_MOUTH),
    blinkOverride: Math.max(blink(cues.trade.start - 0.2), blink(openEnd + 0.12)) * 0.9,
  };

  // ---- Minh -----------------------------------------------------------------------------------------
  const lean28 = accent(t, b[19].startSec - 0.12, 0.2, b[19].endSec - b[19].startSec, 0.45);
  const raise = accent(t, cues.told.start + 0.15, 0.18, 0.08, 0.2);
  const flick = accent(t, cues.noBuy.start, 0.12, 0.28, 0.45);
  // Front-view raise and flick: every key carries a low elbow pole (series arm rule) so blends keep the elbow down.
  const minhArmLength = portraitRigs.minh.appearance.proportions.armLength;
  const poled = (arm: Arm) => withLowElbowPole(arm, minhArmLength, 'right');
  const minhRest = poled(base.minh.rightArmTarget!);
  const minhArm = armBlend(armBlend(minhRest, poled({
    x: -60, y: 20, elbowBend: naturalElbowBend(minh.view, 'right', 0.55),
  }), raise), poled({ x: -82, y: 46, elbowBend: naturalElbowBend(minh.view, 'right', 0.5) }), flick);
  const minhEyes = follow(t, [
    [-1, [0.76, 0.1]],
    [b[17].startSec + 0.12, [-0.82, 0.1]], // suspicious at Hùng
    [b[21].startSec + 0.1, [0.75, 0.05]], // Lực
    [b[22].startSec + 0.1, [0.6, 0.35]], // Tuấn
    [b[23].startSec + 0.1, [-0.8, 0.22]], // Hùng and the notebook
    [b[24].startSec + 0.15, [0.6, 0.35]], // glare at Tuấn
    [cues.deadpan.start + 0.2, [-0.82, 0.1]],
    [b[26].startSec + 0.15, [0.75, 0.05]],
  ]);
  const tension = settle(t, b[20].endSec, b[21].startSec + 0.3);
  const breathe = settle(t, b[25].startSec, b[25].startSec + 0.5);
  const minhCast: CastComponentProps = {
    ...base.minh,
    freezePose: true,
    emotion: t >= b[19].startSec - 0.12 && t < b[19].endSec + 0.4 ? 'angry'
      : t >= b[19].endSec + 0.4 ? 'gritted_defiant' : 'suspicious',
    eyeLookX: minhEyes[0],
    eyeLookY: minhEyes[1],
    headPitchOffset: 2 - 4 * lean28 - 1.5 * tension,
    headTiltOffset: -2 * settle(t, b[17].startSec, b[17].startSec + 0.3) * (1 - lean28),
    bodyLeanOffset: (base.minh.bodyLeanOffset ?? 0) + 8 * lean28,
    squashYOffset: 0.012 * breathe * Math.sin((t - b[25].startSec) * 2 * Math.PI / 2.4),
    rightArmTarget: minhArm,
    handGesture: Math.max(raise, flick) > 0.25 ? 'open' : 'idle',
    browAsymmetry: 2 * settle(t, b[17].startSec, b[17].startSec + 0.3) * (1 - lean28),
    mouthParams: speech('minh') ?? NEUTRAL_MOUTH,
    blinkOverride: blink(b[22].endSec + 0.2),
  };

  // ---- Lực ------------------------------------------------------------------------------------------
  // S30: glass stays on the table; curiosity is carried by the face and a small head lift and tilt.
  const curious = accent(t, b[21].startSec - 0.15, 0.22, b[21].endSec - b[21].startSec, 0.4);
  const suggest = accent(t, b[26].startSec - 0.12, 0.22, b[26].endSec - b[26].startSec + 0.55, 0.3);
  const lucEyes = follow(t, [
    [-1, [-0.26, 0.07]],
    [b[17].startSec, [-0.5, 0.12]], // Hùng
    [b[19].startSec + 0.05, [-0.3, 0.02]], // Minh
    [b[20].startSec + 0.05, [-0.5, 0.12]],
    [b[22].startSec + 0.1, [0.35, 0.3]], // Tuấn
    [b[23].startSec + 0.1, [-0.5, 0.15]],
    [b[24].startSec + 0.1, [0.35, 0.3]],
    [b[25].startSec + 0.1, [-0.5, 0.12]],
  ]);
  const lucCast: CastComponentProps = {
    ...base.luc,
    freezePose: true,
    emotion: suggest > 0.2 ? 'soft_smile' : curious > 0.2 ? 'gentle_patient' : 'sleepy_heavy',
    eyeLookX: lucEyes[0],
    eyeLookY: lucEyes[1],
    headPitchOffset: 8 - 4 * curious - 4 * suggest,
    headTiltOffset: 4 * curious + 5 * suggest,
    bodyLeanOffset: (base.luc.bodyLeanOffset ?? 0) + 2 * curious,
    handGesture: 'idle',
    rightArmTarget: luc.rightArmTarget,
    mouthParams: speech('luc') ?? NEUTRAL_MOUTH,
    blinkOverride: Math.max(blink(b[26].endSec + 0.35), blink(b[20].endSec + 0.1)),
  };

  // ---- Tuấn -----------------------------------------------------------------------------------------
  // S31: a hip-pivot lean toward Hùng's notebook; S34: restrained amusement through the punchline.
  const lean31 = settle(t, b[22].startSec - 0.15, b[22].startSec + 0.3) * (1 - settle(t, b[23].endSec, b[23].endSec + 0.5));
  const amused = Math.max(accent(t, b[22].startSec, 0.2, b[22].endSec - b[22].startSec, 0.3),
    accent(t, b[24].startSec, 0.2, b[24].endSec - b[24].startSec, 0.3));
  const holdLaugh = accent(t, cues.deadpan.start + 0.3, 0.2, 1.1, 0.5);
  const tuanEyes = follow(t, [
    [-1, [-0.88, 0.05]],
    [b[19].startSec + 0.05, [-0.6, -0.25]], // Minh
    [b[20].startSec + 0.05, [-0.88, 0.05]],
    [b[21].startSec + 0.1, [-0.45, -0.3]], // Lực
    [b[22].startSec, [-0.86, 0.25]], // Hùng's notebook
    [b[24].startSec, [-0.88, 0.05]],
    [cues.deadpan.start + 0.3, [-0.6, -0.25]], // checks Minh's reaction
    [b[26].startSec + 0.1, [-0.45, -0.3]],
  ]);
  const tuanCast: CastComponentProps = {
    ...base.tuan,
    freezePose: true,
    emotion: amused > 0.2 || holdLaugh > 0.2 ? 'smug' : 'cold_pro',
    eyeLookX: tuanEyes[0],
    eyeLookY: tuanEyes[1],
    bodyLeanOffset: tuan.bodyLeanOffset + 5 * lean31,
    headPitchOffset: 2 * lean31 - 1.2 * amused,
    headTiltOffset: -2.5 * amused - 2 * holdLaugh,
    squashYOffset: -0.008 * holdLaugh * Math.sin((t - cues.deadpan.start) * 18),
    mouthParams: speech('tuan') ?? (holdLaugh > 0.2 ? { ...NEUTRAL_MOUTH, press: 0.7 } : NEUTRAL_MOUTH),
  };

  return {
    cast: { hung: hungCast, minh: minhCast, luc: lucCast, tuan: tuanCast },
    notebook, active, cues,
  };
}
