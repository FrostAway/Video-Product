import React from 'react';
import { SHORTS_SAFE_ZONE } from '../config';

export interface EpisodeBadgeProps {
  /** Episode number formatted as two digits (e.g. 1 -> "EP 01"). */
  episodeNumber: number;
  /** Series label displayed after the bullet (default: "OFFICE ENGLISH"). */
  seriesLabel?: string;
}

/**
 * Minimal top-left floating pill badge (`EP 01 • OFFICE ENGLISH`),
 * safe-zone aware for YouTube Shorts.
 */
export const EpisodeBadge: React.FC<EpisodeBadgeProps> = ({
  episodeNumber,
  seriesLabel = 'OFFICE ENGLISH',
}) => {
  const padded = String(Math.max(1, episodeNumber)).padStart(2, '0');

  return (
    <div
      style={{
        position: 'absolute',
        top: SHORTS_SAFE_ZONE.top,
        left: SHORTS_SAFE_ZONE.left,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 20px',
        borderRadius: 999,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        border: '2px solid rgba(255, 255, 255, 0.18)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 999,
          backgroundColor: '#FACC15',
          display: 'inline-block',
        }}
      />
      <span
        style={{
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: '0.08em',
          color: '#F8FAFC',
          textTransform: 'uppercase',
        }}
      >
        EP {padded} • {seriesLabel}
      </span>
    </div>
  );
};
