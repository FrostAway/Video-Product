import {
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
  type StallStoolPlacement,
} from '../../sets/TraDaStall';
import { SHARED_STAGING_POSITIONS } from '../../shared/stagingPositions';

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/**
 * Episode 3 ("Trả góp điểm") staging coordinates (1080x1920, 30fps).
 * Episode-only positions are defined as offsets from `TRA_DA_STALL_ANCHORS`;
 * all characters & placeholders stay above 85% of frame height (y <= 1632px, outside Shorts UI zone).
 */
export const EP03_STAGING = {
  /** Hide the shared set's generic foreground motorbike; ep03 places `TaiMotorbike` there instead. */
  showForegroundBike: false,

  /** Stool placements passed to `TraDaStall` / `PlasticStool`. */
  stools: [
    { slot: 'table_slot_left', color: '#D63A2F', scale: 1.3 },
    { slot: 'table_slot_right', color: '#2F6FD1', scale: 1.3 },
    { slot: 'table_slot_back', color: '#D63A2F', scale: 1.3 },
  ] as readonly StallStoolPlacement[],

  /** Blue footstool #2F6FD1 next to Hùng's chair (used from S26 on). */
  hungFootstool: {
    x: TRA_DA_STALL_ANCHORS.table_slot_left.x + 88, // 273
    y: TRA_DA_STALL_ANCHORS.table_slot_left.y + 72, // 1392
    color: '#2F6FD1',
    scale: 1.0,
  },

  counterLayout: {
    thermos: { x: 385, y: 900, visible: true },
    candyJars: { x: 445, y: 900, count: 2, visible: true },
    cupTray: { x: 585, y: 900, visible: true },
    teapot: { x: 605, y: 892, visible: true },
  } satisfies CounterItemsLayout,

  /** 4 tea glasses on the table (hung, tuan, luc, khai's at the SCREEN-RIGHT edge). */
  tableGlasses: [
    { id: 'hung', x: 352, y: 1207, scale: 1.25, fill: 0.78 },
    { id: 'luc', x: 485, y: 1194, scale: 1.25, fill: 0.82 },
    { id: 'tuan', x: 605, y: 1202, scale: 1.25, fill: 0.74 },
    { id: 'khai', x: 658, y: 1222, scale: 1.25, fill: 0.7 },
  ] as const,

  characters: {
    /**
     * Hùng @ table_slot_left: red chair #D63A2F, three_quarter_right (turned toward SCREEN-RIGHT),
     * scale 1.22x (1.32). Normal ep01 outfit + existing sitting pose for now (disguise & hunched in Prompt B).
     */
    hung: {
      x: TRA_DA_STALL_ANCHORS.table_slot_left.x,
      y: TRA_DA_STALL_ANCHORS.table_slot_left.y - 81,
      scale: 1.32,
      view: 'three_quarter_right' as const,
      stoolColor: '#D63A2F',
    },
    /**
     * Tuấn @ table_slot_right: blue chair #2F6FD1, three_quarter_left (turned toward SCREEN-LEFT),
     * scale 1.22x (1.32). Seated leaning slightly forward, legs not crossed; phone in CHAR-LEFT hand on left knee.
     */
    tuan: {
      x: TRA_DA_STALL_ANCHORS.table_slot_right.x - 35,
      y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 119,
      scale: 1.32,
      view: 'three_quarter_left' as const,
      stoolColor: '#2F6FD1',
    },
    /**
     * Lực @ table_slot_back: front view, scale 1.12x (1.18), hands on knees under the table.
     * Uses existing layered_tee for now (colors replaced in Prompt B).
     */
    luc: {
      x: TRA_DA_STALL_ANCHORS.table_slot_back.x,
      y: 1125,
      scale: 1.18,
      view: 'front' as const,
      stoolColor: '#D63A2F',
      stoolY: 1224,
      footShadowY: 1312,
    },
    /**
     * Chú Bảy @ counter_back_right (SCREEN-RIGHT): front view, pose squat, scale 1.22x (0.79);
     * hand fan in CHAR-RIGHT hand (= SCREEN-LEFT), CHAR-LEFT hand (= SCREEN-RIGHT) resting on counter.
     */
    chu_bay: {
      x: TRA_DA_STALL_ANCHORS.counter_back_right.x + 17,
      y: 974,
      scale: 0.79,
      view: 'front' as const,
    },
    /**
     * Khải @ ep_side_right_mid (shared): backrest chair + yellow cushion, three_quarter_left, scale 1.15,
     * briefcase tucked under CHAR-LEFT arm. OFF-SCREEN until shot S19 (walks in from SCREEN-RIGHT edge).
     */
    khai: SHARED_STAGING_POSITIONS.ep_side_right_mid,
    /**
     * Foreground `TaiMotorbike` parked at bottom SCREEN-RIGHT corner (where the set's foreground bike was).
     * Nose points toward SCREEN-LEFT; body & tail are outside SCREEN-RIGHT edge (x > 1080).
     * "XE ÔM" sign sits at x = 860 (79.6% <= 85%), y = 1534 (79.9% <= 85%) — inside Shorts safe zone.
     */
    foregroundBike: {
      x: 1005,
      y: 1715,
      scale: 1.45,
      facing: 'left' as const,
      state: 'parked' as const,
    },
    /**
     * New position `ep_peek_right`: Bác Tài leaning in from the SCREEN-RIGHT edge just above the handlebar,
     * scale 1.45 (nearer camera than table), `side_left` view (turned toward SCREEN-LEFT -> CHAR-LEFT nearer camera).
     * Head sits at ~43% of frame height (inside 38–52% band, above Shorts button column).
     * OFF-SCREEN by default; only peeks in on S09 and S42, and rides across foreground in S43.
     */
    bac_tai: {
      slot: 'ep_peek_right' as const,
      x: 1035,
      y: 1120,
      scale: 1.45,
      view: 'side_left' as const,
    },
  },
} as const;
