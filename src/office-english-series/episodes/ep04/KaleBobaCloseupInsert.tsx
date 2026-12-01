import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { secondsToFrames } from '../../config';

/**
 * Tier 3 Close-up Insert for VO_10 Chunk 2 ("Is this... kale and celery boba?!"):
 * Full-bleed raster artwork with 1.08 -> 1.14 cinematic push-in and high-frequency
 * nervous tremble centered on the cup label.
 */
export const KaleBobaCloseupInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const startFrame = secondsToFrames(50.45, fps);
  const endFrame = secondsToFrames(53.23, fps);

  const pushScale = interpolate(frame, [startFrame, endFrame], [1.08, 1.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const trembleX = Math.sin(frame * 2.5) * 4;
  const trembleY = Math.cos(frame * 2.9) * 2;
  const trembleRot = Math.sin(frame * 2.1) * 0.8;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#E2E8F0' }}>
      <Img
        src={staticFile('office-english/images/ep04_kale_boba_closeup.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transformOrigin: '50% 45%',
          transform: `translate(${trembleX}px, ${trembleY}px) scale(${pushScale}) rotate(${trembleRot}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};
