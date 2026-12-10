import { TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';
import { lucOutfits } from '../../characters/luc';
import {
  EP06_CHARACTER_SCALES as CHARACTER_SCALES,
  EP06_CHU_BAY_COUNTER as CHU_BAY_COUNTER,
} from '../../shared/masterStageBaseline';
import { SHARED_STAGING_POSITIONS } from '../../shared/stagingPositions';
import type { OutfitSpec } from '../../shared/types';

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/*
 * Baseline: the shared TraDaStall set (v2). Master framing, counter items, table, fan, daylight, ambient,
 * shop dog and foreground bike are the set's own defaults. Seat contact: a slot is the seat TOP, and
 * Ep09.tsx puts each seated root at `slot.y - seatDrop * scale` (seatDrop from the kit's sit_low_stool).
 */
const { table_slot_left, table_slot_back, table_slot_right, counter_back_right } = TRA_DA_STALL_ANCHORS;

/** New position: standing at the right of the stall by the electric pole (x ≈ 80% W, soles ≈ 74% H). */
export const EP_ENTER_RIGHT = {
  slot: 'ep_enter_right' as const,
  x: 864,
  footY: 1421,
  view: 'three_quarter_left' as const,
} as const;

/**
 * New position: Phong peeking out from behind the standing fan (fan head centre (112, 845), r = 66).
 * `head*` is the face centre; he is clipped below `clipY`, and the fan is redrawn over him.
 */
export const EP_PEEK_LEFT = {
  slot: 'ep_peek_left' as const,
  headX: 145,
  headY: 772,
  /** `peek` state: slide toward SCREEN-RIGHT and tilt the head. */
  peekDx: 40,
  peekTiltDeg: 8,
  clipY: 842,
  scale: 1,
  view: 'three_quarter_right' as const,
} as const;

/** Shots in which Phong peeks; hidden (not drawn) everywhere else. */
export const PHONG_PEEK_SHOTS: ReadonlySet<number> = new Set([10, 11, 15, 16, 17, 18, 19, 31]);


/** Lực's layered tee, inner → outer: yellow, white with a purple crew collar, red with white sleeves. */
export const LUC_EP09_LAYERS = {
  outerColor: '#D94B3D',
  outerSleeve: '#F3EFE6',
  middleColor: '#F7F7F2',
  middleCollar: '#8A7BB8',
} as const;

export const lucEp09Outfit = (outerOn: boolean): OutfitSpec => ({
  ...lucOutfits.default,
  top: 'layered_tee',
  layeredTeeColors: ['#F2C94C', LUC_EP09_LAYERS.middleColor, LUC_EP09_LAYERS.outerColor],
  layeredTeeCollarColors: ['#F2C94C', LUC_EP09_LAYERS.middleCollar, LUC_EP09_LAYERS.outerSleeve],
  layeredTeeOuterState: outerOn ? 'on' : 'off',
  colors: {
    ...lucOutfits.default.colors,
    shirt: outerOn ? LUC_EP09_LAYERS.outerColor : LUC_EP09_LAYERS.middleColor,
    sleeve: outerOn ? LUC_EP09_LAYERS.outerSleeve : LUC_EP09_LAYERS.middleColor,
  },
});

/**
 * ep09 only: Lực and his stool sit this many px higher than the shared back slot, so the table's back
 * edge (y ≈ 1187) cuts him at the waist and the temporary shirt's collar, crown and tag read above it.
 */
export const LUC_SEAT_LIFT = 85;

/** Counter layout override: the teapot moves right of the candy jars so it is not behind Lực's head. */
export const EP09_COUNTER_LAYOUT = { teapot: { x: 764, y: 892, visible: true } } as const;

export const EP09_STAGING = {
  /** Full-frame colour grade per scene (above set and characters, below on-screen text). */
  overlay: {
    1: { color: '#F4A27C', opacity: 0.12 },
    2: { color: '#CFE3F5', opacity: 0.1 },
  },

  /** Table glasses (set glass positions). Hùng's scene-2 glass and Cường's glass are in their hands. */
  tableGlasses: {
    1: [
      { id: 'hung', ...TRA_DA_STALL_ANCHORS.glass_positions[0], fill: 0.78 },
      { id: 'luc', ...TRA_DA_STALL_ANCHORS.glass_positions[1], fill: 0.62 },
    ],
    2: [{ id: 'luc', ...TRA_DA_STALL_ANCHORS.glass_positions[1], fill: 0.62 }],
  },

  /** Shop dog origin on the ground per scene (the set only offers its own two spots, so the layer is moved). */
  dog: {
    1: { x: 560, y: 1470 },
    2: { x: 345, y: 1420 },
  },

  characters: {
    chu_bay: { ...CHU_BAY_COUNTER, x: counter_back_right.x },
    hung: {
      x: table_slot_left.x,
      seatY: table_slot_left.y,
      scale: CHARACTER_SCALES.hung,
      view: 'three_quarter_right' as const,
      chairColor: 'red',
    },
    cuong: {
      x: table_slot_right.x,
      seatY: table_slot_right.y,
      scale: CHARACTER_SCALES.tuan, // right-slot default
      view: 'three_quarter_left' as const,
      chairColor: '#2F6FD1',
    },
    luc: {
      x: table_slot_back.x,
      seatY: table_slot_back.y - LUC_SEAT_LIFT,
      scale: CHARACTER_SCALES.luc,
      view: 'front' as const,
      chairColor: 'red',
    },
    /** `ep_side_left_mid`: SCREEN-LEFT of Hùng (who leans left onto this shoulder), behind the table. */
    tuan: {
      x: 80,
      seatY: 1244,
      scale: CHARACTER_SCALES.tuan,
      view: 'three_quarter_right' as const,
      chairColor: '#2F6FD1',
    },
    /** `ep_peek_right` (ep07 position and scale), with the face just above the bike's grip. */
    bac_tai: { ...SHARED_STAGING_POSITIONS.ep_peek_right, faceTargetX: 925, faceTargetY: 1345 },
  },
} as const;
