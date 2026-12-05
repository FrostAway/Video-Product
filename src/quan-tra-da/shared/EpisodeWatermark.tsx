import React from 'react';
import { AbsoluteFill } from 'remotion';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

export const EpisodeWatermark: React.FC<{ topPercent?: number }> = ({ topPercent = 40 }) => (
  <AbsoluteFill
    style={{
      alignItems: 'center',
      justifyContent: 'center',
      transform: topPercent === 50 ? undefined : `translateY(${topPercent - 50}%)`,
      pointerEvents: 'none',
      color: '#FFFFFF',
      fontFamily: VIETNAMESE_FONT_FAMILY,
      fontSize: 40,
      fontWeight: 700,
      lineHeight: 1,
      opacity: 0.3,
      textShadow: '0 1px 4px #000000',
    }}
  >
    @peacebongda
  </AbsoluteFill>
);
