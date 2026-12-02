/**
 * craft/depth — at least 5 layers per set: sky/far (z≈0), mid-far (0.3), mid (0.6), set plane (1),
 * foreground occluder (>1). Far layers get lower contrast + a tint toward the sky/ambient colour
 * (atmospheric perspective). Layers read CameraContext so camera pans/zooms move each layer proportionally.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../../constants';
import { type Rect, useCamera } from '../../core/cameraContext';
import { useLifeMotion } from '../life/LifeContext';

/**
 * One parallax layer. Inside a VirtualCamera the whole world is transformed by the camera; this layer
 * applies a counter-transform so it moves/zooms by factor z (0 = locked to screen like a sky, 1 = set plane,
 * >1 = foreground that moves faster). `atmosphere` (0..1) washes it toward `skyColor` for depth.
 */
export const ParallaxLayer: React.FC<{ z: number; atmosphere?: number; skyColor?: string; rect?: Rect; anchor?: { x: number; y: number }; children: React.ReactNode }> = ({ z, atmosphere = 0, skyColor = '#9FB3CC', rect = { x: -400, y: -300, w: WIDTH + 800, h: HEIGHT + 600 }, anchor = { x: WIDTH / 2, y: HEIGHT / 2 }, children }) => {
  const cam = useCamera();
  const k = 1 - z;
  // `anchor`: the camera position at which this layer sits exactly where it is authored (e.g. a window
  // centre in a big world canvas, so the view through the window is authored around the window).
  const dx = (cam.x - anchor.x) * k;
  const dy = (cam.y - anchor.y) * k;
  const zoomFactor = (1 + (cam.zoom - 1) * z) / cam.zoom;
  const cx = cam.x;
  const cy = cam.y;
  return (
    <g data-part={`parallax-z${z}`} transform={`translate(${dx}, ${dy}) translate(${cx}, ${cy}) scale(${zoomFactor}) translate(${-cx}, ${-cy})`}>
      {children}
      {atmosphere > 0 && <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={skyColor} opacity={atmosphere} pointerEvents="none" />}
    </g>
  );
};

/** Blur ONLY a pre-flattened far layer. Max 2 per frame, stdDeviation ≤ 6 (clamped). */
export const DepthBlur: React.FC<{ id: string; std: number; rect?: Rect; children: React.ReactNode }> = ({ id, std, rect = { x: -100, y: -100, w: WIDTH + 200, h: HEIGHT + 200 }, children }) => {
  const s = Math.max(0, Math.min(6, std));
  if (s < 0.2) return <>{children}</>;
  const fid = `allf-dof-${id}`;
  return (
    <g>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={rect.x} y={rect.y} width={rect.w} height={rect.h}>
          <feGaussianBlur stdDeviation={s} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};

export type OccluderShape = 'windowFrame' | 'leaf' | 'pole' | 'passerby' | 'chairBack';

/**
 * Dark out-of-focus shapes at frame edges ("shot through the world"). Use inside a ParallaxLayer with z > 1.
 * Soft edges come from gradients; for a true out-of-focus look wrap it in <DepthBlur> (one blurred layer).
 * Every shape is soft on ALL sides — never a hard band glued to the frame edge.
 * 'passerby' walks across (registers as life). 'chairBack' = the back of a chair close to camera
 * (frame-left / frame-right bottom corner); `rim` adds a faint edge light on the side facing the room light.
 */
export const ForegroundOccluder: React.FC<{ id: string; shape: OccluderShape; side: 'frame-left' | 'frame-right'; color?: string; passPeriod?: number; rim?: string }> = ({ id, shape, side, color = '#0E0C10', passPeriod = 241, rim }) => {
  const frame = useCurrentFrame();
  const left = side === 'frame-left';
  const gid = `allf-occ-${id}`;
  const passX = ((frame % passPeriod) / passPeriod) * (WIDTH + 800) - 400;
  useLifeMotion(`occluder:${id}`, passPeriod, { x: passX - 200, y: 0, w: 400, h: HEIGHT }, shape === 'passerby');
  return (
    <g data-part={`occluder-${shape}`} opacity={0.92}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0.55" stopColor={color} stopOpacity={1} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${gid}-lin`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.3" stopColor={color} stopOpacity={0.85} />
          <stop offset="0.7" stopColor={color} stopOpacity={0.85} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {shape === 'windowFrame' && <rect x={left ? 20 : WIDTH - 150} y={-50} width={130} height={HEIGHT + 100} fill={`url(#${gid}-lin)`} />}
      {shape === 'chairBack' && (
        <g transform={left ? 'translate(-30, 610)' : `translate(${WIDTH + 30}, 610) scale(-1, 1)`}>
          {/* top rail, two stiles, a slat — rounded wood, seen from behind, close to camera */}
          <path d="M 0 40 Q 0 0 60 -6 L 250 -18 Q 300 -20 302 30 L 300 70 Q 298 96 262 98 L 70 104 Q 30 106 30 140 L 30 560 L -40 560 L -40 80 Q -40 44 0 40 Z" fill={color} />
          <path d="M 228 96 L 290 94 L 300 560 L 238 560 Z" fill={color} />
          <path d="M 30 220 L 238 210 L 238 252 L 30 262 Z" fill={color} opacity={0.95} />
          {rim && <path d="M 18 30 Q 40 2 80 -2 L 250 -14 Q 296 -16 300 28" fill="none" stroke={rim} strokeWidth={5} strokeLinecap="round" opacity={0.35} />}
          {rim && <path d="M 296 100 L 304 560" fill="none" stroke={rim} strokeWidth={4} opacity={0.22} />}
        </g>
      )}
      {shape === 'pole' && <rect x={left ? 60 : WIDTH - 170} y={-50} width={110} height={HEIGHT + 100} fill={`url(#${gid}-lin)`} />}
      {shape === 'leaf' && (
        <g transform={`translate(${left ? 40 : WIDTH - 40}, ${HEIGHT - 40}) rotate(${left ? -30 : 210})`}>
          <ellipse cx={120} cy={0} rx={190} ry={70} fill={`url(#${gid})`} />
          <ellipse cx={260} cy={-90} rx={150} ry={55} fill={`url(#${gid})`} transform="rotate(-25 260 -90)" />
        </g>
      )}
      {shape === 'passerby' && (
        <g transform={`translate(${passX}, ${HEIGHT + 120})`}>
          <ellipse cx={0} cy={-260} rx={190} ry={360} fill={`url(#${gid})`} />
          <circle cx={0} cy={-700} r={120} fill={`url(#${gid})`} />
        </g>
      )}
    </g>
  );
};
