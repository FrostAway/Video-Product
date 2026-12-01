/**
 * Phone prop with screen variants, drawable in a hand slot (customSlots.leftHand / rightHand / twoHand)
 * or at any size in a set. Origin = centre of the phone. UI text is English (PLAN §1c).
 * The larger full-screen chat UI for shot 19 lives in ui/ (Phase 3); this is the in-hand version.
 */
import React from 'react';

export type PhoneScreen = 'off' | 'on' | 'incoming' | 'call' | 'chat' | 'voice';

export interface PhoneProps {
  screen: PhoneScreen;
  /** Width in px (height = 2.05 × width). */
  width?: number;
  /** Frame (for blinking/pulsing UI). */
  frame?: number;
  /** Call timer text for 'call', e.g. '00:42'. */
  timer?: string;
  /** Caller / contact name. */
  name?: string;
  /** Hold horizontally (voice_record_hold). */
  landscape?: boolean;
  caseColor?: string;
  /** Screen light colour; also usable by craft/light for the face glow. */
  glow?: string;
}

const UI_FONT = '"Segoe UI", Arial, sans-serif';

export const Phone: React.FC<PhoneProps> = ({ screen, width = 16, frame = 0, timer = '00:00', name = 'Mai', landscape = false, caseColor = '#2B2F3A', glow = '#CFE3FF' }) => {
  const w = width;
  const h = width * 2.05;
  const sw = Math.max(0.8, w * 0.08);
  const sx = -w / 2 + w * 0.08;
  const sy = -h / 2 + w * 0.12;
  const swd = w * 0.84;
  const sht = h - w * 0.24;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35);
  const s = w / 16; // UI unit
  const screenFill = screen === 'off' ? '#141820' : screen === 'on' ? 'url(#allf-phone-wall)' : '#F7F4EE';

  const ui = (() => {
    switch (screen) {
      case 'incoming':
        return (
          <g>
            <circle cx={0} cy={-sht * 0.2} r={3.4 * s} fill="#F4B942" />
            <text x={0} y={-sht * 0.02} fontSize={2.2 * s} textAnchor="middle" fontFamily={UI_FONT} fill="#33302C">{name}</text>
            <circle cx={-3.6 * s} cy={sht * 0.3} r={2.2 * s} fill="#D9534F" />
            <circle cx={3.6 * s} cy={sht * 0.3} r={(2.2 + pulse * 0.5) * s} fill="#3FAF5A" />
          </g>
        );
      case 'call':
        return (
          <g>
            <circle cx={0} cy={-sht * 0.18} r={3.4 * s} fill="#F4B942" />
            <text x={0} y={0} fontSize={2.1 * s} textAnchor="middle" fontFamily={UI_FONT} fill="#33302C">{name}</text>
            <text x={0} y={sht * 0.1} fontSize={1.8 * s} textAnchor="middle" fontFamily={UI_FONT} fill="#6C6660">{timer}</text>
            <circle cx={0} cy={sht * 0.32} r={2.2 * s} fill="#D9534F" />
          </g>
        );
      case 'chat':
        return (
          <g>
            <rect x={-swd * 0.42} y={-sht * 0.34} width={swd * 0.55} height={2.4 * s} rx={1.2 * s} fill="#E3DDD3" />
            <rect x={-swd * 0.12} y={-sht * 0.18} width={swd * 0.52} height={2.4 * s} rx={1.2 * s} fill="#6C8EBF" />
            <rect x={-swd * 0.42} y={-sht * 0.02} width={swd * 0.45} height={2.4 * s} rx={1.2 * s} fill="#E3DDD3" />
            <rect x={-swd * 0.12} y={sht * 0.14} width={swd * 0.4} height={2.4 * s} rx={1.2 * s} fill="#6C8EBF" opacity={0.4 + pulse * 0.6} />
          </g>
        );
      case 'voice':
        return (
          <g>
            {Array.from({ length: 9 }, (_, i) => {
              const bh = (1.2 + Math.abs(Math.sin(frame * 0.5 + i * 1.3)) * 3.4) * s;
              return <rect key={i} x={(-4 + i) * 1.25 * s - 0.4 * s} y={-bh / 2} width={0.8 * s} height={bh} rx={0.4 * s} fill="#6C8EBF" />;
            })}
            <circle cx={0} cy={sht * 0.3} r={2.4 * s} fill="#D9534F" opacity={0.6 + pulse * 0.4} />
          </g>
        );
      default:
        return null;
    }
  })();

  return (
    <g data-part="phone" transform={landscape ? 'rotate(90)' : undefined}>
      <defs>
        <linearGradient id="allf-phone-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6C98A" />
          <stop offset="1" stopColor="#D9734E" />
        </linearGradient>
      </defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill={caseColor} stroke="#14161C" strokeWidth={sw} />
      <rect x={sx} y={sy} width={swd} height={sht} rx={w * 0.1} fill={screenFill} />
      {screen !== 'off' && <rect x={sx} y={sy} width={swd} height={sht} rx={w * 0.1} fill={glow} opacity={0.08} />}
      <g transform={`translate(0, ${sy + sht / 2 + h / 2 - h / 2})`}>{ui}</g>
    </g>
  );
};
