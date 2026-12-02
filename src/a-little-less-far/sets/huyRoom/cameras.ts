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
import { BED, FAN, HOOK, NIGHTSTAND, ROOM } from './geometry';

export type HuyRoomSetup = 'wide' | 'bed' | 'bedClose' | 'desk' | 'door' | 'floorByBed' | 'nightstandECU';
export const HUY_ROOM_SETUPS: readonly HuyRoomSetup[] = ['wide', 'bed', 'bedClose', 'desk', 'door', 'floorByBed', 'nightstandECU'];

export type HuyRoomOccluder = 'pothosLeaves' | 'bedPost' | 'chairBack' | 'doorFrame';

export interface HuyPlacement {
  pose: PosePresetName;
  view: CastView;
  x: number;
  /** Feet floor (standing / sitting) … */
  floorY?: number;
  /** … or pelvis y (lying). */
  y?: number;
  rotation?: number;
  gaze?: { x: number; y: number };
  /** Huy lies in bed: the duvet is drawn over him. */
  inBed?: boolean;
  /** Phone: in the frame-right hand, or lying on the bed / nightstand at a world point. */
  phone?: 'hand' | { x: number; y: number; rotate?: number };
}

export interface HuyRoomSetupSpec {
  label: string;
  shots: string;
  full: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  half: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  mainVariant: HuyRoomVariant;
  huy: HuyPlacement | null;
  occluder: { shape: HuyRoomOccluder; side: 'frame-left' | 'frame-right' };
  motions: string;
}

const HUY_SCALE = 1.3;
export const HUY_ROOM_SCALE = HUY_SCALE;

const half = (cx: number, y: number, zoom: number) => ({ x: cx + 480 / zoom, y, zoom });

export const CAMERA_SETUPS: Readonly<Record<HuyRoomSetup, HuyRoomSetupSpec>> = {
  wide: {
    label: 'wide — door → bed → desk, ceiling visible',
    shots: 'establishing, act transitions',
    full: { x: 1810, y: 700, zoom: 0.568 },
    half: half(1080, 710, 0.533),
    mainVariant: 'nightWarm',
    huy: { pose: 'idle', view: '3/4-frame-right', x: 960, floorY: ROOM.standY, gaze: { x: 0.5, y: 0.1 } },
    occluder: { shape: 'pothosLeaves', side: 'frame-right' },
    motions: 'curtain 103 · pothos 85 · fan 217 · cables 177 · drip 47 · clocks 30 · sweep · city',
  },
  bed: {
    label: 'bed — Huy lying in bed, window + grille above',
    shots: '3, 11, 17',
    full: { x: 1660, y: 735, zoom: 1.17 },
    half: half(1610, 735, 1.067),
    mainVariant: 'nightWarm',
    huy: { pose: 'lying_sleep', view: 'front', x: 1600, y: BED.mattressY - 70, rotation: -90, gaze: { x: 0, y: -0.6 }, inBed: true, phone: 'hand' },
    occluder: { shape: 'bedPost', side: 'frame-right' },
    motions: 'curtain 103 · pothos 85 · cables 177 · drip 47 · laundry 67/127/157 · city lights · train',
  },
  bedClose: {
    label: 'bedClose — tight on the pillow and phone',
    shots: '10, 12, 38 (with Mai)',
    full: { x: 1380, y: 890, zoom: 2.4 },
    half: half(1360, 890, 2.4),
    mainVariant: 'lateNight',
    huy: { pose: 'lying_sleep', view: 'front', x: 1600, y: BED.mattressY - 70, rotation: -90, gaze: { x: -0.2, y: 0.5 }, inBed: true, phone: { x: 1300, y: 938, rotate: -78 } },
    occluder: { shape: 'pothosLeaves', side: 'frame-right' },
    motions: 'pothos trail 85 · window-light curtain shadow 103 · dust in the window light · phone glow',
  },
  desk: {
    label: 'desk — Huy at the desk, monitor glow, two clocks above',
    shots: '18, 20, 25–28 (alternatives)',
    full: { x: 2950, y: 770, zoom: 1.25 },
    half: half(2950, 770, 1.23),
    mainVariant: 'nightWarm',
    huy: { pose: 'sit_typing', view: '3/4-frame-right', x: 2800, floorY: ROOM.standY, gaze: { x: 0.6, y: 0.15 } },
    occluder: { shape: 'chairBack', side: 'frame-left' },
    motions: 'clocks 30 · monitor flicker · lamp dust · fan 217 · sweep',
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
    huy: { pose: 'sitting_floor_hug_knees', view: 'front', x: 1520, floorY: ROOM.standY + 10, gaze: { x: 0.2, y: 0.3 } },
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
