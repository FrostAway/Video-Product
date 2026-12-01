import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface FlashcardItem {
  phraseEn: string;
  meaningVn: string;
}

export interface FlashcardRecapProps {
  cards: readonly FlashcardItem[];
  /** Frame when the first card pops in. */
  startFrame?: number;
  /** Stagger delay in seconds between consecutive cards (default: 0.4s). */
  staggerSec?: number;
  /** Optional header title (default: "SAVE THIS CHEAT SHEET"). */
  title?: string;
}

/**
 * Crisp stacked summary flashcards in the upper half of the 9:16 frame
 * designed for viewers to pause and screenshot.
 */
export const FlashcardRecap: React.FC<FlashcardRecapProps> = ({
  cards,
  startFrame = 0,
  staggerSec = 0.4,
  title = 'SAVE THIS CHEAT SHEET',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerPop = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  return (
    <div
      style={{
        width: 880,
        display: 'flex',
        flexDirection: 'column',
        gap: 11,
      }}
    >
      <div
        style={{
          alignSelf: 'flex-start',
          padding: '6px 18px',
          borderRadius: 999,
          backgroundColor: '#FACC15',
          border: '3px solid #18181B',
          boxShadow: '0 5px 0 #18181B',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.08em',
          color: '#18181B',
          opacity: Math.min(1, headerPop * 1.5),
          transform: `translateY(${(1 - headerPop) * 16}px)`,
        }}
      >
        📌 {title}
      </div>

      {cards.map((card, idx) => {
        const cardFrame = startFrame + Math.round(idx * staggerSec * fps);
        const pop = spring({
          frame: Math.max(0, frame - cardFrame),
          fps,
          config: { damping: 14, stiffness: 220, mass: 0.7 },
        });

        return (
          <div
            key={idx}
            style={{
              padding: '14px 22px',
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '4px solid #18181B',
              boxShadow: '0 8px 0 #18181B',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              transform: `translateX(${(1 - pop) * -40}px) scale(${0.92 + pop * 0.08})`,
              opacity: Math.min(1, pop * 1.6),
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: '#1E3A8A',
                color: '#FACC15',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 22,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              {idx + 1}
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: 28,
                  fontWeight: 900,
                  color: '#0F172A',
                  lineHeight: 1.18,
                }}
              >
                {card.phraseEn}
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: 21,
                  fontWeight: 600,
                  color: '#475569',
                }}
              >
                {card.meaningVn}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
