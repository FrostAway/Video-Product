import React from 'react';
import { WIDTH } from '../../../series.config';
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
  const rawCx = anchor.x + dir * (bubbleW * 0.5 + 95);
  const cx = Math.max(bubbleW * 0.5 + 24, Math.min(WIDTH - bubbleW * 0.5 - 24, rawCx));
  const cy = Math.max(96, Math.min(780, anchor.y - 245));

  // 3 shrinking circles from bubble toward head
  const circles = [
    { t: 0.28, r: 16 },
    { t: 0.54, r: 11 },
    { t: 0.78, r: 7 },
  ];

  const hw = bubbleW * 0.5;
  const hh = bubbleH * 0.5;

  return (
    <g data-fx="thought_bubble">
      {/* 3 shrinking thought trail circles */}
      {circles.map((c, idx) => {
        const tx = cx + (anchor.x + dir * 24 - cx) * c.t;
        const ty = cy + hh + (anchor.y - 40 - (cy + hh)) * c.t;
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
