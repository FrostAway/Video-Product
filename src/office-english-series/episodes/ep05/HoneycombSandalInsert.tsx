import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { secondsToFrames } from '../../config';

const STROKE = '#1E293B';

/**
 * Tier 3 Close-Up Insert for VO_05 ("...and rubber sandals?!"):
 * Full-bleed raster artwork with snappy 1.06 -> 1.14 punch-in zoom,
 * upward framing above the bottom subtitle safe zone, and animated vector glints.
 */
export const HoneycombSandalInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const startFrame = secondsToFrames(36.75, fps);
  const endFrame = secondsToFrames(39.2, fps);

  const zoomScale = interpolate(frame, [startFrame, endFrame], [1.06, 1.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const glints = [
    { x: 315, y: 740, size: 28, phase: 0, fill: '#FEF08A' },
    { x: 755, y: 690, size: 24, phase: 1.6, fill: '#FFFFFF' },
    { x: 540, y: 920, size: 20, phase: 3.1, fill: '#FEF08A' },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#DDE3EA' }}>
      <Img
        src={staticFile('office-english/images/ep05_dave_sandals_closeup.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 38%',
          transformOrigin: '50% 42%',
          transform: `translateY(-48px) scale(${zoomScale})`,
        }}
      />

      {/* Subtle 2D Cartoon Sparkle Glints near the Yellow Sandals */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {glints.map((g, idx) => {
          const pulse = 0.6 + 0.4 * Math.sin(frame * 0.35 + g.phase);
          const s = g.size * (0.75 + 0.35 * Math.sin(frame * 0.35 + g.phase));
          return (
            <g
              key={idx}
              transform={`translate(${g.x}, ${g.y})`}
              opacity={pulse}
            >
              <path
                d={`M 0 ${-s} Q 0 0, ${s} 0 Q 0 0, 0 ${s} Q 0 0, ${-s} 0 Q 0 0, 0 ${-s} Z`}
                fill={g.fill}
                stroke={STROKE}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
