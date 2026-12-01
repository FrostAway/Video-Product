import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneItem, ShotItem } from '../timeline';

interface ShotPlaceholderProps {
  shot: ShotItem;
  palette: SceneItem['palette'];
  sceneTitle?: string;
}

const isLightHex = (hex: string): boolean => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
};

const formatTimecode = (frame: number, fps: number): string => {
  const totalSeconds = frame / fps;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const remFrames = frame % fps;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(remFrames).padStart(2, '0')}`;
};

/**
 * Temporary debug view for verifying shot timing, SVG rig angle, lip-sync mode,
 * and lyrics before mounting Character Kit SVG rigs.
 */
export const ShotPlaceholder: React.FC<ShotPlaceholderProps> = ({
  shot,
  palette,
  sceneTitle,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = Math.min(
    1,
    Math.max(0, (localFrame + 1) / Math.max(1, shot.durationInFrames))
  );
  const globalFrame = shot.from + localFrame;
  const lightBg = isLightHex(palette.bg);
  const textColor = lightBg ? '#1F1A17' : '#F8FAFC';
  const mutedText = lightBg ? 'rgba(31, 26, 23, 0.72)' : 'rgba(248, 250, 252, 0.72)';
  const cardBg = lightBg ? 'rgba(255, 255, 255, 0.72)' : 'rgba(10, 15, 28, 0.72)';
  const cardBorder = lightBg ? 'rgba(92, 58, 33, 0.28)' : 'rgba(255, 255, 255, 0.16)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        color: textColor,
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
        padding: 72,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Subtle framing guide */}
      <div
        style={{
          position: 'absolute',
          inset: 40,
          border: `2px dashed ${palette.lineart}`,
          borderRadius: 20,
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      {/* Top Metadata Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 24,
          zIndex: 1,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sceneTitle ? (
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: palette.accent,
              }}
            >
              {sceneTitle}
            </div>
          ) : null}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                backgroundColor: palette.accent,
                color: '#0B0F17',
                fontWeight: 800,
                fontSize: 32,
                padding: '8px 20px',
                borderRadius: 12,
              }}
            >
              SHOT {shot.id}
            </span>
            <span
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                padding: '10px 20px',
                borderRadius: 12,
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              {shot.framing}
            </span>
          </div>
        </div>

        {/* Rig Angle & Lip-Sync Badges */}
        <div style={{ display: 'flex', gap: 16 }}>
          <div
            style={{
              backgroundColor: cardBg,
              border: `2px solid ${palette.accent}`,
              borderRadius: 14,
              padding: '12px 22px',
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: 15, color: mutedText, letterSpacing: '0.08em' }}>
              SVG RIG ANGLE
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, color: palette.accent }}>
              {shot.rigAngle}
            </div>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${cardBorder}`,
              borderRadius: 14,
              padding: '12px 22px',
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: 15, color: mutedText, letterSpacing: '0.08em' }}>
              LIP-SYNC MODE
            </div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>{shot.lipSync}</div>
          </div>
        </div>
      </div>

      {/* Center Stage: Lyrics & Visual Note */}
      <div
        style={{
          margin: 'auto 0',
          padding: '44px 56px',
          backgroundColor: cardBg,
          border: `1px solid ${cardBorder}`,
          borderRadius: 24,
          backdropFilter: 'blur(8px)',
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: palette.accent,
            marginBottom: 14,
            textTransform: 'uppercase',
          }}
        >
          Lyrics
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.25,
            marginBottom: 28,
          }}
        >
          {shot.lyric}
        </div>
        <div
          style={{
            fontSize: 24,
            lineHeight: 1.45,
            color: mutedText,
            borderTop: `1px solid ${cardBorder}`,
            paddingTop: 20,
          }}
        >
          <strong style={{ color: textColor }}>Visual Note: </strong>
          {shot.visualNote}
        </div>
      </div>

      {/* Bottom Timing & Frame Progress Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, zIndex: 1 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 22,
            fontVariantNumeric: 'tabular-nums',
            color: mutedText,
          }}
        >
          <span>
            Shot Frame:{' '}
            <strong style={{ color: textColor }}>
              {localFrame + 1} / {shot.durationInFrames}
            </strong>
          </span>
          <span>
            MV Frame: <strong style={{ color: textColor }}>{globalFrame}</strong> (
            {formatTimecode(globalFrame, fps)})
          </span>
        </div>

        <div
          style={{
            width: '100%',
            height: 16,
            backgroundColor: cardBg,
            borderRadius: 999,
            overflow: 'hidden',
            border: `1px solid ${cardBorder}`,
          }}
        >
          <div
            style={{
              width: `${(progress * 100).toFixed(2)}%`,
              height: '100%',
              backgroundColor: palette.accent,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
