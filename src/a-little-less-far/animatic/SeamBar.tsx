import React from 'react';
import { AbsoluteFill } from 'remotion';
import { HEIGHT, WIDTH } from '../constants';
import type { SeamState } from '../timeline/seamKeys';

/**
 * Phase-1 animatic stand-in for core/Seam: a white bar down the middle of the frame.
 * gap → two bars pulled apart (dark gap between), glow → soft gradient halo (no blur filter),
 * crack → jagged white line over the bar, tilt → rotation around the frame centre.
 */
export const SeamBar: React.FC<{ state: SeamState }> = ({ state }) => {
  const { gap, glow, crack, tilt } = state;
  const cx = WIDTH / 2;
  const barW = 6;
  const haloW = 40 + glow * 120;

  // Deterministic zig-zag crack path (no randomness needed for a placeholder).
  const segments = 24;
  const amp = 4 + crack * 22;
  const crackPoints = Array.from({ length: segments + 1 }, (_, i) => {
    const y = (i / segments) * HEIGHT;
    const x = cx + (i % 2 === 0 ? -1 : 1) * amp * (0.6 + 0.4 * Math.sin(i * 1.7));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <AbsoluteFill style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '50% 50%', pointerEvents: 'none' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="allf-seam-halo" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFF6E8" stopOpacity={0.55 * glow} />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Halo (gradient, not blur) */}
        <rect x={cx - (haloW + gap) / 2} y={-40} width={haloW + gap} height={HEIGHT + 80} fill="url(#allf-seam-halo)" />
        {/* Gap between the halves */}
        {gap > 0.5 && <rect x={cx - gap / 2} y={-40} width={gap} height={HEIGHT + 80} fill="#05070C" />}
        {/* frame-left bar and frame-right bar */}
        <rect x={cx - gap / 2 - barW / 2} y={-40} width={barW} height={HEIGHT + 80} fill="#FFFFFF" opacity={0.75 + 0.25 * glow} />
        {gap > 0.5 && (
          <rect x={cx + gap / 2 - barW / 2} y={-40} width={barW} height={HEIGHT + 80} fill="#FFFFFF" opacity={0.75 + 0.25 * glow} />
        )}
        {crack > 0.01 && (
          <polyline points={crackPoints} fill="none" stroke="#FFFFFF" strokeWidth={2 + crack * 2} strokeLinejoin="miter" opacity={Math.min(1, crack * 1.5)} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
