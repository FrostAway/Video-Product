import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Tuấn's phone screen content for `PhoneCase13` (`24x40` local viewport):
 * Goal replay — green pitch `#3E8E41` with stripes `#4CA64F`, 3 red stick players `#C8453B`,
 * white ball flying into the goal, running progress bar at bottom. No real app UI or logo.
 */
export const GoalReplayScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loopFrames = Math.max(1, Math.round(fps * 1.6));
  const t = (frame % loopFrames) / loopFrames;

  const ballX = 6 + t * 14;
  const ballY = 26 - Math.sin(t * Math.PI) * 10 - t * 6;

  return (
    <g data-screen="bt01_goal_replay">
      {/* Green pitch #3E8E41 + stripes #4CA64F */}
      <rect x={0} y={0} width={24} height={40} fill="#3E8E41" />
      {[0, 8, 16].map((sx) => (
        <rect key={sx} x={sx} y={0} width={4} height={34} fill="#4CA64F" />
      ))}

      {/* Goal frame on right */}
      <rect x={18} y={10} width={5} height={16} fill="none" stroke="#FFFFFF" strokeWidth={1.1} />

      {/* 3 red stick players #C8453B */}
      {[
        { px: 6, py: 24 },
        { px: 11, py: 18 },
        { px: 13, py: 28 },
      ].map((p, i) => (
        <g key={i} stroke="#C8453B" strokeWidth={1.3} strokeLinecap="round">
          <circle cx={p.px} cy={p.py - 4} r={1.6} fill="#C8453B" stroke="none" />
          <line x1={p.px} y1={p.py - 2.5} x2={p.px} y2={p.py + 2.5} />
          <line x1={p.px - 2} y1={p.py - 1} x2={p.px + 2} y2={p.py - 1} />
          <line x1={p.px} y1={p.py + 2.5} x2={p.px - 1.5} y2={p.py + 5} />
          <line x1={p.px} y1={p.py + 2.5} x2={p.px + 1.5} y2={p.py + 5} />
        </g>
      ))}

      {/* White ball flying into the goal */}
      <circle cx={ballX} cy={ballY} r={1.8} fill="#FFFFFF" stroke="#1E1A18" strokeWidth={0.6} />

      {/* Simple progress bar at bottom (no app branding) */}
      <rect x={0} y={34} width={24} height={6} fill="#1C1C1E" />
      <rect x={2} y={36.2} width={20} height={1.8} rx={0.9} fill="#555555" />
      <rect x={2} y={36.2} width={20 * t} height={1.8} rx={0.9} fill="#FFFFFF" />
    </g>
  );
};
