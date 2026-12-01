import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface CozySceneProps {
  from?: number;
  durationInFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  name?: string;
  children: React.ReactNode;
}

const CozySceneInner: React.FC<{
  fadeInFrames: number;
  fadeOutFrames: number;
  children: React.ReactNode;
}> = ({ fadeInFrames, fadeOutFrames, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const fadeOut =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
          [1, 0],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        )
      : 1;

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      {children}
    </AbsoluteFill>
  );
};

export const CozyScene: React.FC<CozySceneProps> = ({
  from = 0,
  durationInFrames,
  fadeInFrames = 15,
  fadeOutFrames = 15,
  name,
  children,
}) => {
  return (
    <Sequence from={from} durationInFrames={durationInFrames} name={name}>
      <CozySceneInner
        fadeInFrames={fadeInFrames}
        fadeOutFrames={fadeOutFrames}
      >
        {children}
      </CozySceneInner>
    </Sequence>
  );
};
