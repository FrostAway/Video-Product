import React from 'react';
import { AbsoluteFill } from 'remotion';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

export const EpisodeWatermark: React.FC = () => (
  <AbsoluteFill
    style={{
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
      color: '#FFFFFF',
      fontFamily: VIETNAMESE_FONT_FAMILY,
      fontSize: 40,
      fontWeight: 700,
      lineHeight: 1,
      opacity: 0.35,
      textShadow: '0 1px 4px #000000',
    }}
  >
    @peacebongda
  </AbsoluteFill>
);
