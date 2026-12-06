import { fromWordTimings, NEUTRAL_MOUTH, sampleMouth } from '@pinla/character-kit/lipsync';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { HEAD_TURNAROUND_GUIDES } from '@pinla/character-kit/rigMath';
import { lucDefinition, lucOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { evalHandArc, naturalElbowBend, withLowElbowPole } from '../../shared/shots/armIk';
import { atKeyword } from '../../shared/shots/timing';
import { luc_ep05_outfit } from './appearance';
import { EP05_CAST_POSES, EP05_GLASSES } from './MasterStage';
import { accent, armBlend, mix, plain, portraitRigs, settle, type Arm, type EpisodeTiming } from './OpeningActing';
import { prepareScene3Acting, sampleScene3Acting } from './Scene3Acting';
import type { WarrantyScreenState } from './Props';

/**
 * Scene 4 "Tổng đài bảo hành" (S36–S47, b27–b34) acting.
 * Starts from the Scene 3 end pose. Hùng faces SCREEN-RIGHT (both elbows bend > 0); Minh and Lực stay front;
 * Tuấn faces SCREEN-LEFT. Operator lines (b30, b32) and Minh's inner voice (b33) drive no mouth.
 */
const { hung, minh, luc, tuan } = EP05_CAST_POSES;
const hungBend = (m: number) => naturalElbowBend(hung.view, 'right', m);
const LUC_GLASS = EP05_GLASSES.find(({ id }) => id === 'luc')!;
const MINH_ARM = portraitRigs.minh.appearance.proportions.armLength;

/** Hùng's right-palm targets. `call` is the H01 speakerphone hold. */
const HUNG = {
  rest: { x: 50, y: 64, elbowBend: hungBend(0.6) },
  pocket: { x: 24, y: 60, elbowBend: hungBend(0.6) }, // CHAR-RIGHT front trouser pocket at the hip crease
  call: { x: 68, y: 21, elbowBend: hungBend(0.55), elbowPoint: { x: -7, y: 46 } },
} as const satisfies Record<string, Arm>;

const cuePlan = {
  helpful: [27, 'hỏi giúp mày'], stop: [28, 'THÔI'], noNeed: [28, 'KHÔNG CẦN'],
  alo: [29, 'Alo'], escaped: [29, 'thoát hai quả penalty'], lost: [29, 'vẫn thua ba không'],
  ask: [29, 'Có được bảo hành'], tried: [30, 'đã cố gắng'], couldNot: [30, 'nhưng không cứu'],
  attack: [31, 'hàng công'], notFound: [32, 'không tìm thấy'], agree: [34, 'Ừ'],
} as const;
type CueName = keyof typeof cuePlan;

type Gaze = readonly [number, number];
function follow(t: number, keys: readonly (readonly [number, Gaze])[], blend = 0.16): Gaze {
  let value = keys[0][1];
  for (const [at, target] of keys.slice(1)) {
    const f = settle(t, at, at + blend);
    if (f <= 0) break;
    value = [mix(value[0], target[0], f), mix(value[1], target[1], f)];
  }
  return value;
}

const lucRig = (props: CastComponentProps) =>
  buildCastState(lucDefinition, lucOutfits, { ...luc, outfit: luc_ep05_outfit, ...props });

export function prepareScene4Acting(timeline: EpisodeTiming) {
  const cues = Object.fromEntries(Object.entries(cuePlan).map(([name, [index, phrase]]) => {
    const beat = timeline.beats[index];
    const target = phrase.split(/\s+/).map(plain);
    const words = timeline.wordsByBeat.get(beat.id) ?? [];
    const i = words.findIndex((_, k) => target.every((token, j) => plain(words[k + j]?.word ?? '') === token));
    const start = i >= 0 ? words[i].startSec : atKeyword(timeline.beats, beat.id, phrase);
    const end = i >= 0 ? words[i + target.length - 1].endSec : start + 0.3;
    return [name, { start, end, aligned: i >= 0 }];
  })) as Record<CueName, { start: number; end: number; aligned: boolean }>;
  // Character lines only: the operator and the inner voice drive no mouth.
  const tracks = new Map(timeline.beats.slice(27, 35).filter((beat) => !beat.voiceFx && !beat.inner).flatMap((beat) => {
    const words = (timeline.wordsByBeat.get(beat.id) ?? []).flatMap(({ word, startSec, endSec }) => {
      const start = Math.max(startSec, beat.startSec);
      const end = Math.min(endSec, beat.endSec);
      return end > start ? [{ word, start, end }] : [];
    });
    return words.length ? [[beat.id, fromWordTimings(words, beat.endSec)] as const] : [];
  }));
  const scene3 = prepareScene3Acting(timeline);
  const base = sampleScene3Acting(timeline.shots[37].endSec - 1e-3, scene3).cast;
  const shot = (id: string) => timeline.shots.find(({ shot: s }) => s.id === id)!;
  // Lực's front-view mouth from the rest rig: face center plus the kit's mouth-height guide.
  const restRig = lucRig({});
  const radius = restRig.appearance.proportions.headRadius * luc.scale;
  const restMouth = {
    x: restRig.worldSockets.faceCenter.x,
    y: restRig.worldSockets.faceCenter.y + (HEAD_TURNAROUND_GUIDES.mouthCenterY - 0.05) * radius,
  };
  return { timeline, cues, tracks, base, shot, restMouth, radius };
}

export type Scene4Prepared = ReturnType<typeof prepareScene4Acting>;

export function sampleScene4Acting(t: number, prepared: Scene4Prepared) {
  const { timeline, cues, tracks, base, shot, restMouth } = prepared;
  const b = timeline.beats;
  const active = b.slice(27, 35).find(({ startSec, endSec }) => t >= startSec && t < endSec);
  const speech = (speaker: string) => {
    const track = active?.speakerId === speaker ? tracks.get(active.id) : undefined;
    return track ? sampleMouth(track, t) : undefined;
  };
  const blink = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.075);

  // ---- Hùng: pocket retrieval in S36, then the H01 speakerphone hold through S45 --------------------
  const s36 = b[27].startSec;
  const reachEnd = s36 + 0.35;
  const liftEnd = reachEnd + 0.45;
  const s46 = shot('S46').startSec;
  let hungArm: Arm;
  if (t < s36) hungArm = HUNG.rest;
  else if (t < reachEnd) hungArm = { ...evalHandArc(HUNG.rest, HUNG.pocket, (t - s36) / 0.35, { x: 0, y: 8 }), elbowBend: hungBend(0.6) };
  else if (t < liftEnd) {
    // Forward-and-up arc below the shoulder, blending into the H01 elbow pole.
    const f = (t - reachEnd) / 0.45;
    hungArm = armBlend({ ...evalHandArc(HUNG.pocket, HUNG.call, f, { x: 18, y: 20 }), elbowBend: hungBend(0.6),
      elbowPoint: { x: 4, y: 52 } }, HUNG.call, settle(f, 0.6, 1));
  } else hungArm = HUNG.call;
  const phoneInHand = t >= reachEnd - 0.03 && t < s46;
  const call: WarrantyScreenState = t < shot('S38').startSec + 0.4 ? 'dialing' : t < s46 ? 'speaker_on' : 'ended';

  const helpful = settle(t, s36 - 0.1, s36 + 0.25);
  const escaped = accent(t, cues.escaped.start - 0.06, 0.16, 0.45, 0.3);
  const lookMinh = accent(t, cues.lost.start - 0.06, 0.14, Math.max(0.2, cues.lost.end - cues.lost.start - 0.2), 0.22);
  const question = settle(t, cues.ask.start - 0.06, cues.ask.start + 0.24) * (1 - settle(t, b[30].startSec + 0.3, b[30].startSec + 0.6));
  const phoneLook = settle(t, liftEnd - 0.1, liftEnd + 0.15) * (1 - lookMinh);
  const attackTilt = accent(t, cues.attack.start, 0.15, 0.4, 0.3);
  const hungEyes = follow(t, [
    [-1, [0.62, 0.05]],
    [s36, [0.7, -0.08]], // offering help to Minh
    [liftEnd - 0.1, [0.31, 0.36]], // the phone
  ]);
  const hungCast: CastComponentProps = {
    ...base.hung,
    freezePose: true,
    emotion: t < liftEnd ? 'soft_smile' : 'cold_pro',
    rightArmTarget: hungArm,
    handGesture: t >= reachEnd - 0.05 ? 'hold' : 'idle',
    rightHandGripMode: t >= reachEnd - 0.05 ? 'grip_back' : undefined,
    bodyLeanOffset: 1.5 * helpful,
    eyeLookX: mix(hungEyes[0], 0.84, lookMinh),
    eyeLookY: mix(hungEyes[1], -0.07, lookMinh) + 0.15 * question,
    headPitchOffset: 2 * helpful * (1 - phoneLook) + 3.7 * phoneLook - 1.8 * lookMinh,
    headTiltOffset: 4.1 * question + 2.5 * attackTilt - 1.3 * phoneLook,
    browAsymmetry: 3.2 * escaped + 1.15 * question + 1.2 * attackTilt,
    mouthParams: speech('hung') ?? (t < liftEnd ? undefined : NEUTRAL_MOUTH),
    blinkOverride: blink(b[30].endSec + 0.3),
  };

  // ---- Minh -----------------------------------------------------------------------------------------
  const panic = accent(t, b[28].startSec - 0.08, 0.12, b[28].endSec - b[28].startSec - 0.15, 0.3);
  const stopArm = accent(t, cues.stop.start - 0.04, 0.12, Math.max(0.2, cues.noNeed.end - cues.stop.start - 0.2), 0.3);
  const freeze = settle(t, cues.couldNot.start + 0.25, cues.couldNot.start + 0.5);
  const widen = accent(t, b[32].startSec + 0.1, 0.25, Math.max(0.2, cues.notFound.start - b[32].startSec), 0.3);
  const tense = settle(t, cues.notFound.start, cues.notFound.start + 0.4);
  const s47 = shot('S47').startSec;
  const minhEyes = follow(t, [
    [-1, [0.75, 0.05]],
    [s36 + 0.1, [-0.82, 0.12]], // Hùng
    [b[29].startSec + 0.2, [-0.75, 0.28]], // the phone
    [b[30].endSec + 0.15, [-0.05, 0.05]], // stares into space
    [b[31].startSec, [-0.75, 0.28]],
    [b[32].endSec + 0.2, [-0.1, 0.1]],
    [b[34].startSec - 0.05, [0.8, 0.05]], // straight to Lực
  ], 0.12);
  const minhCast: CastComponentProps = {
    ...base.minh,
    freezePose: true,
    emotion: panic > 0.2 ? 'awkward_sweat' : t >= b[29].startSec && t < b[30].startSec ? 'worried_soft'
      : t >= b[30].startSec && freeze < 0.5 ? 'suspicious' : t < b[32].startSec ? 'surprised'
      : tense > 0.5 ? 'gritted_defiant' : 'surprised',
    showSweatDrop: panic > 0.2,
    eyeLookX: minhEyes[0],
    eyeLookY: minhEyes[1],
    headPitchOffset: 2 - 5 * panic - 1.5 * widen + 1.2 * tense,
    headTiltOffset: -2 * panic + 2.5 * settle(t, b[34].startSec, b[34].startSec + 0.25),
    bodyLeanOffset: (base.minh.bodyLeanOffset ?? 0) + 8 * panic,
    browAsymmetry: 2.4 * settle(t, b[34].startSec, b[34].startSec + 0.25),
    // S37 stop gesture: palm_push from the shoulder and elbow, elbow kept below the shoulder.
    rightArmTarget: armBlend(withLowElbowPole(base.minh.rightArmTarget!, MINH_ARM, 'right'), withLowElbowPole({
      x: -52, y: 6, elbowBend: naturalElbowBend(minh.view, 'right', 0.5),
    }, MINH_ARM, 'right'), stopArm),
    handGesture: stopArm > 0.3 ? 'palm_push' : 'idle',
    squashYOffset: 0.012 * tense * Math.sin((t - cues.notFound.start) * 2 * Math.PI / 2.2),
    mouthParams: speech('minh') ?? NEUTRAL_MOUTH,
    blinkOverride: Math.max(blink(b[29].endSec + 0.25), blink(b[34].startSec + 0.3)) * (freeze > 0.5 && t < b[31].startSec ? 0 : 1),
  };

  // ---- Lực: front-view sip in S41, startle and forward spit in S43 ------------------------------------
  const sipStart = b[30].startSec + 0.1;
  const atMouth = sipStart + 0.65;
  const spitAt = b[30].endSec + 0.06;
  const withdrawEnd = spitAt + 0.18;
  const sprayStart = withdrawEnd + 0.03;
  const lowerStart = sprayStart + 0.4;
  const lowerEnd = lowerStart + 0.5;
  const tableBase = { x: LUC_GLASS.x, y: LUC_GLASS.y };
  const mouthBase = { x: restMouth.x + 4, y: restMouth.y + 46 }; // glass rim just below the lip
  const away = { x: restMouth.x + 34, y: restMouth.y + 100 };
  const low = { x: restMouth.x + 30, y: tableBase.y - 46 };
  const holding = t >= sipStart && t < shot('S44').startSec;
  const lift = settle(t, sipStart, atMouth);
  const glassBase = t < spitAt ? evalHandArc(tableBase, mouthBase, lift, { x: 26, y: 10 })
    : t < withdrawEnd ? evalHandArc(mouthBase, away, (t - spitAt) / 0.18, { x: 10, y: 0 })
    : t < lowerStart ? away : evalHandArc(away, low, settle(t, lowerStart, lowerEnd), { x: 4, y: 0 });
  const sipTilt = 14 * lift * (1 - settle(t, spitAt, withdrawEnd));
  const startle = accent(t, spitAt - 0.02, 0.08, 0.5, 0.4);
  const recover = settle(t, lowerStart + 0.1, lowerEnd + 0.2);
  const lucEyes = follow(t, [
    [-1, [-0.5, 0.12]],
    [b[28].startSec, [-0.3, 0.02]], // Minh
    [b[29].startSec, [-0.5, 0.15]], // Hùng's phone
    [spitAt, [0, 0]],
    [lowerEnd, [-0.3, 0.02]],
    [b[34].startSec - 0.1, [-0.35, 0.03]], // to Minh, as if he heard him
  ]);
  const lucBaseProps: CastComponentProps = {
    ...base.luc,
    freezePose: true,
    emotion: startle > 0.2 ? 'surprised' : t >= b[34].startSec - 0.1 ? 'sleepy_heavy'
      : holding ? 'gentle_patient' : 'sleepy_heavy',
    eyeLookX: lucEyes[0],
    eyeLookY: lucEyes[1],
    headPitchOffset: 8 - 3 * lift * (1 - startle) - 5 * startle + 3 * accent(t, cues.agree.start, 0.15, 0.1, 0.25),
    headTiltOffset: 2 * recover * (1 - settle(t, b[31].startSec, b[31].startSec + 0.5)),
    squashYOffset: -0.02 * startle,
    mouthParams: speech('luc') ?? (t >= sprayStart && t < sprayStart + 0.35 ? { ...NEUTRAL_MOUTH, open: 0.45 } : NEUTRAL_MOUTH),
    blinkOverride: Math.max(blink(lowerEnd + 0.1), blink(b[34].endSec - 0.15)),
  };
  let lucCast = lucBaseProps;
  let lucGlass: { base: { x: number; y: number }; tilt: number } | undefined;
  if (holding) {
    const grip = { x: glassBase.x + 3, y: glassBase.y - 12 };
    const rig = lucRig(lucBaseProps);
    const solved = solveWorldArmTarget(rig.appearance, rig.performance, luc, 'left', grip,
      naturalElbowBend(luc.view, 'left', 0.6), { palmInset: 0 });
    const raise = settle(t, sipStart, atMouth) * (1 - settle(t, lowerStart, lowerEnd));
    // Explicit pole: the elbow stays below the shoulder and outward (screen-right) while the hand nears the face.
    lucCast = { ...lucBaseProps, leftArmTarget: { ...solved, elbowPoint: { x: mix(18, 30, raise), y: mix(46, 34, raise) } },
      leftHandGesture: 'hold', leftHandGripMode: 'grip_palm', leftWristRotationOverride: 0 };
    lucGlass = { base: glassBase, tilt: -sipTilt };
  }
  const spray = t >= sprayStart && t < sprayStart + 0.6
    ? { origin: { x: restMouth.x, y: restMouth.y + 6 }, elapsed: t - sprayStart } : undefined;

  // ---- Tuấn: suppressed laughter, mostly shoulders and face -------------------------------------------
  const suppress = Math.max(settle(t, b[30].startSec + 0.4, b[30].startSec + 1.0) * (1 - settle(t, b[31].startSec, b[31].startSec + 0.6)),
    accent(t, b[32].startSec + 0.6, 0.3, 1.2, 0.6), accent(t, b[34].startSec, 0.2, 0.6, 0.4));
  const burst = accent(t, spitAt + 0.05, 0.12, 0.75, 0.45);
  const tuanEyes = follow(t, [
    [-1, [-0.45, -0.3]],
    [s36 + 0.1, [-0.88, 0.05]], // Hùng
    [b[28].startSec, [-0.6, -0.25]], // Minh
    [b[29].startSec + 0.1, [-0.88, 0.1]],
    [spitAt + 0.02, [-0.45, -0.3]], // Lực
    [lowerEnd + 0.1, [-0.6, -0.25]],
    [b[34].startSec, [-0.45, -0.3]],
  ]);
  const shake = Math.max(suppress * 0.6, burst);
  const tuanCast: CastComponentProps = {
    ...base.tuan,
    freezePose: true,
    emotion: shake > 0.2 ? 'smug' : 'cold_pro',
    eyeLookX: tuanEyes[0],
    eyeLookY: tuanEyes[1],
    bodyLeanOffset: tuan.bodyLeanOffset + 3 * burst,
    headPitchOffset: 2.5 * burst,
    headTiltOffset: -2.5 * shake,
    squashYOffset: -0.014 * shake * Math.sin(t * 2 * Math.PI * 4.2),
    mouthParams: { ...NEUTRAL_MOUTH, press: 0.7 * Math.min(1, shake * 1.5) },
  };

  return {
    cast: { hung: hungCast, minh: minhCast, luc: lucCast, tuan: tuanCast },
    active, cues, phoneInHand, call, lucGlass, spray, sprayStart,
  };
}
