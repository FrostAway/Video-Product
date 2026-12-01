/**
 * core/transitions — Flash, PhonePortal, MatchCut, SeamBloom, LightLeak.
 * All are driven by a progress value or frames supplied by the shot (timing from timeline.ts).
 */
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../../constants';
import { LightLeak as LeakWash } from '../../craft/atmos';
import type { Rect } from '../cameraContext';

/** White (or coloured) flash peaking at `at`, lasting `frames` (default 3). */
export const Flash: React.FC<{ at: number; frames?: number; color?: string }> = ({ at, frames = 3, color = '#FFFFFF' }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t >= frames) return null;
  const o = 1 - t / frames;
  return <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={color} opacity={o} />;
};

/**
 * Camera dives into the phone screen (default 12 frames): the outgoing scene scales up around the screen,
 * while the incoming scene grows from the screen rect to full frame. progress 0..1.
 */
export const PhonePortal: React.FC<{ progress: number; screen: Rect; outgoing: React.ReactNode; incoming: React.ReactNode; id?: string }> = ({ progress, screen, outgoing, incoming, id = 'portal' }) => {
  const e = Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, progress)));
  const scx = screen.x + screen.w / 2;
  const scy = screen.y + screen.h / 2;
  const zoom = 1 + e * (WIDTH / screen.w - 1);
  const r: Rect = {
    x: interpolate(e, [0, 1], [screen.x, 0]),
    y: interpolate(e, [0, 1], [screen.y, 0]),
    w: interpolate(e, [0, 1], [screen.w, WIDTH]),
    h: interpolate(e, [0, 1], [screen.h, HEIGHT]),
  };
  const clip = `allf-${id}-clip`;
  const sx = r.w / WIDTH;
  const sy = r.h / HEIGHT;
  return (
    <g data-part="phone-portal">
      <g transform={`translate(${scx}, ${scy}) scale(${zoom}) translate(${-scx}, ${-scy})`} opacity={1 - e * 0.4}>
        {outgoing}
      </g>
      <defs>
        <clipPath id={clip}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={(1 - e) * 18} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${r.x}, ${r.y}) scale(${sx}, ${sy})`}>{incoming}</g>
      </g>
    </g>
  );
};

/** Translation that puts shot B's anchor exactly where shot A's anchor was (for match cuts). */
export const matchCutOffset = (anchorA: { x: number; y: number }, anchorB: { x: number; y: number }) => ({ x: anchorA.x - anchorB.x, y: anchorA.y - anchorB.y });

/** Wraps the incoming shot so its anchor lands on the outgoing anchor; `settle` 0..1 eases it back to rest. */
export const MatchCut: React.FC<{ anchorA: { x: number; y: number }; anchorB: { x: number; y: number }; settle?: number; children: React.ReactNode }> = ({ anchorA, anchorB, settle = 0, children }) => {
  const o = matchCutOffset(anchorA, anchorB);
  const k = 1 - Easing.out(Easing.cubic)(Math.max(0, Math.min(1, settle)));
  return <g transform={`translate(${o.x * k}, ${o.y * k})`}>{children}</g>;
};

/** Full-frame warm bloom wash expanding from the seam (for the seam-bloom transition). progress 0..1. */
export const SeamBloom: React.FC<{ progress: number; cx?: number; color?: string }> = ({ progress, cx = WIDTH / 2, color = '#FFF4DC' }) => {
  if (progress <= 0) return null;
  const w = 80 + progress * WIDTH * 1.4;
  const o = Math.sin(Math.min(1, progress) * Math.PI);
  return (
    <g style={{ mixBlendMode: 'screen' }} data-part="seam-bloom">
      <defs>
        <radialGradient id="allf-seambloom" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={color} stopOpacity={0.95 * o} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={HEIGHT / 2} rx={w / 2} ry={HEIGHT * 0.9} fill="url(#allf-seambloom)" />
    </g>
  );
};

/** Light-leak transition wrapper (10–20 frames). */
export const LightLeakTransition: React.FC<{ progress: number; color?: string }> = ({ progress, color }) => <LeakWash progress={progress} color={color} />;
