import React from 'react';
import { HEIGHT, WIDTH } from '../../../series.config';
import { clamp01 } from './math';

/*
 * Full-frame transition overlays in screen space (1080x1920). Each is driven by a progress prop.
 * SpeedStreak and SplitDivider are for the Prompt C/D camera moves.
 */

/**
 * WHIP_PAN streaks along `direction` (the pan direction). `progress` 0..1 spans the 5 visible frames.
 */
export const SpeedStreak: React.FC<{ progress: number; direction?: 'left' | 'right' | 'up' | 'down' }> = ({
  progress,
  direction = 'left',
}) => {
  if (progress < 0 || progress >= 1) return null;
  const vertical = direction === 'up' || direction === 'down';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  const long = vertical ? HEIGHT : WIDTH;
  const cross = vertical ? WIDTH : HEIGHT;
  // [cross position, start along the pan, length (30–60% of frame), thickness]
  const strips = [
    [0.11, 0.05, 0.45, 26],
    [0.23, 0.4, 0.55, 14],
    [0.38, 0.0, 0.34, 20],
    [0.52, 0.3, 0.6, 30],
    [0.66, 0.12, 0.4, 16],
    [0.79, 0.45, 0.5, 24],
    [0.9, 0.2, 0.3, 12],
  ];
  return (
    <g data-fx="speed-streak" fill="#FFFFFF" opacity={0.35 * (1 - progress)}>
      {strips.map(([c, s, len, th], i) => {
        const a = s * long + sign * progress * long * 0.3;
        const b = a + len * long;
        const m = c * cross;
        const pts = [
          [a, m],
          [a + (b - a) * 0.35, m - th / 2],
          [b, m],
          [a + (b - a) * 0.35, m + th / 2],
        ];
        return <polygon key={i} points={pts.map(([u, v]) => (vertical ? `${v},${u}` : `${u},${v}`)).join(' ')} />;
      })}
    </g>
  );
};

/** SPLIT_V divider: the top half slides in from SCREEN-LEFT, the bottom half from SCREEN-RIGHT (6 frames). */
export const SplitDivider: React.FC<{ progress: number }> = ({ progress }) => {
  const p = 1 - Math.pow(1 - clamp01(progress), 3);
  const mid = HEIGHT / 2;
  const half = (fromLeft: boolean) => (
    <g transform={`translate(${(fromLeft ? -1 : 1) * WIDTH * (1 - p)} 0)`}>
      <rect x={0} y={fromLeft ? mid - 6 : mid} width={WIDTH} height={6} fill="#111111" />
      <rect x={0} y={fromLeft ? mid - 4 : mid} width={WIDTH} height={4} fill="#FFFFFF" />
    </g>
  );
  return (
    <g data-fx="split-divider">
      {half(true)}
      {half(false)}
    </g>
  );
};

const SLAT = 48;
const BAR = 36;
export const SHUTTER_DROP_SEC = 0.35;

/** S26 roller shutter. `timeSec` since it starts dropping: 0.35 s ease-in, then a 2 px bounce. */
export const ShutterOverlay: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  if (timeSec < 0) return null;
  const drop = Math.pow(clamp01(timeSec / SHUTTER_DROP_SEC), 2);
  const bounce = clamp01((timeSec - SHUTTER_DROP_SEC) / 0.12);
  const y = -HEIGHT * (1 - drop) - (bounce < 1 ? Math.sin(bounce * Math.PI) * 2 : 0);
  const slats = Math.ceil((HEIGHT - BAR) / SLAT);
  return (
    <g data-fx="shutter" transform={`translate(0 ${y})`}>
      <rect width={WIDTH} height={HEIGHT} fill="#8A9399" />
      {Array.from({ length: slats }, (_, i) => {
        const top = HEIGHT - BAR - (i + 1) * SLAT;
        return (
          <g key={i}>
            <rect x={0} y={top} width={WIDTH} height={6} fill="#B5BCC1" />
            <rect x={0} y={top + SLAT - 7} width={WIDTH} height={7} fill="#3E4448" />
          </g>
        );
      })}
      <rect x={0} y={HEIGHT - BAR} width={WIDTH} height={BAR} fill="#5E666B" />
      {[0.28, 0.72].map((fx) => (
        <rect
          key={fx}
          x={WIDTH * fx - 60}
          y={HEIGHT - BAR + 9}
          width={120}
          height={18}
          rx={9}
          fill="#C7CCD1"
          stroke="#1E1A18"
          strokeWidth={4}
        />
      ))}
    </g>
  );
};
