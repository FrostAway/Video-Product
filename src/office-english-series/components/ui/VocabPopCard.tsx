import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface VocabPopCardProps {
  phraseEn: string;
  meaningVn: string;
  subNote?: string;
  enterFrame: number;
}

/**
 * Reusable spring-animated vocabulary pop-up card anchored in the upper safe zone
 * (top 8%–18%, cleanly above character heads).
 */
export const VocabPopCard: React.FC<VocabPopCardProps> = ({
  phraseEn,
  meaningVn,
  subNote,
  enterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.7 },
  });

  if (frame < enterFrame) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 170,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 840,
          padding: '22px 38px',
          borderRadius: 22,
          backgroundColor: '#0F172A',
          border: '3px solid #FACC15',
          boxShadow: '0 14px 0 rgba(15, 23, 42, 0.55)',
          textAlign: 'center',
          transform: `translateY(${(1 - progress) * -28}px) scale(${0.86 + progress * 0.14})`,
          opacity: Math.min(1, progress * 1.4),
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 44,
            fontWeight: 900,
            color: '#FACC15',
            lineHeight: 1.15,
          }}
        >
          {phraseEn}
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 30,
            fontWeight: 700,
            color: '#FFFFFF',
            lineHeight: 1.25,
          }}
        >
          {meaningVn}
        </div>
        {subNote && (
          <div
            style={{
              marginTop: 8,
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 25,
              fontWeight: 800,
              color: '#38BDF8',
              lineHeight: 1.2,
            }}
          >
            {subNote}
          </div>
        )}
      </div>
    </div>
  );
};
