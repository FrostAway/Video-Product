import { TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';
import { phongOutfits } from '../../shared/characters/phong';
import { LUC_CHELSEA_LAYER_COLORS } from '../../shared/lucTeePresets';
import type { OutfitSpec } from '../../shared/types';
import {
  EP06_CHARACTER_SCALES,
  EP06_CHU_BAY_COUNTER,
  EP06_COUNTER_LAYOUT,
  EP06_FOREGROUND_BIKE_SHIFT,
  EP06_SEED_PLATE,
  EP06_TABLE,
  TABLE_SLOT_LEFT_HUNG,
  TABLE_SLOT_RIGHT_TUAN,
  stageViewport,
} from '../../shared/masterStageBaseline';
import { SHARED_STAGING_POSITIONS } from '../../shared/stagingPositions';

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/**
 * Episode 07 Phong outfit overrides (keep in ep07 staging, not in shared):
 * - Hair: shared `PHONG_HAIR` (shared/characters/phong.ts) — no per-episode hair override
 * - Sunglasses: tinted lens, frame #2457C5
 * - Shoes ("pair #02"): white high-top sneakers #FAFAFA, neon teal #19D3C5 heel/laces, white sole
 * - Preserves shared windbreaker #173A8C (zip 0.6), lion print, price tag "MỚI", jogger #2C2F36
 */
export const PHONG_EP07_OUTFIT: OutfitSpec = {
  ...phongOutfits.default,
  glasses: 'sunglasses',
  footwear: 'shoes',
  footwearConfig: {
    color: '#FAFAFA',
    strapColor: '#19D3C5',
    soleColor: '#FFFFFF',
  },
  accessories: {
    ...phongOutfits.default.accessories,
    glassesLens: 'tinted',
    glassesFrameColor: '#2457C5',
  },
  colors: {
    ...phongOutfits.default.colors,
    shoes: '#FAFAFA',
  },
};

/**
 * Episode-only staging position: temporary standing spot outside the SCREEN-LEFT edge
 * of the stall beside the fan (S01 opening). Inside overscan (`minX: -480`) so CU never clips.
 */
export const EP_STALL_EDGE = {
  slot: 'ep_stall_edge' as const,
  x: 160,
  y: 1142,
  scale: EP06_CHARACTER_SCALES.luc, // 1.22
  view: 'front' as const,
} as const;

/**
 * Episode-only staging position: back-left corner of the table, between Hùng and Lực.
 * Same depth as Lực (`y = 1142`, `stoolY = 1244`, `scale = 1.22`); horizontally centered
 * between Hùng's head (`x = 200`) and Lực's head (`x = 495`) -> `x = 348`.
 * Seated & standing view: `front` (CHAR-RIGHT on SCREEN-LEFT / Hùng side, CHAR-LEFT on SCREEN-RIGHT / Lực side).
 * Phone held in CHAR-LEFT hand from S14+ (in jacket pocket until S14).
 * Chair: plain blue backrest plastic chair `#2F6FD1`, NO cushion.
 */
export const EP_SIDE_LEFT_MID = {
  slot: 'ep_side_left_mid' as const,
  x: 348,
  y: 1142,
  chairY: 1244,
  chairColor: '#2F6FD1',
  scale: EP06_CHARACTER_SCALES.luc, // 1.22 — same depth & scale as Lực at table_slot_back
  view: 'front' as const,
} as const;

/**
 * Episode-only staging position: mirror of `EP_SIDE_LEFT_MID` (`x = 348`) across the table's
 * vertical center line (`x = 495`) -> `x = 642`, back-right corner between Lực and Tuấn.
 * Same depth & scale as Lực (`y = 1142`, `stoolY = 1244`, `scale = 1.22`), body view `front`.
 */
export const EP_SIDE_RIGHT_BACK = {
  slot: 'ep_side_right_back' as const,
  x: 642,
  y: 1142,
  stoolX: 642,
  stoolY: 1244,
  stoolScale: 1.08,
  stoolColor: '#D63A2F',
  scale: EP06_CHARACTER_SCALES.luc, // 1.22 — same depth & scale as Lực at table_slot_back
  view: 'front' as const,
} as const;

/**
 * Episode-only staging position: standing spot in the gap between Hùng (front-left, x=200, y=1239, scale=1.32)
 * and Phong (back-left, x=348, y=1142, scale=1.22), at a depth between them (`y=1152, scale=1.24`),
 * facing SCREEN-RIGHT (`three_quarter_right`) toward Phong so his feet sit higher than Hùng's blue footstool.
 */
export const EP_STAND_BETWEEN_LEFT = {
  slot: 'ep_stand_between_left' as const,
  x: 274,
  y: 1152,
  scale: 1.24,
  view: 'three_quarter_right' as const,
} as const;

/**
 * EP07 master wide shot: the full 1080x1920 set at zoom 1 (wider than EP06's 1.06 master),
 * so the sky strip, far skyline and foreground leaves stay in frame.
 */
export const EP07_MASTER_VIEWPORT = stageViewport(540, 960, 1);

export const EP07_STAGING = {
  lighting: 'day' as const,
  masterViewport: EP07_MASTER_VIEWPORT,
  foregroundBikeShift: EP06_FOREGROUND_BIKE_SHIFT,
  counterLayout: EP06_COUNTER_LAYOUT,
  teaTable: EP06_TABLE,
  seedPlate: EP06_SEED_PLATE,

  /** TV screen content (text only, no logos, no LIVE dot). */
  tvScreen: {
    bgColor: '#0B2A5B',
    borderColor: '#163E80',
    line1: 'C1',
    line1Color: '#FFFFFF',
    line2: 'ARSENAL – REAL MADRID',
    line2Color: '#FFFFFF',
    line3: '3H SÁNG THỨ NĂM',
    line3Color: '#FFD600',
    showLiveDot: false,
  },

  /** Blue footstool #2F6FD1 next to Hùng's chair (from EP03, used when Hùng leans back from S22). */
  hungFootstool: {
    x: TRA_DA_STALL_ANCHORS.table_slot_left.x + 88, // 273
    y: TRA_DA_STALL_ANCHORS.table_slot_left.y + 72, // 1392
    color: '#2F6FD1',
    scale: 1.0,
  },

  /** Tea glasses on the table (EP06 glass scale 1.1) for Hùng, Tuấn, Lực, Minh; Phong gets his in S13. */
  tableGlasses: [
    { id: 'hung', x: 365, y: EP06_TABLE.y + 26, scale: 1.1, fill: 0.78 },
    { id: 'luc', x: 475, y: EP06_TABLE.y + 2, scale: 1.1, fill: 0.82 },
    { id: 'minh', x: 550, y: EP06_TABLE.y + 8, scale: 1.1, fill: 0.74 },
    { id: 'tuan', x: 605, y: EP06_TABLE.y + 22, scale: 1.1, fill: 0.72 },
  ] as const,
  phongGlassOnTable: { id: 'phong', x: 382, y: EP06_TABLE.y - 4, scale: 1.1, fill: 0.85 } as const,

  /** Lực's layered_tee config: outer red #D94B3D with white sleeves #F3EFE6, middle = shared Chelsea preset. */
  lucOutfit: {
    outerColor: '#D94B3D',
    outerSleeveColor: '#F3EFE6',
    middleShirt: LUC_CHELSEA_LAYER_COLORS.shirt,
    middleCollar: LUC_CHELSEA_LAYER_COLORS.collar,
    outerState: 'on' as const,
  },

  characters: {
    /** Same right-side behind-counter position as EP05 (`EP04_CHU_BAY_COUNTER`: x=772, y=974). */
    chu_bay: {
      ...EP06_CHU_BAY_COUNTER,
      x: TRA_DA_STALL_ANCHORS.counter_back_right.x + 17, // 772
      y: 974,
    },
    luc: {
      x: TRA_DA_STALL_ANCHORS.table_slot_back.x, // 495
      y: 1142,
      scale: EP06_CHARACTER_SCALES.luc, // 1.22 (EP06)
      view: 'front' as const,
      stoolX: TRA_DA_STALL_ANCHORS.table_slot_back.x,
      stoolY: 1244,
      stoolScale: 1.08,
      stoolColor: '#D63A2F',
    },
    hung: TABLE_SLOT_LEFT_HUNG,
    phong: {
      ...EP_SIDE_LEFT_MID,
      stallEdge: EP_STALL_EDGE,
      stoolX: EP_SIDE_LEFT_MID.x,
      stoolY: EP_SIDE_LEFT_MID.chairY,
      stoolScale: 1.08,
      /** Off-screen until S01/S03 (enters from SCREEN-LEFT edge in S03). */
      offscreenX: -180,
      /** Parked suitcase upright on SCREEN-LEFT side of Hùng, standing on ground at Hùng's depth (y=1442), >= 4% frame margin, stickers visible. */
      parkedSuitcase: { x: 113, y: 1442, scale: EP_SIDE_LEFT_MID.scale },
    },
    tuan: TABLE_SLOT_RIGHT_TUAN,
    minh: {
      ...EP_SIDE_RIGHT_BACK,
      /** Off-screen until S16 (walks in from SCREEN-RIGHT edge). */
      offscreenX: 1260,
      standBetweenLeft: EP_STAND_BETWEEN_LEFT,
    },
    bac_tai: SHARED_STAGING_POSITIONS.ep_peek_right,
  },
} as const;
