import React from 'react';
import { HEIGHT, WIDTH } from '../../../series.config';

export interface FlashbackFilterProps {
  /** Time in seconds (drives slowly drifting horizontal noise bars). */
  timeSec: number;
  children: React.ReactNode;
}

/**
 * Flashback shot wrapper:
 * - Sepia `#704214` multiply ~25%
 * - Dark vignette 30%
 * - 2 faint horizontal noise bars drifting slowly
 * - Light film grain
 */
export const FlashbackFilter: React.FC<FlashbackFilterProps> = ({
  timeSec,
  children,
}) => {
  const bar1Y = ((timeSec * 90) % (HEIGHT + 160)) - 80;
  const bar2Y = ((timeSec * 55 + HEIGHT * 0.45) % (HEIGHT + 160)) - 80;

  return (
    <g data-fx="flashback_filter">
      <defs>
        <radialGradient id="ep03-flashback-vignette" cx="50%" cy="50%" r="72%">
          <stop offset="45%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.3} />
        </radialGradient>
        <filter id="ep03-flashback-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="2"
            seed={Math.floor(timeSec * 12) % 100}
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.08 0"
          />
        </filter>
      </defs>

      {children}

      {/* Sepia #704214 multiply ~25% */}
      <rect
        x={0}
        y={0}
        width={WIDTH}
        height={HEIGHT}
        fill="#704214"
        opacity={0.25}
        style={{ mixBlendMode: 'multiply' }}
        pointerEvents="none"
      />

      {/* 2 faint horizontal noise bars drifting slowly */}
      <rect
        x={0}
        y={bar1Y}
        width={WIDTH}
        height={22}
        fill="#FFFFFF"
        opacity={0.07}
        pointerEvents="none"
      />
      <rect
        x={0}
        y={bar2Y}
        width={WIDTH}
        height={12}
        fill="#1E1A18"
        opacity={0.08}
        pointerEvents="none"
      />

      {/* Light film grain */}
      <rect
        x={0}
        y={0}
        width={WIDTH}
        height={HEIGHT}
        filter="url(#ep03-flashback-grain)"
        opacity={0.45}
        pointerEvents="none"
      />

      {/* Dark vignette 30% */}
      <rect
        x={0}
        y={0}
        width={WIDTH}
        height={HEIGHT}
        fill="url(#ep03-flashback-vignette)"
        pointerEvents="none"
      />
    </g>
  );
};
