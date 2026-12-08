import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { HEIGHT, SHORTS_SAFE_ZONE } from '../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../Subtitle';
import type { DialogueBeat } from '../types';

export interface ExtraSubtitleLine {
  text: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleTrackProps {
  beats: readonly DialogueBeat[];
  /** Optional timed subtitle lines outside dialogue beats (e.g. S21 notebook insert). */
  extraLines?: readonly ExtraSubtitleLine[];
  /** Which beat text field to display (default `'textEn'` for ep01–ep03). */
  textField?: 'textEn' | 'textVn';
  /** Maximum characters per line (default 32). */
  maxCharsPerLine?: number;
  /** Maximum lines shown simultaneously (default 2). */
  maxLines?: number;
  /** Optional layout overrides for landscape (1920x1080) compositions. */
  bottomPx?: number;
  leftPx?: number;
  rightPx?: number;
  fontSize?: number;
}

interface TimedSubtitleChunk {
  lines: string[];
  startSec: number;
  endSec: number;
}

const NO_TRAILING_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'to',
  'in',
  'on',
  'at',
  'for',
  'with',
  'by',
  'from',
  'and',
  'or',
  'but',
]);

function wrapWordsToLines(words: string[], maxCharsPerLine: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Splits an English subtitle string into chunks of at most `maxLines` lines
 * (~`maxCharsPerLine` chars/line), prioritizing sentence punctuation & phrase breaks
 * and never ending a chunk on a dangling article or preposition.
 */
function splitEnglishSubtitleChunks(
  text: string,
  maxCharsPerLine: number,
  maxLines: number
): string[][] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  // Split at sentence punctuation (. ! ? ...) and natural phrase breaks (, ; : —)
  const rawSegments = cleaned
    .split(/(?<=[.!?,;:\u2014])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Merge consecutive short segments if they comfortably fit in one 2-line chunk
  const maxChunkChars = maxCharsPerLine * maxLines - 4;
  const segments: string[] = [];
  for (const seg of rawSegments) {
    const prev = segments[segments.length - 1];
    if (
      prev &&
      !/[.!?]$/.test(prev) &&
      prev.length + 1 + seg.length <= maxChunkChars
    ) {
      const merged = `${prev} ${seg}`;
      if (wrapWordsToLines(merged.split(/\s+/), maxCharsPerLine).length <= maxLines) {
        segments[segments.length - 1] = merged;
        continue;
      }
    }
    segments.push(seg);
  }

  // Convert segments to word-chunk groups of <= maxLines
  const wordChunks: string[][] = [];
  for (const seg of segments) {
    const words = seg.split(/\s+/).filter(Boolean);
    const wrapped = wrapWordsToLines(words, maxCharsPerLine);
    if (wrapped.length <= maxLines) {
      wordChunks.push(words);
    } else {
      // Split long segment into balanced word chunks
      for (let i = 0; i < wrapped.length; i += maxLines) {
        const subWords = wrapped.slice(i, i + maxLines).join(' ').split(/\s+/);
        wordChunks.push(subWords);
      }
    }
  }

  // Never end a non-final chunk on an article/preposition
  for (let i = 0; i < wordChunks.length - 1; i++) {
    const cur = wordChunks[i];
    if (cur.length <= 1) continue;
    const lastWord = cur[cur.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (NO_TRAILING_WORDS.has(lastWord)) {
      const moved = cur.pop()!;
      wordChunks[i + 1].unshift(moved);
    }
  }

  return wordChunks.map((words) => wrapWordsToLines(words, maxCharsPerLine));
}

/**
 * English-only subtitle track for YouTube Shorts (1080x1920):
 * - White bold text with thick dark outline (no heavy box obscuring characters).
 * - Max 2 lines (~32 chars/line), split at punctuation/phrase breaks.
 * - Placed above the bottom 20% (`>= 384px` from bottom) and clear of the right 120px UI stack.
 * - Simultaneous beats (`simultaneousWith`, e.g. b24a/b24b) are deduplicated and shown once.
 */
export const SubtitleTrack: React.FC<SubtitleTrackProps> = ({
  beats,
  extraLines = [],
  textField = 'textEn',
  maxCharsPerLine = 32,
  maxLines = 2,
  bottomPx,
  leftPx,
  rightPx,
  fontSize = 44,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const chunks = useMemo<TimedSubtitleChunk[]>(() => {
    const result: TimedSubtitleChunk[] = [];
    for (const beat of beats) {
      // Show simultaneous beats (e.g. b24a + b24b) only once
      if (beat.simultaneousWith) continue;
      if (beat.startSec === undefined || beat.endSec === undefined) continue;

      const rawText = (textField === 'textVn' ? beat.textVn : beat.textEn) ?? '';
      const textChunks = splitEnglishSubtitleChunks(
        rawText,
        maxCharsPerLine,
        maxLines
      );
      if (textChunks.length === 0) continue;

      const totalChars = textChunks.reduce(
        (sum, c) => sum + c.join(' ').length,
        0
      );
      const duration = Math.max(0.05, beat.endSec - beat.startSec);
      let cursor = beat.startSec;

      for (let i = 0; i < textChunks.length; i++) {
        const chunk = textChunks[i];
        const weight =
          totalChars > 0
            ? chunk.join(' ').length / totalChars
            : 1 / textChunks.length;
        const end =
          i === textChunks.length - 1
            ? beat.endSec
            : cursor + duration * weight;
        result.push({
          lines: chunk,
          startSec: cursor,
          endSec: end,
        });
        cursor = end;
      }
    }

    for (const extra of extraLines) {
      const wrapped = wrapWordsToLines(
        extra.text.trim().split(/\s+/).filter(Boolean),
        maxCharsPerLine
      );
      if (wrapped.length > 0) {
        result.push({
          lines: wrapped.slice(0, maxLines),
          startSec: extra.startSec,
          endSec: extra.endSec,
        });
      }
    }

    return result;
  }, [beats, extraLines, textField, maxCharsPerLine, maxLines]);

  const active = chunks.find(
    (c) => timeSec >= c.startSec && timeSec <= c.endSec
  );
  if (!active) return null;

  // Above the bottom 20% of 1920px (384px) + clear of right 120px Shorts UI (unless overridden)
  const bottomMargin = bottomPx ?? Math.max(Math.ceil(HEIGHT * 0.2) + 16, SHORTS_SAFE_ZONE.bottom);
  const leftMargin = leftPx ?? SHORTS_SAFE_ZONE.left;
  const rightMargin = rightPx ?? Math.max(140, SHORTS_SAFE_ZONE.right);

  return (
    <div
      style={{
        position: 'absolute',
        left: leftMargin,
        right: rightMargin,
        bottom: bottomMargin,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      {active.lines.map((line, idx) => (
        <div
          key={idx}
          style={{
            fontFamily: VIETNAMESE_FONT_FAMILY,
            fontSize,
            fontWeight: 800,
            lineHeight: 1.28,
            color: '#FFFFFF',
            WebkitTextStroke: '3px #141210',
            paintOrder: 'stroke fill',
            textShadow:
              '0 3px 0 #141210, 0 -2px 0 #141210, 2px 0 0 #141210, -2px 0 0 #141210, 0 6px 14px rgba(0, 0, 0, 0.72)',
            letterSpacing: '0.01em',
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};
