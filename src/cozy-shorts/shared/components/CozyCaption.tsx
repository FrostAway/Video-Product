import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SHORTS_SAFE_ZONE } from '../theme';

export interface CozyCaptionProps {
  /** Primary English caption line. */
  en?: string;
  /** Secondary Vietnamese caption line. */
  vi?: string;
  /** Legacy fallback props (kept compatible with _template). */
  text?: string;
  subtext?: string;
  position?: 'top' | 'center' | 'bottom';
  enterFrame?: number;
  variant?: 'caption' | 'quote' | 'outro';
}

export const CozyCaption: React.FC<CozyCaptionProps> = ({
  en,
  vi,
  text,
  subtext,
  position = 'bottom',
  enterFrame = 0,
  variant = 'caption',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 200 },
  });

  const translateY = interpolate(progress, [0, 1], [20, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  const primaryText = en ?? text ?? '';
  const secondaryText = vi ?? subtext;
  const isOutro = variant === 'outro' || variant === 'quote';

  const justifyContent =
    position === 'top'
      ? 'flex-start'
      : position === 'center'
        ? 'center'
        : 'flex-end';

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        paddingTop: SHORTS_SAFE_ZONE.top,
        paddingBottom: SHORTS_SAFE_ZONE.bottom,
        paddingLeft: SHORTS_SAFE_ZONE.left,
        paddingRight: SHORTS_SAFE_ZONE.right,
        display: 'flex',
        flexDirection: 'column',
        justifyContent,
        alignItems: 'center',
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY.toFixed(2)}px)`,
          backgroundColor: 'rgba(35, 28, 24, 0.35)',
          backdropFilter: 'blur(8px)',
          borderRadius: 24,
          padding: isOutro ? '28px 38px' : '20px 30px',
          border: '1px solid rgba(255, 248, 240, 0.14)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.28)',
          maxWidth: '100%',
          textAlign: 'center',
          fontFamily:
            "'Nunito', 'Quicksand', 'Segoe UI', system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            color: '#FFF8F0',
            fontSize: isOutro ? 56 : 46,
            fontWeight: 600,
            lineHeight: 1.28,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.45)',
          }}
        >
          {primaryText}
        </div>
        {secondaryText ? (
          <div
            style={{
              marginTop: 8,
              color: 'rgba(255, 248, 240, 0.82)',
              fontSize: isOutro ? 38 : 34,
              fontWeight: 500,
              lineHeight: 1.3,
              textShadow: '0 1px 6px rgba(0, 0, 0, 0.35)',
            }}
          >
            {secondaryText}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
