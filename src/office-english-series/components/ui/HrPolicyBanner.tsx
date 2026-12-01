import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface HrPolicyBannerProps {
  enterFrame?: number;
}

/**
 * Top-zone (6%–14%) HR policy notice banner with locked coffee mug vector icon.
 */
export const HrPolicyBanner: React.FC<HrPolicyBannerProps> = ({
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 14, stiffness: 230, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 118,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          maxWidth: 920,
          padding: '16px 28px',
          borderRadius: 20,
          backgroundColor: '#F8FAFC',
          border: '3.5px solid #DC2626',
          boxShadow: '0 10px 0 #1E293B, 0 18px 34px rgba(15, 23, 42, 0.25)',
          transform: `translateY(${(1 - pop) * -28}px) scale(${0.9 + pop * 0.1})`,
          opacity: Math.min(1, pop * 1.4),
        }}
      >
        {/* Coffee Mug + Red Padlock Vector Icon */}
        <svg width={58} height={58} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
          <path
            d="M 42 24 C 52 24, 52 40, 42 40"
            fill="none"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <rect
            x={10}
            y={18}
            width={32}
            height={30}
            rx={5}
            fill="#FEF3C7"
            stroke="#1E293B"
            strokeWidth={3.5}
          />
          <ellipse
            cx={26}
            cy={18}
            rx={16}
            ry={4}
            fill="#451A03"
            stroke="#1E293B"
            strokeWidth={3}
          />
          {/* Red Padlock */}
          <path
            d="M 38 35 V 29 C 38 24, 48 24, 48 29 V 35"
            fill="none"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <rect
            x={34}
            y={34}
            width={18}
            height={16}
            rx={3.5}
            fill="#DC2626"
            stroke="#1E293B"
            strokeWidth={3}
          />
          <circle cx={43} cy={42} r={2.2} fill="#FFFFFF" />
        </svg>

        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 28,
            fontWeight: 900,
            color: '#0F172A',
            lineHeight: 1.2,
          }}
        >
          <span style={{ color: '#DC2626' }}>HR NOTICE:</span> Coffee machine{' '}
          <span style={{ color: '#DC2626', textDecoration: 'underline' }}>
            LOCKED
          </span>{' '}
          after 10 AM
        </div>
      </div>
    </div>
  );
};
