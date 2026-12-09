/**
 * Framing and acting for S01–S13 (opening + scene 1).
 * All times are in seconds on the episode timeline; word cues come from the generated voice timeline.
 */
import {
  blendPoseConfigsFull,
  computeLocomotionPose,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import type { HandGesture } from '@pinla/character-kit/types';
import {
  hungDefinition,
  hungOutfits,
  manhDefinition,
  manhOutfits,
  lucDefinition,
  lucOutfits,
  tuanDefinition,
  tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import { naturalElbowBend, naturalElbowPole } from '../../shared/shots/armIk';
import type { GeneratedEpisodeTimeline, OutfitSpec } from '../../shared/types';
import { KHAI_POSES, resolveFor } from './acting';
import { clamp01, easeInOut, lerp } from './props/util';
import type { Ep08Shot } from './shots';
import { EP08_STAGING, MANH_EP08_OUTFIT, MANH_FOREHEAD_OUTFIT, LUC_SHIFT } from './staging';

export type CastProps = CastComponentProps & { scale?: number };
export type Point = { x: number; y: number };

export const SCENE1_LAST_SHOT = 13;
/** Khải's spot after the S04 side-step; he stays there through S13 and walks to his chair from it. */
export const KHAI_GRAB_X = 385;

const st = EP08_STAGING.characters;
/** Where the blank page ends up lying on the tea table (from the end of S10). */
export const TABLE_PAGE: Point = { x: 452, y: 1222 };

/* ------------------------------------------------------------------ timing */

/** Start of the first word beginning with `word` in a beat; `fallback` when there is no timeline. */
const wordSec = (
  generated: GeneratedEpisodeTimeline | undefined,
  beat: string,
  word: string,
  fallback: number
): number =>
  generated?.beats.find((b) => b.id === `ep08_${beat}`)?.words.find((w) => w.word.startsWith(word))
    ?.startSec ?? fallback;

/** 0 → 1 over `inSec` from `from`, holds, back to 0 over 0.3 s after `to`. */
const envelope = (t: number, from: number, to: number, inSec = 0.2, outSec = 0.3): number =>
  easeInOut(Math.min(clamp01((t - from) / inSec), 1 - clamp01((t - to) / outSec)));

const ramp = (t: number, from: number, dur: number) => clamp01((t - from) / dur);

/* ------------------------------------------------------------------ camera */

type View = { x: number; y: number; w: number; h: number };

export const headSizeOf = (def: CharacterDefinition, scale: number) =>
  def.baseAppearance.proportions.headRadius * 2 * scale;

/**
 * viewBox with the head `headFrac` of the frame height, centred on `cx`, eyes on `eyeLine`
 * (upper third), clamped inside the 1080x1920 set.
 */
export const frameOn = (head: number, headFrac: number, cx: number, eyeY: number, eyeLine = 1 / 3): View => {
  const h = Math.min(HEIGHT, head / headFrac);
  const w = (h * WIDTH) / HEIGHT;
  return {
    x: Math.max(0, Math.min(WIDTH - w, cx - w / 2)),
    y: Math.max(0, Math.min(HEIGHT - h, eyeY - h * eyeLine)),
    w,
    h,
  };
};

const mixView = (a: View, b: View, p: number): View => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
});

const KHAI_HEAD = headSizeOf(manhDefinition, st.khai.stand.scale);
const HUNG_HEAD = headSizeOf(hungDefinition, st.hung.scale);
const LUC_HEAD = headSizeOf(lucDefinition, st.luc.scale);
const TUAN_HEAD = headSizeOf(tuanDefinition, st.tuan.scale);
/** Face-centre heights of the staged cast (frame px). */
export const MANH_STAND_FACE_Y = buildCastState(manhDefinition, manhOutfits, {
  x: st.khai.stand.x,
  y: st.khai.stand.y,
  scale: st.khai.stand.scale,
  view: 'front',
  gesture: 'idle',
}).worldSockets.faceCenter.y;
const EYES = { khai: MANH_STAND_FACE_Y, hung: 1033, luc: 1018, tuan: 1097 };

const CU_START = frameOn(KHAI_HEAD, 0.4, st.khai.stand.x, EYES.khai);
/** S02–S03 medium-wide: wide enough for Hùng (SCREEN-LEFT) to Tuấn (SCREEN-RIGHT), head ≈ 10%. */
const REVEAL = frameOn(KHAI_HEAD, 0.103, 480, EYES.khai - 20);
const KHAI_MS = frameOn(KHAI_HEAD, 0.15, KHAI_GRAB_X, EYES.khai);
/** S08b: chest close-up ("114" print, head at the top edge, both arms in frame). */
const S08B_VIEW = frameOn(KHAI_HEAD, 0.38, KHAI_GRAB_X, EYES.khai, 0.22);

const shotView = (shot: number, local: number): View => {
  switch (shot) {
    case 1:
      return CU_START;
    case 2:
      return mixView(CU_START, REVEAL, 1 - Math.pow(1 - clamp01(local / 0.25), 3));
    case 3:
      return REVEAL;
    case 4:
      return frameOn(KHAI_HEAD, 0.113, 340, 1080);
    case 5:
    case 10:
      return KHAI_MS;
    case 6:
      // Eye line a little lower than the third, so the raised sheet stays in frame.
      return frameOn(KHAI_HEAD, 0.24, KHAI_GRAB_X, EYES.khai, 0.39);
    case 7:
    case 12:
      return frameOn(TUAN_HEAD, 0.24, st.tuan.x - 34, EYES.tuan);
    case 8:
      return frameOn(LUC_HEAD, 0.15, st.luc.x, EYES.luc);
    case 9:
      return frameOn(HUNG_HEAD, 0.24, st.hung.x + 10, EYES.hung);
    case 11:
      return frameOn(KHAI_HEAD, 0.24, KHAI_GRAB_X, EYES.khai);
    case 13:
      return frameOn(KHAI_HEAD, 0.4, KHAI_GRAB_X, EYES.khai);
    default:
      return { x: 0, y: 0, w: WIDTH, h: HEIGHT };
  }
};

/* ------------------------------------------------------------------ arms */

type Arm = NonNullable<PoseConfig['leftArmTarget']>;
type Side = 'left' | 'right';

export interface Actor {
  def: CharacterDefinition;
  outfits: Record<string, OutfitSpec>;
  /** Base props (position, view, base gesture) the arm targets are solved against. */
  base: CastProps;
}

/**
 * Arm helpers for one character: `arm(side, goal, weight)` blends from the base pose's arm to a hand
 * position given in frame px. Both ends carry an elbow pole, so the elbow never switches branch.
 */
export const armsOf = ({ def, outfits, base }: Actor) => {
  const state = buildCastState(def, outfits, base);
  const rig = computeCharacterRig(state.appearance, state.performance);
  const scale = base.scale ?? 1;
  const len = def.baseAppearance.proportions.armLength;
  const view = base.view ?? 'front';
  const toRig = (p: Point) => ({
    x: rig.sockets.leftPalm.x + (p.x - state.worldSockets.leftPalm.x) / scale,
    y: rig.sockets.leftPalm.y + (p.y - state.worldSockets.leftPalm.y) / scale,
  });

  return (side: Side, goalWorld: Point, weight: number): Arm => {
    const rest = (side === 'left' ? state.performance.leftArmTarget : state.performance.rightArmTarget) as Arm;
    const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
    const at = toRig(goalWorld);
    let goal = { x: at.x - shoulder.x, y: at.y - shoulder.y };
    // Never ask for more than the arm can reach.
    const d = Math.hypot(goal.x, goal.y);
    if (d > len * 0.98) goal = { x: (goal.x * len * 0.98) / d, y: (goal.y * len * 0.98) / d };
    const restElbow = rest.elbowPoint ?? naturalElbowPole(rest, len, view, side);
    const goalElbow = naturalElbowPole(goal, len, view, side);
    return {
      x: lerp(rest.x, goal.x, weight),
      y: lerp(rest.y, goal.y, weight),
      elbowBend: naturalElbowBend(view, side, 0.5),
      elbowPoint: { x: lerp(restElbow.x, goalElbow.x, weight), y: lerp(restElbow.y, goalElbow.y, weight) },
    };
  };
};

const hand = (side: Side, gesture: HandGesture): Partial<CastComponentProps> =>
  side === 'left' ? { leftHandGesture: gesture } : { handGesture: gesture };

/**
 * Khải's glass arm (CHAR-LEFT, front view; shoulder-relative rig units): elbow down and out past the
 * torso, forearm coming back in toward the chest (foreshortened, as it points at the camera).
 */
const GLASS_ARM: Arm = { x: 10, y: 40, elbowBend: -0.5, elbowPoint: { x: 37, y: 55 } };

/* ------------------------------------------------------------------ scene */

export type StackState =
  | { kind: 'lap' }
  /** Upright print-out centred on (x, y). */
  | { kind: 'held'; x: number; y: number }
  /** Tossed back to Hùng. */
  | { kind: 'flying'; x: number; y: number; angle: number }
  /** In Khải's arms (drawn in his `stack` slot). */
  | { kind: 'taken' };

export interface Scene1Frame {
  viewBox: string;
  khai: CastProps;
  hung: Partial<CastProps>;
  luc: Partial<CastProps>;
  tuan: Partial<CastProps>;
  /** Lực's nod drive, also used (lagged) to swing the gift tag. */
  tagSwingDeg: number;
  stacks: { hung: StackState; luc: StackState; tuan: StackState };
  /** Khải's hugged / tossed-from stack and the page flipping on it. */
  khaiStack: 'none' | 'flipping' | 'held';
  khaiSheet: 'none' | 'overhead';
  /** Sheet droop in degrees (S10). */
  sheetDroop: number;
  /** Blank page travelling to the table at the end of S10 (frame px). */
  fallingSheet: Point | null;
  beamOpacity: number;
  /** Overhead sheet anchor for the beam and sparkles. */
  beamAt: Point | null;
  glass: { x: number; y: number; tiltDeg: number } | null;
  spill: { x: number; y: number; t: number } | null;
  templeDrop: boolean;
  /** S07: the raised sheet's edge poking in from SCREEN-LEFT. */
  sheetEdge: Point | null;
  /** 0 = fogged background (S01), 1 = clear. */
  focus: number;
}

export function resolveScene1(args: {
  shots: Ep08Shot[];
  shotNum: number;
  /** Shot id (`S08b` shares shot number 8 with S08). */
  shotId?: string;
  frame: number;
  fps: number;
  generated?: GeneratedEpisodeTimeline;
}): Scene1Frame {
  const { shots, shotNum, shotId, frame, fps, generated } = args;
  const isS08b = shotId === 'S08b';
  const t = frame / fps;
  const startFrame = Math.round(
    (shots.find((s) => s.id === (shotId ?? `S${String(shotNum).padStart(2, '0')}`)) ?? shots[shotNum - 1]).startSec * fps
  );
  /** Seconds since the active shot started. */
  const local = (frame - startFrame) / fps;
  const view = isS08b ? S08B_VIEW : shotView(shotNum, local);
  const word = (beat: string, w: string, fallback: number) => wordSec(generated, beat, w, fallback);

  /* ---------------- Hùng, Lực, Tuấn: base poses */
  const hungBase: CastProps = {
    x: st.hung.x,
    y: st.hung.y,
    scale: st.hung.scale,
    view: st.hung.view,
    gesture: 'lean_back_feet_up',
  };
  const lucBase: CastProps = { x: st.luc.x, y: st.luc.y, scale: st.luc.scale, view: st.luc.view, gesture: 'sit_low_stool' };
  const tuanBase: CastProps = { x: st.tuan.x, y: st.tuan.y, scale: st.tuan.scale, view: st.tuan.view, gesture: 'sit_low_stool' };
  const hungArm = armsOf({ def: hungDefinition, outfits: hungOutfits, base: hungBase });
  const lucArm = armsOf({ def: lucDefinition, outfits: lucOutfits, base: lucBase });
  const tuanArm = armsOf({ def: tuanDefinition, outfits: tuanOutfits, base: tuanBase });

  let hung: Partial<CastProps> = { customSlots: undefined };
  let luc: Partial<CastProps> = { headPitchOffset: 0 };
  let tuan: Partial<CastProps> = {};
  let tagSwingDeg = 0;
  const stacks: Scene1Frame['stacks'] = { hung: { kind: 'lap' }, luc: { kind: 'lap' }, tuan: { kind: 'lap' } };

  /* ---------------- S02–S03: the three print-outs go up, 3 frames apart */
  if (shotNum === 2 || shotNum === 3) {
    const up = (delayFrames: number) =>
      shotNum === 3 ? 1 : easeInOut(ramp(local, 0.25 + delayFrames / fps, 0.2));
    const raise = (
      arm: ReturnType<typeof armsOf>,
      w: number,
      head: Point,
      spread: number
    ): Partial<CastProps> => ({
      leftArmTarget: arm('left', { x: head.x + spread, y: head.y }, w),
      rightArmTarget: arm('right', { x: head.x - spread, y: head.y }, w),
      ...(w > 0.3 ? { ...hand('left', 'hold'), ...hand('right', 'hold') } : {}),
    });
    const place = (w: number, lap: Point, top: Point): StackState =>
      w <= 0 ? { kind: 'lap' } : { kind: 'held', x: lerp(lap.x, top.x, w), y: lerp(lap.y, top.y, w) };

    const h = up(0);
    const l = up(3);
    const u = up(6);
    hung = { ...hung, ...raise(hungArm, h, { x: 190, y: 962 }, 46) };
    luc = { ...luc, ...raise(lucArm, l, { x: 500 - LUC_SHIFT, y: 978 }, 40) };
    tuan = raise(tuanArm, u, { x: 772, y: 1010 }, 36);
    stacks.hung = place(h, st.hung.paperStack, { x: 190, y: 900 });
    stacks.luc = place(l, st.luc.paperStack, { x: 500 - LUC_SHIFT, y: 930 });
    stacks.tuan = place(u, st.tuan.paperStack, { x: 772, y: 965 });
  }

  /* ---------------- S04: Khải snatches Hùng's stack */
  const STEP_SEC = 0.3;
  const GRAB_AT: Point = { x: 272, y: 1180 };
  if (shotNum === 4) {
    // The CHAR-RIGHT hand stays in the holding shape for 0.3 s after the grab, then drops.
    const hold = 1 - easeInOut(ramp(local, STEP_SEC + 0.3, 0.3));
    const grabbed = local >= STEP_SEC;
    hung = {
      ...hung,
      rightArmTarget: hungArm('right', { x: GRAB_AT.x - 14, y: GRAB_AT.y + 10 }, hold),
      leftArmTarget: hungArm('left', { x: GRAB_AT.x + 26, y: GRAB_AT.y + 16 }, grabbed ? 0 : 1),
      ...(hold > 0.3 ? hand('right', 'hold') : {}),
      ...(grabbed ? {} : hand('left', 'hold')),
    };
    stacks.hung = grabbed ? { kind: 'taken' } : { kind: 'held', ...GRAB_AT };
  }

  /* ---------------- S05: the stack flies back to Hùng's lap */
  const TOSS_SEC = 0.3;
  if (shotNum === 5 && local < TOSS_SEC) {
    const p = local / TOSS_SEC;
    const from = { x: KHAI_GRAB_X - 20, y: 1215 };
    stacks.hung = {
      kind: 'flying',
      x: lerp(from.x, st.hung.paperStack.x, p),
      y: lerp(from.y, st.hung.paperStack.y, p) - Math.sin(p * Math.PI) * 90,
      angle: -360 * p,
    };
  }

  /* ---------------- S07 + S12: Tuấn */
  if (shotNum === 7) {
    const raiseAt = word('b03', 'Thoát', 12.28);
    const wagAt = word('b03', 'trên', 14.58);
    const w = envelope(t, raiseAt, 15.5, 0.25);
    // Two wags of the raised index finger.
    const wag = t >= wagAt && t < wagAt + 0.8 ? Math.sin((t - wagAt) * Math.PI * 5) * 14 : 0;
    tuan = {
      bodyLeanOffset: -9 * easeInOut(ramp(local, 0, 0.4)),
      leftArmTarget: tuanArm('left', { x: 708 + wag, y: 1128 }, w),
      ...(w > 0.4 ? { ...hand('left', 'point'), leftWristRotationOverride: -90 + wag } : {}),
    };
  }
  if (shotNum === 12) {
    const w = envelope(local, 0.05, 2, 0.25);
    tuan = {
      leftArmTarget: tuanArm('left', { x: 866, y: 1176 }, w),
      rightArmTarget: tuanArm('right', { x: 690, y: 1168 }, w),
      ...(w > 0.4 ? { ...hand('left', 'open'), ...hand('right', 'open') } : {}),
    };
  }

  /* ---------------- S08: Lực nods (one per phrase) and pats his chest */
  if (shotNum === 8) {
    const nodStarts = [word('b04', 'Ừ', 16.22), word('b04', 'Một', 17.9)];
    const nod = (at: number) =>
      nodStarts.reduce((sum, s) => (at > s && at < s + 1.2 ? sum + Math.sin(((at - s) / 1.2) * Math.PI) : sum), 0);
    const pat = Math.max(0, Math.sin(local * Math.PI * 3));
    const w = envelope(local, 0.1, 4, 0.35);
    luc = {
      headPitchOffset: nod(t) * 11,
      blinkOverride: 0.5,
      rightArmTarget: lucArm('right', { x: 476 - LUC_SHIFT - pat * 5, y: 1152 + pat * 10 }, w),
      ...(w > 0.4 ? hand('right', 'open') : {}),
    };
    // The tag lags the head and overshoots slightly.
    tagSwingDeg = (nod(t - 0.18) - nod(t - 0.42) * 0.6) * 24;
  }

  /* ---------------- S09: Hùng cracks a seed, then presents "thủ khoa" */
  if (shotNum === 9) {
    const presentAt = word('b05', 'cả', 25.97);
    // Reach toward the plate on the table (SCREEN-RIGHT), then up to the mouth.
    const pick = envelope(local, 0, 0.42, 0.14);
    const toMouth = easeInOut(ramp(local, 0.12, 0.16));
    const present = envelope(t, presentAt, 27.5, 0.25);
    const goal: Point =
      present > 0 ? { x: 318, y: 1150 } : { x: lerp(300, 214, toMouth), y: lerp(1190, 1096, toMouth) };
    hung = {
      ...hung,
      rightArmTarget: hungArm('right', goal, Math.max(pick, present)),
      eyeLookY: -0.8 * ramp(local, 0.35, 0.25),
      ...(present > 0.4
        ? { ...hand('right', 'open'), rightWristRotationOverride: -10 }
        : pick > 0.3
          ? hand('right', 'pinch')
          : {}),
    };
  }

  /* ---------------- Khải */
  const scale = st.khai.stand.scale;
  const khaiAt = (x: number): CastProps => ({ x, y: st.khai.stand.y, scale, view: 'front', gesture: 'idle', outfit: MANH_EP08_OUTFIT });
  const baseX = shotNum <= 3 ? st.khai.stand.x : KHAI_GRAB_X;
  let khai: CastProps = khaiAt(baseX);
  const khaiArm = armsOf({ def: manhDefinition, outfits: manhOutfits, base: khai });
  let khaiStack: Scene1Frame['khaiStack'] = 'none';
  let khaiSheet: Scene1Frame['khaiSheet'] = 'none';
  let sheetDroop = 0;
  let fallingSheet: Point | null = null;
  let templeDrop = false;

  if (shotNum <= 3) {
    khai = {
      ...khai,
      leftArmTarget: GLASS_ARM,
      ...hand('left', 'hold'),
      emotion: 'smug',
    };
  }
  if (shotNum === 1) {
    const brows = envelope(t, word('b01', 'Chín', 0.16), 2.28);
    const chopAt = word('b01', 'không', 2.72);
    const chop = envelope(t, chopAt - 0.15, chopAt + 0.45, 0.15);
    const sweep = easeInOut(ramp(t, chopAt, 0.16));
    const pullAt = word('b01', 'nói', 3.88);
    const chin = ramp(t, pullAt, 0.2);
    // "nói nhà em sai!": the CHAR-RIGHT hand flicks the sunglasses from the forehead onto his eyes (0.2 s).
    const pull = ramp(t, pullAt, 0.1) * (1 - ramp(t, pullAt + 0.1, 0.1));
    const foreheadAt: Point = { x: st.khai.stand.x - 30, y: MANH_STAND_FACE_Y - 46 };
    khai = {
      ...khai,
      outfit: t < pullAt + 0.1 ? MANH_FOREHEAD_OUTFIT : MANH_EP08_OUTFIT,
      // One sharp horizontal chop with the CHAR-RIGHT hand, outward toward SCREEN-LEFT.
      rightArmTarget:
        pull > 0
          ? khaiArm('right', foreheadAt, pull)
          : khaiArm('right', { x: lerp(st.khai.stand.x - 22, st.khai.stand.x - 105, sweep), y: 1240 }, chop),
      ...(pull > 0 ? hand('right', 'pinch') : chop > 0.4 ? hand('right', 'open') : {}),
      performanceOverride: { browAngleOffset: -9 * brows },
      headTiltOffset: 6 * brows,
      headPitchOffset: -9 * chin,
    };
  }
  if (shotNum === 2) {
    khai = { ...khai, headPitchOffset: -5 };
  }
  if (isS08b) {
    // Both hands slap over the "114" print right after the cut; shoulders hunch, caught.
    const cover = easeInOut(ramp(local, 0.04, 0.12));
    const chest = MANH_STAND_FACE_Y + 138;
    khai = {
      ...khaiAt(KHAI_GRAB_X),
      emotion: 'caught',
      eyeLookX: -0.5,
      leftArmTarget: khaiArm('left', { x: KHAI_GRAB_X + 16, y: chest }, cover),
      rightArmTarget: khaiArm('right', { x: KHAI_GRAB_X - 16, y: chest }, cover),
      ...(cover > 0.4 ? { ...hand('left', 'open'), ...hand('right', 'open') } : {}),
      performanceOverride: { shoulderRaise: 4 * cover },
    };
  }
  if (shotNum === 3) {
    const turn = easeInOut(ramp(local, 0, 0.5));
    khai = {
      ...khai,
      emotion: local < 0.5 ? 'smug' : 'frozen_smile',
      eyeLookX: 0.9 * turn,
      headTiltOffset: 7 * turn,
      performanceOverride: { customTurnX: 0.3 * turn },
    };
  }
  if (shotNum === 4) {
    const p = clamp01(local / STEP_SEC);
    if (p < 1) {
      const turnX = -0.5;
      const { proportions, accessories } = manhDefinition.baseAppearance;
      const walk = computeLocomotionPose(
        'walk',
        frame - startFrame,
        fps,
        turnX,
        false,
        proportions,
        accessories,
        0,
        (p * (st.khai.stand.x - KHAI_GRAB_X)) / scale
      );
      khai = {
        ...khaiAt(lerp(st.khai.stand.x, KHAI_GRAB_X, p)),
        y: st.khai.stand.y + walk.bounceY * scale,
        view: 'three_quarter_left',
        gesture: undefined,
        poseOverride: walk.pose,
        emotion: 'panicked',
      };
    } else {
      khai = {
        ...khai,
        gesture: undefined,
        poseOverride: KHAI_POSES.holdStackFlip((local - STEP_SEC) * 6),
        emotion: 'panicked',
      };
      khaiStack = 'flipping';
    }
  }

  const overhead = (shake = 0) => KHAI_POSES.holdOverhead(shake);
  if (shotNum === 5) {
    const raise = easeInOut(ramp(local, TOSS_SEC, 0.2));
    khai = {
      ...khai,
      gesture: undefined,
      poseOverride: blendPoseConfigsFull(
        KHAI_POSES.holdStackFlip(0),
        overhead(),
        raise,
        manhDefinition.baseAppearance.proportions
      ),
      emotion: 'ecstatic',
    };
    if (local >= TOSS_SEC) khaiSheet = 'overhead';
  }
  if (shotNum >= 6 && shotNum <= 9) {
    const windows: Array<[number, number]> = [
      [word('b02', 'Đây', 8.98), 0.44],
      [word('b02', 'Nhà', 11.03), 0.8],
    ];
    const shake = windows.reduce(
      (v, [from, dur]) => (t >= from && t < from + dur ? Math.sin((t - from) * Math.PI * 11) : v),
      0
    );
    khai = { ...khai, gesture: undefined, poseOverride: overhead(shake), emotion: 'ecstatic' };
    khaiSheet = 'overhead';
  }
  if (shotNum === 10) {
    const lower = easeInOut(ramp(local, 0.05, 0.35));
    const lay = easeInOut(ramp(local, 0.38, 0.2));
    const idle = resolveFor(manhDefinition, 'front', 'idle');
    const low: PoseConfig = {
      ...idle,
      leftArmTarget: khaiArm('left', { x: KHAI_GRAB_X + 52, y: 1252 }, 1),
      rightArmTarget: khaiArm('right', { x: KHAI_GRAB_X - 52, y: 1252 }, 1),
      leftHand: 'hold',
      rightHand: 'hold',
    };
    const lowered = blendPoseConfigsFull(overhead(), low, lower, manhDefinition.baseAppearance.proportions);
    // Then the CHAR-LEFT hand carries the page onto the table.
    const laying: PoseConfig = {
      ...lowered,
      leftArmTarget: khaiArm('left', { x: TABLE_PAGE.x + 8, y: TABLE_PAGE.y }, 1),
    };
    khai = {
      ...khai,
      gesture: undefined,
      poseOverride: blendPoseConfigsFull(lowered, laying, lay, manhDefinition.baseAppearance.proportions),
      emotion: 'wistful_sad',
    };
    sheetDroop = 28 * lower;
    if (local < 0.38) khaiSheet = 'overhead';
    else if (lay < 1) fallingSheet = { x: lerp(KHAI_GRAB_X, TABLE_PAGE.x, lay), y: lerp(1245, TABLE_PAGE.y, lay) };
  }
  if (shotNum === 11) {
    const w = envelope(local, 0.05, 1.0, 0.2);
    const stroke = easeInOut(ramp(local, 0.3, 0.55));
    khai = {
      ...khai,
      // CHAR-RIGHT hand runs down the gold chain once while the chest puffs out.
      rightArmTarget: khaiArm('right', { x: KHAI_GRAB_X - 16, y: lerp(1192, 1252, stroke) }, w),
      ...(w > 0.4 ? hand('right', 'pinch') : {}),
      squashYOffset: 0.025 * ramp(local, 0.2, 0.5),
      performanceOverride: { shoulderRaise: 5 * ramp(local, 0.2, 0.5) },
      headPitchOffset: -5,
      emotion: 'forced_confident',
    };
  }
  if (shotNum === 12) khai = { ...khai, emotion: 'forced_confident' };
  if (shotNum === 13) {
    const dart = local < 0.4 ? (Math.floor(local / 0.1) % 2 === 0 ? -0.9 : 0.9) : 0.9;
    // Sunglasses snap down at 0.3 s with a 2-frame bounce (low → normal → low).
    const since = frame - startFrame - Math.round(0.3 * fps);
    const low = since >= 0 && since !== 1;
    khai = {
      ...khai,
      emotion: 'caught',
      eyeLookX: dart,
      outfit: low ? { ...MANH_EP08_OUTFIT, glassesPosition: 'low' } : MANH_EP08_OUTFIT,
    };
    templeDrop = true;
  }

  /* ---------------- Khải-attached world items */
  const state = buildCastState(manhDefinition, manhOutfits, khai);
  const glass =
    shotNum <= 3
      ? {
          x: state.worldSockets.leftPalm.x,
          y: state.worldSockets.leftPalm.y,
          tiltDeg: shotNum === 3 ? 70 * easeInOut(ramp(local, 0.15, 0.6)) : 0,
        }
      : null;
  const spill = glass && shotNum === 3 ? { x: glass.x + 24, y: glass.y - 22, t: local - 0.4 } : null;

  const beamOn = (shotNum === 5 && local >= 0.45) || (shotNum >= 6 && shotNum <= 9);
  const beamOpacity = beamOn ? 1 : shotNum === 10 ? Math.max(0, 1 - (frame - startFrame + 1) / 2) : 0;
  const top = buildCastState(manhDefinition, manhOutfits, { ...khaiAt(baseX), gesture: undefined, poseOverride: overhead() })
    .worldSockets;
  const beamAt =
    beamOpacity > 0
      ? { x: (top.leftPalm.x + top.rightPalm.x) / 2, y: (top.leftPalm.y + top.rightPalm.y) / 2 }
      : null;

  return {
    viewBox: `${view.x} ${view.y} ${view.w} ${view.h}`,
    khai,
    hung,
    luc,
    tuan,
    tagSwingDeg,
    stacks,
    khaiStack,
    khaiSheet,
    sheetDroop,
    fallingSheet,
    beamOpacity,
    beamAt,
    glass,
    spill,
    templeDrop,
    sheetEdge: shotNum === 7 ? { x: view.x - 24, y: view.y + view.h * 0.4 } : null,
    focus: shotNum === 1 ? 0 : shotNum === 2 ? clamp01((local - 0.25) / 0.4) : 1,
  };
}
