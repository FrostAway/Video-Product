import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface MiniTrophyKeychainProps {
  /** Top ring pivot X. */
  x?: number;
  /** Top ring pivot Y. */
  y?: number;
  /** Holder's head height (px); trophy height ≈ 0.3 × headHeight. */
  headHeight?: number;
  /** Playback time in seconds (drives swing). */
  timeSec?: number;
  /** Optional first-appearance time (s) for 0.3 s 4-point white sparkle. */
  appearAtSec?: number;
  /** Extra swing amplitude in degrees (default 10). */
  swingDeg?: number;
}

/**
 * Cường's mini trophy keychain:
 * - Gold `#E3B341`, highlight `#FFE08A`, two round handles, black base `#2B2B2B`, silver ring.
 * - 4-point white sparkle (0.3 s) when it first appears; swings with motion.
 */
export const MiniTrophyKeychain: React.FC<MiniTrophyKeychainProps> = ({
  x = 0,
  y = 0,
  headHeight = 110,
  timeSec = 0,
  appearAtSec,
  swingDeg = 10,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const scale = (headHeight * 0.3) / 56;
  const rot = Math.sin(timeSec * 8) * swingDeg;
  const sparkleElapsed = appearAtSec !== undefined ? timeSec - appearAtSec : -1;
  const showSparkle = sparkleElapsed >= 0 && sparkleElapsed <= 0.3;
  const sparkleScale = showSparkle
    ? Math.sin((sparkleElapsed / 0.3) * Math.PI) * 1.15
    : 0;

  return (
    <g
      data-prop="cuong_mini_trophy_keychain"
      transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}
    >
      {/* Silver keyring */}
      <circle cx={0} cy={6} r={7} fill="none" stroke="#C7CCD1" strokeWidth={3} />
      <circle cx={0} cy={6} r={7} fill="none" stroke={stroke} strokeWidth={1.2} />
      <line x1={0} y1={13} x2={0} y2={20} stroke="#C7CCD1" strokeWidth={2.5} />

      {/* Two round trophy handles */}
      <path
        d="M -13 24 C -24 24, -24 38, -11 38"
        fill="none"
        stroke="#E3B341"
        strokeWidth={4}
      />
      <path
        d="M 13 24 C 24 24, 24 38, 11 38"
        fill="none"
        stroke="#E3B341"
        strokeWidth={4}
      />

      {/* Gold cup body #E3B341 + highlight #FFE08A */}
      <path
        d="M -14 20 L 14 20 L 10 40 Q 0 46, -10 40 Z"
        fill="#E3B341"
        stroke={stroke}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <path d="M -7 23 L -4 37" stroke="#FFE08A" strokeWidth={3} strokeLinecap="round" />

      {/* Stem + black base #2B2B2B */}
      <rect x={-3} y={42} width={6} height={7} fill="#E3B341" stroke={stroke} strokeWidth={2} />
      <rect x={-12} y={48} width={24} height={9} rx={2} fill="#2B2B2B" stroke={stroke} strokeWidth={2.4} />

      {/* 4-point white sparkle (0.3 s on first appear) */}
      {showSparkle && (
        <path
          d="M 0 -16 Q 2 -2 16 0 Q 2 2 0 16 Q -2 2 -16 0 Q -2 -2 0 -16 Z"
          transform={`translate(14, 22) scale(${sparkleScale})`}
          fill="#FFFFFF"
          stroke="#FFE08A"
          strokeWidth={1.5}
        />
      )}
    </g>
  );
};
