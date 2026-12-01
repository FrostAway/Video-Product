import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export interface MoodMeterProps {
  /** Percentage value (0..100). */
  percent: number;
  /** 'peace' for normal/crash bar, 'victory' for gold/green victory mode. */
  mode?: 'peace' | 'victory';
  /** Optional label override (defaults to "PEACE OF MIND" or "VICTORY"). */
  label?: string;
  /** Frame when crash shake started (used when mode === 'peace' and percent <= 25). */
  shakeStartFrame?: number;
}

/**
 * Animated HUD meter bar (`PEACE OF MIND: 100% -> 12%` with red shake,
 * or `VICTORY: 100%` gold/green mode).
 */
export const MoodMeter: React.FC<MoodMeterProps> = ({
  percent,
  mode = 'peace',
  label,
  shakeStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const clamped = Math.max(0, Math.min(100, percent));

  const isVictory = mode === 'victory';
  const isDanger = !isVictory && clamped <= 25;

  const shakeAge = Math.max(0, frame - shakeStartFrame);
  const shakeDecay = isDanger ? Math.max(0, 1 - shakeAge / 28) : 0;
  const shakeX = isDanger ? Math.sin(frame * 2.6) * 12 * shakeDecay : 0;
  const shakeY = isDanger ? Math.cos(frame * 3.1) * 6 * shakeDecay : 0;

  const fillColor = isVictory
    ? 'linear-gradient(90deg, #FACC15 0%, #22C55E 100%)'
    : isDanger
      ? '#EF4444'
      : clamped < 60
        ? '#F59E0B'
        : '#22C55E';

  const resolvedLabel = label ?? (isVictory ? 'VICTORY' : 'PEACE OF MIND');
  const glow = isVictory
    ? '0 0 28px rgba(250, 204, 21, 0.55)'
    : isDanger
      ? '0 0 24px rgba(239, 68, 68, 0.5)'
      : 'none';

  const pulse = isVictory
    ? interpolate(Math.sin(frame * 0.25), [-1, 1], [1, 1.03])
    : 1;

  return (
    <div
      style={{
        width: 520,
        padding: '16px 22px',
        borderRadius: 20,
        backgroundColor: isVictory ? '#0F172A' : '#FFFFFF',
        border: `4px solid ${isVictory ? '#FACC15' : '#18181B'}`,
        boxShadow: glow || '0 10px 0 #18181B',
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${pulse})`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.06em',
          color: isVictory ? '#FACC15' : isDanger ? '#DC2626' : '#0F172A',
        }}
      >
        <span>{resolvedLabel}</span>
        <span>{Math.round(clamped)}%</span>
      </div>

      <div
        style={{
          width: '100%',
          height: 22,
          borderRadius: 999,
          backgroundColor: isVictory ? '#1E293B' : '#E2E8F0',
          border: '2px solid #18181B',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            background: fillColor,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};
