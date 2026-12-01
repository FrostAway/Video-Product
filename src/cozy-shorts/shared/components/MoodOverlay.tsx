import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from 'remotion';
import { COZY_PALETTES } from '../theme';

export interface MoodOverlayProps {
  startFrame?: number;
  endFrame?: number;
  fromColor?: string;
  toColor?: string;
  lampGlowOpacity?: number;
}

export const MoodOverlay: React.FC<MoodOverlayProps> = ({
  startFrame = 60,
  endFrame = 210,
  fromColor = COZY_PALETTES.eveningTired.coolTint,
  toColor = COZY_PALETTES.warmHealing.goldenTint,
  lampGlowOpacity = 0.45,
}) => {
  const frame = useCurrentFrame();

  const tintColor = interpolateColors(
    frame,
    [startFrame, endFrame],
    [fromColor, toColor]
  );

  const warmthProgress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ backgroundColor: tintColor }} />
      <AbsoluteFill
        style={{
          opacity: warmthProgress * lampGlowOpacity,
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 183, 3, 0.55) 0%, rgba(244, 162, 97, 0.18) 45%, rgba(0, 0, 0, 0) 78%)',
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};
