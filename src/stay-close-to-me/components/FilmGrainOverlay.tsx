import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

/**
 * Global SVG feTurbulence film grain overlay (opacity 0.04) + subtle vignette.
 */
export const FilmGrainOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  // Step grain seed every 2 frames for subtle analog film texture
  const seed = Math.floor(frame / 2) % 120;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 9999 }}>
      {/* SVG feTurbulence film grain */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.04,
          mixBlendMode: 'overlay',
        }}
      >
        <defs>
          <filter id="stay-close-to-me-film-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves={3}
              seed={seed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect
          width="1920"
          height="1080"
          filter="url(#stay-close-to-me-film-grain)"
        />
      </svg>

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
