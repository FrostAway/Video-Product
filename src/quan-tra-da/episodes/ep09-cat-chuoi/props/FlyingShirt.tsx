import React from 'react';
import { clamp01, lerp, OUTLINE } from './math';

/**
 * The red shirt with white sleeves, puffed by the wind. World coordinates:
 * starts at (x, y) = the poof centre and leaves past the top frame edge; `progress` 0..1 spans 1.6 s.
 */
export const FlyingShirt: React.FC<{ x: number; y: number; progress: number }> = ({ x, y, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const p = clamp01(progress);
  // Fast launch, slow-mo float through the middle, then out of frame.
  const eased = p < 0.5 ? 0.5 * Math.pow(p * 2, 0.6) : 0.5 + 0.5 * Math.pow((p - 0.5) * 2, 1.5);
  const px = x + Math.sin(p * Math.PI * 1.5) * 34;
  const py = lerp(y, -170, eased);
  const flap = Math.sin(p * 30) * 6;
  return (
    <g data-prop="flying-shirt" transform={`translate(${px} ${py}) rotate(${20 * p}) scale(1.35)`}>
      <g stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round">
        <path d={`M -34 -38 L -70 ${-18 + flap} L -58 ${6 + flap} L -34 -8 Z`} fill="#F3EFE6" />
        <path d={`M 34 -38 L 70 ${-22 - flap} L 60 ${4 - flap} L 34 -8 Z`} fill="#F3EFE6" />
        <path
          d={`M -34 -40 Q -12 -48 -10 -40 Q 0 -30 10 -40 Q 14 -48 34 -40
              Q 48 -4 ${40 + flap} 44 Q 0 62 ${-40 + flap} 44 Q -48 -4 -34 -40 Z`}
          fill="#D94B3D"
        />
      </g>
      <path d="M -18 -8 Q -26 16 -18 36 M 18 -8 Q 28 16 18 36" fill="none" stroke="#A8362B" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
