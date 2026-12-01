import React from 'react';
import { useCurrentFrame } from 'remotion';

export interface FloatingPropProps {
  /** Vertical bobbing amplitude in px (default 10). */
  amplitudeY?: number;
  /** Horizontal sway amplitude in px (default 0). */
  amplitudeX?: number;
  /** Oscillation speed in radians per frame (default 0.05). */
  speed?: number;
  /** Phase offset in radians for staggering multiple props. */
  phase?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const FloatingProp: React.FC<FloatingPropProps> = ({
  amplitudeY = 10,
  amplitudeX = 0,
  speed = 0.05,
  phase = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const offsetY = Math.sin(frame * speed + phase) * amplitudeY;
  const offsetX = Math.cos(frame * speed * 0.7 + phase) * amplitudeX;

  return (
    <div
      style={{
        ...style,
        transform: `translate(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px)`,
      }}
    >
      {children}
    </div>
  );
};
