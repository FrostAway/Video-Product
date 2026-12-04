import React from 'react';
import { WIDTH } from '../../../series.config';
import type { FxRect } from './CayFx';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface ThoughtBubbleProps {
  /** Head anchor in SVG coordinates. */
  anchor: { x: number; y: number };
  side: 'screen-left' | 'screen-right';
  text: string;
  startFrame: number;
  durationFrames: number;
  frame: number;
  fps?: number;
  /** Head radius in px (trail ends at the head edge; default 60). */
  headRadius?: number;
  rightInset?: number;
  /** Screen rects the bubble AND its trail circles must never overlap (e.g. `getCayFxBounds`). */
  keepOut?: readonly FxRect[];
}

const GAP = 18;

function rectsOverlap(
  a: { l: number; t: number; r: number; b: number },
  k: FxRect,
  pad = 0
): boolean {
  return !(
    a.r < k.x - pad ||
    a.l > k.x + k.width + pad ||
    a.b < k.y - pad ||
    a.t > k.y + k.height + pad
  );
}

function circleHitsRect(cx: number, cy: number, r: number, k: FxRect): boolean {
  const nx = Math.max(k.x, Math.min(cx, k.x + k.width));
  const ny = Math.max(k.y, Math.min(cy, k.y + k.height));
  return (cx - nx) ** 2 + (cy - ny) ** 2 < (r + 6) ** 2;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * White comic thought cloud (#FFFFFF, kit outline #1E1A18) with 3 shrinking circles toward the head,
 * pop-in (0 -> 1.05 -> 1.0 in 0.2s), and letter-by-letter typing finishing 0.3s before end.
 * Clamped inside the upper half of the 1080x1920 frame.
 */
export const ThoughtBubble: React.FC<ThoughtBubbleProps> = ({
  anchor,
  side,
  text,
  startFrame,
  durationFrames,
  frame,
  fps = 30,
  headRadius = 60,
  rightInset = 24,
  keepOut = [],
}) => {
  const elapsedSec = (frame - startFrame) / fps;
  const durSec = durationFrames / fps;
  if (elapsedSec < 0 || elapsedSec > durSec) return null;

  // Pop-in: 0 -> 1.05 -> 1.0 in 0.2s
  let popScale = 1;
  if (elapsedSec < 0.12) {
    popScale = (elapsedSec / 0.12) * 1.05;
  } else if (elapsedSec < 0.2) {
    popScale = 1.05 - ((elapsedSec - 0.12) / 0.08) * 0.05;
  }

  // Typewriter finishes 0.3s before end (using Array.from for Unicode + ellipsis)
  const chars = Array.from(text);
  const typeStart = 0.15;
  const typeEnd = Math.max(typeStart + 0.1, durSec - 0.3);
  const typeProgress = clamp01((elapsedSec - typeStart) / (typeEnd - typeStart));
  const visibleChars = Math.max(1, Math.round(chars.length * typeProgress));
  const shownText = chars.slice(0, visibleChars).join('');

  const fontSize = 46; // ~2.4-3.5% of frame height, single line fit inside upper half
  const bubbleW = Math.max(260, chars.length * 25 + 88);
  const bubbleH = 114;

  const dir = side === 'screen-right' ? 1 : -1;
  const hw = bubbleW * 0.5;
  const hh = bubbleH * 0.5;
  const minCx = hw + 24;
  const maxCx = WIDTH - hw - rightInset;
  const clampCx = (v: number) => Math.max(minCx, Math.min(maxCx, v));

  let cx = clampCx(anchor.x + dir * (hw + 95));
  let cy = Math.max(96, Math.min(780, anchor.y - Math.max(245, headRadius * 2.1)));
  const box = () => ({ l: cx - hw - 22, r: cx + hw + 22, t: cy - hh - 18, b: cy + hh + 16 });

  // 1) Slide horizontally (on `side`) until clear of every keep-out rect.
  for (const k of keepOut) {
    if (!rectsOverlap(box(), k, GAP)) continue;
    cx = clampCx(dir > 0 ? k.x + k.width + GAP + hw + 22 : k.x - GAP - hw - 22);
  }
  // 2) Still overlapping (frame edge clamp) -> lift the bubble above the keep-out rects.
  for (const k of keepOut) {
    if (!rectsOverlap(box(), k, GAP)) continue;
    cy = Math.max(hh + 24, k.y - GAP - hh - 16);
  }

  // Trail: from the bubble's lower corner nearest the head to the head edge on `side`.
  const headPt = { x: anchor.x + dir * headRadius * 0.95, y: anchor.y - headRadius * 0.35 };
  const startPt = { x: cx - dir * hw * 0.55, y: cy + hh - 4 };

  // 3 shrinking circles from bubble toward head
  const circles = [
    { t: 0.28, r: 16 },
    { t: 0.54, r: 11 },
    { t: 0.78, r: 7 },
  ];

  return (
    <g data-fx="thought_bubble">
      {/* 3 shrinking thought trail circles */}
      {circles.map((c, idx) => {
        let tx = startPt.x + (headPt.x - startPt.x) * c.t;
        let ty = startPt.y + (headPt.y - startPt.y) * c.t;
        // Nudge any trail circle that would touch a keep-out rect outward on `side`.
        for (const k of keepOut) {
          if (circleHitsRect(tx, ty, c.r, k)) {
            tx = dir > 0 ? Math.max(tx, k.x + k.width + c.r + 10) : Math.min(tx, k.x - c.r - 10);
          }
        }
        return (
          <circle
            key={idx}
            cx={tx}
            cy={ty}
            r={c.r * popScale}
            fill="#FFFFFF"
            stroke="#1E1A18"
            strokeWidth={3.5}
          />
        );
      })}

      {/* Cloud bubble */}
      <g transform={`translate(${cx}, ${cy}) scale(${popScale})`}>
        <path
          d={`M ${-hw + 28} ${-hh + 10}
              Q ${-hw * 0.45} ${-hh - 18}, 0 ${-hh + 4}
              Q ${hw * 0.45} ${-hh - 18}, ${hw - 28} ${-hh + 10}
              Q ${hw + 22} ${-hh * 0.3}, ${hw - 8} ${hh * 0.25}
              Q ${hw + 16} ${hh}, ${hw - 36} ${hh - 8}
              Q 0 ${hh + 16}, ${-hw + 36} ${hh - 8}
              Q ${-hw - 16} ${hh}, ${-hw + 8} ${hh * 0.25}
              Q ${-hw - 22} ${-hh * 0.3}, ${-hw + 28} ${-hh + 10} Z`}
          fill="#FFFFFF"
          stroke="#1E1A18"
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        <text
          x={0}
          y={15}
          textAnchor="middle"
          fill="#1C1C1C"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={fontSize}
          fontWeight={800}
        >
          {shownText}
        </text>
      </g>
    </g>
  );
};
