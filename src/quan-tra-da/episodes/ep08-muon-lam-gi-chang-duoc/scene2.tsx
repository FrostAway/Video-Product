/**
 * Framing and acting for S15–S26 (scene 2: the ledger; scene 3: the confirmation letter).
 * All times are in seconds; word cues come from the generated voice timeline.
 * Hands are always the kit's hand shapes, moved with shoulder / elbow / forearm IK targets.
 */
import {
  blendPoseConfigsFull,
  resolvePoseForView,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import { chuBayDefinition, chuBayOutfits, manhDefinition, manhOutfits, tuanDefinition } from '../../characters';
import { buildCastState } from '../../characters/base';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { KHAI_POSES, tuanThighSlap } from './acting';
import { restPose, SEAT_DROP, seatedProps, seatPose, SIT } from './khaiSeat';
import { clamp01, easeInOut, lerp } from './props/util';
import { armsOf, frameOn, headSizeOf, type CastProps, type Point } from './scene1';
import type { Ep08Shot } from './shots';
import { EP08_STAGING } from './staging';

export const SCENE2_FIRST_SHOT = 15;
export const SCENE2_LAST_SHOT = 26;

const st = EP08_STAGING.characters;
const sign = EP08_STAGING.sponsorSign;
const { proportions, accessories } = manhDefinition.baseAppearance;

/** Where the confirmation letter lies on the counter from the end of S22 (left of the stored ledger). */
export const LETTER_ON_COUNTER: Point = { x: 752, y: 905 };
/**
 * Props lying on the counter top are drawn small and squashed vertically (the set's slight top-down angle).
 * The open ledger is ~64 px wide (the thermos is 44 px, so ~1.45x); the letter is ~52 px wide.
 */
export const LEDGER_FLAT_SCALE = 0.34;
export const LETTER_FLAT_SCALE = 0.7;
export const FLAT_SQUASH = 0.65;
/** Red circle progress stops here, so the ends of the stroke do not close. */
export const CIRCLE_OPEN_END = 0.92;
/** Where the briefcase rests on his lap after S21: behind the tabletop, hidden by it. */
export const BRIEFCASE_ON_LAP: Point = { x: SIT.x, y: 1222 };
const BRIEFCASE_SCALE = 0.9;
/** Chest height of the seated Khải, above the tabletop's back edge (frame px). */
export const CHEST: Point = { x: SIT.x, y: 1085 };
export const FLOOR_Y = 1278;

/* ------------------------------------------------------------------ helpers */

const wordSec = (
  generated: GeneratedEpisodeTimeline | undefined,
  beat: string,
  word: string,
  fallback: number
): number =>
  generated?.beats.find((b) => b.id === `ep08_${beat}`)?.words.find((w) => w.word.startsWith(word))
    ?.startSec ?? fallback;

const beatEnd = (generated: GeneratedEpisodeTimeline | undefined, beat: string, fallback: number) =>
  generated?.beats.find((b) => b.id === `ep08_${beat}`)?.endSec ?? fallback;

/** 0 → 1 over `dur` from `from` (seconds). */
const ramp = (t: number, from: number, dur: number) => clamp01((t - from) / dur);

/** 0 → 1 (ease) from `from`, hold, back to 0 after `to`. */
const envelope = (t: number, from: number, to: number, inSec = 0.2, outSec = 0.3) =>
  easeInOut(Math.min(ramp(t, from, inSec), 1 - ramp(t, to, outSec)));

type View = { x: number; y: number; w: number; h: number };
const viewBoxOf = (v: View) => `${v.x} ${v.y} ${v.w} ${v.h}`;
const mixView = (a: View, b: View, p: number): View => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
});
/** A view of width `w` (height follows the frame ratio) with `at` on (fx, fy) of the frame. */
const viewOn = (at: Point, w: number, fx = 0.5, fy = 0.45): View => {
  const h = (w * 1920) / 1080;
  return { x: at.x - w * fx, y: at.y - h * fy, w, h };
};

const faceOf = (props: CastProps, kind: 'chu' | 'khai'): Point =>
  (kind === 'chu'
    ? buildCastState(chuBayDefinition, chuBayOutfits, props)
    : buildCastState(manhDefinition, manhOutfits, props)
  ).worldSockets.faceCenter;

/* ------------------------------------------------------------------ fixed framing */

const CHU_BASE: CastProps = { ...st.chu_bay, emotion: 'cold_pro' };
const CHU_FACE = faceOf(CHU_BASE, 'chu');
const CHU_HEAD = headSizeOf(chuBayDefinition, st.chu_bay.scale);
const KHAI_HEAD = headSizeOf(manhDefinition, SIT.scale);
const KHAI_SEATED_FACE = faceOf(seatedProps(0), 'khai');
const chuArms = armsOf({ def: chuBayDefinition, outfits: chuBayOutfits, base: CHU_BASE });

/** Standing Khải (3/4 toward SCREEN-RIGHT), feet on the same floor line as his chair. */
export const standPose = (turnX: number): PoseConfig =>
  resolvePoseForView('idle', turnX, proportions, false, accessories);
export const STAND_ROOT_Y = (() => {
  const s = buildCastState(manhDefinition, manhOutfits, {
    x: SIT.x,
    y: 0,
    scale: SIT.scale,
    view: 'three_quarter_right',
    poseOverride: standPose(0.5),
    seatDropOverride: 0,
    performanceOverride: { customTurnX: 0.5 },
  } as CastProps).worldSockets;
  return FLOOR_Y - (s.leftAnkle.y + s.rightAnkle.y) / 2;
})();
export const STAND_FACE_Y = (() => {
  const s = buildCastState(manhDefinition, manhOutfits, {
    x: SIT.x,
    y: STAND_ROOT_Y,
    scale: SIT.scale,
    view: 'three_quarter_right',
    poseOverride: standPose(0.5),
    seatDropOverride: 0,
    performanceOverride: { customTurnX: 0.5 },
  } as CastProps).worldSockets;
  return s.faceCenter.y;
})();

const VIEW = {
  // Sign inserts: line 3 (the main line of the original board) fills ~82% of the width; its size is 5% of the frame height.
  s15a: viewOn({ x: sign.x + sign.width * 0.5, y: sign.y + sign.height * 0.5 + 34 }, 186, 0.5, 0.4),
  s15b: viewOn({ x: sign.x + sign.width * 0.5, y: sign.y + sign.height * 0.5 }, 186, 0.5, 0.4),
  s16: frameOn(CHU_HEAD, 0.15, st.chu_bay.x, CHU_FACE.y),
  s17: viewOn({ x: 628, y: 903 }, 92, 0.5, 0.5),
  s18: frameOn(CHU_HEAD, 0.24, st.chu_bay.x, CHU_FACE.y),
  s19: frameOn(KHAI_HEAD, 0.24, SIT.x + 20, KHAI_SEATED_FACE.y),
  s20: frameOn(headSizeOf(tuanDefinition, st.tuan.scale), 0.15, st.tuan.x - 30, 1097),
  s21: frameOn(KHAI_HEAD, 0.15, SIT.x, KHAI_SEATED_FACE.y),
  s22: frameOn(
    KHAI_HEAD,
    0.13,
    (SIT.x + st.chu_bay.x) / 2,
    (CHU_FACE.y + STAND_FACE_Y) / 2
  ),
  s23: viewOn(LETTER_ON_COUNTER, 76, 0.5, 0.5),
  s26: frameOn(KHAI_HEAD, 0.24, SIT.x, KHAI_SEATED_FACE.y),
  s24sign: viewOn({ x: sign.x + sign.width * 0.5, y: sign.y + sign.height * 0.5 }, 300, 0.5, 0.45),
};

/* ------------------------------------------------------------------ frame description */

export interface LedgerState {
  /** 'stored' = closed, hanging under the counter top where it started. */
  kind: 'stored' | 'closed_moving' | 'open';
  x: number;
  y: number;
  /** Horizontal squash while the cover swings open (0.4 → 1). */
  scaleX: number;
  scale: number;
  /** Sweep progress of the two highlighted lines. */
  highlights: [number, number];
}

export interface BriefcaseState {
  x: number;
  y: number;
  openDeg: number;
}

export interface LetterState {
  x: number;
  y: number;
  scale: number;
  rot: number;
  /** Circle progress (0..CIRCLE_OPEN_END). */
  circle: number;
  /** In Khải's hands (drawn over him) rather than lying on the counter behind him. */
  held: boolean;
  /** 0 = held upright, 1 = lying flat on the counter (squashed by the set's top-down angle). */
  flat: number;
}

export interface Scene2Frame {
  viewBox: string;
  chuBay: Partial<CastProps>;
  /** Chú Bảy's arms drawn over the ledger (S16). */
  chuBayArmsFront: boolean;
  khai: CastProps;
  tuan: Partial<CastProps>;
  /** His stack lies on the far thigh (from S20). */
  tuanStackFar: boolean;
  ledger: LedgerState;
  /** `null` = the briefcase stays where it is parked / on his lap. */
  briefcase: BriefcaseState | null;
  /** The letter held in Khải's hands or lying on the counter; `null` = not out of the briefcase yet. */
  letter: LetterState | null;
  signCircle: number;
  /** Glass-crack burst progress 0..1 (negative = none) and its centre on the sign. */
  crack: number;
  crackAt: Point;
  /** INSERT shot: a counter-wood backdrop hides every character; only the props are drawn. */
  insertWood: boolean;
  /** Cushion squash is not needed after S14b. */
  cushionSquash: number;
}

const STORED: Point = { x: EP08_STAGING.ledger.x, y: EP08_STAGING.ledger.y };
const OPEN_AT: Point = { x: EP08_STAGING.ledger.openX, y: EP08_STAGING.ledger.openY };

export function resolveScene2(args: {
  shots: Ep08Shot[];
  shotNum: number;
  shotId: string;
  frame: number;
  fps: number;
  generated?: GeneratedEpisodeTimeline;
}): Scene2Frame {
  const { shots, shotNum, shotId, frame, fps, generated } = args;
  const t = frame / fps;
  const shot = shots.find((s) => s.id === shotId) ?? shots[0];
  const local = t - shot.startSec;
  const seatedY = SIT.y;

  const frameOut: Scene2Frame = {
    viewBox: viewBoxOf({ x: 0, y: 0, w: 1080, h: 1920 }),
    chuBay: {},
    chuBayArmsFront: false,
    khai: seatedProps(0, { poseOverride: restPose(0), y: seatedY }),
    tuan: {},
    tuanStackFar: shotNum >= 20,
    ledger:
      shotNum >= 17
        ? { kind: 'open', ...OPEN_AT, scaleX: 1, scale: 1, highlights: [1, 1] }
        : { kind: 'stored', ...STORED, scaleX: 1, scale: 1, highlights: [0, 0] },
    briefcase: shotNum >= 22 ? { ...BRIEFCASE_ON_LAP, openDeg: 70 } : null,
    letter: shotNum >= 24 ? { ...LETTER_ON_COUNTER, scale: LETTER_FLAT_SCALE, rot: -3, circle: CIRCLE_OPEN_END, held: false, flat: 1 } : null,
    signCircle: shotNum >= 25 ? 1 : 0,

    crack: -1,
    crackAt: { x: sign.x + 100, y: sign.y + 40 },
    cushionSquash: 0,
    insertWood: false,
  };

  /* ------------------------------ S15: the sponsor sign on the pole */
  if (shotNum === 15) {
    // Camera tilts slightly up (the view moves up the pole); the sign keeps swinging on its wire.
    frameOut.viewBox = viewBoxOf(mixView(VIEW.s15a, VIEW.s15b, easeInOut(local / (shot.endSec - shot.startSec))));
    return frameOut;
  }

  /* ------------------------------ S16: Chú Bảy drags the closed ledger toward himself and flips it open */
  if (shotNum === 16) {
    // CHAR-LEFT hand (SCREEN-RIGHT side) hooks the ledger's right edge, drags it ~10 px toward him,
    // then flips the cover over toward SCREEN-LEFT. He never looks up.
    const reach = easeInOut(ramp(local, 0, 0.15)) * (1 - 0.7 * ramp(local, 0.85, 0.15));
    const pull = easeInOut(ramp(local, 0.15, 0.25));
    const open = ramp(local, 0.5, 0.3);
    const cx = lerp(STORED.x, OPEN_AT.x, pull);
    if (open <= 0) {
      frameOut.ledger = { kind: pull > 0 ? 'closed_moving' : 'stored', x: cx, y: STORED.y, scaleX: 1, scale: 1, highlights: [0, 0] };
    } else {
      frameOut.ledger = {
        kind: 'open',
        x: OPEN_AT.x,
        y: OPEN_AT.y,
        scaleX: lerp(0.4, 1, easeInOut(open)),
        scale: 1,
        highlights: [0, 0],
      };
    }
    const edge = open <= 0 ? cx + 20 : OPEN_AT.x + 32 * frameOut.ledger.scaleX;
    frameOut.chuBay = {
      emotion: 'cold_pro',
      eyeLookY: 0.85,
      eyeLookX: -0.25,
      headPitchOffset: 5,
      leftArmTarget: chuArms('left', { x: edge, y: OPEN_AT.y + 3 }, reach),
      leftHandGesture: 'grab_pull',
    };
    frameOut.chuBayArmsFront = true;
    frameOut.viewBox = viewBoxOf(VIEW.s16);
    return frameOut;
  }

  /* ------------------------------ S17: the open ledger, two lines highlighted */
  if (shotNum === 17) {
    frameOut.ledger = {
      kind: 'open',
      ...OPEN_AT,
      scaleX: 1,
      scale: 1,
      highlights: [ramp(local, 0.2, 0.4), ramp(local, 0.8, 0.4)],
    };
    // Hands out of the frame: both rest low beside his hips.
    frameOut.chuBay = {
      emotion: 'cold_pro',
      rightArmTarget: chuArms('right', { x: st.chu_bay.x - 70, y: 960 }, 1),
      leftArmTarget: chuArms('left', { x: st.chu_bay.x + 70, y: 960 }, 1),
    };
    frameOut.insertWood = true;
    frameOut.viewBox = viewBoxOf(VIEW.s17);
    return frameOut;
  }

  /* ------------------------------ S18: Chú Bảy looks over his glasses at Khải (SCREEN-LEFT) */
  if (shotNum === 18) {
    const cue = wordSec(generated, 'b09', 'anh', 46.31);
    const look = easeInOut(ramp(t, cue - 0.05, 0.22));
    frameOut.ledger = {
      kind: 'open',
      ...OPEN_AT,
      scaleX: 1,
      scale: 1,
      highlights: [1, 1],
    };
    frameOut.chuBay = {
      emotion: 'cold_pro',
      // Eyes on the ledger (down-left), then up over the glasses' rims and toward Khải, chin dipped.
      eyeLookX: lerp(-0.3, -1, look),
      eyeLookY: lerp(0.9, 0.45, look),
      headPitchOffset: lerp(3, 8, look),
    };
    frameOut.viewBox = viewBoxOf(VIEW.s18);
    return frameOut;
  }

  /* ------------------------------ S19: Khải's forced laugh, rubbing his palms */
  if (shotNum === 19) {
    // Forced laugh with the fingers_poke gesture, front view so both hands stay in sight.
    const poke = clamp01((local - 0.15) / 1.8);
    const seat = seatPose(0);
    const pose: PoseConfig = {
      ...KHAI_POSES.fingersPoke(poke),
      leftLegTarget: seat.leftLegTarget,
      rightLegTarget: seat.rightLegTarget,
      leftAnkleRotationOverride: seat.leftAnkleRotationOverride,
      rightAnkleRotationOverride: seat.rightAnkleRotationOverride,
      seatDrop: undefined,
    };
    pose.bodyLean = (pose.bodyLean ?? 0) + 5 * easeInOut(ramp(local, 0.1, 0.4));
    frameOut.khai = seatedProps(0, {
      poseOverride: pose,
      emotion: 'forced_laugh',
      performanceOverride: { shoulderRaise: 4 },
    });
    frameOut.viewBox = viewBoxOf(VIEW.s19);
    return frameOut;
  }

  /* ------------------------------ S20: Tuấn slaps his thigh twice */
  if (shotNum === 20) {
    const p = (local / 0.4) % 1;
    frameOut.tuan = {
      emotion: 'laughing',
      poseOverride: tuanThighSlap(p),
    };
    frameOut.viewBox = viewBoxOf(VIEW.s20);
    return frameOut;
  }

  /* ------------------------------ S21: Khải lifts the briefcase, opens it, draws out the letter */
  if (shotNum === 21) {
    const reach = easeInOut(ramp(local, 0, 0.28));
    const lift = easeInOut(ramp(local, 0.28, 0.34));
    const parked: Point = { x: st.khai.parkedBriefcase.x, y: st.khai.parkedBriefcase.y };
    const b: BriefcaseState = {
      x: lerp(parked.x, CHEST.x, lift),
      y: lerp(parked.y, CHEST.y, lift) - 30 * Math.sin(Math.PI * lift),
      openDeg: 70 * easeInOut(ramp(local, 0.62, 0.15)),
    };
    const sheet = easeInOut(ramp(local, 0.72, 0.28));
    const letterAt: Point = { x: b.x + 4 * sheet, y: lerp(b.y - 6, b.y - 62, sheet) };
    frameOut.briefcase = b;
    if (sheet > 0) {
      frameOut.letter = { ...letterAt, scale: 0.9, rot: 0, circle: 0, held: true, flat: 0 };
    }
    const arm = armsOf({ def: manhDefinition, outfits: manhOutfits, base: seatedProps(0) });
    const rest = restPose(0);
    const rightGoal = arm('right', { x: b.x - 32, y: b.y + 2 }, 1);
    const leftHold = arm('left', { x: b.x + 32, y: b.y + 2 }, 1);
    const leftSheet = arm('left', { x: letterAt.x + 4, y: letterAt.y + 40 }, 1);
    const pose: PoseConfig = {
      ...rest,
      rightArmTarget: blendArm(rest.rightArmTarget, rightGoal, reach),
      leftArmTarget: blendArm(rest.leftArmTarget, blendArm(leftHold, leftSheet, sheet), reach),
    };
    frameOut.khai = seatedProps(0, {
      poseOverride: pose,
      emotion: 'happy',
      handGesture: 'grab_pull',
      leftHandGesture: 'grab_pull',
    });
    frameOut.viewBox = viewBoxOf(VIEW.s21);
    return frameOut;
  }

  /* ------------------------------ S22: Khải stands, leans to the counter and lays the letter down */
  if (shotNum === 22) {
    const turnX = 0.5 * easeInOut(ramp(local, 0, 0.3));
    const up = easeInOut(ramp(local, 0.05, 0.5));
    const lean = easeInOut(ramp(local, 0.4, 0.9)) * (1 - easeInOut(ramp(local, 1.9, 0.5)) * 0.6);
    const lay = easeInOut(ramp(local, 1.3, 0.25));
    const release = easeInOut(ramp(local, 1.55, 0.3));
    const carry = easeInOut(ramp(local, 0.5, 0.8));
    const sd = lerp(SEAT_DROP, 0, up);
    const pelvisY = lerp(SIT.chairY, STAND_ROOT_Y, up);
    const y = pelvisY - sd * SIT.scale;
    const legs = blendPoseConfigsFull(seatPose(turnX), standPose(turnX), up, proportions);
    const baseProps = seatedProps(turnX, {
      y,
      view: 'three_quarter_right',
      poseOverride: legs,
      seatDropOverride: sd,
      performanceOverride: { customTurnX: turnX },
    });
    const arm = armsOf({ def: manhDefinition, outfits: manhOutfits, base: baseProps });
    const hover: Point = { x: LETTER_ON_COUNTER.x, y: LETTER_ON_COUNTER.y - 12 };
    const letterAt: Point = {
      x: lerp(CHEST.x, hover.x, carry),
      y: lerp(CHEST.y - 20, lerp(hover.y, LETTER_ON_COUNTER.y, lay), carry),
    };
    const held = local < 1.55;
    frameOut.letter = {
      x: held ? letterAt.x : LETTER_ON_COUNTER.x,
      y: held ? letterAt.y : LETTER_ON_COUNTER.y,
      scale: lerp(0.9, LETTER_FLAT_SCALE, lay),
      rot: -3 * lay,
      circle: 0,
      held,
      flat: lay,
    };
    const grip = 1 - release;
    const rightHand = arm('right', { x: letterAt.x - 30, y: letterAt.y + 6 }, grip);
    const leftHand = arm('left', { x: letterAt.x + 30, y: letterAt.y + 6 }, grip);
    frameOut.khai = {
      ...baseProps,
      poseOverride: {
        ...legs,
        bodyLean: legs.bodyLean + 9 * lean,
        rightArmTarget: rightHand,
        leftArmTarget: leftHand,
      },
      emotion: 'happy',
      handGesture: 'hold',
      leftHandGesture: 'hold',
      headPitchOffset: 11 * envelope(local, 1.5, 1.95, 0.2, 0.3),
    };
    frameOut.briefcase = { ...BRIEFCASE_ON_LAP, openDeg: 70 };
    frameOut.viewBox = viewBoxOf(VIEW.s22);
    return frameOut;
  }

  /* ------------------------------ S23: the letter lying on the counter, a marker circle on "CHỢ" */
  if (shotNum === 23) {
    frameOut.letter = {
      ...LETTER_ON_COUNTER,
      scale: LETTER_FLAT_SCALE,
      rot: -3,
      circle: CIRCLE_OPEN_END * ramp(local, 0.3, 0.4),
      held: false,
      flat: 1,
    };
    frameOut.insertWood = true;
    frameOut.viewBox = viewBoxOf(VIEW.s23);
    return frameOut;
  }

  /* ------------------------------ S24: glasses up, chin up, then the camera lands on the sign */
  if (shotNum === 24) {
    const lift = easeInOut(ramp(local, 0, 0.3));
    const push = envelope(local, 0.02, 0.2, 0.12, 0.1);
    const nudge = ramp(local, 0.12, 0.12);
    const glassesAt: Point = { x: CHU_FACE.x - 8, y: CHU_FACE.y + 9 - 5 * nudge };
    frameOut.chuBay = {
      emotion: 'cold_pro',
      rightArmTarget: chuArms('right', glassesAt, push),
      handGesture: 'point',
      headPitchOffset: -9 * lift,
      eyeLookX: lerp(0, 1, lift),
      eyeLookY: lerp(0, -0.35, lift),
    };
    const move = easeInOut(ramp(local, 0.3, 0.5));
    frameOut.viewBox = viewBoxOf(mixView(VIEW.s18, VIEW.s24sign, move));
    const circleStart = 0.7;
    frameOut.signCircle = ramp(local, circleStart, 0.4);
    const burst = (local - 1.1) / 0.18;
    frameOut.crack = burst >= 0 ? clamp01(burst) : -1;
    return frameOut;
  }

  /* ------------------------------ S25: deadpan line, one eyebrow up at the end */
  if (shotNum === 25) {
    const end = beatEnd(generated, 'b12', 62.567);
    frameOut.chuBay = {
      emotion: 'cold_pro',
      eyeLookX: 1,
      eyeLookY: -0.2,
      headPitchOffset: -9,
      browAsymmetry: 4 * easeInOut(ramp(t, end - 0.45, 0.2)),
    };
    frameOut.viewBox = viewBoxOf(VIEW.s18);
    return frameOut;
  }

  /* ------------------------------ S26: Khải shrinks, poking his fingertips together */
  const poke = clamp01((local - 0.4) / 1.6);
  const rest = seatPose(0);
  const pokePose: PoseConfig = {
    ...KHAI_POSES.fingersPoke(poke),
    leftLegTarget: rest.leftLegTarget,
    rightLegTarget: rest.rightLegTarget,
    leftAnkleRotationOverride: rest.leftAnkleRotationOverride,
    rightAnkleRotationOverride: rest.rightAnkleRotationOverride,
    seatDrop: undefined,
  };
  frameOut.khai = seatedProps(0, {
    poseOverride: pokePose,
    emotion: 'embarrassed',
    blushIntensity: 1,
    eyeLookY: 0.9,
    eyeLookX: 0,
    headPitchOffset: 6 * easeInOut(ramp(local, 0, 0.3)),
    performanceOverride: { shoulderRaise: 6 * easeInOut(ramp(local, 0, 0.3)) },
  });
  frameOut.viewBox = viewBoxOf(VIEW.s26);
  return frameOut;
}

type ArmTarget = NonNullable<PoseConfig['leftArmTarget']>;
export const blendArm = (a: ArmTarget | undefined, b: ArmTarget | undefined, p: number): ArmTarget => {
  if (!a || !b) return (b ?? a) as ArmTarget;
  const ea = a.elbowPoint;
  const eb = b.elbowPoint;
  return {
    x: lerp(a.x, b.x, p),
    y: lerp(a.y, b.y, p),
    elbowBend: lerp(a.elbowBend ?? 0, b.elbowBend ?? 0, p),
    ...(ea && eb ? { elbowPoint: { x: lerp(ea.x, eb.x, p), y: lerp(ea.y, eb.y, p) } } : {}),
  };
};

/** Camera for the sign insert S46 (same framing as the end of S15). */
export const SIGN_INSERT_VIEWBOX = viewBoxOf(VIEW.s15b);
