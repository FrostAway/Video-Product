import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CorporateTranslatorProps {
  /** Raw angry/blunt phrase ("What You Mean"). */
  rawPhrase: string;
  /** Polished Corporate English phrase. */
  corporatePhrase: string;
  /** Standard Vietnamese translation. */
  meaningVn: string;
  /** Humorous subtext ("Dịch thật"). */
  realMeaningVn: string;
  /** Frame when this rule card enters (resets spring & strikethrough). */
  enterFrame?: number;
}

/**
 * High-contrast split-screen comparator:
 * Top RED "What You Mean" with animated red strikethrough ->
 * Bottom GREEN/BLUE "Corporate English" glowing card + Vietnamese meaning.
 */
export const CorporateTranslator: React.FC<CorporateTranslatorProps> = ({
  rawPhrase,
  corporatePhrase,
  meaningVn,
  realMeaningVn,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const cardIn = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.8 },
  });

  const strike = spring({
    frame: Math.max(0, localFrame - 12),
    fps,
    config: { damping: 18, stiffness: 180, mass: 0.7 },
  });

  const translateReveal = spring({
    frame: Math.max(0, localFrame - 18),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.8 },
  });

  return (
    <div
      style={{
        width: 900,
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
        transform: `translateY(${(1 - cardIn) * 36}px)`,
        opacity: Math.min(1, cardIn * 1.4),
      }}
    >
      {/* TOP: What You Mean (RED) */}
      <div
        style={{
          padding: '24px 30px',
          borderRadius: 26,
          backgroundColor: '#FEF2F2',
          border: '4px solid #DC2626',
          boxShadow: '0 12px 0 #991B1B',
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: '0.08em',
            color: '#DC2626',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          ❌ What You Mean
        </div>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 42,
            fontWeight: 900,
            color: '#7F1D1D',
          }}
        >
          “{rawPhrase}”
          <div
            style={{
              position: 'absolute',
              left: -6,
              right: -6,
              top: '52%',
              height: 7,
              borderRadius: 99,
              backgroundColor: '#DC2626',
              transformOrigin: 'left center',
              transform: `scaleX(${strike})`,
            }}
          />
        </div>
      </div>

      {/* BOTTOM: Corporate English (GREEN/BLUE glowing card) */}
      <div
        style={{
          padding: '28px 32px',
          borderRadius: 28,
          background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
          border: '4px solid #38BDF8',
          boxShadow: '0 16px 40px rgba(56, 189, 248, 0.35), 0 12px 0 #0284C7',
          transform: `scale(${0.92 + translateReveal * 0.08})`,
          opacity: Math.min(1, translateReveal * 1.5),
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: '0.08em',
            color: '#4ADE80',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          ✅ Corporate English
        </div>
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 46,
            fontWeight: 900,
            lineHeight: 1.2,
            color: '#FACC15',
            marginBottom: 14,
          }}
        >
          “{corporatePhrase}”
        </div>
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 28,
            fontWeight: 700,
            color: '#F8FAFC',
            marginBottom: 6,
          }}
        >
          {meaningVn}
        </div>
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 24,
            fontWeight: 600,
            color: '#93C5FD',
            fontStyle: 'italic',
          }}
        >
          Dịch thật: {realMeaningVn}
        </div>
      </div>
    </div>
  );
};
