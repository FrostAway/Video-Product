import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export type DialoguePosition =
  | 'top-center'
  | 'top-left'
  | 'top-right'
  | 'center';

export interface DialogueOverlayProps {
  speaker: 'A' | 'B';
  text: string;
  /** Local frame inside the active <Sequence> when the line begins */
  startFrame: number;
  durationInFrames: number;
  position?: DialoguePosition;
}

const SPEAKER_COLOR: Record<'A' | 'B', string> = {
  A: '#F8FAFC',
  B: '#FDE2E4',
};

/**
 * Minimalist indie-film narrative dialogue overlay placed in the upper safe zone
 * or center negative space so it never collides with bottom lyric subtitles.
 */
export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({
  speaker,
  text,
  startFrame,
  durationInFrames,
  position = 'top-center',
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;

  if (localFrame < 0 || localFrame >= durationInFrames || durationInFrames <= 0) {
    return null;
  }

  const fadeDur = Math.min(15, Math.max(1, Math.floor(durationInFrames / 3)));
  const fadeOutStart = Math.max(fadeDur, durationInFrames - fadeDur);

  const opacity = interpolate(
    localFrame,
    [0, fadeDur, fadeOutStart, durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const translateY = interpolate(
    localFrame,
    [0, fadeDur, fadeOutStart, durationInFrames],
    [8, 0, 0, -4],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const color = SPEAKER_COLOR[speaker];

  const positionStyle: React.CSSProperties =
    position === 'top-left'
      ? {
          top: '22%',
          left: '14%',
          maxWidth: '38%',
          textAlign: 'left',
          alignItems: 'flex-start',
        }
      : position === 'top-right'
        ? {
            top: '22%',
            right: '14%',
            maxWidth: '38%',
            textAlign: 'right',
            alignItems: 'flex-end',
          }
        : {
            top: '22%',
            left: 0,
            right: 0,
            textAlign: 'center',
            alignItems: 'center',
          };

  const isCentered = position === 'center' || position === 'top-center';

  return (
    <div
      style={{
        position: 'absolute',
        zIndex: 50,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        opacity,
        transform: `translateY(${translateY.toFixed(2)}px)`,
        ...positionStyle,
      }}
    >
      <div
        style={{
          maxWidth: isCentered ? '55%' : '100%',
          margin: isCentered ? '0 auto' : undefined,
          background: 'rgba(6, 10, 18, 0.48)',
          backdropFilter: 'blur(6px)',
          padding: '14px 28px',
          borderRadius: 14,
          fontFamily:
            'Georgia, "Times New Roman", "Segoe UI", system-ui, sans-serif',
          fontSize: 44,
          fontWeight: 500,
          fontStyle: 'italic',
          letterSpacing: '0.025em',
          lineHeight: 1.35,
          color,
          textShadow: '0 3px 16px rgba(0, 0, 0, 0.9)',
        }}
      >
        {text}
      </div>
    </div>
  );
};
