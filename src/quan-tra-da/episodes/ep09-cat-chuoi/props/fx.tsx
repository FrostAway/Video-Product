import React from 'react';
import { clamp01, lerp } from './math';

type Point = { x: number; y: number };

/** S13–S14: soft halo behind Hùng, two stacked translucent layers (no blur). `opacity` fades it out. */
export const Halo: React.FC<{ x: number; y: number; opacity?: number }> = ({ x, y, opacity = 1 }) => (
  <g data-fx="halo" opacity={clamp01(opacity)} fill="#FFF3C4">
    <ellipse cx={x} cy={y} rx={132} ry={172} opacity={0.26} />
    <ellipse cx={x} cy={y} rx={104} ry={142} opacity={0.26} />
  </g>
);

/** S13: three ice cubes jump 10 px out of the glasses at the table slam. */
export const IceBounce: React.FC<{ glasses: readonly Point[]; progress: number }> = ({ glasses, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const lift = Math.sin(progress * Math.PI) * 10;
  const cubes = [
    { glass: 0, dx: -8, rot: -20 },
    { glass: 0, dx: 9, rot: 25 },
    { glass: glasses.length - 1, dx: 1, rot: 12 },
  ];
  return (
    <g data-fx="ice-bounce">
      {cubes.map((c, i) => (
        <rect
          key={i}
          x={-6.5}
          y={-6.5}
          width={13}
          height={13}
          rx={3}
          transform={`translate(${glasses[c.glass].x + c.dx} ${glasses[c.glass].y - 54 - lift - (i % 2) * 4}) rotate(${c.rot * progress * 2})`}
          fill="#EAF6FB"
          stroke="#5E7F90"
          strokeWidth={2}
        />
      ))}
    </g>
  );
};

/** S11: three grey dust dots floating up from the palm, fading over 0.4 s. */
export const DustDots: React.FC<Point & { progress: number }> = ({ x, y, progress }) =>
  progress > 0 && progress < 1 ? (
    <g data-fx="dust-dots" fill="#B8B8B8" opacity={1 - progress}>
      {[-13, 1, 14].map((dx, i) => (
        <circle key={dx} cx={x + dx * (1 + progress)} cy={y - 10 - progress * (34 + i * 9)} r={6 - i} />
      ))}
    </g>
  ) : null;

/**
 * White fading stroke through recent hand positions (oldest first): Lực's circle in the air (S-circle)
 * and the S30 chop slash. `opacity` is the head opacity, the tail fades to nothing.
 */
export const MotionTrail: React.FC<{ points: readonly Point[]; width: number; opacity: number }> = ({
  points,
  width,
  opacity,
}) => (
  <g data-fx="motion-trail" stroke="#FFFFFF" strokeLinecap="round" fill="none">
    {points.slice(1).map((p, i) => {
      const t = (i + 1) / (points.length - 1);
      return (
        <path
          key={i}
          d={`M ${points[i].x} ${points[i].y} L ${p.x} ${p.y}`}
          strokeWidth={lerp(2, width, t)}
          opacity={opacity * t}
        />
      );
    })}
  </g>
);

/** Banyan leaf (lá bàng); `flip` squashes it across its stem to show it turning over. */
const Leaf: React.FC<Point & { rotation: number; flip: number; fill: string; scale: number }> = ({
  x,
  y,
  rotation,
  flip,
  fill,
  scale,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale} ${scale * (0.25 + 0.75 * Math.abs(flip))})`}>
    <path
      d="M -44 0 C -30 -14, -6 -34, 26 -30 C 46 -26, 52 -8, 52 0 C 52 8, 46 26, 26 30 C -6 34, -30 14, -44 0 Z"
      fill={fill}
      stroke="#1E1A18"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path
      d="M -58 0 L 40 0 M -14 0 L 6 -19 M -14 0 L 6 19 M 10 0 L 30 -18 M 10 0 L 30 18"
      fill="none"
      stroke="#1E1A18"
      strokeWidth={2}
      strokeLinecap="round"
      opacity={0.55}
    />
  </g>
);

/**
 * `green` (scene 1): three leaves blowing from SCREEN-RIGHT to SCREEN-LEFT.
 * `orange` (scene 2): two leaves falling diagonally. `progress` 0..1.
 */
export const BanyanLeaves: React.FC<{ variant: 'green' | 'orange'; progress: number }> = ({ variant, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const green = variant === 'green';
  const leaves = green
    ? [
        { from: { x: 1140, y: 520 }, to: { x: -90, y: 700 }, delay: 0, fill: '#4F8A3A', scale: 1 },
        { from: { x: 1180, y: 760 }, to: { x: -80, y: 860 }, delay: 0.14, fill: '#6FAE4F', scale: 0.8 },
        { from: { x: 1120, y: 360 }, to: { x: -100, y: 640 }, delay: 0.26, fill: '#6FAE4F', scale: 0.9 },
      ]
    : [
        { from: { x: 820, y: 250 }, to: { x: 420, y: 1180 }, delay: 0, fill: '#D9643A', scale: 0.95 },
        { from: { x: 560, y: 160 }, to: { x: 200, y: 1010 }, delay: 0.18, fill: '#D9643A', scale: 0.75 },
      ];
  return (
    <g data-fx="banyan-leaves">
      {leaves.map((l, i) => {
        const t = clamp01((progress - l.delay) / (1 - l.delay));
        if (t <= 0) return null;
        return (
          <Leaf
            key={i}
            x={lerp(l.from.x, l.to.x, t)}
            y={lerp(l.from.y, l.to.y, t) + Math.sin(t * 9 + i * 2) * 36}
            rotation={t * (green ? -340 : 150) + i * 50}
            flip={Math.cos(t * 13 + i)}
            fill={l.fill}
            scale={l.scale}
          />
        );
      })}
    </g>
  );
};
