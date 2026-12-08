import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface TrolleySpeakerProps {
  /** Bottom-center X on the ground. */
  x?: number;
  /** Bottom-center Y on the ground. */
  y?: number;
  /** Character height (px); speaker height ≈ 0.45 × characterHeight. */
  characterHeight?: number;
  /** Playback time in seconds (drives slow pink/blue LED rim blink). */
  timeSec?: number;
  /** Show telescopic aluminium handle extended (default true). */
  handleExtended?: boolean;
}

/**
 * Minh's unbranded Bluetooth trolley speaker:
 * - Black plastic `#2B2B2B`, grille `#4A4A4A`, red trim `#D11F2B`, telescopic aluminium handle `#BFC4C8`, 2 wheels `#1E1E1E`.
 * - LED rim slowly blinking pink `#FF7EB6` / blue `#6FD3FF` at opacity 0.6.
 */
export const TrolleySpeaker: React.FC<TrolleySpeakerProps> = ({
  x = 0,
  y = 0,
  characterHeight = 520,
  timeSec = 0,
  handleExtended = true,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const targetH = characterHeight * 0.45; // ~234px
  const scale = targetH / 234;
  const ledPhase = Math.sin(timeSec * 2.4);
  const ledColor = ledPhase >= 0 ? '#FF7EB6' : '#6FD3FF';
  const ledOpacity = 0.35 + Math.abs(ledPhase) * 0.25; // peaks at 0.6

  return (
    <g
      data-prop="minh_trolley_speaker"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Telescopic aluminium handle #BFC4C8 */}
      {handleExtended && (
        <g>
          <rect x={-26} y={-280} width={8} height={96} fill="#BFC4C8" stroke={stroke} strokeWidth={2.4} />
          <rect x={18} y={-280} width={8} height={96} fill="#BFC4C8" stroke={stroke} strokeWidth={2.4} />
          <rect x={-32} y={-292} width={64} height={15} rx={6} fill="#2B2B2B" stroke={stroke} strokeWidth={3} />
        </g>
      )}

      {/* 2 small wheels #1E1E1E */}
      <circle cx={-40} cy={-12} r={12} fill="#1E1E1E" stroke={stroke} strokeWidth={2.6} />
      <circle cx={40} cy={-12} r={12} fill="#1E1E1E" stroke={stroke} strokeWidth={2.6} />

      {/* Main black plastic cabinet #2B2B2B */}
      <rect
        x={-62}
        y={-196}
        width={124}
        height={180}
        rx={14}
        fill="#2B2B2B"
        stroke={stroke}
        strokeWidth={4.5}
      />

      {/* Red trim accents #D11F2B */}
      <rect x={-56} y={-190} width={112} height={10} rx={4} fill="#D11F2B" />
      <rect x={-56} y={-30} width={112} height={8} rx={4} fill="#D11F2B" />

      {/* Speaker grille #4A4A4A */}
      <rect
        x={-48}
        y={-168}
        width={96}
        height={126}
        rx={10}
        fill="#4A4A4A"
        stroke={stroke}
        strokeWidth={2.5}
      />

      {/* Upper tweeter + lower woofer with blinking LED rim */}
      <circle cx={0} cy={-142} r={16} fill="#232323" stroke={stroke} strokeWidth={2.2} />
      <circle cx={0} cy={-86} r={34} fill="#1F1F1F" stroke={stroke} strokeWidth={2.6} />
      <circle cx={0} cy={-86} r={12} fill="#363636" />
      <circle
        cx={0}
        cy={-86}
        r={34}
        fill="none"
        stroke={ledColor}
        strokeWidth={5.5}
        opacity={ledOpacity}
      />
    </g>
  );
};
