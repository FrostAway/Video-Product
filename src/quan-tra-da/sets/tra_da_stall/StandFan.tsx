import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { STALL_STYLE } from './anchors';

export const STAND_FAN_ID = 'stand_fan';

export interface StandFanProps {
  /** Base center X (defaults to screen-left beside counter). */
  x?: number;
  /** Base bottom Y resting on sidewalk. */
  y?: number;
  scale?: number;
  /** Blades spin continuously when true; ease smoothly to a stop over ~1s when false. */
  fanSpinning?: boolean;
  /** Frame when power cut off (default 0). Used to animate the ~1s ease-out coasting stop. */
  stopFrame?: number;
}

/**
 * Classic Vietnamese pedestal stand fan beside the counter:
 * ivory body (#EDEAE2), light-green blades (#8CCB7E), wire safety cage.
 */
export const StandFan: React.FC<StandFanProps> = ({
  x = 112,
  y = 1090,
  scale = 1,
  fanSpinning = true,
  stopFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;

  // Angular velocity: 38 deg/frame when spinning.
  // When switched off at `stopFrame`, decelerates quadratically to 0 over `stopDuration` (~1s = fps frames).
  const speedDegPerFrame = 38;
  const stopDuration = Math.max(1, fps); // ~1 second
  let bladeAngleDeg: number;

  if (fanSpinning || frame < stopFrame) {
    bladeAngleDeg = frame * speedDegPerFrame;
  } else {
    const dt = Math.min(stopDuration, frame - stopFrame);
    // Integral of speed * (1 - t / T) from 0..dt = speed * (dt - dt^2 / (2*T))
    const coastDeg = speedDegPerFrame * (dt - (dt * dt) / (2 * stopDuration));
    bladeAngleDeg = stopFrame * speedDegPerFrame + coastDeg;
  }

  return (
    <g
      data-prop={STAND_FAN_ID}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Pass 1: Thick outer silhouette */}
      <g
        fill="none"
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx={0} cy={-6} rx={48} ry={14} />
        <rect x={-9} y={-205} width={18} height={198} rx={6} />
        <circle cx={0} cy={-245} r={66} />
      </g>

      {/* Pass 2: Ivory pedestal base & pole (#EDEAE2) */}
      <ellipse cx={0} cy={-6} rx={48} ry={14} fill="#EDEAE2" />
      <ellipse cx={0} cy={-9} rx={34} ry={8} fill="#DCD7CB" />
      {/* Speed buttons on base */}
      {[-14, 0, 14].map((bx, i) => (
        <rect
          key={bx}
          x={bx - 4}
          y={-13}
          width={8}
          height={5}
          rx={1.5}
          fill={i === 1 ? '#8CCB7E' : '#C5BFB2'}
          stroke={stroke}
          strokeWidth={1.4}
        />
      ))}
      <rect x={-9} y={-205} width={18} height={198} rx={6} fill="#EDEAE2" />
      <rect x={-2} y={-205} width={9} height={198} rx={3} fill="#DAD5C8" />

      {/* Fan head cage backing */}
      <circle cx={0} cy={-245} r={66} fill="#F5F3EE" opacity={0.92} />

      {/* Rotating light-green blades (#8CCB7E) */}
      <g transform={`translate(0, -245) rotate(${bladeAngleDeg})`}>
        {[0, 120, 240].map((deg) => (
          <path
            key={deg}
            d="M 0 0 C -18 -14, -24 -44, -6 -54 C 12 -60, 24 -38, 12 -12 Z"
            transform={`rotate(${deg})`}
            fill="#8CCB7E"
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
        ))}
        <circle cx={0} cy={0} r={12} fill="#EDEAE2" stroke={stroke} strokeWidth={2.5} />
      </g>

      {/* Front wire safety cage */}
      <g
        transform="translate(0, -245)"
        fill="none"
        stroke="#6B7074"
        strokeWidth={1.8}
      >
        <circle cx={0} cy={0} r={66} stroke={stroke} strokeWidth={sw} />
        <circle cx={0} cy={0} r={46} />
        <circle cx={0} cy={0} r={26} />
        {[0, 45, 90, 135].map((deg) => (
          <line
            key={deg}
            x1={-65}
            y1={0}
            x2={65}
            y2={0}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={0} cy={0} r={10} fill="#EDEAE2" stroke={stroke} strokeWidth={2.4} />
      </g>
    </g>
  );
};
