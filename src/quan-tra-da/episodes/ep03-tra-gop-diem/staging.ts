import {
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
  type StallStoolPlacement,
} from '../../sets/TraDaStall';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { WIDTH } from '../../series.config';
import { TAI_MOTORBIKE_FOREGROUND_SIGN_TIE } from '../../shared/props/TaiMotorbike';

const TEA_TABLE = { x: 495, y: 1285, scale: 1.3 } as const;
const KHAI_GLASS = { id: 'khai', x: 661, y: TEA_TABLE.y - 12, scale: 1.25, fill: 0.7 } as const;
export const TUAN_FOREGROUND_OFFSET_Y = 54;

// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

/**
 * Episode 3 ("Trả góp điểm") staging coordinates (1080x1920, 30fps).
 * Episode-only positions are defined as offsets from `TRA_DA_STALL_ANCHORS`;
 * all characters & placeholders stay above 85% of frame height (y <= 1632px, outside Shorts UI zone).
 */
export const EP03_STAGING = {
  /**
   * The set's foreground motorbike front (bottom SCREEN-RIGHT) IS Bác Tài's bike. It stays visible,
   * unchanged, until the first frame of S43, when it is swapped for the full `TaiMotorbike` at the
   * exact same position/scale (`FOREGROUND_BIKE_ORIGIN`) and rides off.
   */
  showForegroundBikeUntilShot: 'S43',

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

  teaTable: TEA_TABLE,
  seedPlate: { x: TEA_TABLE.x - 8, y: TEA_TABLE.y + 29, scale: 1.25 },
  /** Base locations on the tabletop, ordered from rear to front. */
  tableGlasses: [
    { id: 'hung', x: 447, y: TEA_TABLE.y - 13, scale: 1.25, fill: 0.78 },
    KHAI_GLASS,
    { id: 'luc', x: 516, y: TEA_TABLE.y - 10, scale: 1.25, fill: 0.82 },
    { id: 'tuan', x: 579, y: TEA_TABLE.y + 35, scale: 1.25, fill: 0.74 },
  ] as const,
  khaiGlassOnTable: KHAI_GLASS,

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
      y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 119 + TUAN_FOREGROUND_OFFSET_Y,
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
     * Khải stands behind the right edge of the tea table, facing it in three-quarter view.
     * He enters from SCREEN-RIGHT and retreats that way after dropping the briefcase.
     */
    khai: {
      x: TRA_DA_STALL_ANCHORS.table_slot_right.x + 10 + Math.round(WIDTH * 0.05),
      y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 175,
      scale: 1.15,
      view: 'three_quarter_left' as const,
    },
    /**
     * `ep_peek_right`: Bác Tài leans in from the SCREEN-RIGHT edge just above the visible handlebar,
     * scale 1.45, `side_left` (turned toward SCREEN-LEFT -> CHAR-LEFT side nearer camera).
     * Only the head (with helmet) + optionally the CHAR-LEFT hand enter the frame; shoulders/body stay
     * outside the right edge (whole-body rotation leans him in). Place the face just above the
     * bike's visible grip on the same parallax layer, using the parked position as a stable anchor.
     * OFF-SCREEN for the whole episode except S09 / S18 (withdraw) / S42 (head) and S43 (ride).
     */
    bac_tai: {
      slot: 'ep_peek_right' as const,
      faceX: FOREGROUND_BIKE_ORIGIN.x + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.x + 14,
      faceY: FOREGROUND_BIKE_ORIGIN.y + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.y - 174,
      scale: 1.45,
      view: 'side_left' as const,
      /** Whole-body rotation (deg, negative = top toward SCREEN-LEFT). */
      rotation: -42,
      /** Counter head tilt so the face stays readable while the body leans in. */
      headTiltOffset: 28,
      /** Offset applied when fully withdrawn (amount = 0): out past the SCREEN-RIGHT edge. */
      withdrawDx: 300,
      withdrawDy: 70,
    },
  },
} as const;
