import React from 'react';
import { loadFont } from '@remotion/google-fonts/BeVietnamPro';
import { DEFAULT_FONT_FAMILY, SHORTS_SAFE_ZONE } from '../series.config';

const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

export const VIETNAMESE_FONT_FAMILY =
  fontFamily || `'${DEFAULT_FONT_FAMILY}', system-ui, -apple-system, sans-serif`;

export interface SubtitleProps {
  /** Vietnamese subtitle line to display. Renders nothing when empty/null. */
  text?: string | null;
  /** Optional translation shown below the Vietnamese line. */
  translation?: string;
  /** Optional speaker display name shown as a pill above the line. */
  speakerName?: string;
  /** Accent color for the speaker pill (defaults to warm iced-tea gold). */
  accentColor?: string;
}

/**
 * Vietnamese subtitle overlay for Quán Trà Đá YouTube Shorts (1080x1920).
 * Anchored inside `SHORTS_SAFE_ZONE` to avoid Shorts native UI overlap.
 */
export const Subtitle: React.FC<SubtitleProps> = ({
  text,
  translation,
  speakerName,
  accentColor = '#FACC15',
}) => {
  if (!text || !text.trim()) {
    return null;
  }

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
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {speakerName && (
        <div
          style={{
            padding: '6px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontFamily: VIETNAMESE_FONT_FAMILY,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.03em',
          }}
        >
          {speakerName}
        </div>
      )}

      <div
        style={{
          width: '100%',
          padding: '18px 24px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          border: '1.5px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        }}
      >
        <span
          style={{
            fontFamily: VIETNAMESE_FONT_FAMILY,
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1.35,
            color: '#FFFFFF',
            textShadow: '0 2px 6px rgba(0, 0, 0, 0.85)',
          }}
        >
          {text}
        </span>
        {translation && (
          <div
            style={{
              marginTop: 6,
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.3,
              color: '#F2F2F2',
            }}
          >
            {translation}
          </div>
        )}
      </div>
    </div>
  );
};
