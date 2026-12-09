import React from 'react';
import { EP08_STAGING } from '../staging';
import { KhaiText, MarkerCircle } from './marks';
import { clamp01, lerp } from './util';

type Pt = { x: number; y: number };

const INK = '#1E1A18';
const MARKER_INK = '#1C1C1C';
const S = EP08_STAGING.sponsorSign;

/**
 * "GÓC XEM BÓNG ĐÁ" board, 190 x 128, tall enough from the first frame for the corrected state's four lines
 * (it grows down from the top tie point). Offsets from the board's top-left, px; every line keeps >= 6%
 * inner padding (x 11–177 of 190). The wires lie over x 141–190 at y 16 and y 112, so the title and the
 * handwriting line stop at x 134 / 139:
 *   title base 22 (size 13) · reserved "TR" zone y 30–41 · line "TÀI CHỢ BỞI" base 72 (size 26) ·
 *   "TIỆM VÀNG ÔNG ANH" base 92 (size 17) · reserved handwriting line y 99–110 ("TÚI RIÊNG ÔNG ANH").
 */
export const SIGN_H = 128;
const TITLE_BASE = 22;
const L1_BASE = 72;
const L2_BASE = 92;
const CH_X = S.x + 62;
const CH_W = 34;

/* ---------------- Chú Bảy's correction: stiff, slightly crooked block capitals ---------------- */

const A_STROKES: number[][][] = [
  [[0, 1], [0.5, 0], [1, 1]],
  [[0.2, 0.65], [0.8, 0.65]],
];

const GLYPHS: Record<string, number[][][]> = {
  A: A_STROKES,
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  C: [[[1, 0.15], [0.7, 0], [0.3, 0], [0, 0.25], [0, 0.75], [0.3, 1], [0.7, 1], [1, 0.85]]],
  K: [[[0, 0], [0, 1]], [[1, 0], [0, 0.58]], [[0.35, 0.38], [1, 1]]],
  I: [[[0.5, 0], [0.5, 1]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  R: [[[0, 1], [0, 0], [0.75, 0], [1, 0.25], [0.75, 0.5], [0, 0.5]], [[0.35, 0.5], [1, 1]]],
  U: [[[0, 0], [0, 0.75], [0.25, 1], [0.75, 1], [1, 0.75], [1, 0]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]]],
  O: [[[0.3, 0], [0.7, 0], [1, 0.25], [1, 0.75], [0.7, 1], [0.3, 1], [0, 0.75], [0, 0.25], [0.3, 0]]],
  G: [[[1, 0.2], [0.7, 0], [0.3, 0], [0, 0.25], [0, 0.75], [0.3, 1], [0.7, 1], [1, 0.8], [1, 0.5], [0.6, 0.5]]],
  /** U with the "sắc" tone mark. */
  Ú: [[[0, 0], [0, 0.75], [0.25, 1], [0.75, 1], [1, 0.75], [1, 0]], [[0.4, -0.1], [0.72, -0.36]]],
  /** E with a circumflex. */
  Ê: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]], [[0.12, -0.1], [0.46, -0.36], [0.8, -0.1]]],
  /** O with a circumflex. */
  Ô: [
    [[0.3, 0], [0.7, 0], [1, 0.25], [1, 0.75], [0.7, 1], [0.3, 1], [0, 0.75], [0, 0.25], [0.3, 0]],
    [[0.12, -0.1], [0.5, -0.36], [0.88, -0.1]],
  ],
  /** A with the "hỏi" tone mark. */
  Ả: [...A_STROKES, [[0.34, -0.26], [0.52, -0.34], [0.68, -0.25], [0.52, -0.16], [0.52, -0.09]]],
};

const letterStrokes = (text: string, x: number, y: number, w: number, h: number, gap: number): Pt[][] => {
  const strokes: Pt[][] = [];
  let cx = x;
  Array.from(text).forEach((ch, i) => {
    if (ch === ' ') {
      cx += w * 0.8;
      return;
    }
    const width = ch === 'I' ? w * 0.5 : w;
    const dy = ((i * 5) % 3) - 1;
    const lean = (((i * 7) % 5) - 2) * 0.5;
    for (const stroke of GLYPHS[ch]) {
      strokes.push(stroke.map(([u, v]) => ({ x: cx + u * width + (1 - v) * lean, y: y + v * h + dy })));
    }
    cx += width + gap;
  });
  return strokes;
};

/** Writing order and duration of the three corrections. */
const WRITE_GROUPS: ReadonlyArray<{ durationSec: number; strokes: Pt[][] }> = [
  {
    durationSec: 0.6,
    // Two black strokes through "TIỆM VÀNG ÔNG ANH" (line 3).
    strokes: [
      [{ x: S.x + 11, y: S.y + L2_BASE - 6 }, { x: S.x + 171, y: S.y + L2_BASE - 3.5 }],
      [{ x: S.x + 13, y: S.y + L2_BASE - 2.5 }, { x: S.x + 169, y: S.y + L2_BASE - 8 }],
    ],
  },
  { durationSec: 0.9, strokes: letterStrokes('TÚI RIÊNG ÔNG ANH', S.x + 16, S.y + 99, 6.2, 11, 1.9) },
  {
    durationSec: 0.4,
    strokes: [
      [{ x: CH_X - 3, y: S.y + L1_BASE - 4 }, { x: CH_X + CH_W + 3, y: S.y + L1_BASE - 15 }],
      ...letterStrokes('TR', CH_X + 6.5, S.y + 31, 9, 10, 3),
    ],
  },
];

export const SIGN_WRITE_SEC = WRITE_GROUPS.reduce((sum, g) => sum + g.durationSec, 0);

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

/** Ink drawn so far plus the marker-tip position (frame px) at `writeProgress` 0..1. */
export function computeSignWriting(writeProgress: number): { ink: Pt[][]; tip: Pt; penDown: boolean } {
  let timeLeft = clamp01(writeProgress) * SIGN_WRITE_SEC;
  const ink: Pt[][] = [];
  let tip = WRITE_GROUPS[0].strokes[0][0];
  let penDown = false;
  let previousEnd: Pt | null = null;
  for (const group of WRITE_GROUPS) {
    if (timeLeft <= 0) break;
    // One path per group: the strokes plus the in-the-air moves between them.
    const segments: { from: Pt; to: Pt; stroke: number; inked: boolean }[] = [];
    if (previousEnd) segments.push({ from: previousEnd, to: group.strokes[0][0], stroke: 0, inked: false });
    group.strokes.forEach((stroke, s) => {
      if (s > 0) {
        const prev = group.strokes[s - 1];
        segments.push({ from: prev[prev.length - 1], to: stroke[0], stroke: s, inked: false });
      }
      for (let i = 1; i < stroke.length; i++) {
        segments.push({ from: stroke[i - 1], to: stroke[i], stroke: s, inked: true });
      }
    });
    const total = segments.reduce((sum, g) => sum + dist(g.from, g.to), 0);
    let remaining = clamp01(timeLeft / group.durationSec) * total;
    const drawn: Pt[][] = [];
    for (const seg of segments) {
      const len = dist(seg.from, seg.to);
      const k = len > 0 ? clamp01(remaining / len) : 1;
      tip = { x: lerp(seg.from.x, seg.to.x, k), y: lerp(seg.from.y, seg.to.y, k) };
      penDown = seg.inked;
      if (seg.inked) {
        if (!drawn[seg.stroke]) drawn[seg.stroke] = [seg.from];
        drawn[seg.stroke].push(tip);
      }
      remaining -= len;
      if (remaining <= 0) break;
    }
    ink.push(...drawn.filter(Boolean));
    const lastStroke = group.strokes[group.strokes.length - 1];
    previousEnd = lastStroke[lastStroke.length - 1];
    timeLeft -= group.durationSec;
  }
  return { ink, tip, penDown };
}

/** Swing angle (deg) around the wire ties: ±1.5° with a 3 s period. */
export const signSwingDeg = (timeSec: number) => 1.5 * Math.sin((timeSec / 3) * Math.PI * 2);

const pivotOf = (height: number): Pt => ({ x: S.x + S.width - 10, y: S.y + height / 2 });

/**
 * Wooden sponsor board wired to the power pole.
 * `circleProgress` draws the red circle around "CHỢ"; `writeProgress` reveals Chú Bảy's corrections
 * (strike-through of line 3 → "TÚI RIÊNG ÔNG ANH" → "TR"); `penTipAt` ends the stroke being written at the marker tip.
 */
export const SponsorSign: React.FC<{
  swingDeg?: number;
  circleProgress?: number;
  writeProgress?: number;
  penTipAt?: Pt;
}> = ({ swingDeg = 0, circleProgress = 0, writeProgress = 0, penTipAt }) => {
  const H = SIGN_H;
  const PIVOT = pivotOf(H);
  const writing = computeSignWriting(writeProgress);
  const ink =
    penTipAt && writing.penDown && writeProgress < 1
      ? writing.ink.map((s, i) => (i === writing.ink.length - 1 ? [...s.slice(0, -1), penTipAt] : s))
      : writing.ink;
  const tieYs = [S.y + 16, S.y + H - 16];
  return (
    <g data-prop="ep08-sponsor-sign" transform={`rotate(${swingDeg}, ${PIVOT.x}, ${PIVOT.y})`}>
      <rect x={S.x} y={S.y} width={S.width} height={H} rx={12} fill="#6B3F24" stroke={INK} strokeWidth={3} />
      <rect x={S.x + 8} y={S.y + 8} width={S.width - 16} height={H - 16} rx={6} fill="#C9935A" />
      <g fill="none" stroke="#A8743F" strokeWidth={2} strokeLinecap="round">
        <path d={`M ${S.x + 14} ${S.y + 14} q 40 -4, 80 1 t 70 -2`} />
        <path d={`M ${S.x + 30} ${S.y + H - 8} q 35 3, 70 0 t 60 2`} />
        <ellipse cx={S.x + 172} cy={S.y + 56} rx={7} ry={2.5} />
      </g>

      {/* Title: the café's football corner */}
      <KhaiText x={S.x + 14} y={S.y + TITLE_BASE} size={13} width={120} fill="#FFF3D0" outline={{ color: '#6B3F24', width: 1.5 }}>
        GÓC XEM BÓNG ĐÁ
      </KhaiText>
      {/* Line 2: "TÀI" · "CHỢ" · "BỞI" (the "CH" typo is the original sign's) */}
      <KhaiText x={S.x + 13} y={S.y + L1_BASE} size={26} width={40} fill="#C62828">TÀI</KhaiText>
      <KhaiText x={CH_X} y={S.y + L1_BASE} size={26} width={CH_W} fill="#C62828">CH</KhaiText>
      <KhaiText x={S.x + 98} y={S.y + L1_BASE} size={26} width={20} fill="#C62828">Ợ</KhaiText>
      <KhaiText x={S.x + 128} y={S.y + L1_BASE} size={26} width={38} fill="#C62828">BỞI</KhaiText>
      {/* Line 2 */}
      <KhaiText x={S.x + 15} y={S.y + L2_BASE} size={17} width={152} fill="#D4A017" outline={{ color: '#6B3F24', width: 1.6 }}>
        TIỆM VÀNG ÔNG ANH
      </KhaiText>

      <MarkerCircle cx={S.x + 91} cy={S.y + L1_BASE - 10} rx={35} ry={16} progress={circleProgress} />

      <g fill="none" stroke={MARKER_INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {ink.map((stroke, i) => (
          <polyline key={i} points={stroke.map((p) => `${p.x},${p.y}`).join(' ')} />
        ))}
      </g>

      {/* Holes on the right edge, silver wire wrapped three times around the pole */}
      {tieYs.map((y) => (
        <g key={y}>
          <circle cx={S.x + S.width - 10} cy={y} r={3.4} fill={INK} />
          <g fill="none" stroke="#8A8F94" strokeWidth={2.2} strokeLinecap="round">
            {[-5, 0, 5].map((o) => (
              <path
                key={o}
                d={`M ${S.x + S.width - 10} ${y} Q ${S.x + S.width} ${y + o - 3}, ${S.poleRightX + 2} ${y + o - 2} Q ${(S.poleLeftX + S.poleRightX) / 2} ${y + o + 3}, ${S.poleLeftX} ${y + o}`}
              />
            ))}
          </g>
        </g>
      ))}
    </g>
  );
};
