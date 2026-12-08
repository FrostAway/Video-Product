import { lucOutfits } from '../../characters/luc';
import {
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
} from '../../sets/TraDaStall';
import { LUC_MU_LAYER_COLORS } from '../../shared/lucTeePresets';
import { SHARED_STAGING_POSITIONS } from '../../shared/stagingPositions';
import type { OutfitSpec } from '../../shared/types';

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/**
 * Lực's Episode 2 outfit override (bandwagon fan switches to Newcastle stripes on outer layer):
 * - 3-layer tee: inner yellow (#F2C94C), middle red (#A3192A), outer black-and-white vertical stripes (#1A1A1A / #F5F5F5).
 * - Keeps olive pith helmet, grey shorts, and brown slides from his default look.
 */
export const LUC_EP02_OUTFIT: OutfitSpec = {
  ...lucOutfits.default,
  top: 'layered_tee',
  layeredTeeColors: ['#F2C94C', LUC_MU_LAYER_COLORS.shirt, '#F5F5F5'],
  layeredTeeStripes: [
    null,
    null,
    { colorA: '#1A1A1A', colorB: '#F5F5F5', width: 7 },
  ],
  colors: {
    ...lucOutfits.default.colors,
    shirt: '#F5F5F5',
    sleeve: '#F5F5F5',
    trim: '#F2C94C',
  },
};

/**
 * Episode 2 ("Tiến bộ") staging coordinates (1080x1920, 30fps).
 * Episode-only positions are defined as offsets from `TRA_DA_STALL_ANCHORS`;
 * all characters stay above 85% of frame height (y <= 1632px, outside Shorts UI zone).
 */
export const EP02_STAGING = {
  counterLayout: {
    thermos: { x: 385, y: 900, visible: true },
    candyJars: { x: 445, y: 900, count: 2, visible: true },
    cupTray: { x: 585, y: 900, visible: true },
    teapot: { x: 605, y: 892, visible: true },
  } satisfies CounterItemsLayout,

  /** Debt notebook ("SỔ NỢ") lying on the counter next to Chú Bảy's CHAR-LEFT hand (SCREEN-RIGHT). */
  counterDebtLedger: {
    x: 822,
    y: 890,
    scale: 0.82,
    rotationDeg: 10,
  },

  /** 5 tea glasses on the table (hung, luc, plus table edge nearest minh, khai, ong_sau; tuan has none). */
  tableGlasses: [
    { id: 'ong_sau', x: 334, y: 1198, scale: 1.08, fill: 0.7 },
    { id: 'hung', x: 342, y: 1242, scale: 1.25, fill: 0.78 },
    { id: 'minh', x: 404, y: 1240, scale: 1.25, fill: 0.65 },
    { id: 'luc', x: 576, y: 1242, scale: 1.25, fill: 0.82 },
    { id: 'khai', x: 634, y: 1238, scale: 1.25, fill: 0.72 },
  ] as const,

  /** Upright cardboard board on pavement (y=1402) leaning ~8° against front edge of table (x=572 = 0.53*1080). */
  tuanCardboardBoard: {
    x: 572, // 0.53 * 1080 so far-left text stays comfortably within Tuấn's CHAR-RIGHT reach
    seatY: 1402, // pavement level
    width: 155,
    height: 250,
    inPlaneDeg: 0, // upright (0 deg in-plane rotation)
    tiltAwayDeg: 8, // leaning ~8° back against table's front edge
  },

  characters: {
    /** Reused: Hùng @ table_slot_left, red chair #D63A2F, turned toward SCREEN-RIGHT, scale 1.22x (1.32). */
    hung: {
      x: TRA_DA_STALL_ANCHORS.table_slot_left.x,
      y: TRA_DA_STALL_ANCHORS.table_slot_left.y - 110,
      scale: 1.32,
      view: 'three_quarter_right' as const,
      stoolColor: '#D63A2F',
    },
    /** Ep02 back-row override: Lực @ x=572 (0.53*1080) to make room for Minh, front view, scale 1.18. */
    luc: {
      x: 572,
      y: 1125,
      scale: 1.18,
      view: 'front' as const,
      stoolColor: '#D63A2F',
      stoolY: 1224,
      footShadowY: 1312,
    },
    /** Reused: Chú Bảy @ counter_back_right (SCREEN-RIGHT), front view, fan_self_up, scale 0.79. */
    chu_bay: {
      x: TRA_DA_STALL_ANCHORS.counter_back_right.x + 17,
      y: 974,
      scale: 0.79,
      view: 'front' as const,
    },
    /**
     * Foreground right of table (`ep_stand_front_right`): x=688 (0.637*1080).
     * Tuấn STANDING, three_quarter_left (turned toward SCREEN-LEFT / table & board), scale 1.32.
     */
    tuan: {
      slot: 'ep_stand_front_right' as const,
      x: 688,
      y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 45, // 1275
      scale: 1.32,
      view: 'three_quarter_left' as const,
    },
    /**
     * Back row between Ông Sáu and Lực (`ep_back_row_left`): x=400 (0.37*1080).
     * Minh on red round stool #D63A2F, front view, scale 1.12.
     */
    minh: {
      slot: 'ep_back_row_left' as const,
      x: 400,
      y: 1110,
      stoolY: 1195,
      stoolColor: '#D63A2F',
      scale: 1.12,
      view: 'front' as const,
    },
    /**
     * SCREEN-RIGHT behind table/Tuan (`ep_side_right_mid`): x=896 (0.83*1080, face right edge ~956 < 0.89*1080=961).
     * Khải (blue backrest chair #2F6FD1 + yellow cushion), three_quarter_left, scale 1.15.
     */
    khai: SHARED_STAGING_POSITIONS.ep_side_right_mid,
    /**
     * New episode-only slot `ep_side_left_back`: low wooden stool #8B5E3C against SCREEN-LEFT end of counter, under TV.
     * Reserved for Ông Sáu, turned toward SCREEN-RIGHT, scale 1.10.
     */
    ong_sau: {
      slot: 'ep_side_left_back' as const,
      x: TRA_DA_STALL_ANCHORS.counter_top.x + 65, // 260
      y: TRA_DA_STALL_ANCHORS.counter_top.y + 160, // 1060
      stoolY: TRA_DA_STALL_ANCHORS.counter_top.y + 235, // 1135
      stoolColor: '#8B5E3C',
      scale: 1.1,
      view: 'three_quarter_right' as const,
    },
  },
} as const;
