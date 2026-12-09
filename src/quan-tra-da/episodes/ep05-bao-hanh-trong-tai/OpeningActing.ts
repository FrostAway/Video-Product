import { fromWordTimings, NEUTRAL_MOUTH, sampleMouth } from '@pinla/character-kit/lipsync';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import { hungDefinition, hungOutfits, lucDefinition, lucOutfits, minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { elbowBySide, elbowPoleNear, evalHandArc, naturalElbowBend, withLowElbowPole } from '../../shared/shots/armIk';
import { atKeyword } from '../../shared/shots/timing';
import { EP05_CAST_POSES, EP05_TUAN_GLASS } from './MasterStage';
import { luc_ep05_outfit } from './appearance';
import type { buildTimeline } from './timeline';

export type EpisodeTiming = ReturnType<typeof buildTimeline>;
const { hung, minh, tuan, luc } = EP05_CAST_POSES;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const mix = (a: number, b: number, f: number) => a + (b - a) * f;
export const settle = (t: number, from: number, to: number) => {
  const p = clamp((t - from) / (to - from));
  return p * p * (3 - 2 * p);
};
export const accent = (t: number, from: number, attack: number, hold: number, release: number) =>
  settle(t, from, from + attack) * (1 - settle(t, from + attack + hold, from + attack + hold + release));
export const plain = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
type Pivot = { x: number; y: number };
export type Arm = NonNullable<CastComponentProps['leftArmTarget']>;
const lerp = (a: Pivot, b: Pivot, f: number) => ({ x: mix(a.x, b.x, f), y: mix(a.y, b.y, f) });
export const armBlend = (base: Arm, next: Arm, weight: number): Arm => weight <= 0 ? base : ({
  ...lerp(base, next, weight), elbowBend: mix(base.elbowBend, next.elbowBend, weight),
  elbowPoint: base.elbowPoint && next.elbowPoint ? lerp(base.elbowPoint, next.elbowPoint, weight) : undefined,
});

export const portraitRigs = {
  hung: buildCastState(hungDefinition, hungOutfits, hung),
  minh: buildCastState(minhDefinition, minhOutfits, minh),
  luc: buildCastState(lucDefinition, lucOutfits, { ...luc, outfit: luc_ep05_outfit }),
  tuan: buildCastState(tuanDefinition, tuanOutfits, tuan),
};

function handOnTemple(side: 'right' | 'left', base: Arm) {
  const rig = portraitRigs.minh;
  const ear = side === 'left' ? rig.worldSockets.leftEar : rig.worldSockets.rightEar;
  const sign = side === 'left' ? 1 : -1;
  const hand = solveWorldArmTarget(rig.appearance, rig.performance, minh, side,
    { x: ear.x + sign * 3, y: ear.y - 19 }, naturalElbowBend(minh.view, side, 0.74),
    { palmInset: 0, antiChickenWing: false });
  return { ...hand, elbowBend: base.elbowBend };
}
const temples = { left: handOnTemple('left', minh.leftArmTarget), right: handOnTemple('right', minh.rightArmTarget) };
function restingElbow(cast: typeof portraitRigs.minh, side: 'left' | 'right') {
  const rig = computeCharacterRig(cast.appearance, cast.performance);
  const arm = side === 'left' ? rig.leftArm : rig.rightArm;
  return { x: arm.control.x - arm.start.x, y: arm.control.y - arm.start.y };
}
const hungRestElbow = restingElbow(portraitRigs.hung, 'right');
const tuanRestElbow = restingElbow(portraitRigs.tuan, 'left');
/** Tuấn's left upper arm + forearm (rig units): the reach the cup move must respect. */
const tuanArmSpan = (() => {
  const { leftArm } = computeCharacterRig(portraitRigs.tuan.appearance, portraitRigs.tuan.performance);
  const len = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
  return len(leftArm.start, leftArm.control) + len(leftArm.control, leftArm.end);
})();
/** Side of the shoulder→hand line Tuấn's left elbow stays on (sign of cross(hand, elbow), from his rest pose). */
const TUAN_ELBOW_SIDE = (() => {
  const hand = tuan.leftArmTarget;
  return Math.sign(hand.x * tuanRestElbow.y - hand.y * tuanRestElbow.x) as 1 | -1;
})();
const lucArmLength = portraitRigs.luc.appearance.proportions.armLength;
const hungArmLength = portraitRigs.hung.appearance.proportions.armLength;
const minhRestElbow = { left: restingElbow(portraitRigs.minh, 'left'), right: restingElbow(portraitRigs.minh, 'right') };
const headArm = (side: 'right' | 'left', weight: number) => {
  const start = side === 'left' ? minh.leftArmTarget : minh.rightArmTarget;
  if (weight <= 0) return start;
  const dir = side === 'left' ? 1 : -1;
  // Explicit poles keep both arms on their own side while the hands pass shoulder height.
  const elbowPoint = lerp(minhRestElbow[side], { x: dir * 43, y: -43 }, weight);
  const hand = evalHandArc(start, temples[side], weight, { x: dir * 54, y: 0 });
  const forearm = Math.hypot(hand.x - elbowPoint.x, hand.y - elbowPoint.y);
  const reach = portraitRigs.minh.appearance.proportions.armLength * .5;
  return { ...lerp(elbowPoint, hand, Math.min(1, reach / Math.max(1, forearm))), elbowBend: start.elbowBend, elbowPoint };
};

/** Gives a Minh arm its resting elbow pole when it has none, so blends toward a poled target keep the pole. */
const withPole = (arm: Arm, side: 'left' | 'right'): Arm => arm.elbowPoint ? arm : { ...arm, elbowPoint: minhRestElbow[side] };

/** Minh's small-impact emphasis. The same short rise, kit pinch and release can be sampled in S53. */
export function negligibleImpact(strength: number, rest: Arm = minh.rightArmTarget): CastComponentProps {
  return {
    rightArmTarget: strength <= 0 ? rest : armBlend(
      { ...rest, elbowPoint: rest.elbowPoint ?? minhRestElbow.right },
      { x: -12, y: 25, elbowBend: naturalElbowBend('front', 'right', 0.62), elbowPoint: { x: -45, y: 35 } },
      strength,
    ),
    handGesture: strength > 0.32 ? 'pinch' : 'idle',
  };
}

const cuePlan = {
  concern: [1, 'hỏi thật'], warranty: [3, 'bảo hành không'], score: [5, 'thua ba không'],
  faulty: [5, 'chắc hàng lỗi rồi'], advice: [6, 'Mua ở đâu'], challenge: [7, 'xem bóng đá'],
  tiny: [7, 'tác động không đáng kể'], kerkezName: [8, 'Kerkez'], varExplanation: [7, 'VAR giải thích'], noProof: [9, 'Không có bằng chứng'],
  lecture: [9, 'Mày phải hiểu luật'], gotIt: [10, 'À'], comeback: [10, 'Thế quả chạm tay'],
  outburst: [11, 'QUẢ ĐẤY'], tease: [12, 'Đang học luật'], oldYear: [13, 'năm 2023'],
  museum: [13, 'bảo tàng'], protest: [14, 'hoàn toàn khác nhau'], shirt: [15, 'khác màu áo'],
  realization: [16, 'Thảo nào'],
} as const;
type CueName = keyof typeof cuePlan;

export function prepareOpeningActing(timeline: EpisodeTiming) {
  const cues = Object.fromEntries(Object.entries(cuePlan).map(([name, [index, phrase]]) => {
    const beat = timeline.beats[index];
    const phraseWords = phrase.split(/\s+/).map(plain);
    const aligned = timeline.wordsByBeat.get(beat.id) ?? [];
    const start = aligned.find((_, i) => phraseWords.every((token, j) => plain(aligned[i + j]?.word ?? '') === token));
    return [name, start?.startSec ?? atKeyword(timeline.beats, beat.id, phrase)];
  })) as Record<CueName, number>;
  const tracks = new Map(timeline.beats.slice(1, 17).flatMap((beat) => {
    const words = (timeline.wordsByBeat.get(beat.id) ?? []).flatMap(({ word, startSec, endSec }) => {
      const start = Math.max(startSec, beat.startSec);
      const end = Math.min(endSec, beat.endSec);
      return end > start ? [{ word, start, end }] : [];
    });
    return words.length ? [[beat.id, fromWordTimings(words, beat.endSec)] as const] : [];
  }));
  return { timeline, cues, tracks };
}

type OpeningActing = ReturnType<typeof prepareOpeningActing>;
export function sampleOpeningActing(t: number, { timeline, cues, tracks }: OpeningActing) {
  const b = timeline.beats;
  const active = b.slice(1, 17).find(({ startSec, endSec }) => t >= startSec && t < endSec);
  const speech = (speaker: string) => {
    const track = active?.speakerId === speaker ? tracks.get(active.id) : undefined;
    return track ? sampleMouth(track, t) : undefined;
  };
  const begin = timeline.shots[3].startSec;
  const blink = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.075);
  const heads = settle(t, begin, begin + 0.42) * (1 - settle(t, b[3].endSec + 0.03, b[4].startSec - 0.06));
  const lookUp = settle(t, b[2].startSec - 0.10, b[2].startSec + 0.17);
  const confuse = settle(t, b[3].endSec + 0.09, b[4].startSec + 0.12);
  const assertive = settle(t, b[7].startSec - 0.08, b[7].startSec + 0.33);
  const challenge = accent(t, cues.challenge - 0.07, .16, .24, .30);
  const tiny = accent(t, cues.tiny - 0.10, .20, .47, .31);
  const deny = accent(t, cues.noProof - 0.05, .15, .27, .31);
  const lecturing = accent(t, cues.lecture, .18, .33, .29);
  const questioning = accent(t, b[4].startSec, .13, .22, .29);
  const angry = settle(t, cues.outburst - .025, cues.outburst + .10);
  const outburst = accent(t, cues.outburst - .025, .12, .44, .52);
  const protest = accent(t, cues.protest - .23, .20, .28, .36);
  const ready = settle(t, b[16].endSec, b[17].startSec - .06);
  const nodVar = accent(t, cues.varExplanation + .24, .12, .12, .25);
  const minhHands = negligibleImpact(tiny, headArm('right', heads));
  const forward = Math.max(challenge, questioning * .65, lecturing * .55, outburst * .8, protest * .66);
  const leftGesture = Math.max(deny * .66, protest * .4);
  const eyeMinh = t < b[7].startSec ? mix(-.43, -.82, lookUp) : mix(-.83, .76, ready);

  const concern = accent(t, cues.concern - .14, .25, .37, .49);
  const warranty = accent(t, cues.warranty - .12, .22, .34, .34);
  const score = accent(t, cues.score - .07, .16, .29, .25);
  const faulty = accent(t, cues.faulty, .22, .43, .46);
  const kerkez = accent(t, b[8].startSec, .21, .27, .40);
  const understanding = accent(t, cues.gotIt, .15, .08, .28);
  const knowing = accent(t, cues.comeback - .08, .17, .6, .41);
  const drySmile = accent(t, cues.museum - .03, .25, .35, .36);
  const shirt = accent(t, cues.shirt, .13, .23, .27);
  const backAtMinh = accent(t, cues.shirt + .36, .14, .15, .28);
  const seed = Math.max(accent(t, begin + .035, .22, .095, .38),
    accent(t, b[5].endSec - .08, .22, .12, .38),
    accent(t, cues.oldYear - .30, .25, .15, .42));
  // Seed to the mouth: the elbow swings forward-down from the rest pose while both segments keep their length
  // (upper arm = forearm); the old fixed elbow {-6, 44} stretched the forearm to ~2.5× the upper arm.
  const seedArm: Arm = { x: 48, y: -52, elbowBend: naturalElbowBend(hung.view, 'right', .53), elbowPoint: { x: 62, y: 9 } };
  const seedBlend = armBlend({ ...hung.rightArmTarget, elbowPoint: hungRestElbow }, seedArm, seed);
  const hungArm = seed > 0
    ? { ...seedBlend, elbowPoint: elbowPoleNear(seedBlend, hungArmLength, seedBlend.elbowPoint!) }
    : armBlend(hung.rightArmTarget, { x: 69, y: 42, elbowBend: naturalElbowBend(hung.view, 'right') }, ready);

  const advice = accent(t, cues.advice - .04, .19, .38, .41);
  const agree = Math.max(accent(t, b[6].startSec + .06, .13, .07, .28),
    accent(t, cues.realization + .03, .14, .10, .30));
  const realize = accent(t, b[16].startSec + .07, .21, .47, .29);
  const amused = Math.max(accent(t, cues.advice + .28, .34, .42, .68), accent(t, cues.tease, .18, .37, .48));
  const turnTuan = settle(t, b[11].endSec + .19, b[12].startSec + .21);

  const lift = settle(t, b[6].startSec - .76, b[6].startSec - .16) *
    (1 - settle(t, b[6].startSec + .12, b[6].startSec + .84));
  const holdCup = t >= b[6].startSec - .76 && t < b[6].startSec + .84;
  const face = portraitRigs.tuan.worldSockets.faceCenter;
  const cupBase = lerp({ x: EP05_TUAN_GLASS.x, y: EP05_TUAN_GLASS.y },
    { x: face.x - 26, y: face.y + 56 }, lift);
  const cupGrip = { x: cupBase.x + 3, y: cupBase.y - 9 };
  const cupActing: CastComponentProps = { leftHandGesture: 'hold', leftHandGripMode: 'grip_palm',
    leftWristRotationOverride: 0, farArmOverFarLeg: false };
  // Reach from the knee to the cup before the lift, and back to the knee after setting it down (no hand pops).
  // Elbow: solved per frame with upper arm = forearm on one fixed side of the shoulder→hand line (elbowBySide):
  // down-back at rest, forward-down under the reach at the table and under the hand while drinking — no branch
  // flips. He leans in (negative lean = toward screen-left) while the hand is low so the cup stays within reach.
  const gripAt = b[6].startSec - .76;
  const putDown = b[6].startSec + .84;
  const reach = settle(t, gripAt - .32, gripAt);
  const release = settle(t, putDown, putDown + .32);
  const cupMove = t >= gripAt - .32 && t < putDown + .32;
  const tuanLean = cupMove ? -12 * reach * (1 - release) * (1 - lift) : 0;
  const cupPose = { ...tuan, bodyLeanOffset: (tuan.bodyLeanOffset ?? 0) + tuanLean };
  const cupRig = buildCastState(tuanDefinition, tuanOutfits, cupPose);
  const cupArm = solveWorldArmTarget(cupRig.appearance, cupRig.performance, cupPose, 'left', cupGrip,
    naturalElbowBend(tuan.view, 'left', .56), { palmInset: 0 });
  const restHand = tuan.leftArmTarget;
  const cupHand = holdCup ? cupArm : t < gripAt ? lerp(restHand, cupArm, reach) : lerp(cupArm, restHand, release);
  const tuanArm = { x: cupHand.x, y: cupHand.y, elbowBend: cupArm.elbowBend,
    elbowPoint: elbowBySide(cupHand, tuanArmSpan, TUAN_ELBOW_SIDE) };

  const cast: Record<'hung' | 'minh' | 'tuan' | 'luc', CastComponentProps> = {
    hung: {
      freezePose: true, emotion: drySmile > .22 || ready > .3 ? 'soft_smile' : 'cold_pro',
      headTiltOffset: 4.1 * concern - 3.9 * kerkez + 4.2 * faulty + 1.7 * knowing,
      headPitchOffset: 2.6 * understanding + 3.4 * shirt + 2.3 * seed - 1.4 * warranty - 1.6 * ready,
      browAsymmetry: 4.4 * concern + 4.2 * kerkez + 2.1 * warranty,
      eyeLookX: .30 + .39 * Math.max(concern, knowing, backAtMinh, ready) + .03 * score,
      eyeLookY: .11 + .53 * shirt + .23 * seed - .68 * score,
      bodyLeanOffset: 2.3 * warranty - 2.3 * faulty + 3.6 * ready,
      rightArmTarget: hungArm, handGesture: seed > .22 ? 'pinch' : ready > .32 ? 'plea_open' : 'idle',
      mouthParams: speech('hung') ?? (drySmile > .22 || ready > .3 ? undefined : NEUTRAL_MOUTH),
      blinkOverride: blink(b[11].endSec + .58) * .85,
    },
    minh: {
      freezePose: true,
      emotion: t < b[3].endSec + .28 ? 'sad' : t < b[7].startSec + .18 ? 'worried_soft'
        : t >= cues.outburst && t < b[12].endSec ? 'angry' : t >= b[14].startSec ? 'gritted_defiant' : 'suspicious',
      eyeLookX: eyeMinh, eyeLookY: mix(.52, .10, lookUp) - .12 * outburst,
      headPitchOffset: mix(12, 2, lookUp) - 5 * assertive - 6 * outburst + 4 * nodVar,
      headTiltOffset: 3.1 * confuse - 2.8 * outburst + 4.2 * protest * Math.sin((t - cues.protest) * 23),
      bodyLeanOffset: 7 * (1 - assertive) + 2.5 * questioning + 9.0 * outburst + 4.0 * protest,
      browAsymmetry: 3.2 * confuse + 2.1 * nodVar - 3.2 * angry * outburst,
      // Open-palm gestures: explicit poles below and just outside the shoulders keep each elbow low, so the
      // forearm reaches out and slightly up instead of hanging from a raised elbow (no chicken wing).
      rightArmTarget: forward > 0 ? armBlend(withPole(minhHands.rightArmTarget!, 'right'), {
        x: -64, y: 48, elbowBend: naturalElbowBend(minh.view, 'right', .54), elbowPoint: { x: -12, y: 73 },
      }, forward) : minhHands.rightArmTarget,
      leftArmTarget: armBlend(withPole(headArm('left', heads), 'left'), {
        x: 44, y: 42, elbowBend: naturalElbowBend(minh.view, 'left', .49), elbowPoint: { x: 10, y: 72 },
      }, leftGesture),
      handGesture: heads > .18 ? 'open' : tiny > .32 ? 'pinch' : forward > .42 ? 'plea_open' : 'idle',
      leftHandGesture: heads > .18 || leftGesture > .25 ? 'open' : 'idle',
      mouthParams: speech('minh') ?? (t >= b[3].endSec ? NEUTRAL_MOUTH : undefined),
      blinkOverride: blink(b[3].endSec + .23) * .9,
    },
    luc: {
      freezePose: true, emotion: realize > .18 ? 'surprised' : advice > .18 ? 'gentle_patient' : 'sleepy_heavy',
      eyeLookX: -.26 - .32 * advice, eyeLookY: .07, headPitchOffset: 8 + 7.7 * agree - 4.1 * realize,
      headTiltOffset: 3.0 * advice, handGesture: advice > .31 ? 'plea_open' : 'idle',
      // Front-view advice gesture: low elbow pole (series arm rule), so the elbow stays under the shoulder.
      rightArmTarget: armBlend(withLowElbowPole(luc.rightArmTarget, lucArmLength, 'right'), withLowElbowPole(
        { x: -33, y: 48, elbowBend: naturalElbowBend(luc.view, 'right', .43) }, lucArmLength, 'right'), advice),
      mouthParams: speech('luc') ?? NEUTRAL_MOUTH,
      blinkOverride: blink(b[11].endSec + .4),
    },
    tuan: {
      freezePose: true, emotion: amused > .18 ? 'smug' : 'cold_pro', eyeLookX: -.45 - .43 * turnTuan,
      eyeLookY: .18 * lift, headPitchOffset: -2.8 * lift - 1.7 * amused, headTiltOffset: -2.8 * amused + 2 * turnTuan,
      browAsymmetry: 4.7 * accent(t, b[12].startSec + .03, .19, .38, .36),
      squashYOffset: -.008 * amused * Math.sin((t - cues.advice) * 18),
      mouthParams: speech('tuan') ?? NEUTRAL_MOUTH,
      ...(cupMove ? { leftArmTarget: tuanArm, bodyLeanOffset: cupPose.bodyLeanOffset } : {}),
      ...(holdCup ? cupActing : {}),
    },
  };

  return { cast, holdCup, lift, cues, active, seeds: t < timeline.shots[20].startSec };
}
