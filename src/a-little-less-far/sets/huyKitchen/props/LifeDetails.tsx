/**
 * Small in-world life details so every close setup keeps ≥ 3 visible motions (4B-2):
 * - <MothShadow>: a moth's soft shadow sliding across a surface every few seconds (seeded), only while the
 *   bulb is on (calendarECU: across the calendar);
 * - <Wisps>: faint kitchen steam wisps drifting in at an edge (aperiodic smooth noise);
 * - <StrayMoth>: one moth wandering a slow loop near a spot (337 f) — the floor corner by the sink.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { Rect } from '../../../core/cameraContext';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { randInt, smoothNoise } from '../../../craft/random';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';

export const MothShadow: React.FC<{ rect: Rect; on: boolean }> = ({ rect, on }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const dur = 26;
  let at = randInt(10, 80, 'hk-mothshadow', 'first');
  let i = 0;
  let t = -1;
  while (at <= f) {
    if (f - at < dur) {
      t = (f - at) / dur;
      break;
    }
    i++;
    at += randInt(90, 180, 'hk-mothshadow', 'gap', i);
  }
  const active = on && t >= 0;
  useLifeMotion(sid('moth-shadow'), 0, rect, active);
  if (!active) return null;
  const x = rect.x - 30 + (rect.w + 60) * t;
  const y = rect.y + rect.h * (0.3 + 0.4 * smoothNoise(i + t, 'hk-mothshadow-y'));
  return <ellipse cx={x} cy={y} rx={22} ry={13} fill="#1A1410" opacity={0.18 * Math.sin(t * Math.PI)} style={{ mixBlendMode: 'multiply' }} data-part="moth-shadow" />;
};

export const Wisps: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number }> = ({ x, y, w, h, opacity = 0.22 }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  useLifeMotion(sid('wisps'), 0, { x, y, w, h });
  return (
    <g data-part="wisps" style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={sid('wisp')}>
          <stop offset={0} stopColor="#F4F0EA" stopOpacity={opacity} />
          <stop offset={1} stopColor="#F4F0EA" stopOpacity={0} />
        </radialGradient>
      </defs>
      {[0, 1, 2].map((i) => {
        const t = ((f * 0.6 + i * 70) % 210) / 210;
        const cx = x + w * (0.2 + 0.6 * smoothNoise(f * 0.01 + i * 3, 'hk-wisp-x', i));
        const cy = y + h * (1 - t);
        return <ellipse key={i} cx={cx} cy={cy} rx={36 + 30 * t} ry={18 + 14 * t} fill={`url(#${sid('wisp')})`} opacity={Math.sin(t * Math.PI)} />;
      })}
    </g>
  );
};

export const StrayMoth: React.FC<{ x: number; y: number; on: boolean }> = ({ x, y, on }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  useLifeMotion(sid('stray-moth'), PERIOD.strayMoth, { x: x - 90, y: y - 60, w: 180, h: 120 }, on);
  if (!on) return null;
  const a = ((f + phaseOf('stray-moth', PERIOD.strayMoth)) / PERIOD.strayMoth) * Math.PI * 2;
  const mx = x + Math.cos(a) * 70 + Math.sin(a * 5) * 10;
  const my = y + Math.sin(a * 2) * 34 + Math.cos(a * 7) * 6;
  const flap = Math.abs(Math.sin(f * 1.9));
  return (
    <g transform={`translate(${mx}, ${my})`} fill="#D8CCB0" opacity={0.85} data-part="stray-moth">
      <ellipse cx={-3} cy={0} rx={4} ry={2 + 2 * flap} />
      <ellipse cx={3} cy={0} rx={4} ry={2 + 2 * flap} />
    </g>
  );
};
