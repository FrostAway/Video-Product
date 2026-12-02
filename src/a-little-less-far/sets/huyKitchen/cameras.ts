/**
 * HuyKitchen camera setups (world coordinates), each with a FULL pose (1920 frame) and a HALF pose for Huy's
 * frame-left split half (half sees x ∈ [cam.x − 960/zoom, cam.x], so cam.x = subjectCentre + 480/zoom).
 * `huy` = where the shots need him (preview placement); `occluder` = the L4 foreground piece (screen space,
 * frame edges only, same rules as HuyRoom); `motions` = in-world motions guaranteed in frame.
 */
import type { CameraPose } from '../../core/VirtualCamera';
import type { CastView } from '../../cast/CastMember';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type { HuyKitchenVariant } from './variants';
import { CALENDAR, FRIDGE, ROOM, SIT_GAP, STOOL } from './geometry';

export type HuyKitchenSetup = 'wide' | 'stove' | 'fridgeCalendar' | 'calendarECU' | 'stoolEat' | 'floorCorner';
export const HUY_KITCHEN_SETUPS: readonly HuyKitchenSetup[] = ['wide', 'stove', 'fridgeCalendar', 'calendarECU', 'stoolEat', 'floorCorner'];

export type HuyKitchenOccluder = 'fridgeEdge' | 'dishTowel' | 'stoveKnobs' | 'stoolRim';

export interface KitchenHuyPlacement {
  pose: PosePresetName;
  view: CastView;
  x: number;
  floorY: number;
  gaze?: { x: number; y: number };
  /** Lean toward … (bodyLean degrees, + = frame-right). floorCorner leans toward the seam. */
  lean?: number;
  /** Phone: propped against the kettle facing him, propped on the low table, or in his hands. */
  phone?: 'kettle' | 'table' | 'hands';
}

export interface HuyKitchenSetupSpec {
  label: string;
  shots: string;
  full: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  half: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  mainVariant: HuyKitchenVariant;
  huy: KitchenHuyPlacement | null;
  occluder: { shape: HuyKitchenOccluder; side: 'frame-left' | 'frame-right' } | null;
  motions: string;
}

export const HUY_KITCHEN_SCALE = 1.3;

/** Half framing: the subject centre at the middle of the frame-left half (screen x 480). */
const half = (cx: number, y: number, zoom: number) => ({ x: cx + 480 / zoom, y, zoom });

export const KITCHEN_SETUPS: Readonly<Record<HuyKitchenSetup, HuyKitchenSetupSpec>> = {
  wide: {
    label: 'wide — fridge → counter (stove, sink under the window) → shelf → stool corner',
    shots: 'establishing',
    full: { x: 1410, y: 700, zoom: 0.7 },
    half: half(1000, 710, 0.62),
    mainVariant: 'eveningWarm',
    huy: { pose: 'carry_two_hands', view: '3/4-frame-right', x: 600, floorY: ROOM.standY, gaze: { x: 0.6, y: 0.3 } },
    occluder: { shape: 'stoolRim', side: 'frame-right' },
    motions: 'bulb 197 · moths 37/41 · drip 59 · lid 47 · flame · steam · neighbour · gecko',
  },
  stove: {
    label: 'stove — Huy cooking, phone propped against the kettle facing him',
    shots: '5, 6',
    full: { x: 790, y: 830, zoom: 1.2 },
    half: half(760, 830, 1.1),
    mainVariant: 'eveningWarm',
    huy: { pose: 'carry_two_hands', view: '3/4-frame-right', x: 590, floorY: ROOM.standY, gaze: { x: 0.7, y: 0.45 }, phone: 'kettle' },
    occluder: { shape: 'stoveKnobs', side: 'frame-right' },
    motions: 'flame · steam · lid 47 · bulb 197 · moths 37/41',
  },
  fridgeCalendar: {
    label: 'fridgeCalendar — medium shot of the fridge door (calendar, postcard, photo)',
    shots: '5 (plant)',
    full: { x: 330, y: 905, zoom: 1.5 },
    half: half(300, 905, 1.5),
    mainVariant: 'eveningWarm',
    huy: null,
    occluder: { shape: 'dishTowel', side: 'frame-right' },
    motions: 'fridge hum 53 · gecko · bulb light drift 197 · steam drifting in',
  },
  calendarECU: {
    label: 'calendarECU — extreme close-up of the paper calendar (crossed days, circled Friday "Mai ve!")',
    shots: '5, 33',
    full: { x: CALENDAR.x + CALENDAR.w / 2, y: CALENDAR.y + CALENDAR.h / 2, zoom: 4 },
    half: half(CALENDAR.x + CALENDAR.w / 2, CALENDAR.y + CALENDAR.h / 2, 4),
    mainVariant: 'eveningWarm',
    huy: null,
    occluder: { shape: 'fridgeEdge', side: 'frame-left' },
    motions: 'fridge hum 53 · bulb light drift 197 (shadow of the magnet) · steam wisps',
  },
  stoolEat: {
    label: 'stoolEat — Huy on the red stool at the low table, noodles, phone propped on the table',
    shots: '25',
    full: { x: 2440, y: 990, zoom: 1.7 },
    half: half(2440, 990, 1.4),
    mainVariant: 'nightBright',
    huy: { pose: 'sit_chair', view: '3/4-frame-left', x: STOOL.x, floorY: ROOM.standY + 10, gaze: { x: -0.6, y: 0.4 }, phone: 'table' },
    occluder: { shape: 'dishTowel', side: 'frame-left' },
    motions: 'bowl steam · bulb 197 · moths 37/41 · drip 59',
  },
  floorCorner: {
    label: 'floorCorner — Huy on the floor, back against the wall beside the fridge, knees up, phone in his hands; leans toward the seam',
    shots: '30, 31, 32',
    full: { x: 640, y: 970, zoom: 1.55 },
    // in the frame-left half his body sits right of centre and leans toward the seam (frame-right)
    half: { x: (SIT_GAP.x0 + SIT_GAP.x1) / 2 + 360 / 1.4, y: 970, zoom: 1.4 },
    mainVariant: 'bottom',
    huy: { pose: 'sitting_floor_hug_knees', view: '3/4-frame-right', x: (SIT_GAP.x0 + SIT_GAP.x1) / 2, floorY: ROOM.floorY + 22, gaze: { x: 0.4, y: 0.6 }, lean: 6, phone: 'hands' },
    occluder: { shape: 'fridgeEdge', side: 'frame-left' },
    motions: 'fridge hum 53 · bulb flicker · drip 59 · moths 37/41',
  },
};

export const FRIDGE_RECT = FRIDGE;
