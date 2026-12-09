/**
 * Framing and acting for S43–S48 (the ending): Khải hugs his briefcase, Chú Bảy picks up the marker,
 * stands up, walks out to the sign (hard cut: the path is never shown), corrects it, caps the pen;
 * S48 is the last live 0.6 s before the freeze. Times are in seconds; word cues come from the generated
 * voice timeline. Hands are the kit's hand shapes, moved with shoulder / elbow / forearm IK targets.
 */
import React from 'react';
import {
  blendPoseConfigsFull,
  computeLocomotionPose,
  computeSquatToStandAt,
  getHugFrame,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import type { MouthParams } from '@pinla/character-kit/lipsync';
import { chuBayDefinition, chuBayOutfits, khaiDefinition, khaiOutfits, tuanDefinition, tuanOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { resolveFor } from './acting';
import { seatedProps, SIT } from './khaiSeat';
import { clamp01, easeInOut, lerp } from './props/util';
import { computeSignWriting, SIGN_TALL_H, SIGN_WRITE_SEC } from './props/SponsorSign';
import { blendArm } from './scene2';
import { CHU_RIGHT_REST, KHAI_STAND_ROOT_Y, SLAM_CROUCH, SLAM_DOWN_P, slamBody } from './scene3';
import { armsOf, frameOn, headSizeOf, type CastProps, type Point } from './scene1';
import type { Ep08Shot } from './shots';
import { EP08_STAGING } from './staging';

export const SCENE4_FIRST_SHOT = 43;

const st = EP08_STAGING.characters;
const sign = EP08_STAGING.sponsorSign;
const PEN = EP08_STAGING.markerPen;
const chuP = chuBayDefinition.baseAppearance.proportions;
const khaiP = khaiDefinition.baseAppearance.proportions;

/* ------------------------------------------------------------------ helpers */

type View = { x: number; y: number; w: number; h: number };
const viewBoxOf = (v: View) => `${v.x} ${v.y} ${v.w} ${v.h}`;
const ramp = (t: number, from: number, dur: number) => clamp01((t - from) / dur);
const seg = (t: number, from: number, to: number) => easeInOut(ramp(t, from, to - from));

const lastWordSec = (
  generated: GeneratedEpisodeTimeline | undefined,
  beat: string,
  prefix: string,
  fallback: number
): number => {
  const words = generated?.beats.find((b) => b.id === `ep08_${beat}`)?.words ?? [];
  const hits = words.filter((w) => w.word.startsWith(prefix));
  return hits.length ? hits[hits.length - 1].startSec : fallback;
};

const faceOf = (
  def: Parameters<typeof buildCastState>[0],
  outfits: Parameters<typeof buildCastState>[1],
  props: CastProps
): Point => buildCastState(def, outfits, props).worldSockets.faceCenter;

/* ------------------------------------------------------------------ Chú Bảy: seated at the counter (S44) */

const CHU_BASE: CastProps = { ...st.chu_bay, emotion: 'cold_pro' };
const CHU_HEAD = headSizeOf(chuBayDefinition, st.chu_bay.scale);
const CHU_FACE = faceOf(chuBayDefinition, chuBayOutfits, CHU_BASE);
const chuSeatedArms = armsOf({ def: chuBayDefinition, outfits: chuBayOutfits, base: CHU_BASE });

/** Where the cap rests once it is off: on the counter in front of the ledger, within his CHAR-LEFT reach. */
export const CAP_SPOT: Point = { x: PEN.capX, y: PEN.y + 1 };

const PEN_ANGLE_HOLD = -14;
/** Marker length from the grip to the tip (px at scale 1, drawn at the grip's origin). */
const PEN_TIP_LEN = 24;
const tipOf = (grip: Point, angleDeg: number, len = PEN_TIP_LEN): Point => ({
  x: grip.x + len * Math.cos((angleDeg * Math.PI) / 180),
  y: grip.y + len * Math.sin((angleDeg * Math.PI) / 180),
});

/* ------------------------------------------------------------------ Chú Bảy: standing out on the sidewalk */

const OUT_SCALE = 1.0;
/** Soles on the sidewalk between the counter and the tea table: farther from the camera than Khải and Tuấn. */
const OUT_FEET_Y = 1135;
const SOLE = chuP.legLength + 14;
const OUT_HIP_Y = OUT_FEET_Y - SOLE * OUT_SCALE;
/** A small lean-in from X0 to X1 over the writing (collar stays clear of the first letters). */
const OUT_X0 = 726;
const OUT_X1 = 738;

const chuOutBase = (x: number): CastProps => ({
  x,
  y: OUT_HIP_Y,
  scale: OUT_SCALE,
  view: 'three_quarter_right',
  emotion: 'cold_pro',
});
const CHU_OUT_HEAD = headSizeOf(chuBayDefinition, OUT_SCALE);
const IDLE_OUT: PoseConfig = resolveFor(chuBayDefinition, 'three_quarter_right', 'idle');
const chuOutArms = armsOf({
  def: chuBayDefinition,
  outfits: chuBayOutfits,
  base: { ...chuOutBase(OUT_X1), poseOverride: IDLE_OUT },
});
const OUT_COLLAR = buildCastState(chuBayDefinition, chuBayOutfits, {
  ...chuOutBase(OUT_X1),
  poseOverride: IDLE_OUT,
}).worldSockets.collar;

/** The kit's write_on_surface pose with the marker tip on the sign at `progress` (0..1 of the whole writing). */
const writeOut = (progress: number) => {
  const { tip } = computeSignWriting(progress);
  const x = lerp(OUT_X0, OUT_X1, easeInOut(clamp01(progress)));
  const tipRoot = { x: (tip.x - x) / OUT_SCALE, y: (tip.y - OUT_HIP_Y) / OUT_SCALE - SOLE };
  const pose = resolveFor(chuBayDefinition, 'three_quarter_right', 'write_on_surface', {
    side: 'right',
    penPath: [tipRoot],
    writeProgress: 0,
  });
  return { x, pose: { ...pose, seatDrop: 0 } as PoseConfig };
};
const WRITE_END = writeOut(1);

/* ------------------------------------------------------------------ Khải: hugging the briefcase */

const KHAI_HUG: PoseConfig = resolveFor(khaiDefinition, 'front', 'hug_object_chest');
const KHAI_HEAD = headSizeOf(khaiDefinition, SIT.scale);
const HUG_FRAME = getHugFrame(0, false, khaiP);
const HUG_SLOT_CENTER = HUG_FRAME.slotCenter;
/** Briefcase art is 56 x 40; scaled to the hug frame (2 x halfW wide). */
const HUG_CASE_SCALE = (HUG_FRAME.halfW * 2) / 56;

export const khaiHugged = (briefcase: React.ReactNode): NonNullable<CastProps['customSlots']> => ({
  hugged: (
    <g transform={`translate(${HUG_SLOT_CENTER.x}, ${HUG_SLOT_CENTER.y}) scale(${HUG_CASE_SCALE})`}>{briefcase}</g>
  ),
});

const khaiStraighten = (tS: number): CastProps => {
  // From the crouch of the slam to upright, in 0.4 s; arms are already hugging.
  const k = seg(tS, 0, 0.4);
  const crouch = slamBody(SLAM_DOWN_P, SLAM_CROUCH);
  const crouchHug: PoseConfig = {
    ...crouch.pose,
    leftArmTarget: KHAI_HUG.leftArmTarget,
    rightArmTarget: KHAI_HUG.rightArmTarget,
    leftHand: KHAI_HUG.leftHand,
    rightHand: KHAI_HUG.rightHand,
    leftWristRotationOverride: KHAI_HUG.leftWristRotationOverride,
    rightWristRotationOverride: KHAI_HUG.rightWristRotationOverride,
    armLayerOrder: KHAI_HUG.armLayerOrder,
  };
  const pose = k < 1 ? blendPoseConfigsFull(crouchHug, KHAI_HUG, k, khaiP) : KHAI_HUG;
  return seatedProps(0, {
    y: KHAI_STAND_ROOT_Y,
    view: 'front',
    poseOverride: pose,
    seatDropOverride: lerp(crouch.seatDrop, 0, k),
    // Chin up.
    headPitchOffset: -7,
  });
};

/* ------------------------------------------------------------------ frame */

export interface PenDraw {
  x: number;
  y: number;
  angle: number;
  capped: boolean;
}

export interface Scene4Frame {
  /** `null` = keep the master framing. */
  viewBox: string | null;
  khai: CastProps | null;
  /** Khải's mouth (S48: hanging open). */
  khaiMouth: MouthParams | null;
  khaiHugging: boolean;
  /** Chú Bảy's complete props; `null` = Ep08's seated default. */
  chuBay: CastProps | null;
  /** Drawn on the sidewalk in front of the counter (after the sign) instead of behind the counter. */
  chuFront: boolean;
  /** S46 is an insert of the sign alone. */
  insertOnly: boolean;
  signTall: boolean;
  /** 0..1 over the whole writing; the marker tip is the socket of `chuBay` in the writing frames. */
  signWrite: number;
  /** The marker is held through the kit's right-hand slot (S45b). */
  penInSlot: boolean;
  /** The marker follows his CHAR-RIGHT palm; `null` = it lies on the counter. */
  pen: PenDraw | null;
  penOnCounter: { capped: boolean } | null;
  /** The cap while it is in his CHAR-LEFT hand (world px) or lying on the counter. */
  cap: { x: number; y: number; rot: number } | null;
  tuan: Partial<CastProps>;
  hung: Partial<CastProps>;
  luc: Partial<CastProps>;
  /** Seconds the stage stays live in S48 before the freeze. */
  liveSec: number;
}

const blank = (): Scene4Frame => ({
  viewBox: null,
  khai: null,
  khaiMouth: null,
  khaiHugging: false,
  chuBay: null,
  chuFront: false,
  insertOnly: false,
  signTall: false,
  signWrite: 0,
  penInSlot: false,
  pen: null,
  penOnCounter: { capped: true },
  cap: null,
  tuan: {},
  hung: {},
  luc: {},
  liveSec: 0,
});

/** Last live seconds of S48 before the white flash and the freeze. */
export const S48_LIVE_SEC = 0.6;

export function resolveScene4(args: {
  shots: Ep08Shot[];
  shotNum: number;
  shotId: string;
  frame: number;
  fps: number;
  generated?: GeneratedEpisodeTimeline;
}): Scene4Frame {
  const { shots, shotNum, shotId, frame, fps, generated } = args;
  const t = frame / fps;
  const shot = shots.find((s) => s.id === shotId) ?? shots[0];
  const local = Math.max(0, t - shot.startSec);
  const out = blank();
  out.signTall = shotId !== 'S45a' && shotNum >= 45;

  /* ---- Khải: hugging from S43 on (his mouth hangs open in S48) */
  const s43Start = shots.find((s) => s.id === 'S43')?.startSec ?? 0;
  out.khai = { ...khaiStraighten(t - s43Start) };
  out.khaiHugging = true;
  if (shotNum === 48) {
    out.khai = { ...out.khai, emotion: 'speechless', eyeLookY: 0.1 };
    out.khaiMouth = { open: 0.8, width: 0.5, round: 0.3, teeth: 0.12, tongue: 0.2, press: 0, tuck: 0 };
  }

  /* ---- S43: MS Khải, straightening up */
  if (shotNum === 43) {
    const face = faceOf(khaiDefinition, khaiOutfits, khaiStraighten(1));
    out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.15, face.x, face.y));
    return out;
  }

  /* ---- S44: MCU Chú Bảy: picks up the marker (CHAR-RIGHT hand), pulls the cap off with the other, puts it down */
  if (shotNum === 44) {
    const dur = shot.endSec - shot.startSec;
    const thi = lastWordSec(generated, 'b24', 'thì', shot.startSec + 3.0) - shot.startSec;
    const a = Math.min(thi - 0.25, dur - 1.15);
    const grab: Point = { x: PEN.x + 2, y: PEN.y - 1 };
    const holdR: Point = { x: CHU_FACE.x - 30, y: CHU_FACE.y + 42 };
    const tip = tipOf(holdR, PEN_ANGLE_HOLD);
    const pull: Point = { x: tip.x + 34, y: tip.y - 12 };
    const place: Point = { x: CAP_SPOT.x, y: CAP_SPOT.y - 5 };

    const rGrab = chuSeatedArms('right', grab, 1);
    const rHold = chuSeatedArms('right', holdR, 1);
    const lRest = chuSeatedArms('left', tip, 0);
    const lTip = chuSeatedArms('left', tip, 1);
    const lPull = chuSeatedArms('left', pull, 1);
    const lPlace = chuSeatedArms('left', place, 1);

    const rK1 = seg(local, a, a + 0.25);
    const rK2 = seg(local, a + 0.25, a + 0.45);
    const right = blendArm(blendArm(CHU_RIGHT_REST, rGrab, rK1), rHold, rK2);
    const lK1 = seg(local, a + 0.35, a + 0.55);
    const lK2 = seg(local, a + 0.55, a + 0.73);
    const lK3 = seg(local, a + 0.73, a + 0.98);
    const left = blendArm(blendArm(blendArm(lRest, lTip, lK1), lPull, lK2), lPlace, lK3);

    const picked = local >= a + 0.25;
    const capOff = local >= a + 0.55;
    const capPlaced = local >= a + 0.98;
    const props: CastProps = {
      ...CHU_BASE,
      rightArmTarget: right,
      leftArmTarget: left,
      handGesture: picked ? 'hold' : 'open',
      leftHandGesture: 'hold',
      headPitchOffset: -9 + 5 * Math.min(rK1, 1),
      eyeLookY: 0.3 * rK1,
    };
    const sock = buildCastState(chuBayDefinition, chuBayOutfits, props).worldSockets;
    const angle = lerp(0, PEN_ANGLE_HOLD, rK2);
    out.chuBay = props;
    out.penOnCounter = picked ? null : { capped: true };
    out.pen = picked ? { x: sock.rightPalm.x, y: sock.rightPalm.y, angle, capped: !capOff } : null;
    out.cap = capPlaced
      ? { x: CAP_SPOT.x, y: CAP_SPOT.y, rot: 0 }
      : capOff
        ? { x: sock.leftPalm.x, y: sock.leftPalm.y, rot: -20 * (1 - lK3) }
        : null;
    out.viewBox = viewBoxOf(frameOn(CHU_HEAD, 0.24, CHU_FACE.x - 35, CHU_FACE.y));
    return out;
  }

  /* ---- S45a: he stands up behind the counter (0.5 s), turns to SCREEN-RIGHT and walks away */
  if (shotId === 'S45a') {
    const startFrame = Math.round(shot.startSec * fps);
    const localFrame = frame - startFrame;
    const squatDrop = computeSquatToStandAt(0, fps, 0, 0.5, false, {
      turnX: 0,
      isBack: false,
      proportions: chuP,
      accessories: chuBayDefinition.baseAppearance.accessories,
    }).seatDrop ?? 0;
    const hipY = st.chu_bay.y - squatDrop * st.chu_bay.scale;
    const x0 = st.chu_bay.x;
    const standFace = faceOf(chuBayDefinition, chuBayOutfits, {
      ...CHU_BASE,
      y: hipY,
      poseOverride: computeSquatToStandAt(Math.ceil(fps), fps, 0, 0.5, false, {
        turnX: 0,
        isBack: false,
        proportions: chuP,
        accessories: chuBayDefinition.baseAppearance.accessories,
      }),
      gesture: undefined,
    } as CastProps);
    const view = frameOn(CHU_HEAD, 0.15, x0, standFace.y + 0);
    out.viewBox = viewBoxOf({ ...view, y: Math.min(view.y, standFace.y - view.h / 3) });

    const TURN_FROM = 0.4;
    const TURN_SEC = 0.2;
    const WALK_FROM = 0.5;
    const WALK_SPEED = 380;
    const turn = seg(local, TURN_FROM, TURN_FROM + TURN_SEC);
    let props: CastProps;
    if (local < TURN_FROM) {
      const rise = computeSquatToStandAt(localFrame, fps, 0, 0.5, false, {
        turnX: 0,
        isBack: false,
        proportions: chuP,
        accessories: chuBayDefinition.baseAppearance.accessories,
      });
      props = {
        ...CHU_BASE,
        gesture: undefined,
        // The pelvis sits `seatDrop` lower while he is still squatting.
        y: hipY + (rise.seatDrop ?? 0) * st.chu_bay.scale,
        poseOverride: rise,
      };
    } else {
      const facing = 0.5;
      const base: CastProps = {
        ...CHU_BASE,
        x: x0,
        y: hipY,
        view: 'three_quarter_right',
        gesture: 'idle',
        performanceOverride: { customTurnX: facing * turn },
      };
      if (local < WALK_FROM) {
        props = base;
      } else {
        const travelPx = (local - WALK_FROM) * WALK_SPEED;
        const travelled = travelPx / st.chu_bay.scale;
        const walk = computeLocomotionPose('walk', localFrame, fps, facing, false, chuP, chuBayDefinition.baseAppearance.accessories, 0, travelled);
        props = {
          ...base,
          x: x0 + travelPx,
          y: hipY + walk.bounceY * st.chu_bay.scale,
          gesture: undefined,
          poseOverride: walk.pose,
          performanceOverride: undefined,
        };
      }
    }
    const sock = buildCastState(chuBayDefinition, chuBayOutfits, props).worldSockets;
    out.chuBay = props;
    out.penOnCounter = null;
    out.pen = { x: sock.rightPalm.x, y: sock.rightPalm.y, angle: 70, capped: false };
    out.cap = { x: CAP_SPOT.x, y: CAP_SPOT.y, rot: 0 };
    return out;
  }

  /* ---- S45b: standing next to the sign, writing with the CHAR-RIGHT hand */
  if (shotId === 'S45b') {
    const progress = clamp01(local / SIGN_WRITE_SEC);
    const w = writeOut(progress);
    out.chuBay = { ...chuOutBase(w.x), poseOverride: w.pose };
    out.chuFront = true;
    out.penOnCounter = null;
    out.penInSlot = true;
    out.signWrite = progress;
    const cx = sign.x + 74;
    out.viewBox = viewBoxOf({ x: cx - 169, y: 617, w: 338, h: 600 });
    return out;
  }

  out.signWrite = 1;
  out.chuFront = true;
  out.penOnCounter = null;

  /* ---- S46: insert of the corrected sign (no one in frame) */
  if (shotNum === 46) {
    out.insertOnly = true;
    out.chuFront = false;
    const w = 186;
    const h = (w * 1920) / 1080;
    out.viewBox = viewBoxOf({ x: sign.x + 91 - w / 2, y: sign.y + SIGN_TALL_H / 2 - h / 2, w, h });
    return out;
  }

  /* ---- S47 / S48: standing by the sign, capping the marker, then frozen */
  const tS = shotNum === 47 ? local : 10;
  const rHold: Point = { x: OUT_COLLAR.x + 26, y: OUT_COLLAR.y + 58 };
  const penTip = tipOf(rHold, PEN_ANGLE_HOLD);
  const rRestGoal: Point = { x: OUT_COLLAR.x + 16, y: OUT_COLLAR.y + 118 };
  const rHoldArm = chuOutArms('right', rHold, 1);
  const rRestArm = chuOutArms('right', rRestGoal, 1);
  const lRestArm = chuOutArms('left', penTip, 0);
  const lTipArm = chuOutArms('left', tipOf(rHold, PEN_ANGLE_HOLD, PEN_TIP_LEN + 4), 1);

  const lift = seg(tS, 0, 0.35);
  const toTip = seg(tS, 0.2, 0.5);
  const away = seg(tS, 0.75, 1.0);
  const lower = seg(tS, 0.75, 1.05);
  const writeEnd = WRITE_END.pose;
  const body = blendPoseConfigsFull(writeEnd, IDLE_OUT, lift, chuP);
  const right = blendArm(blendArm(writeEnd.rightArmTarget, rHoldArm, lift), rRestArm, lower);
  const left = blendArm(blendArm(lRestArm, lTipArm, toTip), lRestArm, away);
  const props: CastProps = {
    ...chuOutBase(lerp(WRITE_END.x, OUT_X1, lift)),
    poseOverride: { ...body, rightArmTarget: right, leftArmTarget: left, rightHand: 'hold', leftHand: 'hold', seatDrop: 0 },
  };
  const sock = buildCastState(chuBayDefinition, chuBayOutfits, props).worldSockets;
  const capped = tS >= 0.6;
  out.chuBay = props;
  out.pen = { x: sock.rightPalm.x, y: sock.rightPalm.y, angle: lerp(PEN_ANGLE_HOLD, 78, lower), capped };
  out.cap =
    tS >= 0.15 && !capped
      ? { x: sock.leftPalm.x, y: sock.leftPalm.y, rot: PEN_ANGLE_HOLD }
      : null;

  if (shotNum === 47) {
    const face = faceOf(chuBayDefinition, chuBayOutfits, props);
    out.viewBox = viewBoxOf(frameOn(CHU_OUT_HEAD, 0.24, face.x + 30, face.y));
    return out;
  }

  /* ---- S48: master wide, tilted up a little (zoom 0.92, anchored top-right); the stage freezes after 0.6 s */
  out.liveSec = S48_LIVE_SEC;
  const zoom = 0.92;
  out.viewBox = viewBoxOf({ x: 1080 * (1 - zoom), y: 0, w: 1080 * zoom, h: 1920 * zoom });
  const live = Math.min(local, S48_LIVE_SEC);

  // Tuấn raises his phone in the CHAR-LEFT (near-camera) hand to face height and turns up toward the sign.
  const tuanBase: CastProps = {
    x: st.tuan.x,
    y: st.tuan.y,
    scale: st.tuan.scale,
    view: st.tuan.view,
    gesture: 'sit_low_stool',
  };
  const tuanFace = faceOf(tuanDefinition, tuanOutfits, tuanBase);
  const tuanArm = armsOf({ def: tuanDefinition, outfits: tuanOutfits, base: tuanBase });
  const phone: Point = { x: tuanFace.x - 36, y: tuanFace.y + 6 };
  const up = seg(live, 0.05, 0.45);
  out.tuan = {
    leftArmTarget: tuanArm('left', phone, up),
    emotion: 'smug',
    eyeLookX: lerp(0, 0.9, up),
    eyeLookY: lerp(0, -0.6, up),
    headPitchOffset: lerp(0, -6, up),
    performanceOverride: { customTurnX: lerp(-0.5, -0.25, up) },
  };
  out.luc = { emotion: 'smug' };
  out.hung = { emotion: 'smug' };
  return out;
}
