/**
 * L4 [z 1.4] — kitchen foreground occluders per setup: the fridge edge, a hanging dish towel, the stove-knob
 * area, the red stool's rim. Same rules as HuyRoom L5: frame edges only, never over the window or a face,
 * ≤ 12 % of the frame, 70 % opacity, soft (one DepthBlur std 5), faint rim of the nearest light; in Huy's split
 * half always on the outer (frame-left) edge. Screen space with parallax z 1.4 from the setup's base camera.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DepthBlur } from '../../../craft/depth';
import { swayAngle } from '../../../craft/life/motion';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { useCamera } from '../../../core/cameraContext';
import { HEIGHT, WIDTH } from '../../../constants';
import type { HuyKitchenOccluder } from '../cameras';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';

const Z = 1.4;
const OPACITY = 0.7;

const Shape: React.FC<{ shape: HuyKitchenOccluder; rim: string }> = ({ shape, rim }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const H = HEIGHT;
  const towelSwing = swayAngle(f, { amplitude: 2, period: PERIOD.towel, phase: phaseOf('towel', PERIOD.towel) });
  useLifeMotion(sid('towel'), PERIOD.towel, undefined, shape === 'dishTowel');
  switch (shape) {
    case 'fridgeEdge':
      // the rounded edge of the (cream) fridge door right by the lens (≈ 120 px wide ≈ 6 %)
      return (
        <g>
          <rect x={-60} y={-60} width={170} height={H + 120} rx={40} fill="#3A362E" />
          <path d={`M 100 -40 V ${H + 40}`} stroke={rim} strokeWidth={4} opacity={0.3} />
          <rect x={60} y={H * 0.42} width={14} height={140} rx={6} fill="#5A544A" />
        </g>
      );
    case 'dishTowel':
      // a checked dish towel hanging from a hook at the top edge (≈ 170 × 380 ≈ 3 %)
      return (
        <g transform={`rotate(${towelSwing} 90 0)`}>
          <path d="M 20 -20 L 160 -20 L 168 340 Q 90 372 12 340 Z" fill="#3A2A30" />
          {[60, 140, 220, 300].map((y) => (
            <line key={y} x1={18} x2={164} y1={y} y2={y} stroke="#5A3A44" strokeWidth={10} />
          ))}
          <path d="M 162 -10 L 170 338" stroke={rim} strokeWidth={4} opacity={0.3} />
        </g>
      );
    case 'stoveKnobs':
      // the front of the stove with two knobs along the bottom edge (≈ 420 × 120 ≈ 2.4 %)
      return (
        <g>
          <rect x={-420} y={H - 120} width={460} height={180} rx={14} fill="#1E2024" />
          {[-320, -160].map((x) => (
            <g key={x}>
              <circle cx={x} cy={H - 64} r={34} fill="#2E3034" stroke={rim} strokeOpacity={0.3} strokeWidth={3} />
              <rect x={x - 5} y={H - 92} width={10} height={30} rx={4} fill="#4A4C50" />
            </g>
          ))}
        </g>
      );
    case 'stoolRim':
      // the rim of another red stool in the bottom corner (≈ 360 × 150 ≈ 2.6 %)
      return (
        <g>
          <ellipse cx={-150} cy={H - 40} rx={230} ry={46} fill="#5A1410" />
          <path d={`M -380 ${H - 40} L -390 ${H + 60} H 90 L 80 ${H - 40} Z`} fill="#4A100C" />
          <path d={`M -360 ${H - 62} Q -150 ${H - 96} 70 ${H - 62}`} stroke={rim} strokeWidth={4} fill="none" opacity={0.35} />
        </g>
      );
  }
};

export const KitchenForeground: React.FC<{ shape: HuyKitchenOccluder; side: 'frame-left' | 'frame-right'; base: { x: number; y: number }; framing?: 'full' | 'half'; rim?: string }> = ({ shape, side, base, framing = 'full', rim = '#FFC277' }) => {
  const sid = useSid();
  const cam = useCamera();
  const sx0 = (cam.view.x - cam.x) * cam.zoom + WIDTH / 2;
  const sx1 = sx0 + cam.view.w * cam.zoom;
  const edge = framing === 'half' ? 'frame-left' : side;
  const px = -(cam.x - base.x) * cam.zoom * (Z - 1);
  const py = -(cam.y - base.y) * cam.zoom * (Z - 1);
  const ax = edge === 'frame-left' ? sx0 : sx1;
  // shapes are authored for the frame-left edge (x ≥ 0) except stoveKnobs/stoolRim (authored to the left of a
  // frame-right anchor); mirror when the edge differs from the authored one
  const authoredRight = shape === 'stoveKnobs' || shape === 'stoolRim';
  const flip = (edge === 'frame-right') !== authoredRight ? -1 : 1;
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
