import { TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';

// Kit rigMath uses turnX=0 for front, with CHAR-RIGHT on SCREEN-LEFT.
// Positive turnX faces SCREEN-RIGHT, CHAR-RIGHT near. Negative turnX faces
// SCREEN-LEFT, CHAR-LEFT near. Arm IK uses the natural bend for each view.
const anchors = TRA_DA_STALL_ANCHORS;
const table = { x: 495, y: 1235, scale: 1.3 };

export const EP04_STAGING = {
  table,
  seedPlate: { x: table.x, y: table.y + 36, scale: 1.25 },
  glasses: [
    { id: 'luc', x: 402, y: table.y + 15, scale: 1.15, fill: 0.8 },
    { id: 'minh', x: 562, y: table.y + 16, scale: 1.15, fill: 0.74 },
    { id: 'hung', x: 355, y: table.y + 41, scale: 1.15, fill: 0.78 },
    { id: 'tuan', x: 630, y: table.y + 38, scale: 1.15, fill: 0.75 },
  ],
  hung: {
    x: anchors.table_slot_left.x + 15, y: anchors.table_slot_left.y - 81, scale: 1.32,
    view: 'three_quarter_right', stoolX: 180, stoolY: 1355, stoolScale: 1.15, stoolColor: '#D63A2F',
  },
  tuan: {
    x: anchors.table_slot_right.x - 38, y: anchors.table_slot_right.y - 89, scale: 1.32,
    view: 'three_quarter_left', stoolX: 791, stoolY: 1359, stoolScale: 1.28, stoolColor: '#2F6FD1',
  },
  minh: {
    x: 570, y: 1125, scale: 1.12, view: 'front',
    stoolX: 570, stoolY: 1233, stoolScale: 1.08, stoolColor: '#D63A2F',
  },
  luc: {
    x: 400, y: 1110, scale: 1.18, view: 'front',
    stoolX: 400, stoolY: 1212, stoolScale: 1.02, stoolColor: '#D63A2F',
  },
  chuBay: {
    x: anchors.counter_back_right.x + 17, y: 974, scale: 0.79, view: 'front',
  },
} as const;

const paymentGroundY = 1270;
const paymentScale = 1.13;
// Preserve the approved stance around the soles when the whole rig moves to the table depth.
const paymentGroundToHip = (1277 - 1158) / EP04_STAGING.chuBay.scale;

export const EP04_PAYMENT = {
  standing: { x: 719, y: paymentGroundY - paymentGroundToHip * paymentScale, scale: paymentScale, view: 'three_quarter_left' },
  groundY: paymentGroundY,
  groundToHip: paymentGroundToHip,
  noteOnTable: { x: 675, y: table.y - 8 },
  ledgerOnTable: { x: 636, y: table.y - 5 },
  footTargets: { left: { x: 727, y: paymentGroundY }, right: { x: 702, y: paymentGroundY } },
  // Review guides show the blocked aisle and the arrival lane as separate segments.
  // The counter ends at x=885, the pole base starts at x=916. The gap is 31 px before outlines.
  counterApproach: [{ x: 772, y: 1025 }, { x: 887, y: 1025 }] as const,
  arrival: [{ x: 990, y: 1150 }, { x: 852, y: 1170 }, { x: 746, y: 1200 }, { x: 719, y: paymentGroundY }] as const,
} as const;
