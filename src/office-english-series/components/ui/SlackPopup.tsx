import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface SlackPopupProps {
  /** Sender display name (e.g. "Brad"). */
  sender: string;
  /** Message body text. */
  message: string;
  /** Frame when the popup enters. */
  enterFrame?: number;
  /** Optional channel/time label (e.g. "#general • now"). */
  meta?: string;
  /** Optional avatar element (e.g. CharacterBridge mini portrait). */
  avatar?: React.ReactNode;
}

/**
 * Bouncy Slack/Teams notification card with sender name, message text,
 * and an optional avatar slot.
 */
export const SlackPopup: React.FC<SlackPopupProps> = ({
  sender,
  message,
  enterFrame = 0,
  meta = 'Slack • just now',
  avatar,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.7 },
  });

  const scale = 0.72 + pop * 0.28;
  const translateY = (1 - pop) * 32;
  const opacity = Math.min(1, pop * 1.6);

  return (
    <div
      style={{
        width: 860,
        padding: '24px 28px',
        borderRadius: 26,
        backgroundColor: '#FFFFFF',
        border: '4px solid #18181B',
        boxShadow: '0 18px 0 #18181B, 0 28px 48px rgba(15, 23, 42, 0.22)',
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
      }}
    >
      {/* Avatar slot */}
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 22,
          backgroundColor: '#FEF3C7',
          border: '3px solid #18181B',
          overflow: 'hidden',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {avatar ?? (
          <span
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 40,
              fontWeight: 900,
              color: '#18181B',
            }}
          >
            {sender.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>

      {/* Message content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 30,
              fontWeight: 900,
              color: '#0F172A',
            }}
          >
            {sender}
          </span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: '#F1F5F9',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 20,
              fontWeight: 700,
              color: '#475569',
            }}
          >
            {meta}
          </span>
        </div>

        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 28,
            fontWeight: 600,
            lineHeight: 1.32,
            color: '#1E293B',
          }}
        >
          {message}
        </div>
      </div>
    </div>
  );
};
