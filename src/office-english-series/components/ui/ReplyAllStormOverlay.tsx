import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface ReplyAllStormOverlayProps {
  startFrame: number;
}

const STORM_PILLS = [
  {
    text: 'Please remove me from this thread!',
    offsetX: -36,
    delaySec: 0.0,
    border: '#EF4444',
  },
  {
    text: 'STOP REPLYING ALL!',
    offsetX: 48,
    delaySec: 0.28,
    border: '#1E293B',
  },
  {
    text: 'Who brought a cat to the office?!',
    offsetX: -18,
    delaySec: 0.56,
    border: '#EF4444',
  },
] as const;

/**
 * Top-zone (6%–28%) staggered Reply All storm pills strictly above Maya's head.
 */
export const ReplyAllStormOverlay: React.FC<ReplyAllStormOverlayProps> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 118,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        pointerEvents: 'none',
      }}
    >
      {STORM_PILLS.map((pill, idx) => {
        const pillStart = startFrame + Math.round(pill.delaySec * fps);
        if (frame < pillStart) return null;
        const pop = spring({
          frame: frame - pillStart,
          fps,
          config: { damping: 12, stiffness: 280, mass: 0.6 },
        });
        return (
          <div
            key={idx}
            style={{
              padding: '14px 28px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: `3.5px solid ${pill.border}`,
              boxShadow: '0 8px 0 #1E293B',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 28,
              fontWeight: 900,
              color: '#0F172A',
              transform: `translateX(${pill.offsetX}px) scale(${0.75 + pop * 0.25})`,
              opacity: Math.min(1, pop * 1.5),
            }}
          >
            {pill.text}
          </div>
        );
      })}
    </div>
  );
};
