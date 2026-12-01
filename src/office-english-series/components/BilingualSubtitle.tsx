import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SHORTS_SAFE_ZONE } from '../config';
import type { DialogueBeat, SubtitleChunk } from '../types';

export interface BilingualSubtitleProps {
  /** Active dialogue beat; renders nothing when null/undefined. */
  beat: DialogueBeat | null | undefined;
  /** Optional display name pill above the English line. */
  speakerName?: string;
  /** Highlight color for idioms in `highlightEn` (default: `#FACC15`). */
  highlightColor?: string;
}

interface TextSegment {
  text: string;
  highlighted: boolean;
}

function splitHighlightedText(
  text: string,
  highlights: readonly string[] | undefined
): TextSegment[] {
  if (!highlights || highlights.length === 0) {
    return [{ text, highlighted: false }];
  }

  const validTerms = highlights
    .map((h) => h.trim())
    .filter((h) => h.length > 0)
    .sort((a, b) => b.length - a.length);

  if (validTerms.length === 0) {
    return [{ text, highlighted: false }];
  }

  const escaped = validTerms.map((term) =>
    term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: validTerms.some(
        (term) => term.toLowerCase() === part.toLowerCase()
      ),
    }));
}

function resolveActiveChunk(
  beat: DialogueBeat,
  timeSec: number
): SubtitleChunk | null {
  const chunks = beat.subtitleChunks;
  if (!chunks || chunks.length === 0) return null;

  for (const chunk of chunks) {
    if (timeSec >= chunk.startSec && timeSec <= chunk.endSec) {
      return chunk;
    }
  }
  return timeSec < chunks[0]!.startSec
    ? chunks[0]!
    : chunks[chunks.length - 1]!;
}

/**
 * Reusable lower-third kinetic bilingual caption for YouTube Shorts.
 * Supports sequential `subtitleChunks` for compact 1-2 line pacing,
 * 1.15x highlighted key phrases, and YouTube Shorts safe-zone anchoring.
 */
export const BilingualSubtitle: React.FC<BilingualSubtitleProps> = ({
  beat,
  speakerName,
  highlightColor = '#FACC15',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const activeChunk = useMemo(
    () => (beat ? resolveActiveChunk(beat, timeSec) : null),
    [beat, timeSec]
  );

  const displayEn = activeChunk ? activeChunk.en : beat?.textEn ?? '';
  const displayVi = activeChunk ? activeChunk.vi : beat?.textVn ?? '';
  const displayHighlights = useMemo<string[] | undefined>(() => {
    if (!beat) return undefined;
    if (activeChunk) {
      if (!activeChunk.highlight) return undefined;
      return Array.isArray(activeChunk.highlight)
        ? activeChunk.highlight
        : [activeChunk.highlight];
    }
    return beat.highlightEn;
  }, [beat, activeChunk]);

  const segments = useMemo(
    () => (beat ? splitHighlightedText(displayEn, displayHighlights) : []),
    [beat, displayEn, displayHighlights]
  );

  if (!beat) {
    return null;
  }

  const chunkStartSec = activeChunk ? activeChunk.startSec : beat.startSec;
  const chunkStartFrame = Math.round(chunkStartSec * fps);
  const localFrame = Math.max(0, frame - chunkStartFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 280, mass: 0.55 },
  });

  const translateY = (1 - pop) * 10;
  const opacity = Math.min(1, pop * 1.6);

  return (
    <div
      style={{
        position: 'absolute',
        left: SHORTS_SAFE_ZONE.left,
        right: SHORTS_SAFE_ZONE.right,
        bottom: SHORTS_SAFE_ZONE.bottom,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        pointerEvents: 'none',
        transform: `translateY(${translateY}px)`,
        opacity,
      }}
    >
      {speakerName && (
        <div
          style={{
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            border: '2px solid rgba(255, 255, 255, 0.18)',
            color: highlightColor,
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {speakerName}
        </div>
      )}

      <div
        style={{
          width: '100%',
          padding: '20px 26px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          border: '1.5px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.18)',
          backdropFilter: 'blur(4px)',
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontSize: 44,
            fontWeight: 800,
            lineHeight: 1.28,
            color: '#FFFFFF',
            textShadow: '0 2px 6px rgba(15, 23, 42, 0.75), 0 1px 2px rgba(0, 0, 0, 0.85)',
          }}
        >
          {segments.map((seg, idx) =>
            seg.highlighted ? (
              <span
                key={idx}
                style={{
                  display: 'inline',
                  verticalAlign: 'baseline',
                  fontSize: '1.15em',
                  fontWeight: 900,
                  color: highlightColor,
                  textDecoration: 'underline',
                  textDecorationThickness: '4px',
                  textUnderlineOffset: '7px',
                }}
              >
                {seg.text}
              </span>
            ) : (
              <span key={idx}>{seg.text}</span>
            )
          )}
        </div>

        <div
          style={{
            marginTop: 10,
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontSize: 36,
            fontWeight: 600,
            lineHeight: 1.32,
            color: '#F1F5F9',
            textShadow: '0 2px 6px rgba(15, 23, 42, 0.75), 0 1px 2px rgba(0, 0, 0, 0.85)',
          }}
        >
          {displayVi}
        </div>
      </div>
    </div>
  );
};
