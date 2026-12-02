/**
 * craft/surface — HANDMADE IMPERFECTION. Paper grain, vignette, chromatic fringe (glitch shots only)
 * and fill texture for large flat areas.
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../../constants';
import type { Rect } from '../../core/cameraContext';
import { rand, randRange } from '../random';

/**
 * Paper grain as an HTML overlay above the stage. Mode 'turbulence' (DEFAULT since Phase 3b) renders
 * feTurbulence on a ¼-size SVG and scales it up; mode 'pattern' tiles a seeded 256 px speckle tile and
 * shifts it (cheaper option, ~14 ms/frame less).
 * Reseeded / shifted every 3 frames, 3–5 % opacity, multiply.
 */
export const PaperGrain: React.FC<{ opacity?: number; mode?: 'turbulence' | 'pattern' }> = ({ opacity = 0.045, mode = 'turbulence' }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 3);
  const tile = useMemo(
    () =>
      Array.from({ length: 900 }, (_, i) => ({
        x: rand('grain', i, 'x') * 256,
        y: rand('grain', i, 'y') * 256,
        s: randRange(0.6, 1.8, 'grain', i, 's'),
        d: rand('grain', i, 'd') < 0.5,
      })),
    []
  );
  if (mode === 'turbulence') {
    const W = WIDTH / 4;
    const H = HEIGHT / 4;
    return (
      <AbsoluteFill style={{ mixBlendMode: 'multiply', opacity, pointerEvents: 'none' }}>
        <svg width={W} height={H} style={{ transform: 'scale(4)', transformOrigin: '0 0', willChange: 'transform' }}>
          <filter id="allf-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={step % 97} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#allf-grain)" />
        </svg>
      </AbsoluteFill>
    );
  }
  const ox = (rand('grain-off', step, 'x') * 256) | 0;
  const oy = (rand('grain-off', step, 'y') * 256) | 0;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'multiply', opacity: opacity * 2.2, pointerEvents: 'none' }}>
      <svg width={WIDTH} height={HEIGHT}>
        <defs>
          <pattern id="allf-grain-tile" width={256} height={256} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox} ${oy})`}>
            {tile.map((g, i) => (
              <rect key={i} x={g.x} y={g.y} width={g.s} height={g.s} fill={g.d ? '#3A3027' : '#7A6A58'} />
            ))}
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#allf-grain-tile)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Soft vignette, 10–18 %, tinted by act colour. SVG element (put it inside the stage SVG, on top). */
export const Vignette: React.FC<{ strength?: number; color?: string; width?: number; height?: number }> = ({ strength = 0.14, color = '#140F14', width = WIDTH, height = HEIGHT }) => (
  <g data-part="vignette" pointerEvents="none">
    <defs>
      <radialGradient id="allf-vignette" cx="50%" cy="50%" r="75%">
        <stop offset="0.55" stopColor={color} stopOpacity={0} />
        <stop offset="1" stopColor={color} stopOpacity={strength * 2.2} />
      </radialGradient>
    </defs>
    <rect width={width} height={height} fill="url(#allf-vignette)" />
  </g>
);

/** 1–3 px RGB channel offset. ONLY for the video-call glitch (shot 6) and the chat (shot 19). */
export const ChromaticFringe: React.FC<{ id: string; offset?: number; region?: Rect; children: React.ReactNode }> = ({ id, offset = 2, region = { x: 0, y: 0, w: WIDTH, h: HEIGHT }, children }) => {
  const o = Math.max(1, Math.min(3, offset));
  const fid = `allf-fringe-${id}`;
  return (
    <g>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={region.x - 10} y={region.y - 10} width={region.w + 20} height={region.h + 20}>
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={-o} result="ro" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={o} result="bo" />
          <feBlend in="ro" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bo" mode="screen" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};

/** Subtle gradient + seeded speckle for large flat areas (walls, floors). Draw it over the flat fill. */
export const FillTexture: React.FC<{ id: string; rect: Rect; top?: string; bottom?: string; speckle?: string; speckleOpacity?: number }> = ({ id, rect, top = '#FFFFFF', bottom = '#000000', speckle = '#000000', speckleOpacity = 0.05 }) => {
  const dots = useMemo(() => Array.from({ length: 160 }, (_, i) => ({ x: rand('fill', id, i, 'x') * 128, y: rand('fill', id, i, 'y') * 128, r: randRange(0.4, 1.3, 'fill', id, i, 'r') })), [id]);
  return (
    <g data-part="fill-texture" pointerEvents="none">
      <defs>
        <linearGradient id={`allf-fillg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} stopOpacity={0.06} />
          <stop offset="1" stopColor={bottom} stopOpacity={0.08} />
        </linearGradient>
        <pattern id={`allf-fillp-${id}`} width={128} height={128} patternUnits="userSpaceOnUse">
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={speckle} opacity={speckleOpacity * 6} />
          ))}
        </pattern>
      </defs>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={`url(#allf-fillg-${id})`} />
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={`url(#allf-fillp-${id})`} opacity={0.35} />
    </g>
  );
};
