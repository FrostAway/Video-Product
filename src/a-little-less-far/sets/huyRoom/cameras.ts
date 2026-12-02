/**
 * HuyRoom camera setups (world coordinates). Each setup has TWO poses:
 *  - full: composed for the full 1920-wide frame;
 *  - half: composed for Huy's frame-left split half (screen x 0…960). The half sees world
 *    x ∈ [cam.x − 960/zoom, cam.x], so cam.x = subjectCentre + 480/zoom.
 * `huy` is where the shots need him (preview placement), `occluder` the L5 foreground piece, and
 * `motions` the in-world motions guaranteed to be visible (≥ 3, non-multiple periods).
 */
import type { CameraPose } from '../../core/VirtualCamera';
import type { CastView } from '../../cast/CastMember';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type { HuyRoomVariant } from './variants';
import type { LyingName } from '../../cast/poses';
import { BED, FAN, HOOK, LYING, NIGHTSTAND, ROOM } from './geometry';

export type HuyRoomSetup = 'wide' | 'bed' | 'bedClose' | 'deskOTS' | 'deskReverse' | 'door' | 'floorByBed' | 'nightstandECU';
export const HUY_ROOM_SETUPS: readonly HuyRoomSetup[] = ['wide', 'bed', 'bedClose', 'deskOTS', 'deskReverse', 'door', 'floorByBed', 'nightstandECU'];

export type HuyRoomOccluder = 'pothosLeaves' | 'bedPost' | 'chairBack' | 'doorFrame' | 'monitorBack';

export interface HuyPlacement {
  pose: PosePresetName;
  /** Kit lying preset BY NAME (KR-10) — the kit's pose is used unchanged; we only place it. Head toward frame-left. */
  lying?: LyingName;
  view: CastView;
  /** Continuous turn (back-3/4 = view 'back' + turn). */
  turn?: number;
  x: number;
  /** Feet floor (standing / sitting) … */
  floorY?: number;
  /** … or pelvis y (lying). */
  y?: number;
  rotation?: number;
  gaze?: { x: number; y: number };
  /** Huy lies in bed: the duvet is drawn over him (his upper arm is drawn again on top of it). */
  inBed?: boolean;
  /** Phone: in the frame-right hand, beside his face on the pillow, or at a world point. */
  phone?: 'hand' | 'besideFace' | { x: number; y: number; rotate?: number };
  /** Key light for his face: the set's strongest (default), the monitor, or a cool monitor next to the camera. */
  key?: 'auto' | 'monitor' | 'cameraMonitor';
  /** Warm lamp from frame-right as a local light on the face (deskReverse). */
  warmFromFrameRight?: boolean;
  /** Soft contact darkening on what his back leans on (world rect, drawn behind him). */
  backAO?: { x: number; y: number; w: number; h: number };
  /** Lean toward what he looks at (bodyLean degrees). */
  lean?: number;
  /** Desk chair: 'backrest' in front of his lower back (back view), 'behind' him (front-3/4 views). */
  chair?: 'backrest' | 'behind';
  /** Desk edge + keyboard in the foreground, his hands resting on the keyboard (deskReverse). */
  deskFront?: boolean;
  /** Glasses glint (screen light on the lenses). */
  glint?: number;
}

export interface HuyRoomSetupSpec {
  label: string;
  shots: string;
  full: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  half: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  mainVariant: HuyRoomVariant;
  huy: HuyPlacement | null;
  /** Desk chair drawn in the set. */
  chair?: boolean;
  /** Background out of focus (DepthBlur std on the set behind the characters). */
  defocus?: number;
  /** L5 piece, or null when an in-scene object already frames the shot (deskOTS: his chair's backrest). */
  occluder: { shape: HuyRoomOccluder; side: 'frame-left' | 'frame-right' } | null;
  motions: string;
}

const HUY_SCALE = 1.3;
export const HUY_ROOM_SCALE = HUY_SCALE;

/** Half framing: the subject centre sits in the middle of the frame-left half (screen x 480). */
const half = (cx: number, y: number, zoom: number) => ({ x: cx + 480 / zoom, y, zoom });

export const CAMERA_SETUPS: Readonly<Record<HuyRoomSetup, HuyRoomSetupSpec>> = {
  wide: {
    label: 'wide — door → bed → desk, ceiling visible',
    shots: 'establishing, act transitions',
    full: { x: 1750, y: 700, zoom: 0.52 },
    half: half(1080, 710, 0.533),
    mainVariant: 'nightWarm',
    huy: { pose: 'idle', view: '3/4-frame-right', x: 960, floorY: ROOM.standY, gaze: { x: 0.5, y: 0.1 } },
    occluder: { shape: 'chairBack', side: 'frame-left' },
    motions: 'curtain 103 · pothos 85 · fan 217 · cables 177 · drip 47 · clocks 30 · sweep · city',
  },
  bed: {
    label: 'bed — Huy lying in bed, window + grille above',
    shots: '3, 11, 17',
    full: { x: 1660, y: 735, zoom: 1.17 },
    half: half(1610, 735, 1.067),
    mainVariant: 'nightWarm',
    huy: { pose: 'lying_sleep', lying: 'lying_side_phone_up', view: 'front', x: LYING.x, y: LYING.y, inBed: true, phone: 'hand' },
    occluder: { shape: 'bedPost', side: 'frame-right' },
    motions: 'curtain 103 · pothos 85 · cables 177 · drip 47 · laundry 67/127/157 · city lights · train',
  },
  bedClose: {
    label: 'bedClose — tight on the pillow and phone',
    shots: '10, 12, 38 (with Mai)',
    full: { x: 1380, y: 890, zoom: 2.4 },
    half: half(1360, 890, 2.4),
    mainVariant: 'lateNight',
    huy: { pose: 'lying_sleep', lying: 'lying_side_facing_camera', view: 'front', x: LYING.x, y: LYING.y, inBed: true, phone: 'besideFace' },
    occluder: { shape: 'pothosLeaves', side: 'frame-right' },
    motions: 'pothos trail 85 · window-light curtain shadow 103 · dust in the window light · phone glow',
  },
  deskOTS: {
    label: 'deskOTS — over the shoulder: Huy seated in BACK view slightly frame-left of centre; monitor, lamp, clocks clear at frame-right',
    shots: '18, 20, 25–28',
    full: { x: 3040, y: 790, zoom: 1.3 },
    half: half(2900, 790, 1.3),
    mainVariant: 'nightWarm',
    huy: { pose: 'sit_typing', view: 'back', x: 2790, floorY: ROOM.standY, gaze: { x: 0.6, y: 0.1 }, key: 'monitor', lean: 4, chair: 'backrest' },
    chair: false,
    occluder: null,
    motions: 'clocks 30 (one group) · monitor flicker · lamp dust · sweep',
  },
  deskReverse: {
    label: 'deskReverse — MCU from beside the monitor: Huy (~60 % of frame height) on the frame-right third, front-3/4 looking frame-left at the monitor, hands on the keyboard; monitor-only key in crack',
    shots: '18, 20, 25–28 (reverse)',
    full: { x: 1900, y: 800, zoom: 1.3 },
    half: half(2280, 800, 1),
    mainVariant: 'crack',
    huy: { pose: 'sit_typing', view: '3/4-frame-left', x: 2230, floorY: ROOM.standY + 20, gaze: { x: -0.55, y: 0.12 }, key: 'cameraMonitor', warmFromFrameRight: true, glint: 0.25, chair: 'behind', deskFront: true },
    chair: false,
    defocus: 4,
    occluder: { shape: 'monitorBack', side: 'frame-left' },
    motions: 'curtain 127/167 · pothos 67/79/101 · fan 217 · shirts · cables (soft, behind him)',
  },
  door: {
    label: 'door — door, hook, yellow sweater',
    shots: '7, 9, 21 (sweater falls)',
    full: { x: 560, y: 790, zoom: 1.17 },
    half: half(560, 790, 1.09),
    mainVariant: 'nightWarm',
    huy: { pose: 'idle', view: '3/4-frame-left', x: 860, floorY: ROOM.standY, gaze: { x: -0.6, y: 0 } },
    occluder: { shape: 'doorFrame', side: 'frame-left' },
    motions: 'sweater 243 (fan gusts) · sweep · dust in the hall light under the door · mirror glint',
  },
  floorByBed: {
    label: 'floorByBed — Huy on the floor against the bed',
    shots: '20, 22',
    full: { x: 1590, y: 1010, zoom: 1.6 },
    half: half(1560, 1000, 1.13),
    mainVariant: 'crack',
    huy: { pose: 'sitting_floor_hug_knees', view: 'front', x: 1520, floorY: ROOM.floorY + 22, gaze: { x: 0.2, y: 0.3 }, backAO: { x: 1430, y: BED.mattressY - 20, w: 180, h: ROOM.floorY - BED.mattressY + 10 } },
    occluder: { shape: 'bedPost', side: 'frame-right' },
    motions: 'pothos 85 · fan 217 · window patch with curtain shadow 103 · dust',
  },
  nightstandECU: {
    label: 'nightstandECU — the phone on the bedside table',
    shots: '39',
    full: { x: NIGHTSTAND.x + 66, y: NIGHTSTAND.y - 14, zoom: 4 },
    half: half(NIGHTSTAND.x + 66, NIGHTSTAND.y - 14, 4),
    mainVariant: 'reunion',
    huy: null,
    occluder: { shape: 'pothosLeaves', side: 'frame-left' },
    motions: 'fairy-light twinkle · dust · water-glass caustics · curtain shadow 103 · phone notification',
  },
};

export const FAN_POS = FAN;
export const HOOK_POS = HOOK;

/**
 * Medium close-up framing computed from the character (deskReverse): the head-top → hands span fills ~60 %
 * of the frame height, head top ~16 % from the top, the face on the frame-right third (full: screen x 1280;
 * frame-left half: screen x 640) so the lead room stays at frame-left.
 */
export function mcuFraming(body: { headTop: number; hands: number; faceX: number }, framing: 'full' | 'half'): Pick<CameraPose, 'x' | 'y' | 'zoom'> {
  const zoom = (0.6 * 1080) / Math.max(120, body.hands + 30 - body.headTop);
  const y = body.headTop + (540 - 0.16 * 1080) / zoom;
  const x = framing === 'full' ? body.faceX - (1280 - 960) / zoom : body.faceX + (960 - 640) / zoom;
  return { x, y, zoom };
}
