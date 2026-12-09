import { TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';
import { MANH_CHAIR, manhOutfits } from '../../characters/manh';
import { lucOutfits } from '../../characters/luc';
import {
  EP06_CHARACTER_SCALES as CHARACTER_SCALES,
  EP06_CHU_BAY_COUNTER as CHU_BAY_COUNTER,
} from '../../shared/masterStageBaseline';
import { SHARED_STAGING_POSITIONS } from '../../shared/stagingPositions';
import type { OutfitSpec } from '../../shared/types';
import type { CounterItemsLayout } from '../../sets/tra_da_stall/anchors';

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/*
 * Baseline: the shared TraDaStall set. Camera, foreground bike, counter items, table, glasses,
 * seed plate, fan, daylight, ambient and shop dog are all the set's own defaults.
 *
 * Seat contact: the set slot is the seat TOP, so `y = slot.y - seatDrop * scale` (hips on the seat),
 * and `stoolScale` makes the stool legs end where the character's soles are (feet on the ground).
 * `seatDrop` values are the kit's `sit_low_stool` recommendation for each character.
 */
const seatedY = (seatTopY: number, seatDrop: number, scale: number) => seatTopY - seatDrop * scale;

/** Lực (and his stool) sit this many px higher on screen, so the table edge lands at his hip. */
const LUC_LIFT = 65;
/** Lực sits this many px toward SCREEN-LEFT, to make room for Khải next to him. */
export const LUC_SHIFT = 50;

const { table_slot_left, table_slot_back, table_slot_right, counter_back_right } =
  TRA_DA_STALL_ANCHORS;

/**
 * Episode-only standing spot in front of the table edge, between camera and table
 * (x ≈ 56% of frame width, soles ≈ 82% of frame height). Khải, S01–S13.
 * Scale = 1.1 × the mean scale of the two table-front seats (Hùng, Tuấn).
 */
export const EP_STAND_FRONT_CENTER = {
  slot: 'ep_stand_front_center' as const,
  x: 605,
  footY: 1574,
  /** Root y: Mạnh's soles sit 240 px below the root at this scale (ankle 162.96 + 11.6 sole, × 1.375). */
  y: 1574 - 240,
  scale: Number((((CHARACTER_SCALES.hung + CHARACTER_SCALES.tuan) / 2) * 1.1).toFixed(3)), // 1.375
  view: 'front' as const,
} as const;

/**
 * Mạnh's `sit_low_stool` seat drop (kit units): hips on the seat at `y = chairY - drop * scale`.
 * Kit recommendation for his proportions (long legs).
 */
const KHAI_SEAT_DROP = 92.4;

/**
 * Episode-only seat `ep_back_row_right` (Khải, from S14b): the back row of the table, next to Lực on his
 * SCREEN-RIGHT side, front view (facing the camera). Same depth band (`chairY` = Lực's lifted seat) and same
 * scale as Lực. `x` is the chair centre: his face sits 21 px clear of Lực's, his shoulders 62 px clear of Lực's
 * gift tag and 54 px clear of Tuấn's head, so his chest ("115", gold chain) stays uncovered.
 * `stoolScale` makes the chair legs end where his soles do.
 */
export const EP_BACK_ROW_RIGHT = {
  slot: 'ep_back_row_right' as const,
  x: 600,
  chairY: table_slot_back.y - LUC_LIFT,
  y: table_slot_back.y - LUC_LIFT - KHAI_SEAT_DROP * CHARACTER_SCALES.luc,
  scale: CHARACTER_SCALES.luc,
  view: 'front' as const,
  /** Mạnh's own plain blue backrest chair, no cushion. */
  chairColor: MANH_CHAIR.chairColor,
  stoolScale: 0.9,
} as const;

/** Mạnh in ep08: white-frame sunglasses on his eyes (S01 starts with them on the forehead, see `MANH_FOREHEAD_OUTFIT`). */
export const MANH_EP08_OUTFIT: OutfitSpec = { ...manhOutfits.default, glassesPosition: 'normal' };
export const MANH_FOREHEAD_OUTFIT: OutfitSpec = { ...manhOutfits.default, glassesPosition: 'forehead' };

/** Lực: sky-blue outer tee (white crew collar) over a red tee. `layeredTee*` arrays are inner → outer. */
export const LUC_EP08_LAYERS = {
  outerColor: '#4FA3DD',
  outerCollar: '#FFFFFF',
  middleColor: '#D94B3D',
  /** For the later outer-off state (the middle layer's sleeves). */
  middleSleeve: '#F3EFE6',
} as const;

export const LUC_EP08_OUTFIT: OutfitSpec = {
  ...lucOutfits.default,
  top: 'layered_tee',
  layeredTeeColors: ['#F2C94C', LUC_EP08_LAYERS.middleColor, LUC_EP08_LAYERS.outerColor],
  layeredTeeCollarColors: ['#F2C94C', LUC_EP08_LAYERS.middleColor, LUC_EP08_LAYERS.outerCollar],
  layeredTeeOuterState: 'on',
  colors: {
    ...lucOutfits.default.colors,
    shirt: LUC_EP08_LAYERS.outerColor,
    sleeve: LUC_EP08_LAYERS.outerColor,
  },
};

export const EP08_STAGING = {
  /** TV screen (100x68 local viewport): text only, no logos, names or images. */
  tvScreen: {
    bgColor: '#0B2A5B',
    borderColor: '#163E80',
    stripColor: '#C62828',
    stripText: 'TIN NÓNG',
    stripTextColor: '#FFD600',
    headline: ['PHÁN QUYẾT', '958 TRANG'],
    headlineColor: '#FFFFFF',
  },

  /**
   * Sponsor sign wired to the set's power pole (pole shaft x ≈ 917–974 at this height),
   * sticking out SCREEN-LEFT. Inside the x 70–93% / y 44–50% region, just below Chú Bảy's chin.
   */
  sponsorSign: { x: 776, y: 862, width: 190, height: 128, poleLeftX: 917, poleRightX: 974 },

  /** Marker pen on the counter top, in front of the ledger (left of the sign); `capX` is where the cap lies once it is off. */
  markerPen: { x: 666, y: 921, capX: 728 },
  /** Counter items: only the jar next to the thermos stays; its two neighbours' spots (x 662, 702) hold the ledger. */
  counterLayout: { candyJars: { x: 622, count: 1 } } satisfies CounterItemsLayout,
  /**
   * Green "THU – CHI" ledger lying flat on the counter top in the freed jar spot (closed until S16, then
   * opened there; `openX` is where it ends up after chu_bay drags it toward himself).
   */
  ledger: { x: 686, y: 903, width: 40, height: 26, openX: 696, openY: 903 },
  /** Khải's wallet on the tea table (S27–S33). */
  wallet: { x: 628, y: 1196 },
  /** Lực's folded blue tee beside his CHAR-LEFT thigh (after the S34 poof). */
  foldedShirt: { x: 566 - LUC_SHIFT, y: 1178 },

  characters: {
    chu_bay: { ...CHU_BAY_COUNTER, x: counter_back_right.x },

    hung: {
      x: table_slot_left.x,
      y: seatedY(table_slot_left.y, 83.6, CHARACTER_SCALES.hung),
      scale: CHARACTER_SCALES.hung,
      view: 'three_quarter_right' as const,
      stool: { x: table_slot_left.x, y: table_slot_left.y, scale: 1.3, color: 'red' },
      /** Under his heels in `lean_back_feet_up`. */
      footstool: { x: table_slot_left.x + 165, y: 1338, scale: 1.07, color: 'blue' },
      /** Twice as thick as the others (≈ half of his head height). */
      paperStack: { x: table_slot_left.x + 52, y: 1294, width: 88, thickness: 56 },
    },

    luc: {
      x: table_slot_back.x - LUC_SHIFT,
      y: seatedY(table_slot_back.y - LUC_LIFT, 81.4, CHARACTER_SCALES.luc),
      scale: CHARACTER_SCALES.luc,
      view: 'front' as const,
      stool: { x: table_slot_back.x - LUC_SHIFT, y: table_slot_back.y - LUC_LIFT, scale: 1.17, color: 'red' },
      /** Held at the belly: his lap is hidden behind the tabletop. */
      paperStack: { x: table_slot_back.x - LUC_SHIFT, y: 1166, width: 76, thickness: 28 },
    },

    tuan: {
      x: table_slot_right.x,
      y: seatedY(table_slot_right.y, 92.4, CHARACTER_SCALES.tuan),
      scale: CHARACTER_SCALES.tuan,
      view: 'three_quarter_left' as const,
      stool: { x: table_slot_right.x, y: table_slot_right.y, scale: 1.22, color: 'blue' },
      paperStack: { x: table_slot_right.x - 44, y: 1300, width: 72, thickness: 28 },
      /** From S20: on his CHAR-RIGHT thigh (far from camera), so the CHAR-LEFT thigh slap is clear. */
      paperStackFar: { x: table_slot_right.x - 78, y: 1280, width: 72, thickness: 28 },
    },

    khai: {
      stand: EP_STAND_FRONT_CENTER,
      /** From S14b, in the back row next to Lực, on his blue backrest chair with the yellow cushion. */
      sit: EP_BACK_ROW_RIGHT,
      /** On the floor to the left of his chair (under the table's far side), there from the first frame. */
      parkedBriefcase: { x: 528, y: 1300, scale: 0.9 },
    },
  },
} as const;
