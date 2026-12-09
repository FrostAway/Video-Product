import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';
import { RimLight } from './SunLight';

export const SMALL_TV_ID = 'small_tv';

export interface SmallTvProps {
  /** Center X of the TV stand (defaults to screen-left of counter). */
  x?: number;
  /** Bottom Y of the TV stand resting on the counter (`y = 900`). */
  y?: number;
  scale?: number;
  /** Optional custom content drawn inside the 100x68 screen viewport (text/shapes only, no real footage). */
  tvScreen?: React.ReactNode;
  /** When true, screen renders solid black `#111111` with glass reflection only (no scanlines). */
  tvOff?: boolean;
  /** Daylight rim highlight on the CRT shell (skipped at night). Default `'day'`. */
  lighting?: StallLighting;
}

/**
 * Old grey CRT TV (#6E6E6E) with rabbit-ear antenna.
 * - Default on (`!tvOff`, no `tvScreen`): dark screen `#1A2533`, faint diagonal white reflection (~10%), subtle CRT scanlines, no text.
 * - Off (`tvOff`): solid black `#111111`, glass reflection only, no scanlines.
 * Origin (0, 0) is bottom center of the TV base.
 */
export const SmallTv: React.FC<SmallTvProps> = ({
  x = 295,
  y = 900,
  scale = 1,
  tvScreen,
  tvOff = false,
  lighting = 'day',
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;
  const clipId = React.useId();

  return (
    <g
      data-prop={SMALL_TV_ID}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Rabbit-ear antennas */}
      <line
        x1={-12}
        y1={-106}
        x2={-44}
        y2={-146}
        stroke={stroke}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <line
        x1={12}
        y1={-106}
        x2={38}
        y2={-150}
        stroke={stroke}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <circle cx={-44} cy={-146} r={4} fill="#9BA3AA" stroke={stroke} strokeWidth={2} />
      <circle cx={38} cy={-150} r={4} fill="#9BA3AA" stroke={stroke} strokeWidth={2} />

      {/* Pass 1: Thick CRT silhouette */}
      <g
        fill="none"
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x={-38} y={-8} width={76} height={8} rx={3} />
        <rect x={-72} y={-106} width={144} height={98} rx={14} />
      </g>

      {/* Pass 2: Grey CRT shell (#6E6E6E) + darker bezel shade */}
      <rect x={-38} y={-8} width={76} height={8} rx={3} fill="#4D4D4D" />
      <rect x={-72} y={-106} width={144} height={98} rx={14} fill="#6E6E6E" />
      <path
        d="M -72 -26 L 72 -26 L 72 -20 C 72 -12, 66 -8, 58 -8 L -58 -8 C -66 -8, -72 -12, -72 -20 Z"
        fill="#575757"
      />

      {/* Right-side knobs & speaker grille */}
      <circle cx={56} cy={-82} r={5.5} fill="#4A4A4A" stroke={stroke} strokeWidth={2} />
      <circle cx={56} cy={-64} r={5.5} fill="#4A4A4A" stroke={stroke} strokeWidth={2} />
      {[0, 5, 10, 15].map((dy) => (
        <line
          key={dy}
          x1={48}
          y1={-46 + dy}
          x2={64}
          y2={-46 + dy}
          stroke="#383838"
          strokeWidth={2}
        />
      ))}
      <circle cx={56} cy={-19} r={3.5} fill={tvOff ? '#3B3B3B' : '#22C55E'} />

      {/* Clipped 100x68 screen viewport (world rect: x=237, y=808) */}
      <defs>
        <clipPath id={clipId}>
          <rect x={-58} y={-92} width={100} height={68} rx={8} />
        </clipPath>
      </defs>
      <rect
        x={-58}
        y={-92}
        width={100}
        height={68}
        rx={8}
        fill={tvOff ? '#111111' : '#1A2533'}
        stroke={stroke}
        strokeWidth={sw * 0.8}
      />

      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(-58, -92)">
          {!tvOff && tvScreen ? (
            tvScreen
          ) : !tvOff ? (
            /* Neutral default on state: #1A2533 + subtle CRT scanlines, no text */
            <g>
              <rect x={0} y={0} width={100} height={68} fill="#1A2533" />
              {Array.from({ length: 17 }).map((_, i) => (
                <line
                  key={i}
                  x1={0}
                  y1={i * 4 + 2}
                  x2={100}
                  y2={i * 4 + 2}
                  stroke="#0C121A"
                  strokeWidth={1.2}
                  opacity={0.45}
                />
              ))}
            </g>
          ) : null}

          {/* Faint diagonal glass reflection (~10% white) for both on and off states */}
          <polygon
            points="8,0 32,0 0,34 0,10"
            fill="#FFFFFF"
            opacity={0.1}
          />
          <polygon
            points="42,0 50,0 10,44 2,44"
            fill="#FFFFFF"
            opacity={0.07}
          />
        </g>
      </g>

      {/* Rim light on the CRT shell */}
      {lighting !== 'night' && <RimLight x={-72} y={-106} width={144} height={98} radius={14} />}
    </g>
  );
};
