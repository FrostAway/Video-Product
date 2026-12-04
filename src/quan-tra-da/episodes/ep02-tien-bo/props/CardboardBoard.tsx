import React from 'react';
import { clamp01, createAtKeyword } from '../../../shared/shots';
import { EPISODE } from '../dialogue';
import { EP02_STAGING } from '../staging';

const kw = createAtKeyword(EPISODE.beats);
const beatStart = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.startSec ?? 0;

const REVEAL_DURATION_SEC = 0.6;

export interface BoardStrokeSpec {
  id: string;
  startSec: number;
  durationSec: number;
  /** Path in board-local coordinates (origin = top-left of board face). */
  d: string;
  /** Approximate path length for strokeDasharray/strokeDashoffset reveal. */
  length: number;
  /** Anchor points (in board-local coords) for marker IK tracking. */
  startPt: { x: number; y: number };
  endPt: { x: number; y: number };
  strokeWidth?: number;
}

const BOARD = EP02_STAGING.tuanCardboardBoard;
const BW = BOARD.width; // 155
const BH = BOARD.height * Math.cos((BOARD.tiltAwayDeg * Math.PI) / 180); // ~247.6
export const BOARD_LEFT_X = BOARD.x - BW * 0.5; // 494.5
export const BOARD_TOP_Y = BOARD.seatY - BH; // ~1154.4

export const BOARD_STROKES: readonly BoardStrokeSpec[] = [
  // Line 1: "4–0" (b04 "bốn không")
  {
    id: 'line1_4_0',
    startSec: kw('ep02_b04', 'bốn không'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 29 24 L 17 40 L 34 40 M 29 24 L 29 48 M 40 37 L 49 37 M 60 24 C 52 24, 52 48, 60 48 C 68 48, 68 24, 60 24',
    length: 165,
    startPt: { x: 26, y: 36 },
    endPt: { x: 62, y: 37 },
  },
  // Line 2: "4–0" (b05 "bốn không", written off-screen during S06)
  {
    id: 'line2_4_0',
    startSec: kw('ep02_b05', 'bốn không'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 29 58 L 17 74 L 34 74 M 29 58 L 29 82 M 40 71 L 49 71 M 60 58 C 52 58, 52 82, 60 82 C 68 82, 68 58, 60 58',
    length: 165,
    startPt: { x: 26, y: 70 },
    endPt: { x: 62, y: 71 },
  },
  // Line 3: "2–1" (b06 "hai một")
  {
    id: 'line3_2_1',
    startSec: kw('ep02_b06', 'hai một'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 17 97 C 17 90, 32 90, 32 98 C 32 105, 17 110, 17 117 L 33 117 M 40 105 L 49 105 M 57 97 L 62 92 L 62 117',
    length: 155,
    startPt: { x: 20, y: 97 },
    endPt: { x: 62, y: 112 },
  },
  // Circle around "2" of "2–1" (b06 "giảm một nửa")
  {
    id: 'circle_2',
    startSec: kw('ep02_b06', 'giảm một nửa'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 25 87 C 39 87, 39 122, 25 122 C 11 122, 11 87, 25 87',
    length: 118,
    startPt: { x: 25, y: 87 },
    endPt: { x: 25, y: 122 },
    strokeWidth: 5.2,
  },
  // "∞%" large to the right of Line 3 (b06 "vô cực phần trăm")
  {
    id: 'infinity_pct',
    startSec: kw('ep02_b06', 'vô cực phần trăm'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 96 104 C 87 92, 76 97, 76 105 C 76 113, 87 118, 96 104 C 105 90, 116 97, 116 105 C 116 113, 105 118, 96 104 M 126 93 A 3.4 3.4 0 1 0 126 100 A 3.4 3.4 0 1 0 126 93 M 142 92 L 125 118 M 141 110 A 3.4 3.4 0 1 0 141 117 A 3.4 3.4 0 1 0 141 110',
    length: 250,
    startPt: { x: 84, y: 104 },
    endPt: { x: 140, y: 114 },
    strokeWidth: 6.0,
  },
  // "60%" small top-right corner (b08 "sáu mươi phần trăm")
  {
    id: 'pct_60',
    startSec: kw('ep02_b08', 'sáu mươi phần trăm'),
    durationSec: REVEAL_DURATION_SEC,
    d: 'M 105 23 C 96 23, 94 41, 102 41 C 109 41, 109 31, 101 31 C 96 31, 95 35, 96 38 M 119 23 C 112 23, 112 41, 119 41 C 126 41, 126 23, 119 23 M 132 23 A 2.4 2.4 0 1 0 132 28 A 2.4 2.4 0 1 0 132 23 M 143 22 L 132 41 M 142 35 A 2.4 2.4 0 1 0 142 40 A 2.4 2.4 0 1 0 142 35',
    length: 210,
    startPt: { x: 100, y: 30 },
    endPt: { x: 141, y: 38 },
    strokeWidth: 5.0,
  },
];

// ---------------------------------------------------------------------------
// Scene 3 Graph (lower half: y = 127..232, clear of Scene 2 strokes above y = 122)
// ---------------------------------------------------------------------------
const B10_START = beatStart('ep02_b10');
const B10_AM_BON_1 = kw('ep02_b10', 'âm bốn', 0);
const B10_AM_BON_2 = kw('ep02_b10', 'âm bốn', 1);
const B10_AM_MOT = kw('ep02_b10', 'âm một');
const B10_CU_DA_NAY = kw('ep02_b10', 'Cứ đà này');
const B10_HAI_KHONG = kw('ep02_b10', 'hai không');
const B10_VO_DICH = kw('ep02_b10', 'vô địch');

const DASHED_RISE_DUR = Math.max(1.0, B10_HAI_KHONG - B10_CU_DA_NAY + 0.15);

export interface GraphDotSpec {
  id: string;
  cx: number;
  cy: number;
  startSec: number;
  labelD: string;
  labelLen: number;
}

export const GRAPH_DOTS: readonly GraphDotSpec[] = [
  {
    id: 'dot1_minus4',
    cx: 30,
    cy: 202,
    startSec: B10_AM_BON_1,
    // "−4" above dot 1
    labelD: 'M 19 186 L 26 186 M 35 180 L 29 189 L 38 189 M 35 180 L 35 193',
    labelLen: 55,
  },
  {
    id: 'dot2_minus4',
    cx: 64,
    cy: 202,
    startSec: B10_AM_BON_2 + 0.12,
    // "−4" above dot 2
    labelD: 'M 53 186 L 60 186 M 69 180 L 63 189 L 72 189 M 69 180 L 69 193',
    labelLen: 55,
  },
  {
    id: 'dot3_minus1',
    cx: 96,
    cy: 174,
    startSec: B10_AM_MOT + 0.14,
    // "−1" to the left of dot 3
    labelD: 'M 73 166 L 80 166 M 85 162 L 88 159 L 88 172',
    labelLen: 40,
  },
];

export const GRAPH_STROKES: readonly BoardStrokeSpec[] = [
  // Horizontal baseline across lower half (drawn at start of S11, 0.3 s)
  {
    id: 'axis_baseline',
    startSec: B10_START,
    durationSec: 0.3,
    d: 'M 18 224 L 136 224',
    length: 118,
    startPt: { x: 18, y: 224 },
    endPt: { x: 136, y: 224 },
    strokeWidth: 4.5,
  },
  // Solid line connecting dot 1 -> dot 2
  {
    id: 'line_dot1_dot2',
    startSec: B10_AM_BON_2,
    durationSec: 0.32,
    d: 'M 30 202 L 64 202',
    length: 34,
    startPt: { x: 30, y: 202 },
    endPt: { x: 64, y: 202 },
    strokeWidth: 4.5,
  },
  // Solid line connecting dot 2 -> dot 3
  {
    id: 'line_dot2_dot3',
    startSec: B10_AM_MOT,
    durationSec: 0.36,
    d: 'M 64 202 L 96 174',
    length: 44,
    startPt: { x: 64, y: 202 },
    endPt: { x: 96, y: 174 },
    strokeWidth: 4.5,
  },
  // Arrowhead at top-right of dashed rise line (finishes on "hai không")
  {
    id: 'dashed_arrowhead',
    startSec: B10_CU_DA_NAY + DASHED_RISE_DUR * 0.84,
    durationSec: DASHED_RISE_DUR * 0.16,
    d: 'M 124 134 L 134 132 L 132 142',
    length: 22,
    startPt: { x: 130, y: 135 },
    endPt: { x: 134, y: 132 },
    strokeWidth: 4.5,
  },
  // "VÔ ĐỊCH" handwritten uppercase next to arrowhead (reveals fast ~0.4 s on "vô địch")
  {
    id: 'text_vo_dich',
    startSec: B10_VO_DICH,
    durationSec: 0.4,
    d: [
      'M 46 131 L 51 145 L 56 131', // V
      'M 64 131 C 59 131, 59 145, 64 145 C 69 145, 69 131, 64 131', // O
      'M 60 128 L 64 125 L 68 128', // ^
      'M 75 131 L 75 145 M 75 131 C 83 131, 83 145, 75 145 M 72 138 L 78 138', // Đ
      'M 88 131 L 88 145 M 88 148 L 88 149', // Ị
      'M 99 132 C 92 132, 92 144, 99 144', // C
      'M 103 131 L 103 145 M 111 131 L 111 145 M 103 138 L 111 138', // H
    ].join(' '),
    length: 260,
    startPt: { x: 46, y: 138 },
    endPt: { x: 111, y: 138 },
    strokeWidth: 3.1,
  },
];

/**
 * Returns the floating BlackMarker state in board-local coords for the `S11` handless insert:
 * nib tip tracks the active stroke, and lifts ~20px while gliding between strokes.
 */
export function getBoardInsertMarkerLocalState(timeSec: number): {
  x: number;
  y: number;
  liftPx: number;
  writing: boolean;
} {
  const segs = [
    {
      startSec: B10_START,
      dur: 0.3,
      startPt: { x: 18, y: 224 },
      endPt: { x: 136, y: 224 },
    },
    {
      startSec: B10_AM_BON_1,
      dur: 0.35,
      startPt: { x: 30, y: 202 },
      endPt: { x: 30, y: 186 },
    },
    {
      startSec: B10_AM_BON_2,
      dur: 0.42,
      startPt: { x: 30, y: 202 },
      endPt: { x: 69, y: 186 },
    },
    {
      startSec: B10_AM_MOT,
      dur: 0.45,
      startPt: { x: 64, y: 202 },
      endPt: { x: 88, y: 166 },
    },
  ];

  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const endSec = s.startSec + s.dur;
    if (timeSec >= s.startSec && timeSec <= endSec) {
      const p = clamp01((timeSec - s.startSec) / s.dur);
      return {
        x: s.startPt.x + (s.endPt.x - s.startPt.x) * p,
        y: s.startPt.y + (s.endPt.y - s.startPt.y) * p,
        liftPx: 0,
        writing: true,
      };
    }
    const next = segs[i + 1];
    if (next && timeSec > endSec && timeSec < next.startSec) {
      const gapP = clamp01((timeSec - endSec) / (next.startSec - endSec));
      const ease = gapP < 0.5 ? 2 * gapP * gapP : 1 - Math.pow(-2 * gapP + 2, 2) / 2;
      return {
        x: s.endPt.x + (next.startPt.x - s.endPt.x) * ease,
        y: s.endPt.y + (next.startPt.y - s.endPt.y) * ease,
        liftPx: 20 * Math.sin(gapP * Math.PI),
        writing: false,
      };
    }
  }

  const last = segs[segs.length - 1];
  return {
    x: timeSec < segs[0].startSec ? segs[0].startPt.x : last.endPt.x,
    y: timeSec < segs[0].startSec ? segs[0].startPt.y : last.endPt.y,
    liftPx: 20,
    writing: false,
  };
}

/**
 * Returns the board-local point (`0..BW x 0..BH`) currently being written (if any reveal is active).
 */
export function getBoardRevealLocalPoint(
  timeSec: number
): { active: boolean; x: number; y: number } {
  // Check dashed rising line first during S12 ("Cứ đà này" -> "hai không")
  if (timeSec >= B10_CU_DA_NAY && timeSec <= B10_CU_DA_NAY + DASHED_RISE_DUR) {
    const p = clamp01((timeSec - B10_CU_DA_NAY) / DASHED_RISE_DUR);
    return {
      active: true,
      x: 96 + (134 - 96) * p,
      y: 174 + (132 - 174) * p,
    };
  }
  // Check S11 dot 1 ("âm bốn" #1)
  if (timeSec >= B10_AM_BON_1 && timeSec <= B10_AM_BON_1 + 0.35) {
    const p = clamp01((timeSec - B10_AM_BON_1) / 0.35);
    return {
      active: true,
      x: 30,
      y: 202 - 12 * p,
    };
  }
  for (const st of [...GRAPH_STROKES, ...BOARD_STROKES]) {
    if (st.id === 'text_vo_dich') continue; // revealed on "vô địch" while Tuấn straightens for fist pump
    if (timeSec >= st.startSec && timeSec <= st.startSec + st.durationSec) {
      const p = clamp01((timeSec - st.startSec) / st.durationSec);
      return {
        active: true,
        x: st.startPt.x + (st.endPt.x - st.startPt.x) * p,
        y: st.startPt.y + (st.endPt.y - st.startPt.y) * p,
      };
    }
  }
  return { active: false, x: 44, y: 46 };
}

/**
 * Returns the world-space point currently being written on the board (if any reveal is active).
 */
export function getActiveBoardRevealWorldPoint(
  timeSec: number
): { active: boolean; x: number; y: number } {
  const local = getBoardRevealLocalPoint(timeSec);
  return {
    active: local.active,
    x: BOARD_LEFT_X + local.x,
    y: BOARD_TOP_Y + local.y,
  };
}

export const BOARD_LOCAL_WIDTH = BW;
export const BOARD_LOCAL_HEIGHT = BH;

export interface BoardGraphContentProps {
  timeSec: number;
  clipIdPrefix?: string;
}

/**
 * Renders all episode-time-driven marker strokes on the board in board-local coordinates (`0..BW x 0..BH`).
 * Reused by both `<CardboardBoard />` on stage and the `S11` full-frame `INSERT` shot.
 */
export const BoardGraphContent: React.FC<BoardGraphContentProps> = ({
  timeSec,
  clipIdPrefix = 'ep02_board',
}) => {
  const dashedP = clamp01((timeSec - B10_CU_DA_NAY) / DASHED_RISE_DUR);
  const clipId = `${clipIdPrefix}_dashed_clip`;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          {/* Reveal dashed line monotonically from bottom-left (96,174) to top-right (134,132) */}
          <rect
            x={90}
            y={174 - 48 * dashedP}
            width={52 * dashedP + 4}
            height={52 * dashedP + 8}
          />
        </clipPath>
      </defs>

      {/* Scene 2 strokes (upper half) */}
      {BOARD_STROKES.map((st) => {
        const p = clamp01((timeSec - st.startSec) / st.durationSec);
        if (p <= 0) return null;
        return (
          <path
            key={st.id}
            d={st.d}
            fill="none"
            stroke="#1C1C1C"
            strokeWidth={st.strokeWidth ?? 6.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={st.length}
            strokeDashoffset={st.length * (1 - p)}
          />
        );
      })}

      {/* Scene 3 graph strokes (lower half) */}
      {GRAPH_STROKES.map((st) => {
        const p = clamp01((timeSec - st.startSec) / st.durationSec);
        if (p <= 0) return null;
        return (
          <path
            key={st.id}
            d={st.d}
            fill="none"
            stroke="#1C1C1C"
            strokeWidth={st.strokeWidth ?? 4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={st.length}
            strokeDashoffset={st.length * (1 - p)}
          />
        );
      })}

      {/* Scene 3 dashed rising line from "-1" (96, 174) -> (134, 132) */}
      {dashedP > 0 && (
        <line
          x1={96}
          y1={174}
          x2={134}
          y2={132}
          stroke="#1C1C1C"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray="6 6"
          clipPath={`url(#${clipId})`}
        />
      )}

      {/* Scene 3 dots (~3x stroke width) & labels */}
      {GRAPH_DOTS.map((dot) => {
        const dp = clamp01((timeSec - dot.startSec) / 0.14);
        const lp = clamp01((timeSec - (dot.startSec + 0.06)) / 0.25);
        if (dp <= 0) return null;
        return (
          <g key={dot.id}>
            <circle cx={dot.cx} cy={dot.cy} r={6.5 * dp} fill="#1C1C1C" />
            {lp > 0 && (
              <path
                d={dot.labelD}
                fill="none"
                stroke="#1C1C1C"
                strokeWidth={3.1}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dot.labelLen}
                strokeDashoffset={dot.labelLen * (1 - lp)}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

export interface CardboardBoardProps {
  timeSec: number;
  /**
   * - `'standing'` (S01–S13): upright on pavement in front of the table, leaning ~8° against table front edge.
   * - `'under_table'` (S15+): flat perspective parallelogram on pavement under the table (between front and back legs).
   */
  placement?: 'standing' | 'under_table';
}

/**
 * Episode 2 cardboard board (`155 x 250`):
 * - Standing in front of the table (`S01`–`S13`), with episode-time-driven marker stroke reveals (`~6.2px` WS = `~10–11px` MS).
 * - Flat perspective parallelogram on pavement under the table (`S15+`).
 */
export const CardboardBoard: React.FC<CardboardBoardProps> = ({
  timeSec,
  placement = 'standing',
}) => {
  if (placement === 'under_table') {
    // Perspective parallelogram lying flat on pavement under table (between front legs and back legs, clear of feet)
    return (
      <g data-prop="tuan_cardboard_board_flat">
        <polygon
          points="430,1362 560,1362 586,1394 416,1394"
          fill="#C28E5C"
          stroke="#1E1A18"
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <polygon
          points="436,1366 554,1366 576,1390 424,1390"
          fill="#E0BA93"
          stroke="#8C5E34"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  const rightX = BOARD_LEFT_X + BW;
  const botY = BOARD.seatY;
  const topY = BOARD_TOP_Y;

  return (
    <g data-prop="tuan_cardboard_board">
      {/* Subtle contact shadow on pavement */}
      <ellipse
        cx={BOARD.x}
        cy={botY + 3}
        rx={BW * 0.48}
        ry={5}
        fill="#1E1A18"
        opacity={0.18}
      />
      {/* Top thickness edge (board leans ~8° away from camera) */}
      <polygon
        points={`${BOARD_LEFT_X + 3},${topY - 5} ${rightX + 3},${topY - 5} ${rightX},${topY} ${BOARD_LEFT_X},${topY}`}
        fill="#A87648"
        stroke="#1E1A18"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Main upright cardboard face */}
      <rect
        x={BOARD_LEFT_X}
        y={topY}
        width={BW}
        height={BH}
        rx={6}
        fill="#D4A373"
        stroke="#1E1A18"
        strokeWidth={4.2}
      />
      <rect
        x={BOARD_LEFT_X + 10}
        y={topY + 10}
        width={BW - 20}
        height={BH - 20}
        rx={3}
        fill="#E6C29F"
        stroke="#8C5E34"
        strokeWidth={2}
      />

      {/* Episode-time-driven marker strokes (Scene 2 upper half + Scene 3 graph lower half) */}
      <g transform={`translate(${BOARD_LEFT_X}, ${topY})`}>
        <BoardGraphContent timeSec={timeSec} clipIdPrefix="stage_board" />
      </g>
    </g>
  );
};
