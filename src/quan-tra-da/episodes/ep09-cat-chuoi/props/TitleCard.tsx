import React from 'react';
import { HEIGHT, WIDTH } from '../../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';
import { clamp01, lerp } from './math';

export const TITLE_SLAM_SEC = 0.15;

export interface TitleLine {
  text: string;
  /** Centre x and baseline y in screen px. */
  x: number;
  y: number;
  fontSize: number;
  width: number;
}

/** "SÁNG HÔM SAU": one line, ≈ 9% of frame height, centred in y 44–53%. */
export const MORNING_TITLE: readonly TitleLine[] = [
  { text: 'SÁNG HÔM SAU', x: WIDTH / 2, y: HEIGHT * 0.485 + 62, fontSize: HEIGHT * 0.09, width: 980 },
];

/** S33: two lines ≈ 7.5% each, inside x 8–72%, y 10–26% (clear of the TV and the Shorts UI zones). */
export const STREAK_TITLE: readonly TitleLine[] = [
  { text: 'CẮT ĐƯỢC', x: WIDTH * 0.4, y: HEIGHT * 0.175, fontSize: HEIGHT * 0.075, width: 640 },
  { text: 'CHUỖI HÒA.', x: WIDTH * 0.4, y: HEIGHT * 0.255, fontSize: HEIGHT * 0.075, width: 660 },
];

/** Yellow title that slams in from SCREEN-RIGHT, scale 1.4 → 1.0 in 0.15 s. `timeSec` since it appears. */
export const TitleCard: React.FC<{ lines: readonly TitleLine[]; timeSec: number }> = ({ lines, timeSec }) => {
  if (timeSec < 0) return null;
  const p = clamp01(timeSec / TITLE_SLAM_SEC);
  const e = 1 - Math.pow(1 - p, 3);
  const cx = lines[0].x;
  const cy = lines.reduce((sum, l) => sum + l.y - l.fontSize * 0.36, 0) / lines.length;
  const scale = lerp(1.4, 1, e);
  const text = (line: TitleLine, props: React.SVGProps<SVGTextElement>) => (
    <text
      x={line.x}
      y={line.y}
      textAnchor="middle"
      fontSize={line.fontSize}
      textLength={line.width}
      lengthAdjust="spacingAndGlyphs"
      strokeLinejoin="round"
      {...props}
    >
      {line.text}
    </text>
  );
  return (
    <g
      data-ui="title-card"
      transform={`translate(${WIDTH * (1 - e)} 0) translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}
      fontFamily={VIETNAMESE_FONT_FAMILY}
      fontWeight={900}
    >
      {lines.map((line) => (
        <g key={line.text}>
          {text(line, { fill: '#000000', stroke: '#000000', strokeWidth: 20, opacity: 0.33, transform: 'translate(6 8)' })}
          {text(line, { fill: '#111111', stroke: '#111111', strokeWidth: 20 })}
          {text(line, { fill: '#FFD600' })}
        </g>
      ))}
    </g>
  );
};
