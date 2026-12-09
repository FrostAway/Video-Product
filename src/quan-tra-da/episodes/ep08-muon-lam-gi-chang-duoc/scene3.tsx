/**
 * Framing and acting for S27–S42 (scene 4: the wallet; scene 5: the "nine hundred and fifty-eight pages"),
 * plus the states that persist after them (Khải standing, Lực's new chair spot, the open wallet).
 * Times are in seconds; word cues come from the generated voice timeline. Hands are the kit's hand shapes,
 * moved with shoulder / elbow / forearm IK targets.
 */
import React from 'react';
import {
  blendPoseConfigsFull,
  computeSquatToStand,
  computeWaveHandsNo,
  resolvePoseForView,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import {
  chuBayDefinition,
  chuBayOutfits,
  hungDefinition,
  hungOutfits,
  manhDefinition,
  manhOutfits,
  lucDefinition,
  lucOutfits,
  tuanDefinition,
  tuanOutfits,
} from '../../characters';
import { buildCastState } from '../../characters/base';
import { HandFan } from '../../shared/props/HandFan';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { KHAI_POSES } from './acting';
import { restPose, SEAT_DROP, seatedProps, seatPose, SIT } from './khaiSeat';
import { clamp01, easeInOut, lerp } from './props/util';
import { blendArm } from './scene2';
import { armsOf, frameOn, headSizeOf, type CastProps, type Point } from './scene1';
import type { Ep08Shot } from './shots';
import { EP08_STAGING } from './staging';

export const SCENE3_FIRST_SHOT = 27;
/** Last shot with its own camera / acting; later shots keep the master framing. */
export const SCENE3_LAST_SHOT = 42;

const st = EP08_STAGING.characters;
const { proportions, accessories } = manhDefinition.baseAppearance;
const KHAI_ARM = proportions.armLength;

/** Lực's chair slide toward Hùng in S34 (px, SCREEN-LEFT = negative); ~2.2% of the frame width. */
export const LUC_SLIDE_PX = -24;
/** Khải's chair slides back as he stands (px, up = away from the table). */
export const KHAI_CHAIR_BACK_PX = -20;
/** Standing Khải's soles (a little in front of his chair's feet, so his hand can reach the tabletop). */
const STAND_FEET_Y = 1318;
/** Counter top: a resting palm sits just above it. */
const COUNTER_TOP_Y = 893;

/* ------------------------------------------------------------------ helpers */

const wordSec = (
  generated: GeneratedEpisodeTimeline | undefined,
  beat: string,
  word: string,
  fallback: number
): number =>
  generated?.beats.find((b) => b.id === `ep08_${beat}`)?.words.find((w) => w.word.startsWith(word))
    ?.startSec ?? fallback;

const ramp = (t: number, from: number, dur: number) => clamp01((t - from) / dur);

/** 0 → 1 (ease) from `from`, hold until `to`, back to 0 over `outSec` (0.3 s: gestures return to base). */
const envelope = (t: number, from: number, to: number, inSec = 0.2, outSec = 0.3) =>
  easeInOut(Math.min(ramp(t, from, inSec), 1 - ramp(t, to, outSec)));

/** One short pulse (0 → 1 → 0) centred on `at`. */
const pulse = (t: number, at: number, width = 0.2) => Math.max(0, Math.sin(Math.PI * clamp01((t - at + width / 2) / width)));

type View = { x: number; y: number; w: number; h: number };
const viewBoxOf = (v: View) => `${v.x} ${v.y} ${v.w} ${v.h}`;

const faceOf = (
  def: Parameters<typeof buildCastState>[0],
  outfits: Parameters<typeof buildCastState>[1],
  props: CastProps
): Point => buildCastState(def, outfits, props).worldSockets.faceCenter;

/* ------------------------------------------------------------------ cast bases */

const CHU_BASE: CastProps = { ...st.chu_bay, emotion: 'cold_pro' };
const chuArms = armsOf({ def: chuBayDefinition, outfits: chuBayOutfits, base: CHU_BASE });
/** Chú Bảy's CHAR-RIGHT hand at rest: on the counter top beside the ledger, never floating in the air. */
export const CHU_RIGHT_REST = chuArms('right', { x: st.chu_bay.x - 17, y: COUNTER_TOP_Y }, 1);
const CHU_HEAD = headSizeOf(chuBayDefinition, st.chu_bay.scale);
const CHU_FACE = faceOf(chuBayDefinition, chuBayOutfits, CHU_BASE);

const KHAI_HEAD = headSizeOf(manhDefinition, SIT.scale);
const KHAI_SEATED_FACE = faceOf(manhDefinition, manhOutfits, seatedProps(0));

const LUC_BASE: CastProps = {
  x: st.luc.x,
  y: st.luc.y,
  scale: st.luc.scale,
  view: st.luc.view,
  gesture: 'sit_low_stool',
};
const LUC_HEAD = headSizeOf(lucDefinition, st.luc.scale);
const LUC_FACE = faceOf(lucDefinition, lucOutfits, LUC_BASE);

const TUAN_BASE: CastProps = {
  x: st.tuan.x,
  y: st.tuan.y,
  scale: st.tuan.scale,
  view: st.tuan.view,
  gesture: 'sit_low_stool',
};
const TUAN_HEAD = headSizeOf(tuanDefinition, st.tuan.scale);
const TUAN_FACE = faceOf(tuanDefinition, tuanOutfits, TUAN_BASE);

const hungSeatDrop = buildCastState(hungDefinition, hungOutfits, {
  x: st.hung.x,
  y: st.hung.y,
  scale: st.hung.scale,
  view: st.hung.view,
  gesture: 'sit_low_stool',
}).performance.seatDrop;
const HUNG_BASE: CastProps = {
  x: st.hung.x,
  y: st.hung.y,
  scale: st.hung.scale,
  view: st.hung.view,
  gesture: 'lean_back_feet_up',
  seatDropOverride: hungSeatDrop,
  farArmOverFarLeg: true,
};
const HUNG_HEAD = headSizeOf(hungDefinition, st.hung.scale);
const HUNG_FACE = faceOf(hungDefinition, hungOutfits, HUNG_BASE);

/** Standing Khải (front view): root y that puts his soles on `STAND_FEET_Y`. */
const standPose0 = (): PoseConfig => resolvePoseForView('idle', 0, proportions, false, accessories);
export const KHAI_STAND_ROOT_Y = (() => {
  const s = buildCastState(manhDefinition, manhOutfits, {
    x: SIT.x,
    y: 0,
    scale: SIT.scale,
    view: 'front',
    poseOverride: standPose0(),
    seatDropOverride: 0,
  } as CastProps).worldSockets;
  return STAND_FEET_Y - (s.leftAnkle.y + s.rightAnkle.y) / 2;
})();

/** Where his CHAR-LEFT palm should land: on the near (back) part of the tabletop. */
const SLAM_TABLE_Y = 1214;
/** Slam progress at which `computeSlamTable` has the palm flat down (typing_palm_down). */
export const SLAM_DOWN_P = 0.7;
const SQUAT_POSE: PoseConfig = computeSquatToStand(0, {
  turnX: 0,
  isBack: false,
  proportions,
  accessories,
} as Parameters<typeof computeSquatToStand>[1]);
/** On contact the wrist bends this many degrees from the pose's own angle (the hand lifts a little at the wrist). */
const SLAM_WRIST_DELTA = -20;
const SQUAT_SEAT_DROP = SQUAT_POSE.seatDrop ?? 0;

/** Stand pose with the slam arm at `p` and a crouch `c` (0..1 toward the squat pose; soles stay planted). */
export const slamBody = (p: number, c: number): { pose: PoseConfig; seatDrop: number } => {
  const slam = KHAI_POSES.slamStanding(p);
  const body = blendPoseConfigsFull(slam, SQUAT_POSE, c, proportions);
  return {
    pose: {
      ...body,
      leftArmTarget: slam.leftArmTarget,
      rightArmTarget: slam.rightArmTarget,
      leftHand: slam.leftHand,
      rightHand: slam.rightHand,
    },
    seatDrop: SQUAT_SEAT_DROP * c,
  };
};

/**
 * computeSlamTable puts the palm at ~1129 for a standing Khải, above the tabletop (~1190), so he crouches /
 * bends down just enough that the palm lands ON the table: bisection on the crouch amount.
 */
export const SLAM_CROUCH = (() => {
  const palmY = (c: number) => {
    const { pose, seatDrop } = slamBody(SLAM_DOWN_P, c);
    return buildCastState(manhDefinition, manhOutfits, {
      x: SIT.x,
      y: KHAI_STAND_ROOT_Y,
      scale: SIT.scale,
      view: 'front',
      poseOverride: pose,
      seatDropOverride: seatDrop,
    } as CastProps).worldSockets.leftPalm.y;
  };
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (palmY(mid) < SLAM_TABLE_Y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
})();

export interface Scene3Frame {
  /** `null` = keep the master framing. */
  viewBox: string | null;
  /** `null` = Ep08 draws its default (seated, hands at rest). */
  khai: CastProps | null;
  /** Offset of Khải's chair and cushion (px). */
  khaiChair: Point;
  chuBay: Partial<CastProps>;
  tuan: Partial<CastProps>;
  hung: Partial<CastProps>;
  luc: Partial<CastProps>;
  /** Lực's chair slide (px). */
  lucDx: number;
  /** The wallet lies open on the table. */
  walletOpen: boolean;
  ledgerPage: 1 | 2;
  ledgerScaleX: number;
  /** Lift of the tea glasses on the table (px), for the slam. */
  glassJump: number;
  /** Chú Bảy taps the fan (S28): hold it in his CHAR-RIGHT hand. */
  hasFan: boolean;
}

const blank = (): Scene3Frame => ({
  viewBox: null,
  khai: null,
  khaiChair: { x: 0, y: 0 },
  chuBay: {},
  tuan: {},
  hung: {},
  luc: {},
  lucDx: 0,
  walletOpen: false,
  ledgerPage: 1,
  ledgerScaleX: 1,
  glassJump: 0,
  hasFan: false,
});

/* ------------------------------------------------------------------ Khải */

/** The slam: wallet hits the table in S27 (seated). `local` = seconds since S27 started. */
const WALLET_IMPACT_SEC = 0.72;

const khaiWallet = (local: number, generated?: GeneratedEpisodeTimeline, shotStart = 0): CastProps => {
  const base = seatedProps(0);
  const arm = armsOf({ def: manhDefinition, outfits: manhOutfits, base });
  const rest = restPose(0);
  const pocket: Point = { x: SIT.x + 46, y: 1238 };
  const wind: Point = { x: SIT.x + 64, y: 1060 };
  const hit: Point = { x: SIT.x + 40, y: 1197 };
  const sweepFrom = wordSec(generated, 'b14', 'Hôm', shotStart + 1.68) - shotStart;
  const sweepTo = wordSec(generated, 'b14', 'quán', shotStart + 2.8) - shotStart;
  const home: Point = { x: SIT.x + 16, y: 1150 };
  const leg = (from: Point, to: Point, k: number): Point => ({ x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) });
  let goal: Point;
  if (local < 0.25) goal = leg(home, pocket, easeInOut(ramp(local, 0, 0.25)));
  else if (local < 0.5) goal = leg(pocket, wind, easeInOut(ramp(local, 0.25, 0.25)));
  else if (local < WALLET_IMPACT_SEC) {
    const k = ramp(local, 0.5, WALLET_IMPACT_SEC - 0.5);
    goal = { x: lerp(wind.x, hit.x, k), y: lerp(wind.y, hit.y, k * k) };
  } else if (local < 1.2) goal = hit;
  // The hand leaves the wallet and returns to the base pose before the sweep.
  else goal = leg(hit, home, easeInOut(ramp(local, 1.2, 0.3)));
  const w = 1;
  // "Hôm nay tao bao cả quán!": the whole arm sweeps wide, like inviting the café.
  const sweep = envelope(local, sweepFrom, sweepTo, 0.25, 0.3);
  const wide: Point = { x: SIT.x + 160 + 25 * Math.sin((local - sweepFrom) * 3), y: 1050 };
  goal = { x: lerp(goal.x, wide.x, sweep), y: lerp(goal.y, wide.y, sweep) };
  const leftTarget = arm('left', goal, w);
  const pose: PoseConfig = {
    ...rest,
    bodyLean: (rest.bodyLean ?? 0) + 6 * envelope(local, 0.3, WALLET_IMPACT_SEC + 0.2, 0.3, 0.4),
    leftArmTarget: leftTarget,
  };
  return seatedProps(0, {
    poseOverride: pose,
    emotion: 'smug',
    leftHandGesture: sweep > 0.2 ? 'open' : 'hold',
    performanceOverride: { shoulderRaise: 4 * pulse(local, WALLET_IMPACT_SEC + 0.05, 0.25) },
  });
};

/**
 * Khải standing in place behind the table (front view). `tS` = seconds since S36 started: he shoots up
 * (his chair slides back), winds up with the CHAR-LEFT hand and slams it ON the tabletop; afterwards it stays there.
 */
const khaiStanding = (
  tS: number,
  generated: GeneratedEpisodeTimeline | undefined,
  s36Start: number,
  breathing: boolean
): { props: CastProps; impact: number } => {
  const impactAt = wordSec(generated, 'b20', 'được', s36Start + 1.16) - s36Start;
  const up = easeInOut(ramp(tS, 0, 0.4));
  const sdSeat = lerp(SEAT_DROP, 0, up);
  const rest = restPose(0);
  const stand = standPose0();
  // Slam progress (computeSlamTable): raise the hand, then bring it down onto the table at `impactAt`.
  const windEnd = impactAt - 0.25;
  const windK = easeInOut(ramp(tS, 0.35, windEnd - 0.35));
  const downK = ramp(tS, windEnd, 0.25);
  const p = tS < windEnd ? 0.4 * windK : 0.4 + (SLAM_DOWN_P - 0.4) * downK;
  const crouch = SLAM_CROUCH * easeInOut(downK);
  const breathe = breathing ? 0.5 + 0.5 * Math.sin(((tS - impactAt) / 1.3) * Math.PI * 2) : 0;
  const slam = slamBody(p, crouch);
  const riseLegs = blendPoseConfigsFull(seatPose(0), stand, up, proportions);
  // Legs: seated -> standing while rising, then the crouch overlay of the slam body.
  const legs = up < 1 ? riseLegs : slam.pose;
  const armK = easeInOut(ramp(tS, 0.15, 0.25));
  const bodyPose: PoseConfig = {
    ...legs,
    bodyLean: (legs.bodyLean ?? 0) + 1.5 * breathe,
    leftArmTarget: blendArm(rest.leftArmTarget, slam.pose.leftArmTarget, armK),
    // CHAR-RIGHT arm: natural standing pose.
    rightArmTarget: blendArm(rest.rightArmTarget, stand.rightArmTarget, up),
    // The hand shape comes from the slam pose itself.
    leftHand: p > 0 ? slam.pose.leftHand : stand.leftHand,
    leftWristRotationOverride: (slam.pose.leftWristRotationOverride ?? 88) + SLAM_WRIST_DELTA * easeInOut(downK),
  };
  const sd = up < 1 ? sdSeat : slam.seatDrop;
  const y = lerp(SIT.chairY, KHAI_STAND_ROOT_Y, up) - sdSeat * SIT.scale;
  const props: CastProps = seatedProps(0, {
    y: up < 1 ? y : KHAI_STAND_ROOT_Y,
    view: 'front',
    poseOverride: bodyPose,
    seatDropOverride: sd,
    performanceOverride: { shoulderRaise: 4 * pulse(tS, impactAt + 0.06, 0.2) + 2.5 * breathe },
  });
  return { props, impact: tS - impactAt };
};

/* ------------------------------------------------------------------ frame */

export function resolveScene3(args: {
  shots: Ep08Shot[];
  shotNum: number;
  shotId: string;
  frame: number;
  fps: number;
  generated?: GeneratedEpisodeTimeline;
}): Scene3Frame {
  const { shots, shotNum, shotId, frame, fps, generated } = args;
  const t = frame / fps;
  const startOf = (id: string) => shots.find((s) => s.id === id)?.startSec ?? 0;
  const shot = shots.find((s) => s.id === shotId) ?? shots[0];
  const local = t - shot.startSec;
  const out = blank();

  /* ---- persistent state after each shot */
  out.walletOpen = shotNum > 27 || (shotNum === 27 && local >= WALLET_IMPACT_SEC);
  out.lucDx = shotNum >= 35 ? LUC_SLIDE_PX : 0;
  if (shotNum === 34) {
    const k = ramp(local, 0.7, 0.3);
    out.lucDx = LUC_SLIDE_PX * (1 - (1 - k) * (1 - k));
  }
  out.ledgerPage = shotNum >= 41 ? 2 : 1;

  const s36Start = startOf('S36');
  if (shotNum >= 36) {
    const { props, impact } = khaiStanding(t - s36Start, generated, s36Start, shotNum === 37);
    out.khai = props;
    const k = ramp(t - s36Start, 0, 0.35);
    out.khaiChair = { x: 0, y: KHAI_CHAIR_BACK_PX * easeInOut(k) };
    if (impact > 0 && impact < 0.8) {
      out.glassJump = 14 * Math.abs(Math.sin(impact * 15)) * Math.exp(-impact * 6);
    }
  }
  if (shotNum === 27 && local >= WALLET_IMPACT_SEC && local < 1.5) {
    const d = local - WALLET_IMPACT_SEC;
    out.glassJump = 5 * Math.abs(Math.sin(d * 18)) * Math.exp(-d * 7);
  }

  /* ---- S27: wallet pulled from the pocket and slammed open */
  if (shotNum === 27) {
    out.khai = khaiWallet(local, generated, shot.startSec);
    out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.15, SIT.x + 40, KHAI_SEATED_FACE.y));
    return out;
  }

  /* ---- S28: Chú Bảy looks over his glasses at Khải, taps the fan once, tilts his head */
  if (shotNum === 28) {
    const tapAt = wordSec(generated, 'b15', 'cãi', shot.startSec + 1.26) - 0.04 + 0.3;
    const lift = 16 * ramp(t, tapAt - 0.55, 0.35) * (1 - ramp(t, tapAt - 0.1, 0.1));
    const fanHand = { x: -48, y: 30 - lift };
    const tiltFrom = wordSec(generated, 'b15', 'của', shot.startSec + 3.4);
    const tiltTo = (generated?.beats.find((b) => b.id === 'ep08_b15')?.endSec ?? shot.startSec + 4.9) + 0.1;
    out.hasFan = true;
    out.chuBay = {
      emotion: 'cold_pro',
      eyeLookX: -1,
      eyeLookY: 0.55,
      headPitchOffset: 6,
      headTiltOffset: 9 * envelope(t, tiltFrom, tiltTo, 0.25, 0.3),
      rightArmTarget: {
        ...fanHand,
        elbowBend: 1,
        elbowPoint: chuArms('right', { x: st.chu_bay.x - 17, y: COUNTER_TOP_Y - lift * 0.3 }, 1).elbowPoint,
      },
      handGesture: 'hold',
      customSlots: { rightHand: <HandFan scale={0.9} rotationDeg={-62} /> },
    };
    out.viewBox = viewBoxOf(frameOn(CHU_HEAD, 0.24, st.chu_bay.x, CHU_FACE.y));
    return out;
  }

  /* ---- S29: frozen forced smile, two quick nods */
  if (shotNum === 29) {
    out.khai = seatedProps(0, {
      poseOverride: restPose(0),
      emotion: 'forced_laugh',
      headPitchOffset: 8 * (pulse(local, 0.45, 0.28) + pulse(local, 0.9, 0.28)),
    });
    out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.24, SIT.x + 20, KHAI_SEATED_FACE.y));
    return out;
  }

  /* ---- S30: insert, the open wallet (drawn by the insert layer) */
  if (shotNum === 30) {
    out.khai = seatedProps(0, { poseOverride: restPose(0), emotion: 'caught' });
    return out;
  }

  /* ---- S31: everybody turns toward Khải within 4 frames */
  if (shotNum === 31) {
    const k = ramp(local, 0, 4 / fps);
    out.luc = { eyeLookX: k, performanceOverride: { customTurnX: 0.2 * k } };
    out.hung = { eyeLookX: k };
    out.tuan = { eyeLookX: -k };
    out.chuBay = { eyeLookX: -k, eyeLookY: 0.2 * k, performanceOverride: { customTurnX: -0.2 * k } };
    out.khai = seatedProps(0, { poseOverride: restPose(0), emotion: 'caught' });
    return out;
  }

  /* ---- S32: MS Lực, sleepy, looking at Khải on his SCREEN-RIGHT */
  if (shotNum === 32) {
    out.luc = {
      // Head stays front-facing (no turn); only the eyes glance at Mạnh.
      eyeLookX: 1,
      headPitchOffset: 5 * (pulse(local, 0.6, 0.5) + pulse(local, 1.5, 0.5) + pulse(local, 2.3, 0.5)),
    };
    out.viewBox = viewBoxOf(frameOn(LUC_HEAD, 0.15, st.luc.x + 15, LUC_FACE.y));
    return out;
  }

  /* ---- S33: MCU Khải — proud nod, pupils dart, wave-no, shrug */
  if (shotNum === 33) {
    const hetAt = wordSec(generated, 'b18', 'hết', shot.startSec + 0.7);
    const aAt = wordSec(generated, 'b18', 'À', shot.startSec + 1.65);
    const tinAt = wordSec(generated, 'b18', 'tin', shot.startSec + 3.6);
    const dartAt = hetAt + 0.45;
    const rest = restPose(0);
    const waveOn = envelope(t, aAt - 0.05, aAt + 0.75, 0.15, 0.3);
    const wave = computeWaveHandsNo(t, { armLength: KHAI_ARM, turnX: 0 });
    const pose: PoseConfig = {
      ...rest,
      // Chest out: lean back a little.
      bodyLean: (rest.bodyLean ?? 0) - 5 * envelope(t, shot.startSec + 0.1, hetAt + 0.5, 0.2, 0.3),
      leftArmTarget: blendArm(rest.leftArmTarget, wave.leftArmTarget as PoseConfig['leftArmTarget'], waveOn),
    };
    const darting = t >= dartAt && t < dartAt + 0.4;
    out.khai = seatedProps(0, {
      poseOverride: pose,
      emotion: t < dartAt ? 'smug' : t < aAt - 0.05 ? 'caught' : 'panicked',
      leftHandGesture: waveOn > 0.3 ? 'open' : 'hold',
      eyeLookX: darting ? (t - dartAt < 0.2 ? -1 : 1) : undefined,
      headPitchOffset: 9 * pulse(t, hetAt + 0.05, 0.3),
      performanceOverride: {
        shoulderRaise: 8 * pulse(t, tinAt + 0.2, 0.4) + 2 * envelope(t, shot.startSec + 0.1, hetAt + 0.5, 0.2, 0.3),
      },
    });
    out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.24, SIT.x + 20, KHAI_SEATED_FACE.y));
    return out;
  }

  /* ---- S34: MS Lực, outer shirt off (poof in Ep08), then his chair slides toward Hùng */
  if (shotNum === 34) {
    out.luc = { emotion: 'soft_smile' };
    out.viewBox = viewBoxOf(frameOn(LUC_HEAD, 0.15, st.luc.x - 70, LUC_FACE.y));
    return out;
  }

  /* ---- S35: MCU Tuấn — longing gaze, hand on his chest, then a glance at Khải */
  if (shotNum === 35) {
    const glanceAt = wordSec(generated, 'b19', 'chứ', shot.startSec + 2.9);
    const arm = armsOf({ def: tuanDefinition, outfits: tuanOutfits, base: TUAN_BASE });
    const sock = buildCastState(tuanDefinition, tuanOutfits, TUAN_BASE).worldSockets;
    const chestGoal: Point = { x: sock.collar.x - 6, y: sock.collar.y + 52 };
    const rise = easeInOut(ramp(local, 0.1, 0.4));
    const glance = ramp(t, glanceAt, 0.15);
    out.tuan = {
      emotion: glance > 0 ? 'smug' : 'longing_gaze',
      eyeLookX: -1,
      eyeLookY: lerp(-0.7, 0.15, glance),
      leftArmTarget: arm('left', chestGoal, rise),
      leftHandGesture: 'open',
      headPitchOffset: lerp(-4, 0, glance),
    };
    out.viewBox = viewBoxOf(frameOn(TUAN_HEAD, 0.24, st.tuan.x - 40, TUAN_FACE.y));
    return out;
  }

  /* ---- S36 / S37: Khải stands and slams the table; everybody frozen looking at him */
  if (shotNum === 36 || shotNum === 37) {
    out.khai = { ...out.khai!, emotion: 'angry' };
    if (shotNum === 36) {
      out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.15, SIT.x + 20, (KHAI_SEATED_FACE.y + 990) / 2));
    } else {
      out.luc = { eyeLookX: 1, eyeLookY: -0.5, performanceOverride: { customTurnX: 0.2 } };
      out.hung = { eyeLookX: 1, eyeLookY: -0.4 };
      out.tuan = { eyeLookX: -1, eyeLookY: -0.5 };
      out.chuBay = { eyeLookX: -1, eyeLookY: -0.3, performanceOverride: { customTurnX: -0.2 } };
    }
    return out;
  }

  /* ---- S38: MCU Hùng cracks a seed, taps his stack twice with the CHAR-RIGHT index finger */
  if (shotNum === 38) {
    const arm = armsOf({ def: hungDefinition, outfits: hungOutfits, base: HUNG_BASE });
    const mouth: Point = { x: HUNG_FACE.x + 18, y: HUNG_FACE.y + 36 };
    const stack: Point = { x: st.hung.paperStack.x, y: st.hung.paperStack.y - 22 };
    const toMouth = envelope(local, 0.05, 0.55, 0.2, 0.25);
    const toStack = envelope(local, 0.62, 1.1, 0.15, 0.2);
    const tapDip = 7 * (pulse(local, 0.8, 0.14) + pulse(local, 1.0, 0.14));
    const goal: Point = {
      x: lerp(lerp(HUNG_BASE.x ?? 0, mouth.x, toMouth), stack.x, toStack),
      y: lerp(lerp(HUNG_FACE.y + 120, mouth.y, toMouth), stack.y + tapDip, toStack),
    };
    out.hung = {
      emotion: 'smug',
      rightArmTarget: arm('right', goal, Math.max(toMouth, toStack)),
      handGesture: toStack > 0.3 ? 'point' : 'hold',
      eyeLookX: toStack > 0.3 ? 0 : 0.5,
      eyeLookY: toStack > 0.3 ? 0.8 : 0,
    };
    out.viewBox = viewBoxOf(frameOn(HUNG_HEAD, 0.24, st.hung.x + 25, HUNG_FACE.y));
    return out;
  }

  /* ---- S40: chú Bảy turns a ledger page with his CHAR-RIGHT hand (the side where the book lies) */
  if (shotNum === 40) {
    const edge = { x: EP08_STAGING.ledger.openX + 30, y: 903 };
    const reach = easeInOut(ramp(local, 0.15, 0.45));
    const sweepK = easeInOut(ramp(local, 0.7, 0.4));
    const back = easeInOut(ramp(local, 1.25, 0.35));
    const hand: Point = {
      x: lerp(lerp(st.chu_bay.x - 17, edge.x, reach), edge.x - 62, sweepK),
      y: lerp(COUNTER_TOP_Y, edge.y, reach) - 10 * Math.sin(Math.PI * sweepK),
    };
    const rest: Point = { x: st.chu_bay.x - 17, y: COUNTER_TOP_Y };
    const goal: Point = { x: lerp(hand.x, rest.x, back), y: lerp(hand.y, rest.y, back) };
    out.chuBay = {
      emotion: 'cold_pro',
      eyeLookY: 0.85,
      eyeLookX: -0.3,
      headPitchOffset: 5,
      rightArmTarget: chuArms('right', goal, 1),
      handGesture: 'grab_pull',
    };
    out.ledgerPage = sweepK >= 0.5 ? 2 : 1;
    out.ledgerScaleX = 1 - 0.22 * Math.sin(Math.PI * sweepK);
    out.viewBox = viewBoxOf(frameOn(CHU_HEAD, 0.15, st.chu_bay.x - 25, CHU_FACE.y));
    return out;
  }

  /* ---- S42: CU Khải, frozen and sweating */
  if (shotNum === 42) {
    out.khai = { ...out.khai!, emotion: 'speechless', eyeLookY: 0.2 };
    const face = faceOf(manhDefinition, manhOutfits, out.khai);
    out.viewBox = viewBoxOf(frameOn(KHAI_HEAD, 0.4, face.x, face.y));
    return out;
  }

  return out;
}
