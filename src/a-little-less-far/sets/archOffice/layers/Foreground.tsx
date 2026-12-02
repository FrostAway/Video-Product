/**
 * L4 [z 1.4] — ArchOffice foreground occluders per setup: monitorEdge, modelEdge, plantLeaf, doorFrame, stairRail.
 * Same rules as HuyRoom/HuyKitchen: frame edges only, never over a window or face, ≤ 12 % of the frame,
 * 70 % opacity, soft (DepthBlur std 5), faint rim; in Mai's frame-right split half always on the outer (frame-right) edge.
 */
import React from 'react';
import { DepthBlur } from '../../../craft/depth';
import { useCamera } from '../../../core/cameraContext';
import { HEIGHT, WIDTH } from '../../../constants';
import type { ArchOfficeOccluder } from '../cameras';
import { useSid } from '../ids';

const Z = 1.4;
const OPACITY = 0.7;

const Shape: React.FC<{ shape: ArchOfficeOccluder; rim: string }> = ({ shape, rim }) => {
  const H = HEIGHT;
  switch (shape) {
    case 'monitorEdge':
      return (
        <g>
          <rect x={-160} y={H * 0.22} width={220} height={H * 0.68} rx={16} fill="#1E242E" />
          <path d={`M -160 ${H * 0.25} V ${H * 0.88}`} stroke={rim} strokeWidth={4} opacity={0.35} />
        </g>
      );
    case 'modelEdge':
      return (
        <g>
          <path d={`M -260 ${H + 40} L -220 ${H - 190} L 40 ${H - 140} L 60 ${H + 40} Z`} fill="#4E4840" />
          <path d={`M -220 ${H - 190} L 40 ${H - 140}`} stroke={rim} strokeWidth={4} opacity={0.35} />
        </g>
      );
    case 'plantLeaf':
      return (
        <g>
          <path d="M 60 -20 Q -140 120 -180 310 Q -40 280 60 150 Z" fill="#1F3B28" />
          <path d="M 60 120 Q -110 260 -130 420 Q -20 380 60 270 Z" fill="#1A3222" />
          <path d="M -178 308 Q -135 125 56 -16" stroke={rim} strokeWidth={3} fill="none" opacity={0.3} />
        </g>
      );
    case 'doorFrame':
      return (
        <g>
          <rect x={-130} y={-40} width={180} height={H + 80} fill="#22262C" />
          <path d={`M -130 -40 V ${H + 40}`} stroke={rim} strokeWidth={4} opacity={0.35} />
        </g>
      );
    case 'stairRail':
      return (
        <g>
          <path d={`M -280 ${H + 40} L 80 ${H - 260} L 120 ${H - 220} L -240 ${H + 80} Z`} fill="#6A5820" />
          <path d={`M -280 ${H + 40} L 80 ${H - 260}`} stroke={rim} strokeWidth={4} opacity={0.35} />
        </g>
      );
  }
};

export const ArchOfficeForeground: React.FC<{
  shape: ArchOfficeOccluder;
  side: 'frame-left' | 'frame-right';
  base: { x: number; y: number };
  framing?: 'full' | 'half';
  rim?: string;
}> = ({ shape, side, base, framing = 'full', rim = '#FFD6A0' }) => {
  const sid = useSid();
  const cam = useCamera();
  const sx0 = (cam.view.x - cam.x) * cam.zoom + WIDTH / 2;
  const sx1 = sx0 + cam.view.w * cam.zoom;
  // In Mai's frame-right split half, always sit on the outer (frame-right) edge
  const edge = framing === 'half' ? 'frame-right' : side;
  const px = -(cam.x - base.x) * cam.zoom * (Z - 1);
  const py = -(cam.y - base.y) * cam.zoom * (Z - 1);
  const ax = edge === 'frame-left' ? sx0 : sx1;
  // All shapes above are authored to the left of a frame-right anchor; flip when placed frame-left
  const flip = edge === 'frame-left' ? -1 : 1;
  return (
    <g transform={`translate(${cam.x}, ${cam.y}) scale(${1 / cam.zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`} data-part={`l4-${shape}`} pointerEvents="none">
      <DepthBlur id={sid('l4')} std={5} rect={{ x: sx0 - 500, y: -200, w: sx1 - sx0 + 1000, h: HEIGHT + 400 }}>
        <g transform={`translate(${ax + px}, ${py}) scale(${flip}, 1)`} opacity={OPACITY}>
          <Shape shape={shape} rim={rim} />
        </g>
      </DepthBlur>
    </g>
  );
};
