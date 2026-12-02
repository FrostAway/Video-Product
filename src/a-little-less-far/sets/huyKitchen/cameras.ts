/**
 * HuyKitchen camera setups (world coordinates), each with a FULL pose (1920 frame) and a HALF pose for Huy's
 * frame-left split half (half sees x ∈ [cam.x − 960/zoom, cam.x], so cam.x = subjectCentre + 480/zoom).
 * `huy` = where the shots need him and what he DOES there (preview placement); `occluder` = the L4 piece
 * (screen space, frame edges only); `motions` = in-world motions guaranteed in frame (≥ 3).
 */
import type { CameraPose } from '../../core/VirtualCamera';
import type { CastView } from '../../cast/CastMember';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type { HuyKitchenVariant } from './variants';
import { CALENDAR, CHAIR, ROOM, SIT_GAP } from './geometry';

export type HuyKitchenSetup = 'wide' | 'stove' | 'fridgeCalendar' | 'calendarECU' | 'tableEat' | 'floorCorner';
export const HUY_KITCHEN_SETUPS: readonly HuyKitchenSetup[] = ['wide', 'stove', 'fridgeCalendar', 'calendarECU', 'tableEat', 'floorCorner'];

export type HuyKitchenOccluder = 'fridgeEdge' | 'dishTowel' | 'stoveKnobs' | 'stoolRim';

export interface KitchenHuyPlacement {
  pose: PosePresetName;
  view: CastView;
  x: number;
  /** Feet on this floor … */
  floorY?: number;
  /** … or the pelvis exactly here (sitting ON the floor: pelvis on the floor, never squatting). */
  y?: number;
  gaze?: { x: number; y: number };
  /** bodyLean degrees (+ = frame-right). floorCorner leans toward the seam. */
  lean?: number;
  headTilt?: number;
  faceDownHead?: boolean;
  /** What he does: stir the pot with chopsticks / sit at the table with forearms resting by the bowl. */
  action?: 'stir' | 'tableSit';
  /** Phone: leaning against the kettle on the counter, against the cup on the table, or in both hands. */
  phone?: 'kettle' | 'table' | 'both';
  /** Soft contact darkening on the wall his back touches. */
  backAO?: { x: number; y: number; w: number; h: number };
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

const STOVE_HUY: KitchenHuyPlacement = { pose: 'carry_two_hands', view: '3/4-frame-right', x: 1150, floorY: ROOM.standY, gaze: { x: 0.55, y: 0.65 }, action: 'stir', phone: 'kettle' };

export const KITCHEN_SETUPS: Readonly<Record<HuyKitchenSetup, HuyKitchenSetupSpec>> = {
  wide: {
    label: 'wide — counter ≈ 65 % of the frame, bulb at the top edge, side-wall slivers, fridge → table',
    shots: 'establishing',
    full: { x: 1305, y: 909, zoom: 0.92 },
    half: half(1100, 909, 0.75),
    mainVariant: 'eveningWarm',
    huy: STOVE_HUY,
    occluder: { shape: 'stoolRim', side: 'frame-right' },
    motions: 'bulb 197 · moths 37/41 · drip 59 · lid 47 · rice blink 31 · flame · steam · neighbour · gecko',
  },
  stove: {
    label: 'stove — Huy AT the stove stirring the pot with chopsticks; phone leaning on the kettle (counter)',
    shots: '5, 6',
    full: { x: 1330, y: 860, zoom: 1.25 },
    half: half(1240, 860, 1.15),
    mainVariant: 'eveningWarm',
    huy: STOVE_HUY,
    occluder: { shape: 'stoveKnobs', side: 'frame-right' },
    motions: 'flame · steam · lid 47 · bulb 197 · moths 37/41 · rice blink 31',
  },
  fridgeCalendar: {
    label: 'fridgeCalendar — medium shot of the fridge door (calendar, postcard, photo)',
    shots: '5 (plant)',
    full: { x: 470, y: 905, zoom: 1.5 },
    half: half(450, 905, 1.5),
    mainVariant: 'eveningWarm',
    huy: null,
    occluder: { shape: 'dishTowel', side: 'frame-right' },
    motions: 'fridge hum 53 · calendar corner 227 · moth shadow · wisps · drip 59',
  },
  calendarECU: {
    label: 'calendarECU — extreme close-up of the paper calendar (crossed days, circled Friday, "Mai’s back!")',
    shots: '5, 33',
    full: { x: CALENDAR.x + CALENDAR.w / 2 + 40, y: CALENDAR.y + CALENDAR.h / 2, zoom: 3.6 },
    half: half(CALENDAR.x + CALENDAR.w / 2, CALENDAR.y + CALENDAR.h / 2, 3.6),
    mainVariant: 'eveningWarm',
    huy: null,
    occluder: null,
    motions: 'calendar corner 227 · moth shadow · steam wisps at the edge · fridge hum 53',
  },
  tableEat: {
    label: 'tableEat — Huy on the chair behind the small dining table, turned toward the phone; chopsticks across the bowl',
    shots: '25',
    full: { x: 1880, y: 800, zoom: 1.4 },
    half: half(2080, 800, 1.3),
    mainVariant: 'nightBright',
    huy: { pose: 'sit_chair', view: '3/4-frame-left', x: CHAIR.x, floorY: ROOM.standY + 10, gaze: { x: -0.45, y: 0.65 }, action: 'tableSit', phone: 'table' },
    occluder: { shape: 'dishTowel', side: 'frame-left' },
    motions: 'bowl steam · towel 127 · gecko · moths 37/41 at the top edge · bulb 197',
  },
  floorCorner: {
    label: 'floorCorner — Huy sitting ON the floor, back against the wall by the fridge, knees up, phone in both hands; leans toward the seam',
    shots: '30, 31, 32',
    full: { x: 800, y: 960, zoom: 1.55 },
    // in the frame-left half his body sits right of centre (screen x ≈ 600), leaning toward the seam
    half: { x: (SIT_GAP.x0 + SIT_GAP.x1) / 2 + 360 / 1.4, y: 960, zoom: 1.4 },
    mainVariant: 'bottom',
    huy: {
      pose: 'sitting_floor_hug_knees',
      view: 'front',
      x: (SIT_GAP.x0 + SIT_GAP.x1) / 2,
      y: ROOM.floorY + 14,
      gaze: { x: 0.05, y: 1 },
      lean: 6,
      headTilt: 10,
      faceDownHead: true,
      phone: 'both',
      backAO: { x: SIT_GAP.x0 + 10, y: ROOM.floorY - 330, w: SIT_GAP.x1 - SIT_GAP.x0 - 20, h: 330 },
    },
    occluder: { shape: 'fridgeEdge', side: 'frame-left' },
    motions: 'tap drip 59 · rice-cooker blink 31 · gecko on the tiles · stray moth 337 · phone pulse',
  },
};
