import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { FPS, SUBTITLE_PATH } from '../constants';

export interface SrtCue {
  index: number;
  startFrame: number;
  endFrame: number;
  text: string;
}

const TIMESTAMP_REGEX =
  /(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})/;

function timestampToFrames(
  hours: string,
  minutes: string,
  seconds: string,
  millis: string
): number {
  const totalSeconds =
    Number(hours) * 3600 +
    Number(minutes) * 60 +
    Number(seconds) +
    Number(millis) / 1000;
  return Math.round(totalSeconds * FPS);
}

export function parseSrt(raw: string): SrtCue[] {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const blocks = normalized.split(/\n{2,}/);
  const cues: SrtCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trimEnd())
      .filter((line) => line.length > 0);

    if (lines.length < 2) {
      continue;
    }

    let timeLineIdx = 0;
    let index = cues.length + 1;

    if (/^\d+$/.test(lines[0].trim())) {
      index = Number(lines[0].trim());
      timeLineIdx = 1;
    }

    const timeLine = lines[timeLineIdx];
    if (!timeLine) {
      continue;
    }

    const match = TIMESTAMP_REGEX.exec(timeLine);
    if (!match) {
      continue;
    }

    const startFrame = timestampToFrames(match[1], match[2], match[3], match[4]);
    const endFrame = timestampToFrames(match[5], match[6], match[7], match[8]);
    const text = lines.slice(timeLineIdx + 1).join('\n').trim();

    if (text.length > 0 && endFrame > startFrame) {
      cues.push({ index, startFrame, endFrame, text });
    }
  }

  return cues;
}

const FADE_FRAMES = 4;

export const SubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const [cues, setCues] = useState<SrtCue[]>([]);
  const [handle] = useState(() => delayRender('Loading SRT subtitles'));

  useEffect(() => {
    let cancelled = false;

    const loadSubtitles = async () => {
      try {
        const response = await fetch(staticFile(SUBTITLE_PATH));
        if (!response.ok) {
          if (!cancelled) {
            setCues([]);
          }
          return;
        }
        const text = await response.text();
        if (!cancelled) {
          setCues(parseSrt(text));
        }
      } catch {
        if (!cancelled) {
          setCues([]);
        }
      } finally {
        continueRender(handle);
      }
    };

    void loadSubtitles();

    return () => {
      cancelled = true;
    };
  }, [handle]);

  const activeCue = cues.find(
    (cue) => frame >= cue.startFrame && frame < cue.endFrame
  );

  if (!activeCue) {
    return null;
  }

  const fadeInEnd = Math.min(
    activeCue.startFrame + FADE_FRAMES,
    activeCue.endFrame
  );
  const fadeOutStart = Math.max(
    activeCue.endFrame - FADE_FRAMES,
    activeCue.startFrame
  );

  const opacity =
    fadeInEnd >= fadeOutStart
      ? interpolate(
          frame,
          [activeCue.startFrame, (activeCue.startFrame + activeCue.endFrame) / 2, activeCue.endFrame],
          [0, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : interpolate(
          frame,
          [activeCue.startFrame, fadeInEnd, fadeOutStart, activeCue.endFrame],
          [0, 1, 1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 64,
        paddingLeft: 96,
        paddingRight: 96,
      }}
    >
      <div
        style={{
          opacity,
          color: '#FFFFFF',
          fontFamily:
            '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
          fontWeight: 300,
          fontSize: 40,
          lineHeight: 1.4,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          letterSpacing: '0.02em',
          textShadow:
            '0 2px 10px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.45)',
          maxWidth: 1400,
        }}
      >
        {activeCue.text}
      </div>
    </AbsoluteFill>
  );
};
