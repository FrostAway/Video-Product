/**
 * L5 [z 1.4] — foreground occluders, per camera setup: pothos leaves, bed post, chair back, door-frame edge.
 * They live in SCREEN space (so the same piece frames a full-width shot and Huy's 960-wide split half:
 * 'frame-right' hugs the right edge of whatever this camera shows), with parallax z 1.4 relative to the
 * setup's base camera when the camera moves. Out of focus: one DepthBlur (std 6), soft on all sides.
 */
import React from 'react';
import { DepthBlur } from '../../../craft/depth';
import { useCamera } from '../../../core/cameraContext';
import { HEIGHT, WIDTH } from '../../../constants';
import { useSid } from '../ids';
import type { HuyRoomOccluder } from '../cameras';

const Z = 1.4;
const DARK = '#0B0D16';

const Shape: React.FC<{ shape: HuyRoomOccluder; rim: string; h: number }> = ({ shape, rim, h }) => {
  switch (shape) {
    case 'pothosLeaves':
      // a trailing stem of big heart leaves hanging into the top corner
      return (
        <g>
          <path d={`M 40 -40 Q 70 ${h * 0.2} 30 ${h * 0.42}`} stroke={DARK} strokeWidth={10} fill="none" />
          {[
            [10, 40, 110, -30],
            [80, 150, 130, 25],
            [-10, 250, 120, -40],
            [70, 360, 105, 15],
          ].map(([x, y, r, a], i) => (
            <path key={i} d={`M 0 0 C ${r * 0.9} ${-r * 0.5} ${r * 0.9} ${r * 0.9} 0 ${r * 1.4} C ${-r * 0.9} ${r * 0.9} ${-r * 0.9} ${-r * 0.5} 0 0 Z`} transform={`translate(${x}, ${y}) rotate(${a})`} fill={DARK} stroke={rim} strokeWidth={3} strokeOpacity={0.25} />
          ))}
        </g>
      );
    case 'bedPost':
      return (
        <g>
          <rect x={-60} y={h * 0.32} width={120} height={h} rx={20} fill={DARK} />
          <ellipse cx={0} cy={h * 0.32} rx={78} ry={30} fill={DARK} />
          <circle cx={0} cy={h * 0.32 - 62} r={52} fill={DARK} />
          <path d={`M 58 ${h * 0.34} V ${h}`} stroke={rim} strokeWidth={4} opacity={0.22} />
        </g>
      );
    case 'chairBack':
      return (
        <g>
          <path d={`M -60 ${h * 0.5} Q -60 ${h * 0.44} 0 ${h * 0.43} L 230 ${h * 0.42} Q 280 ${h * 0.42} 280 ${h * 0.47} L 278 ${h * 0.53} Q 276 ${h * 0.56} 240 ${h * 0.56} L 40 ${h * 0.57} L 40 ${h + 40} L -60 ${h + 40} Z`} fill={DARK} />
          <path d={`M 200 ${h * 0.56} L 262 ${h * 0.56} L 270 ${h + 40} L 208 ${h + 40} Z`} fill={DARK} />
          <path d={`M -40 ${h * 0.45} Q 0 ${h * 0.42} 230 ${h * 0.415}`} stroke={rim} strokeWidth={5} fill="none" opacity={0.3} />
        </g>
      );
    case 'doorFrame':
      return (
        <g>
          <rect x={-70} y={-60} width={150} height={h + 120} fill={DARK} />
          <path d={`M 66 -60 V ${h + 60}`} stroke={rim} strokeWidth={4} opacity={0.2} />
          <path d={`M 40 -60 V ${h + 60}`} stroke="#1A1C28" strokeWidth={6} />
        </g>
      );
  }
};

export const ForegroundL5: React.FC<{ shape: HuyRoomOccluder; side: 'frame-left' | 'frame-right'; base: { x: number; y: number }; rim?: string }> = ({ shape, side, base, rim = '#FFC877' }) => {
  const sid = useSid();
  const cam = useCamera();
  // screen rect this camera shows (inside a SplitStage half it is only that half)
  const sx0 = (cam.view.x - cam.x) * cam.zoom + WIDTH / 2;
  const sx1 = sx0 + cam.view.w * cam.zoom;
  // parallax: z > 1 moves faster than the set when the camera moves away from the setup's base
  const px = -(cam.x - base.x) * cam.zoom * (Z - 1);
  const py = -(cam.y - base.y) * cam.zoom * (Z - 1);
  const ax = side === 'frame-left' ? sx0 + 30 : sx1 - 30;
  const flip = side === 'frame-right' && shape !== 'bedPost' && shape !== 'doorFrame' ? -1 : 1;
  return (
    // screen space → world: undo the camera transform
    <g transform={`translate(${cam.x}, ${cam.y}) scale(${1 / cam.zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`} data-part={`l5-${shape}`}>
      <DepthBlur id={sid('l5')} std={6} rect={{ x: sx0 - 400, y: -200, w: sx1 - sx0 + 800, h: HEIGHT + 400 }}>
        <g transform={`translate(${ax + px}, ${py}) scale(${flip}, 1)`} opacity={0.94}>
          <Shape shape={shape} rim={rim} h={HEIGHT} />
        </g>
      </DepthBlur>
    </g>
  );
};
