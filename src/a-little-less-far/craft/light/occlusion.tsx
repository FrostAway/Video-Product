/**
 * craft/light/occlusion — VALUE STRUCTURE. Every set needs true darks: soft ambient-occlusion gradients
 * where surfaces meet (wall corners, the wall/floor junction, the ceiling line), under furniture and
 * behind objects that touch a wall. All multiply-blended, no blur.
 * Night sets should reach near-black accents (#0B0F1C range) in the deepest corners.
 */
import React from 'react';

/**
 * A soft dark band along an edge (x1,y1)→(x2,y2), fading over `width` px toward the side given by `toward`
 * (+1 = left-hand normal of the edge direction, −1 = right-hand normal).
 */
export const EdgeOcclusion: React.FC<{ id: string; x1: number; y1: number; x2: number; y2: number; width: number; toward?: 1 | -1; opacity?: number; color?: string }> = ({ id, x1, y1, x2, y2, width, toward = 1, opacity = 0.55, color = '#0B0F1C' }) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1e-3, Math.hypot(dx, dy));
  const nx = (dy / len) * toward;
  const ny = (-dx / len) * toward;
  const gid = `allf-edgeao-${id}`;
  const pts = `${x1},${y1} ${x2},${y2} ${x2 + nx * width},${y2 + ny * width} ${x1 + nx * width},${y1 + ny * width}`;
  return (
    <g style={{ mixBlendMode: 'multiply' }} pointerEvents="none" data-part="edge-occlusion">
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x1 + nx * width} y2={y1 + ny * width}>
          <stop offset={0} stopColor={color} stopOpacity={opacity} />
          <stop offset={0.35} stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={pts} fill={`url(#${gid})`} />
    </g>
  );
};

/** Soft dark halo behind / under an object that touches a surface (a rect with a radial falloff). */
export const ObjectOcclusion: React.FC<{ id: string; x: number; y: number; w: number; h: number; spread?: number; opacity?: number; color?: string }> = ({ id, x, y, w, h, spread = 30, opacity = 0.5, color = '#0B0F1C' }) => {
  const gid = `allf-objao-${id}`;
  return (
    <g style={{ mixBlendMode: 'multiply' }} pointerEvents="none" data-part="object-occlusion">
      <defs>
        <radialGradient id={gid}>
          <stop offset={0} stopColor={color} stopOpacity={opacity} />
          <stop offset={0.6} stopColor={color} stopOpacity={opacity * 0.6} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2 + spread} ry={h / 2 + spread} fill={`url(#${gid})`} />
    </g>
  );
};
