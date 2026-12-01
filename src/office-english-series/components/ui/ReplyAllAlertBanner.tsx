import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface ReplyAllAlertBannerProps {
  enterFrame: number;
}

/**
 * Top-zone (6%–17%) danger-red Reply All alert banner slamming down with spring impact.
 */
export const ReplyAllAlertBanner: React.FC<ReplyAllAlertBannerProps> = ({
  enterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const slam = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 11, stiffness: 300, mass: 0.65 },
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
          maxWidth: 900,
          padding: '18px 36px',
          borderRadius: 22,
          backgroundColor: '#DC2626',
          border: '3.5px solid #FACC15',
          boxShadow: '0 14px 0 #1E293B, 0 22px 44px rgba(220, 38, 38, 0.45)',
          textAlign: 'center',
          transform: `translateY(${(1 - slam) * -45}px) scale(${1.18 - slam * 0.18})`,
          opacity: Math.min(1, slam * 1.6),
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 34,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '0.03em',
          }}
        >
          SENT TO: ALL STAFF (200 RECIPIENTS)
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 30,
            fontWeight: 900,
            color: '#FACC15',
            letterSpacing: '0.05em',
          }}
        >
          INCLUDING CEO &amp; HR
        </div>
      </div>
    </div>
  );
};
