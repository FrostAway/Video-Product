import { HEIGHT, WIDTH } from '../series.config';
import { TRA_DA_STALL_ANCHORS, type CounterItemsLayout } from '../sets/TraDaStall';

/**
 * Viewport helper matching EP05/EP06's convention: centers `(x, y)` at `zoom`.
 */
export const stageViewport = (x: number, y: number, zoom: number) =>
  `${x - WIDTH / (2 * zoom)} ${y - HEIGHT / (2 * zoom)} ${WIDTH / zoom} ${HEIGHT / zoom}`;

/** Canonical master wide-shot viewport from EP06. */
export const EP06_MASTER_VIEWPORT = stageViewport(540, 1085, 1.06);

/** Canonical foreground motorbike crop offset at the SCREEN-RIGHT edge from EP06. */
export const EP06_FOREGROUND_BIKE_SHIFT = { x: -75, y: -40 } as const;

/** Canonical counter item layout from EP06. */
export const EP06_COUNTER_LAYOUT: CounterItemsLayout = {
  cupTray: { x: 395, visible: true },
  teapot: { x: 413, visible: true },
  thermos: { x: 476, visible: true },
  candyJars: { x: 526, count: 2, visible: true },
};

/** Canonical low aluminum table placement from EP06. */
export const EP06_TABLE = { x: 495, y: 1285, scale: 1.24 } as const;

/** Canonical seed plate placement from EP06. */
export const EP06_SEED_PLATE = { x: 495, y: EP06_TABLE.y + 32, scale: 1.16 } as const;

/**
 * Canonical Chú Bảy behind-counter pose & position from EP06
 * (head and shoulders above the counter, `sit_low_stool` with `seatDropOverride: 0`).
 */
export const EP06_CHU_BAY_COUNTER = {
  x: 615,
  y: 964,
  scale: 0.79,
  view: 'front' as const,
  gesture: 'sit_low_stool' as const,
  seatDropOverride: 0,
  rightArmTarget: { x: -64, y: -24, elbowBend: -1, elbowPoint: { x: -72, y: 20 } },
  leftArmTarget: { x: 42, y: 28, elbowBend: 1, elbowPoint: { x: 56, y: 6 } },
} as const;

/** Canonical character scales from EP06 (and EP05/EP04 for Hùng who is not in EP06). */
export const EP06_CHARACTER_SCALES = {
  chu_bay: 0.79,
  minh: 1.16,
  tuan: 1.18,
  luc: 1.22,
  hung: 1.32,
} as const;

/** Canonical Hùng `table_slot_left` placement (from EP04/EP05, latest episode with Hùng). */
export const TABLE_SLOT_LEFT_HUNG = {
  x: TRA_DA_STALL_ANCHORS.table_slot_left.x + 15, // 200
  y: TRA_DA_STALL_ANCHORS.table_slot_left.y - 81, // 1239
  scale: EP06_CHARACTER_SCALES.hung,
  view: 'three_quarter_right' as const,
  stoolX: 180,
  stoolY: 1355,
  stoolScale: 1.15,
  stoolColor: '#D63A2F',
} as const;

/** Canonical Tuấn `table_slot_right` stool & position (from EP04/EP05, with EP06 scale). */
export const TABLE_SLOT_RIGHT_TUAN = {
  x: TRA_DA_STALL_ANCHORS.table_slot_right.x - 38, // 767
  y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 89, // 1231
  scale: EP06_CHARACTER_SCALES.tuan,
  view: 'three_quarter_left' as const,
  stoolX: 791,
  stoolY: 1359,
  stoolScale: 1.28,
  stoolColor: '#2F6FD1',
} as const;
