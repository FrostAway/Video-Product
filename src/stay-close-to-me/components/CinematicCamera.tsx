import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface CinematicCameraProps {
  children: React.ReactNode;
  /** Multiplier for handheld motion amplitude (default: 1) */
  intensity?: number;
}

/**
 * Wraps a scene with subtle handheld camera micro-motion:
 * 1-2px X/Y drift and ~0.2deg rotation driven by layered Math.sin waves.
 */
export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  children,
  intensity = 1,
}) => {
  const frame = useCurrentFrame();

  const translateX =
    (Math.sin(frame * 0.037) * 1.3 + Math.sin(frame * 0.091) * 0.5) * intensity;
  const translateY =
    (Math.sin(frame * 0.043 + 1.2) * 1.1 + Math.sin(frame * 0.079 + 0.5) * 0.4) *
    intensity;
  const rotateDeg =
    (Math.sin(frame * 0.029 + 2.1) * 0.16 + Math.sin(frame * 0.067) * 0.04) *
    intensity;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `scale(1.006) translate3d(${translateX.toFixed(3)}px, ${translateY.toFixed(3)}px, 0) rotate(${rotateDeg.toFixed(4)}deg)`,
          transformOrigin: 'center center',
          willChange: 'transform',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
