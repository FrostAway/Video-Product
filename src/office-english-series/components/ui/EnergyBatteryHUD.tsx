import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type EnergyBatteryMode = 'low_1' | 'full_100' | 'empty_0';

export interface EnergyBatteryHUDProps {
  mode: EnergyBatteryMode;
  /** Frame when the HUD or current mode appeared, for entrance/impact animation. */
  startFrame?: number;
}

const STROKE = '#1E293B';

/**
 * Reusable top-safe-zone Office Energy Battery HUD (`top: 6% – 14%`).
 * Supports `low_1` (blinking 1% red), `full_100` (glowing 100% green + sparks),
 * and `empty_0` (cracked 0% empty slate).
 */
export const EnergyBatteryHUD: React.FC<EnergyBatteryHUDProps> = ({
  mode,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - startFrame);

  const pop = spring({
    frame: elapsed,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  const blinkOpacity =
    mode === 'low_1' ? (Math.floor(frame / 8) % 2 === 0 ? 1 : 0.35) : 1;

  const shakeX =
    mode === 'full_100' && elapsed < 18
      ? Math.sin(frame * 2.7) * 5 * (1 - elapsed / 18)
      : mode === 'empty_0' && elapsed < 16
        ? Math.sin(frame * 3.1) * 6 * (1 - elapsed / 16)
        : 0;

  const fillWidth =
    mode === 'low_1'
      ? 14
      : mode === 'full_100'
        ? interpolate(elapsed, [0, 12], [20, 316], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;

  const labelText =
    mode === 'low_1'
      ? 'OFFICE ENERGY: 1%'
      : mode === 'full_100'
        ? 'OFFICE ENERGY: 100% FULL POWER!'
        : '0% EMPTY';

  const labelColor =
    mode === 'low_1'
      ? '#FCA5A5'
      : mode === 'full_100'
        ? '#86EFAC'
        : '#F87171';

  return (
    <div
      style={{
        position: 'absolute',
        top: '6%',
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        transform: `translateX(${shakeX}px) scale(${0.92 + pop * 0.08})`,
        opacity: Math.min(1, pop * 1.4),
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          padding: '14px 26px 12px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `3.5px solid ${
            mode === 'full_100'
              ? '#22C55E'
              : mode === 'low_1'
                ? '#EF4444'
                : '#64748B'
          }`,
          boxShadow:
            mode === 'full_100'
              ? '0 10px 30px rgba(34, 197, 94, 0.45)'
              : '0 8px 22px rgba(15, 23, 42, 0.45)',
        }}
      >
        <svg width={410} height={66} viewBox="0 0 410 66" style={{ overflow: 'visible' }}>
          {/* Sparks / flames behind battery on full_100 */}
          {mode === 'full_100' && (
            <g opacity={0.85 + Math.sin(frame * 0.7) * 0.15}>
              <path
                d="M 14 14 L 4 2 L 24 8 Z"
                fill="#FACC15"
                stroke={STROKE}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <path
                d="M 382 12 L 398 -2 L 372 6 Z"
                fill="#F97316"
                stroke={STROKE}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <path
                d="M 190 -4 L 198 -16 L 206 -4 Z"
                fill="#FACC15"
                stroke={STROKE}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <circle cx={42} cy={58} r={4} fill="#FACC15" />
              <circle cx={366} cy={56} r={4.5} fill="#F97316" />
            </g>
          )}

          {/* Outer Battery Body */}
          <rect
            x={16}
            y={8}
            width={344}
            height={50}
            rx={12}
            fill={mode === 'empty_0' ? '#475569' : '#0F172A'}
            stroke={STROKE}
            strokeWidth={3.5}
          />
          {/* Right Terminal Nub */}
          <rect
            x={360}
            y={20}
            width={16}
            height={26}
            rx={5}
            fill={mode === 'empty_0' ? '#64748B' : '#94A3B8'}
            stroke={STROKE}
            strokeWidth={3.5}
          />

          {/* Inner Battery Bar */}
          {mode === 'low_1' && (
            <rect
              x={24}
              y={16}
              width={fillWidth}
              height={34}
              rx={5}
              fill="#EF4444"
              opacity={blinkOpacity}
            />
          )}
          {mode === 'full_100' && (
            <>
              <rect
                x={24}
                y={16}
                width={fillWidth}
                height={34}
                rx={7}
                fill="#22C55E"
              />
              <rect
                x={28}
                y={19}
                width={Math.max(0, fillWidth - 8)}
                height={10}
                rx={4}
                fill="#86EFAC"
                opacity={0.75}
              />
            </>
          )}

          {/* Mode Icon / Crack Overlay */}
          {mode === 'low_1' && (
            <g transform="translate(188, 33)">
              <path
                d="M -6 -13 L 4 -13 L -1 -2 L 7 -2 L -5 13 L -1 1 L -8 1 Z"
                fill="#EF4444"
                stroke="#FFFFFF"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <line
                x1={-13}
                y1={-11}
                x2={13}
                y2={11}
                stroke="#FCA5A5"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            </g>
          )}

          {mode === 'empty_0' && (
            <g>
              <path
                d="M 110 8 L 126 26 L 114 38 L 134 58"
                fill="none"
                stroke={STROKE}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 248 8 L 236 28 L 252 40 L 240 58"
                fill="none"
                stroke={STROKE}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
        </svg>

        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 24,
            fontWeight: 900,
            color: labelColor,
            letterSpacing: '0.06em',
            textShadow: '0 2px 6px rgba(0, 0, 0, 0.75)',
          }}
        >
          {labelText}
        </div>
      </div>
    </div>
  );
};
