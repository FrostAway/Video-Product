/**
 * L5 [z 1.4] — foreground occluders, per camera setup: pothos leaves, bed post, chair back, door-frame
 * edge, monitor back. Rules (director review 4A-2):
 *  - only at frame edges, never over the window or a face;
 *  - at most 12 % of the frame area, 70 % opacity, recognisable shapes (leaves with a midrib) with a faint
 *    rim in the colour of the nearest light; soft on all sides (one DepthBlur, std 5);
 *  - in Huy's split HALF they always sit on the OUTER (frame-left) edge — never next to the seam.
 * They live in SCREEN space so one piece frames both a 1920 shot and the 960 half, with parallax z 1.4
 * relative to the setup's base camera when the camera moves.
 */
import React from 'react';
import { DepthBlur } from '../../../craft/depth';
import { useCamera } from '../../../core/cameraContext';
import { HEIGHT, WIDTH } from '../../../constants';
import { useCurrentFrame } from 'remotion';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { smoothNoise } from '../../../craft/random';
import { useSid } from '../ids';
import type { HuyRoomOccluder } from '../cameras';

const Z = 1.4;
const DARK = '#0B0D16';
const OPACITY = 0.7;

/** A heart-shaped pothos leaf with a midrib, tip pointing along +y before rotation. */
const Leaf: React.FC<{ x: number; y: number; r: number; a: number; rim: string }> = ({ x, y, r, a, rim }) => (
  <g transform={`translate(${x}, ${y}) rotate(${a})`}>
    <path d={`M 0 0 C ${r * 0.95} ${-r * 0.55} ${r * 1.05} ${r * 0.85} 0 ${r * 1.5} C ${-r * 1.05} ${r * 0.85} ${-r * 0.95} ${-r * 0.55} 0 0 Z`} fill={DARK} stroke={rim} strokeWidth={2.5} strokeOpacity={0.35} />
    <path d={`M 0 ${r * 0.05} Q ${r * 0.08} ${r * 0.7} 0 ${r * 1.4}`} stroke="#1C2030" strokeWidth={3} fill="none" />
    {[0.4, 0.75].map((k) => (
      <path key={k} d={`M ${r * 0.02} ${r * k} q ${r * 0.35} ${r * 0.05} ${r * 0.55} ${-r * 0.12} M ${r * 0.02} ${r * k} q ${-r * 0.35} ${r * 0.05} ${-r * 0.55} ${-r * 0.12}`} stroke="#1C2030" strokeWidth={2} fill="none" />
    ))}
  </g>
);

const Shape: React.FC<{ shape: HuyRoomOccluder; rim: string; width: number }> = ({ shape, rim, width }) => {
  const H = HEIGHT;
  switch (shape) {
    case 'pothosLeaves':
      // a short trailing stem hanging into the TOP corner (≈ 260 × 300 px ≈ 4 % of the frame)
      return (
        <g>
          <path d="M 70 -30 Q 96 80 62 190" stroke={DARK} strokeWidth={7} fill="none" />
          <Leaf x={58} y={10} r={52} a={-28} rim={rim} />
          <Leaf x={96} y={96} r={62} a={22} rim={rim} />
          <Leaf x={40} y={170} r={56} a={-38} rim={rim} />
        </g>
      );
    case 'bedPost':
      // turned post rising from the bottom edge (≈ 120 × 420 px ≈ 2.4 %)
      return (
        <g>
          <rect x={-46} y={H - 360} width={92} height={420} rx={16} fill={DARK} />
          <ellipse cx={0} cy={H - 360} rx={60} ry={22} fill={DARK} />
          <circle cx={0} cy={H - 410} r={40} fill={DARK} />
          <path d={`M 44 ${H - 350} V ${H + 40}`} stroke={rim} strokeWidth={3} opacity={0.3} />
          <path d={`M 28 ${H - 440} a 40 40 0 0 1 14 30`} stroke={rim} strokeWidth={3} opacity={0.3} fill="none" />
        </g>
      );
    case 'chairBack':
      // the top rail and one stile of a chair in the BOTTOM corner (≈ 330 × 330 px ≈ 5 %) — the near foreground
      return (
        <g>
          <path d={`M -40 ${H - 300} Q -40 ${H - 330} 10 ${H - 334} L 250 ${H - 344} Q 292 ${H - 344} 292 ${H - 312} L 290 ${H - 288} Q 288 ${H - 268} 252 ${H - 268} L 60 ${H - 262} L 60 ${H + 40} L -40 ${H + 40} Z`} fill={DARK} />
          <path d={`M 210 ${H - 270} L 262 ${H - 270} L 268 ${H + 40} L 216 ${H + 40} Z`} fill={DARK} />
          <path d={`M -20 ${H - 322} Q 20 ${H - 338} 250 ${H - 340}`} stroke={rim} strokeWidth={4} fill="none" opacity={0.35} />
        </g>
      );
    case 'doorFrame':
      // a soft door-jamb edge: gradient on both sides, no hard band (≈ 110 px wide ≈ 5.7 %)
      return (
        <g>
          <defs>
            <linearGradient id="hr-l5-jamb" x1="0" x2="1" y1="0" y2="0">
              <stop offset={0} stopColor={DARK} stopOpacity={0} />
              <stop offset={0.35} stopColor={DARK} stopOpacity={1} />
              <stop offset={0.75} stopColor={DARK} stopOpacity={1} />
              <stop offset={1} stopColor={DARK} stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={-40} y={-60} width={110} height={H + 120} fill="url(#hr-l5-jamb)" />
          <path d={`M 52 -60 V ${H + 60}`} stroke={rim} strokeWidth={3} opacity={0.22} />
        </g>
      );
    case 'monitorBack': {
      // the back of the monitor we shoot past (frame-left, ≈ 240 × 330) + the desk edge with the keyboard
      // along the bottom (≈ 64 px strip) — together ≈ 10 % of the frame
      const strip = 64;
      return (
        <g>
          <rect x={-50} y={H - strip - 360} width={250} height={230} rx={16} fill={DARK} />
          <rect x={50} y={H - strip - 134} width={36} height={80} fill={DARK} />
          <path d={`M 186 ${H - strip - 350} V ${H - strip - 140}`} stroke="#9FB8FF" strokeWidth={4} opacity={0.45} />
          <rect x={-20} y={H - strip} width={width + 40} height={strip + 40} fill={DARK} />
          <path d={`M -20 ${H - strip} H ${width + 20}`} stroke={rim} strokeWidth={3} opacity={0.28} />
          {/* keyboard: keycap rows catching a little screen light */}
          <rect x={width * 0.32} y={H - strip - 16} width={width * 0.36} height={26} rx={6} fill="#141826" />
          {Array.from({ length: 3 }, (_, r) =>
            Array.from({ length: 14 }, (_, k) => <rect key={`${r}-${k}`} x={width * 0.32 + 10 + k * ((width * 0.36 - 20) / 14)} y={H - strip - 13 + r * 7} width={(width * 0.36 - 20) / 14 - 3} height={4} rx={1} fill="#9FB8FF" opacity={0.18} />)
          )}
        </g>
      );
    }
  }
};

export const ForegroundL5: React.FC<{ shape: HuyRoomOccluder; side: 'frame-left' | 'frame-right'; base: { x: number; y: number }; framing?: 'full' | 'half'; rim?: string }> = ({ shape, side, base, framing = 'full', rim = '#FFC877' }) => {
  const sid = useSid();
  const cam = useCamera();
  // screen rect this camera shows (inside a SplitStage half it is only that half)
  const sx0 = (cam.view.x - cam.x) * cam.zoom + WIDTH / 2;
  const sx1 = sx0 + cam.view.w * cam.zoom;
  // never next to the seam: in Huy's half, the occluder moves to the outer (frame-left) edge
  const edge = framing === 'half' ? 'frame-left' : side;
  // parallax: z > 1 moves faster than the set when the camera moves away from the setup's base
  const px = -(cam.x - base.x) * cam.zoom * (Z - 1);
  const py = -(cam.y - base.y) * cam.zoom * (Z - 1);
  const ax = edge === 'frame-left' ? sx0 : sx1;
  const flip = edge === 'frame-right' ? -1 : 1;
  return (
    // screen space → world: undo the camera transform
    <g transform={`translate(${cam.x}, ${cam.y}) scale(${1 / cam.zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`} data-part={`l5-${shape}`} pointerEvents="none">
      <DepthBlur id={sid('l5')} std={5} rect={{ x: sx0 - 400, y: -200, w: sx1 - sx0 + 800, h: HEIGHT + 400 }}>
        <g transform={`translate(${ax + px}, ${py}) scale(${flip}, 1)`} opacity={OPACITY}>
          <Shape shape={shape} rim={rim} width={sx1 - sx0} />
        </g>
      </DepthBlur>
    </g>
  );
};

/**
 * Lit fairy lights just ABOVE frame (close shots in 'reunion'): soft warm out-of-focus bokeh dots along the
 * top edge (screen space, gentle twinkle). They are gradients, not blur; ≈ 4 % of the frame.
 */
export const FairyBokehTop: React.FC<{ intensity: number }> = ({ intensity }) => {
  const sid = useSid();
  const cam = useCamera();
  const f = useCurrentFrame();
  const sx0 = (cam.view.x - cam.x) * cam.zoom + WIDTH / 2;
  const sw = cam.view.w * cam.zoom;
  const dots = Array.from({ length: 9 }, (_, i) => ({ x: sx0 + sw * ((i + 0.5) / 9) + (i % 2 ? 18 : -12), y: 8 + (i % 3) * 16, r: 34 + (i % 4) * 10 }));
  useLifeMotion(sid('fairy-bokeh'), 0, cam.view, intensity > 0);
  return (
    <g transform={`translate(${cam.x}, ${cam.y}) scale(${1 / cam.zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`} style={{ mixBlendMode: 'screen' }} pointerEvents="none" data-part="fairy-bokeh-top">
      <defs>
        <radialGradient id={sid('fairy-bokeh')}>
          <stop offset={0} stopColor="#FFC98A" stopOpacity={0.55} />
          <stop offset={0.7} stopColor="#FFB86B" stopOpacity={0.3} />
          <stop offset={1} stopColor="#FFB86B" stopOpacity={0} />
        </radialGradient>
      </defs>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={`url(#${sid('fairy-bokeh')})`} opacity={intensity * (0.6 + 0.4 * smoothNoise(f * 0.07, 'hr-fbokeh', i))} />
      ))}
    </g>
  );
};
