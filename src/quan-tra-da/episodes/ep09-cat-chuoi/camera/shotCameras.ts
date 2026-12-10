/**
 * Shot list (S01–S35): framing per shot, entry transitions, low-angle stretch and split screen.
 * Framing is built on each character's resting face position, so the camera never chases nods or bobbing.
 */
import { HEIGHT, WIDTH } from '../../../series.config';
import {
  ACTORS,
  bacTaiAct,
  chuBayAct,
  cuongAct,
  hungAct,
  JAW_DROP_SEC,
  lucAct,
  phongAct,
  tuanAct,
  type ActContext,
} from '../acting';
import { sockets, type Actor, type CastProps } from '../cast';
import { EP09_STAGING, EP_ENTER_RIGHT } from '../staging';
import {
  clamp01,
  clampCamera,
  crashZoom,
  CRASH_FRAMES,
  dutch,
  frameOn,
  FULL_FRAME,
  lerp,
  LOW_ANGLE_STRETCH,
  lowAngle,
  mixCamera,
  pushIn,
  shake,
  whipPan,
  WHIP_FRAMES,
  WS,
  type Camera,
  type Viewport,
} from './camera';

/** Framing sizes: head height on screen. */
const CU = HEIGHT * 0.4;
const MCU = HEIGHT * 0.24;
const MS = HEIGHT * 0.15;
const TWO_SHOT = HEIGHT * 0.11;
const SPLIT_HEAD = 330;
export const HALF_FRAME: Viewport = { width: WIDTH, height: HEIGHT / 2 };

const refContext = (num: number): ActContext => ({
  num,
  scene: num >= 27 ? 2 : 1,
  t: 0,
  dur: 2,
  timeSec: 0,
  perfSec: 0,
  perfT: 0,
  speaking: false,
  hayAtSec: 1e9,
  poofAtSec: 1e9,
});

const refFace = (actor: Actor, props: CastProps) => {
  const face = sockets(actor, props).faceCenter;
  return { x: face.x, y: face.y, head: actor.def.baseAppearance.proportions.headRadius * 2 * (props.scale ?? 1) };
};
type Face = ReturnType<typeof refFace>;

type FaceId =
  | 'hungStand' | 'hungSit' | 'cuong' | 'lucStand' | 'lucSit' | 'phong' | 'chuBay' | 'bacTai'
  | 'hungMorning' | 'cuongStand' | 'tuan';
let faces: Record<FaceId, Face> | undefined;
const getFaces = () => {
  faces ??= {
    hungStand: refFace(ACTORS.hung, hungAct(refContext(2)).props),
    hungSit: refFace(ACTORS.hung, hungAct(refContext(5)).props),
    cuong: refFace(ACTORS.cuong, cuongAct(refContext(9))),
    lucStand: refFace(ACTORS.luc, lucAct(refContext(7)).props),
    lucSit: refFace(ACTORS.luc, lucAct(refContext(11)).props),
    phong: refFace(ACTORS.phong, phongAct(refContext(14), 1)),
    chuBay: refFace(ACTORS.chu_bay, chuBayAct(refContext(1))),
    bacTai: refFace(ACTORS.bac_tai, bacTaiAct({ ...refContext(22), t: 1 })),
    hungMorning: refFace(ACTORS.hung, hungAct(refContext(32)).props),
    cuongStand: refFace(ACTORS.cuong, cuongAct({ ...refContext(29), t: 1 })),
    tuan: refFace(ACTORS.tuan, tuanAct({ ...refContext(33), t: 1 }, hungAct(refContext(32)).props)),
  };
  return faces;
};

/** LOW_ANGLE vertical stretch of the framed character, from the line his feet / seat rest on. */
export interface Stretch {
  id: 'hung' | 'luc';
  originY: number;
}

export const stretchOf = (num: number): Stretch | undefined => {
  if (num === 1 || num === 13 || num === 14) return { id: 'hung', originY: EP09_STAGING.characters.hung.seatY };
  if (num === 6 || num === 7) return { id: 'luc', originY: EP_ENTER_RIGHT.footY };
  return undefined;
};

/** The face as it is drawn under a low-angle stretch. */
const stretched = (f: Face, s: Stretch): Face => ({ ...f, y: s.originY + (f.y - s.originY) * LOW_ANGLE_STRETCH });

/** The set TV's screen centre and the zoom that makes it ≈ 60% of the frame width. */
const TV_CLOSE: Camera = { centerX: 287, centerY: 842, zoom: (WIDTH * 0.6) / 100, rotationDeg: 0 };
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** S32: Tuấn (SCREEN-LEFT) and Hùng. */
const twoShot = (f: Record<FaceId, Face>): Camera => {
  const mid = { x: (f.tuan.x + f.hungMorning.x) / 2, y: (f.tuan.y + f.hungMorning.y) / 2 };
  return frameOn(mid, f.hungMorning.head, HEIGHT * 0.12);
};

/** Tuấn, Hùng, Lực and Cường together, below the title zone. */
const GROUP: Camera = { centerX: 505, centerY: 1050, zoom: 1.1, rotationDeg: 0 };

/** A shot's own framing at `t` seconds, without its entry transition. */
const baseCamera = (num: number, t: number, dur: number): Camera => {
  const f = getFaces();
  const progress = clamp01(t / dur);
  const on = (face: Face, headPx: number) => frameOn(face, face.head, headPx);
  const low = (face: Face, headPx: number) => lowAngle(on(stretched(face, stretchOf(num)!), headPx));
  switch (num) {
    case 1:
      return low(f.hungStand, MS);
    case 2:
      return on(f.cuong, MCU);
    case 3:
      return dutch(on(f.hungStand, MS), 9);
    case 4:
      return mixCamera(on(f.hungStand, MS), on(f.hungSit, MS), clamp01((t - 0.08) / 0.3));
    case 5:
      return on(f.cuong, CU);
    case 6:
    case 7:
      return low(f.lucStand, MS);
    case 8: {
      const mid = { x: (f.hungSit.x + f.cuong.x) / 2, y: (f.hungSit.y + f.cuong.y) / 2 };
      return frameOn(mid, f.hungSit.head, TWO_SHOT);
    }
    case 12:
    case 23:
      return on(f.lucSit, MS);
    case 10:
      return on(f.phong, MCU);
    case 11:
    case 19: {
      // Slow push toward his CHAR-RIGHT hand; the face stays in the upper half.
      const from = on(f.phong, MCU);
      const to = { ...from, centerX: from.centerX + 55, centerY: from.centerY + 8, zoom: from.zoom * (num === 11 ? 1.15 : 1.12) };
      return mixCamera(from, to, progress);
    }
    case 13:
      return low(f.hungSit, MS);
    case 14: {
      return pushIn(low(f.hungSit, CU), progress);
    }
    case 20:
      return on(f.hungSit, MS);
    case 22:
      return on(f.bacTai, MCU);
    case 24:
      return dutch(on(f.hungSit, CU), -10);
    case 25: {
      // Wide enough for both the TV (SCREEN-LEFT, x 237) and Chú Bảy (head ≈ 8% of the frame).
      const c = frameOn(f.chuBay, f.chuBay.head, f.chuBay.head * 1.8);
      return { ...c, centerX: 520 };
    }
    /* S27: hold on the TV, then pull out to the master. */
    case 27:
      return mixCamera(TV_CLOSE, WS, easeInOut(clamp01((t - 0.6) / 0.5)));
    case 28:
      return on(f.cuongStand, MS);
    case 29:
      return pushIn(on(f.hungMorning, MCU), progress);
    case 30:
      return on(f.lucSit, MS);
    case 31:
      return on(f.phong, MCU);
    case 32:
      return twoShot(f);
    case 33: {
      /* Widen in 0.3 s. */
      return mixCamera(clampCamera(twoShot(f)), GROUP, easeInOut(clamp01(t / 0.3)));
    }
    /* S34: back on Tuấn and Hùng, a slow +6% push over the line. */
    case 34: {
      const two = clampCamera(twoShot(f));
      return { ...two, zoom: two.zoom * (1 + 0.06 * progress) };
    }
    /* S35: Tuấn's face, then back out to the group. */
    case 35: {
      const close = clampCamera(frameOn(f.tuan, f.tuan.head, CU));
      return mixCamera(close, GROUP, easeInOut(clamp01((t - 0.6) / 0.3)));
    }
    default:
      return WS;
  }
};

export interface ShotView {
  camera: Camera;
  /** WHIP_PAN streaks: 0..1 over the pan, with the pan direction. */
  streak?: { progress: number; direction: 'left' | 'right' | 'up' | 'down' };
}

const CRASH_SHOTS = new Set([5, 13, 24]);
const WHIP_SHOTS = new Set([2, 6, 10, 22, 28, 31]);

/** Full-frame camera for shot `num`, `t` seconds / `frameInShot` frames after it starts. */
export const shotView = (
  num: number,
  t: number,
  dur: number,
  prev: { num: number; dur: number },
  frameInShot: number
): ShotView => {
  const target = baseCamera(num, t, dur);
  const previous = () => clampCamera(baseCamera(prev.num, prev.dur, prev.dur));
  let camera = clampCamera(target);
  let streak: ShotView['streak'];

  // S01: three frames of the master, then the crash zoom.
  if (num === 1) camera = frameInShot < 3 ? WS : crashZoom(WS, camera, frameInShot - 3);
  else if (CRASH_SHOTS.has(num) && frameInShot < CRASH_FRAMES) camera = crashZoom(previous(), camera, frameInShot + 1);
  else if (WHIP_SHOTS.has(num) && frameInShot < WHIP_FRAMES) {
    const from = previous();
    const dx = camera.centerX - from.centerX;
    const dy = camera.centerY - from.centerY;
    streak = {
      progress: frameInShot / WHIP_FRAMES,
      direction: Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up',
    };
    camera = whipPan(from, camera, frameInShot + 1);
  }

  const elapsed = Math.round(t * 30);
  if (num === 4) camera = shake(camera, 3, elapsed, 0, 'ep09-handheld');
  if (num === 13) camera = shake(camera, 6, elapsed - 5, 6, 'ep09-slam');
  if (num === 35) camera = shake(camera, 4, elapsed - Math.round(JAW_DROP_SEC * 30), 6, 'ep09-jaw');
  if (num === 22) camera = shake(camera, 6, Math.round((t - 0.83) * 30), 6, 'ep09-crash');

  return { camera: clampCamera(camera), streak };
};

/** SPLIT_V cameras for S16–S18 (top: Phong, bottom: Lực), each filling half the frame. */
export const splitCameras = (num: number, frameInShot: number): { top: Camera; bottom: Camera } => {
  const f = getFaces();
  const half = (face: Face, zoomBy: number) => {
    const c = frameOn(face, face.head, SPLIT_HEAD, { viewport: HALF_FRAME, eyeAt: 0.45 });
    return clampCamera({ ...c, zoom: c.zoom * zoomBy }, HALF_FRAME);
  };
  /** Mild crash zoom: +10% in 6 frames. */
  const crash = 1 + 0.1 * (1 - Math.pow(2, -10 * clamp01((frameInShot + 1) / CRASH_FRAMES)));
  return {
    top: half(f.phong, num === 17 ? crash : num === 18 ? 1.1 : 1),
    bottom: half(f.lucSit, num === 18 ? crash : 1),
  };
};

/** S19: the top half grows to the full frame in 6 frames. */
export const splitExit = (frameInShot: number, full: Camera): { viewport: Viewport; camera: Camera } => {
  const p = clamp01((frameInShot + 1) / CRASH_FRAMES);
  const viewport = { width: WIDTH, height: lerp(HALF_FRAME.height, FULL_FRAME.height, p) };
  const from = splitCameras(18, CRASH_FRAMES).top;
  return { viewport, camera: clampCamera(mixCamera(from, full, p), viewport) };
};
