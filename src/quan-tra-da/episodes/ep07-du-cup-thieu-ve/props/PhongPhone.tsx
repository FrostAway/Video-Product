import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface MirrorPhoneProps {
  x?: number;
  y?: number;
  scale?: number;
  /** Held phone in hand (screen or back) vs fullscreen screen insert mode. */
  mode?: 'back_in_hand' | 'screen_in_hand' | 'clip_s15' | 'text_s31';
  /** Local time in seconds inside S15 (~2.5s loopable) or S31. */
  localTimeSec?: number;
}

/**
 * Phong's phone with mirror case, plus the two 9:16 screen contents:
 * - `screen_in_hand`: front screen facing camera (thin mirror-case rim + lit display)
 * - `back_in_hand`: mirror-case back + camera bump
 * - `clip_s15`: 2D top-down-angled Chelsea 3-0 Liverpool dribble/spin/goal animation (~2.5s loop)
 * - `text_s31`: "Tin bóng đá" / "SHAKHTAR DONETSK – / SÂN NHÀ TẠM: STAMFORD BRIDGE" with pinch-zoom + 7-ray crack overlay
 */
export const MirrorPhone: React.FC<MirrorPhoneProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  mode = 'back_in_hand',
  localTimeSec = 0,
}) => {
  if (mode === 'screen_in_hand') {
    return (
      <g
        data-prop="ep07-phong-mirror-phone-screen"
        transform={`translate(${x}, ${y}) scale(${scale})`}
      >
        {/* Outer mirror-case rim & dark bezel */}
        <rect
          x={-11}
          y={-21}
          width={22}
          height={42}
          rx={4}
          fill="#1B1F26"
          stroke="#D4DCE3"
          strokeWidth={2}
        />
        <rect
          x={-11}
          y={-21}
          width={22}
          height={42}
          rx={4}
          fill="none"
          stroke="#1E1A18"
          strokeWidth={1.6}
        />
        {/* Lit screen */}
        <rect x={-9} y={-18} width={18} height={36} rx={2.2} fill="#1E7B3B" />
        {/* Mini pitch / scoreboard bar */}
        <rect x={-9} y={-18} width={18} height={6} fill="#0F2B6B" />
        <line x1={-9} y1={0} x2={9} y2={0} stroke="#FFFFFF" strokeWidth={0.8} opacity={0.7} />
        <circle cx={0} cy={0} r={3.2} fill="none" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.7} />
        {/* Speaker notch */}
        <rect x={-3.5} y={-19.8} width={7} height={1.4} rx={0.7} fill="#0D0F12" />
      </g>
    );
  }

  if (mode === 'back_in_hand') {
    return (
      <g
        data-prop="ep07-phong-mirror-phone"
        transform={`translate(${x}, ${y}) scale(${scale})`}
      >
        <rect
          x={-11}
          y={-21}
          width={22}
          height={42}
          rx={4}
          fill="#D4DCE3"
          stroke="#1E1A18"
          strokeWidth={2.2}
        />
        {/* Mirror sheen streak */}
        <path
          d="M -7 -12 L 5 -18 M -7 0 L 7 -9"
          stroke="#FFFFFF"
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.8}
        />
        {/* Camera bump */}
        <rect x={-8} y={-18} width={8} height={9} rx={2} fill="#2B2F36" stroke="#1E1A18" strokeWidth={1.2} />
        <circle cx={-4} cy={-15.5} r={1.4} fill="#111111" />
        <circle cx={-4} cy={-11.5} r={1.4} fill="#111111" />
      </g>
    );
  }

  const W = 180;
  const H = 320;
  const clipId = mode === 'clip_s15' ? 'ep07-s15-screen-clip' : 'ep07-s31-screen-clip';

  if (mode === 'clip_s15') {
    const loopT = (localTimeSec % 2.5) / 2.5; // 0..1 over 2.5s
    const attackerX = -56 + Math.min(1, loopT / 0.65) * 96;
    const attackerY = 18 - Math.sin(Math.min(1, loopT / 0.65) * Math.PI) * 18;
    const spinP = Math.max(0, Math.min(1, (loopT - 0.28) / 0.32));
    const defenderSpin = spinP * 360;
    const defenderSit = Math.max(0, Math.min(1, (loopT - 0.45) / 0.2));
    const shotP = Math.max(0, Math.min(1, (loopT - 0.62) / 0.22));
    const ballX = shotP > 0 ? attackerX + 8 + shotP * (68 - attackerX) : attackerX + 10;
    const ballY = shotP > 0 ? attackerY + (0 - attackerY) * shotP : attackerY + 6;
    const netShake = loopT >= 0.82 ? Math.sin((loopT - 0.82) * 90) * 3 : 0;

    return (
      <g
        data-prop="ep07-phone-clip-s15"
        transform={`translate(${x}, ${y}) scale(${scale})`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} />
          </clipPath>
        </defs>
        {/* Mirror-case outer bezel */}
        <rect
          x={-W / 2 - 8}
          y={-H / 2 - 10}
          width={W + 16}
          height={H + 20}
          rx={20}
          fill="#D4DCE3"
          stroke="#1E1A18"
          strokeWidth={4}
        />
        <g clipPath={`url(#${clipId})`}>
          {/* Pitch #3E9B4F with white lines */}
          <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="#3E9B4F" />
          <line x1={0} y1={-H / 2} x2={0} y2={H / 2} stroke="#FFFFFF" strokeWidth={2} opacity={0.85} />
          <circle cx={0} cy={0} r={26} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.85} />
          {/* Goal & shaking net on right */}
          <rect
            x={64 + netShake}
            y={-32}
            width={18}
            height={64}
            fill="rgba(255,255,255,0.22)"
            stroke="#FFFFFF"
            strokeWidth={2.5}
          />

          {/* Defender in red #D11F2B (spins 360° and falls to sitting position) */}
          <g transform={`translate(-4, ${14 + defenderSit * 8}) rotate(${defenderSpin})`}>
            <ellipse cx={0} cy={12} rx={9} ry={4} fill="rgba(0,0,0,0.25)" />
            <rect x={-6} y={-8} width={12} height={14} rx={3} fill="#D11F2B" stroke="#1E1A18" strokeWidth={1.8} />
            <rect x={-6} y={6} width={12} height={defenderSit > 0.5 ? 5 : 8} rx={2} fill="#FFFFFF" stroke="#1E1A18" strokeWidth={1.5} />
            <circle cx={0} cy={-14} r={6} fill="#F0C6A0" stroke="#1E1A18" strokeWidth={1.8} />
          </g>

          {/* Blue player (#2457C5 shirt, white shorts, no number/name/face) */}
          <g transform={`translate(${attackerX}, ${attackerY})`}>
            <ellipse cx={0} cy={13} rx={9} ry={4} fill="rgba(0,0,0,0.25)" />
            <rect x={-6} y={-8} width={12} height={14} rx={3} fill="#2457C5" stroke="#1E1A18" strokeWidth={1.8} />
            <rect x={-6} y={6} width={12} height={8} rx={2} fill="#FFFFFF" stroke="#1E1A18" strokeWidth={1.5} />
            <circle cx={0} cy={-14} r={6} fill="#F0C6A0" stroke="#1E1A18" strokeWidth={1.8} />
          </g>

          {/* Ball */}
          <circle cx={ballX} cy={ballY} r={4.5} fill="#FFFFFF" stroke="#1E1A18" strokeWidth={1.6} />

          {/* Top-left banner: "CHELSEA 3-0 LIVERPOOL" */}
          <rect x={-W / 2 + 8} y={-H / 2 + 12} width={154} height={22} rx={4} fill="rgba(0,0,0,0.72)" />
          <text
            x={-W / 2 + 14}
            y={-H / 2 + 27}
            fill="#FFFFFF"
            fontSize={9.5}
            fontWeight={800}
            fontFamily={VIETNAMESE_FONT_FAMILY}
          >
            CHELSEA 3-0 LIVERPOOL
          </text>
        </g>
      </g>
    );
  }

  // mode === 'text_s31': Static news screen (NO zoom), crack overlay at 1.8s in lower third (avoiding text)
  const crackOpacity = localTimeSec >= 1.8 ? Math.min(1, (localTimeSec - 1.8) / 0.1) : 0;
  const impactX = 28;
  const impactY = 98;

  return (
    <g
      data-prop="ep07-phone-text-s31"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} />
        </clipPath>
      </defs>
      <rect
        x={-W / 2 - 8}
        y={-H / 2 - 10}
        width={W + 16}
        height={H + 20}
        rx={20}
        fill="#D4DCE3"
        stroke="#1E1A18"
        strokeWidth={4}
      />
      <g clipPath={`url(#${clipId})`}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="#2B2F36" />
        <g>
          <text
            x={0}
            y={-36}
            textAnchor="middle"
            fill="#9AA3AD"
            fontSize={10}
            fontWeight={600}
            fontFamily={VIETNAMESE_FONT_FAMILY}
          >
            Tin bóng đá
          </text>
          <text
            x={0}
            y={-14}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={13.5}
            fontWeight={800}
            fontFamily={VIETNAMESE_FONT_FAMILY}
          >
            SHAKHTAR DONETSK
          </text>
          <text
            x={0}
            y={6}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={13.5}
            fontWeight={800}
            fontFamily={VIETNAMESE_FONT_FAMILY}
          >
            SÂN NHÀ TẠM:
          </text>
          <text
            x={0}
            y={26}
            textAnchor="middle"
            fill="#FFD600"
            fontSize={13.5}
            fontWeight={800}
            fontFamily={VIETNAMESE_FONT_FAMILY}
          >
            STAMFORD BRIDGE
          </text>
        </g>

        {/* Crack overlay at 1.8s: impact in lower third, rays stay below text lines (y >= 46) */}
        {crackOpacity > 0 && (
          <g opacity={crackOpacity * 0.85}>
            <line x1={impactX} y1={impactY} x2={impactX - 75} y2={48} stroke="#FFFFFF" strokeWidth={2.2} />
            <line x1={impactX} y1={impactY} x2={impactX - 24} y2={46} stroke="#FFFFFF" strokeWidth={2} />
            <line x1={impactX} y1={impactY} x2={impactX + 32} y2={48} stroke="#FFFFFF" strokeWidth={1.8} />
            <line x1={impactX} y1={impactY} x2={impactX + 60} y2={76} stroke="#FFFFFF" strokeWidth={2} />
            <line x1={impactX} y1={impactY} x2={impactX + 46} y2={156} stroke="#FFFFFF" strokeWidth={1.8} />
            <line x1={impactX} y1={impactY} x2={impactX - 38} y2={158} stroke="#FFFFFF" strokeWidth={2.2} />
            <line x1={impactX} y1={impactY} x2={impactX - 108} y2={116} stroke="#FFFFFF" strokeWidth={2} />
            <polygon points={`${impactX - 18},${impactY - 22} ${impactX - 6},${impactY - 30} ${impactX - 10},${impactY - 12}`} fill="#FFFFFF" opacity={0.65} />
            <polygon points={`${impactX + 12},${impactY - 16} ${impactX + 24},${impactY - 10} ${impactX + 14},${impactY - 2}`} fill="#FFFFFF" opacity={0.55} />
            <polygon points={`${impactX - 24},${impactY + 14} ${impactX - 12},${impactY + 26} ${impactX - 28},${impactY + 28}`} fill="#FFFFFF" opacity={0.6} />
          </g>
        )}
      </g>
    </g>
  );
};
