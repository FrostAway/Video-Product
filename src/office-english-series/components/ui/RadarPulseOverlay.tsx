import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface RadarPulseOverlayProps {
  /** Frame when the radar pulse activates. */
  startFrame: number;
  /** Origin X of Maya's smartphone in 1080x1920 stage coordinates. */
  originX?: number;
  /** Origin Y of Maya's smartphone in 1080x1920 stage coordinates. */
  originY?: number;
}

/**
 * 3 expanding concentric green radar rings radiating from Maya's smartphone
 * + crisp upper status pill `FREE FOOD RADAR: ACTIVATED`.
 */
export const RadarPulseOverlay: React.FC<RadarPulseOverlayProps> = ({
  startFrame,
  originX = 635,
  originY = 930,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - startFrame);

  const pillSpring = spring({
    frame: elapsed,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {[0, 9, 18].map((delay, idx) => {
          const cycle = ((elapsed - delay + 36) % 36) / 36;
          if (elapsed < delay) return null;
          const r = 40 + cycle * 440;
          const opacity = (1 - cycle) * 0.85;
          return (
            <circle
              key={idx}
              cx={originX}
              cy={originY}
              r={r}
              fill="none"
              stroke="#22C55E"
              strokeWidth={6 - cycle * 3}
              opacity={opacity}
            />
          );
        })}
      </svg>

      {/* Upper status pill */}
      <div
        style={{
          position: 'absolute',
          top: '18%',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${0.85 + pillSpring * 0.15}) translateY(${(1 - pillSpring) * -14}px)`,
          opacity: Math.min(1, pillSpring * 1.4),
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: '#052E16',
            border: '3.5px solid #22C55E',
            boxShadow: '0 8px 26px rgba(34, 197, 94, 0.45)',
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#4ADE80',
              opacity: frame % 10 < 5 ? 1 : 0.35,
            }}
          />
          <span
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 25,
              fontWeight: 900,
              color: '#DCFCE7',
              letterSpacing: '0.07em',
            }}
          >
            FREE FOOD RADAR: <span style={{ color: '#4ADE80' }}>ACTIVATED</span>
          </span>
        </div>
      </div>
    </div>
  );
};
