/**
 * craft/atmos — weather and air. Particle positions are seeded once (random(seed) in useMemo);
 * motion is a pure formula of the frame (RainOnGlass: a deterministic simulation, see below).
 * Hard caps (PLAN §6, doubled in Phase 3b): rain ≤ 160, dust ≤ 80, snow ≤ 120, steam ≤ 10 ribbons per
 * source, glass drops ≤ 72, bokeh ≤ 80. No blur filters.
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Rect } from '../../core/cameraContext';
import { useLifeMotion } from '../life/LifeContext';
import { wind } from '../life/wind';
import { rand, randRange, smoothNoise } from '../random';

const CAP = { rain: 160, snow: 120, dust: 80, steam: 10, drops: 72, bokeh: 80 } as const;
const capCounts = (counts: number[], cap: number) => {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= cap) return counts;
  return counts.map((c) => Math.floor((c * cap) / total));
};

// ------------------------------------------------------------------ Rain
export interface RainProps {
  id: string;
  rect: Rect;
  /** Streaks per band [far, mid, near]; capped at 160 total. */
  counts?: [number, number, number];
  /** Base angle in degrees (+ leans toward frame-right as it falls). */
  angle?: number;
  /** Set id for wind; adds up to ±12° of lean. */
  setId?: string;
  color?: string;
  /** Ground line for splash ticks (world y). */
  groundY?: number;
  /** Speed multiplier (e.g. 1 + 0.3 · high-band energy). */
  speed?: number;
}

export const Rain: React.FC<RainProps> = ({ id, rect, counts = [34, 26, 16], angle = 8, setId, color = '#C9D6E6', groundY, speed = 1 }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`rain:${id}`, 0, rect);
  const c = capCounts(counts, CAP.rain);
  const bands = useMemo(
    () =>
      ([0, 1, 2] as const).map((b) =>
        Array.from({ length: c[b] }, (_, i) => ({ x: rand('rain', id, b, i, 'x'), p: rand('rain', id, b, i, 'p'), v: randRange(0.85, 1.15, 'rain', id, b, i, 'v') }))
      ),
    [id, c[0], c[1], c[2]]
  );
  const lean = angle + (setId ? wind(frame, setId) * 12 : 0);
  const tan = Math.tan((lean * Math.PI) / 180);
  const spec = [
    { len: 18, w: 1, op: 0.28, sp: 34 },
    { len: 30, w: 1.6, op: 0.42, sp: 46 },
    { len: 54, w: 3, op: 0.5, sp: 62 },
  ];
  return (
    <g data-part="rain" stroke={color} strokeLinecap="round">
      {bands.map((streaks, b) =>
        streaks.map((s, i) => {
          const sp = spec[b];
          const span = rect.h + sp.len;
          const travel = (s.p * span + frame * sp.sp * s.v * speed) % span;
          const y = rect.y - sp.len + travel;
          const x = rect.x + s.x * rect.w + (y - rect.y) * tan;
          const x2 = x - sp.len * tan;
          const splash =
            groundY !== undefined && b > 0 && y >= groundY - sp.sp * speed && y < groundY ? (
              <path key={`s${b}-${i}`} d={`M ${x - 5} ${groundY} l 3 -4 M ${x + 5} ${groundY} l -3 -4`} strokeWidth={1.2} opacity={0.5} />
            ) : null;
          return (
            <g key={`${b}-${i}`}>
              {b === 2 && <line x1={x} y1={y} x2={x2} y2={y - sp.len} strokeWidth={sp.w * 2.4} opacity={sp.op * 0.25} />}
              <line x1={x} y1={y} x2={x2} y2={y - sp.len} strokeWidth={sp.w} opacity={sp.op} />
              {splash}
            </g>
          );
        })
      )}
    </g>
  );
};

// ------------------------------------------------------------------ RainOnGlass
/**
 * Droplets on a window with REAL merging. Drops condense, grow, and once heavy enough slide down; drops
 * that touch combine into one larger drop (area is conserved) which then slides FASTER, leaving a thin
 * trail up to 140 px. Each drop: darker body, bright highlight top-left, tiny shadow bottom-right.
 *
 * Determinism: the glass is a simulation stepped frame by frame from a warm-up before frame 0, with every
 * random choice seeded by (id, frame, slot). Snapshots are cached every 30 frames per instance, so any frame
 * — rendered in any order, in any tab — produces exactly the same state.
 */
interface GlassDrop {
  k: number;
  x: number;
  y: number;
  r: number;
  rmax: number;
  grow: number;
  v: number;
  sliding: boolean;
  trailTop: number;
  wob: number;
}
const DROP_WARMUP = 360;
const SNAP_EVERY = 30;
const SLIDE_R = 5.2;
const TRAIL_MAX = 140;
const glassCache = new Map<string, Map<number, GlassDrop[]>>();

const stepGlass = (drops: GlassDrop[], t: number, id: string, rect: Rect, cap: number): GlassDrop[] => {
  // rain hitting the glass: ~cap / 120 hits per frame. A hit on free glass makes a new drop; once the glass
  // is full, the hit lands on an existing resting drop and feeds it (so drops keep reaching sliding size).
  const hitP = cap / 120 / 3;
  for (let j = 0; j < 3; j++) {
    if (rand('glass', id, t, j, 'spawn') >= hitP) continue;
    if (drops.length >= cap) {
      const resting = drops.filter((d) => !d.sliding);
      if (resting.length) {
        const d = resting[Math.floor(rand('glass', id, t, j, 'feed') * resting.length)];
        d.r = Math.min(9, Math.sqrt(d.r * d.r + 1.4));
        d.rmax = Math.max(d.rmax, d.r);
      }
      continue;
    }
    const big = rand('glass', id, t, j, 'big') < 0.15;
    drops.push({
      k: t * 4 + j,
      x: rect.x + rand('glass', id, t, j, 'x') * rect.w,
      y: rect.y + rand('glass', id, t, j, 'y') * rect.h * 0.9,
      r: randRange(0.8, 1.6, 'glass', id, t, j, 'r0'),
      rmax: big ? randRange(5.2, 7.5, 'glass', id, t, j, 'rmax') : randRange(2.2, 5, 'glass', id, t, j, 'rmax'),
      grow: randRange(0.015, 0.05, 'glass', id, t, j, 'g'),
      v: 0,
      sliding: false,
      trailTop: 0,
      wob: rand('glass', id, t, j, 'wob') * 100,
    });
  }
  // grow / slide
  for (const d of drops) {
    if (!d.sliding) {
      d.r = Math.min(d.rmax, d.r + d.grow);
      if (d.r >= SLIDE_R) {
        d.sliding = true;
        d.trailTop = d.y;
        d.v = 0.4;
      }
    } else {
      // heavier drops accelerate harder; glass friction caps the speed
      const target = 2 + (d.r - SLIDE_R) * 2.2;
      d.v += (target - d.v) * 0.08;
      // stick-slip: drops sometimes hesitate
      if (smoothNoise(t * 0.08, 'glass-stick', id, d.k) > 0.72) d.v *= 0.6;
      d.y += d.v;
      d.x += Math.sin((t + d.wob) * 0.21) * 0.18;
      d.r = Math.max(SLIDE_R * 0.85, d.r - 0.006 * d.v);
      d.trailTop = Math.max(d.trailTop, d.y - TRAIL_MAX);
    }
  }
  // merge drops that touch (area conserving: r = √(r1² + r2²)); the merged drop slides faster
  drops.sort((a, b) => a.x - b.x);
  const dead = new Set<number>();
  for (let i = 0; i < drops.length; i++) {
    const a = drops[i];
    if (dead.has(a.k)) continue;
    for (let j = i + 1; j < drops.length; j++) {
      const b = drops[j];
      if (b.x - a.x > 24) break;
      if (dead.has(b.k)) continue;
      // a sliding drop wobbles and sweeps a wider path, collecting the beads it passes
      const touch = (a.r + b.r) * (a.sliding || b.sliding ? 1.6 : 0.85);
      if (Math.abs(b.y - a.y) > touch || Math.hypot(b.x - a.x, b.y - a.y) > touch) continue;
      const A = a.r * a.r;
      const B = b.r * b.r;
      const keep = a.sliding || !b.sliding ? a : b;
      const lose = keep === a ? b : a;
      keep.x = (a.x * A + b.x * B) / (A + B);
      keep.y = Math.max(a.y, b.y);
      keep.r = Math.min(9, Math.sqrt(A + B));
      keep.rmax = Math.max(keep.rmax, keep.r);
      if (keep.r >= SLIDE_R || a.sliding || b.sliding) {
        if (!keep.sliding) keep.trailTop = keep.y;
        keep.sliding = true;
        keep.v = Math.max(a.v, b.v) + 1.5;
        keep.trailTop = Math.min(keep.trailTop, lose.sliding ? lose.trailTop : keep.trailTop);
      }
      dead.add(lose.k);
    }
  }
  return drops.filter((d) => !dead.has(d.k) && d.y - d.r < rect.y + rect.h);
};

const glassAt = (frame: number, id: string, rect: Rect, cap: number): GlassDrop[] => {
  const key = `${id}|${rect.x},${rect.y},${rect.w},${rect.h}|${cap}`;
  let snaps = glassCache.get(key);
  if (!snaps) {
    snaps = new Map();
    glassCache.set(key, snaps);
  }
  const start = -DROP_WARMUP;
  let base = start;
  for (const f of snaps.keys()) if (f <= frame && f > base) base = f;
  let drops: GlassDrop[] = (snaps.get(base) ?? []).map((d) => ({ ...d }));
  for (let t = base; t < frame; t++) {
    drops = stepGlass(drops, t, id, rect, cap);
    if ((t + 1 - start) % SNAP_EVERY === 0 && !snaps.has(t + 1)) snaps.set(t + 1, drops.map((d) => ({ ...d })));
  }
  return drops;
};

export const RainOnGlass: React.FC<{ id: string; rect: Rect; count?: number; tint?: string }> = ({ id, rect, count = 48, tint = '#1C2A38' }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`glass:${id}`, 0, rect);
  const cap = Math.min(CAP.drops, count);
  const drops = glassAt(frame, id, rect, cap);
  return (
    <g data-part="rain-on-glass">
      {drops.map((d) => {
        const rr = d.r;
        const trailLen = d.sliding ? d.y - rr - d.trailTop : 0;
        return (
          <g key={d.k}>
            {trailLen > 2 && (
              <>
                <line x1={d.x} y1={d.trailTop} x2={d.x} y2={d.trailTop + trailLen * 0.5} stroke={tint} strokeWidth={Math.max(0.6, rr * 0.28)} opacity={0.08} strokeLinecap="round" />
                <line x1={d.x} y1={d.trailTop + trailLen * 0.5} x2={d.x} y2={d.y - rr} stroke={tint} strokeWidth={Math.max(0.7, rr * 0.36)} opacity={0.18} strokeLinecap="round" />
              </>
            )}
            <ellipse cx={d.x} cy={d.y} rx={rr * 0.9} ry={rr * (d.sliding ? 1.12 : 1)} fill={tint} opacity={0.22} />
            <path d={`M ${d.x + rr * 0.2} ${d.y + rr * 0.85} q ${rr * 0.6} -0.2 ${rr * 0.7} -0.9`} stroke="#0B1118" strokeWidth={0.8} fill="none" opacity={0.35} />
            <circle cx={d.x - rr * 0.35} cy={d.y - rr * 0.4} r={Math.max(0.6, rr * 0.28)} fill="#FFFFFF" opacity={0.75} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Snow
export const Snow: React.FC<{ id: string; rect: Rect; counts?: [number, number, number]; setId?: string; color?: string }> = ({ id, rect, counts = [26, 20, 12], setId, color = '#F4F7FB' }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`snow:${id}`, 0, rect);
  const c = capCounts(counts, CAP.snow);
  const flakes = useMemo(
    () => ([0, 1, 2] as const).flatMap((b) => Array.from({ length: c[b] }, (_, i) => ({ b, x: rand('snow', id, b, i, 'x'), p: rand('snow', id, b, i, 'p'), ph: rand('snow', id, b, i, 'ph') * 6.28 }))),
    [id, c[0], c[1], c[2]]
  );
  const gid = `allf-flake-${id}`;
  const w = setId ? wind(frame, setId) : 0;
  return (
    <g data-part="snow">
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor={color} stopOpacity={0.95} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {flakes.map((f, i) => {
        const sp = [0.7, 1.2, 1.9][f.b];
        const r = [1.4, 2.6, 5.5][f.b];
        const y = rect.y + ((f.p * rect.h + frame * sp) % rect.h);
        const x = rect.x + ((f.x * rect.w + Math.sin(frame * 0.03 + f.ph) * (8 + f.b * 6) + frame * w * (0.4 + f.b * 0.4)) % rect.w + rect.w) % rect.w;
        return f.b === 2 ? <circle key={i} cx={x} cy={y} r={r * 1.6} fill={`url(#${gid})`} /> : <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.55 + f.b * 0.15} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ DustMotes
/** Tiny dots with slow brownian drift; render INSIDE a LightCone so they only show in the light. They twinkle near `hot`. */
export const DustMotes: React.FC<{ id: string; rect: Rect; count?: number; hot?: { x: number; y: number; r: number }; color?: string }> = ({ id, rect, count = 32, hot, color = '#FFF3D6' }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`dust:${id}`, 0, rect);
  const n = Math.min(CAP.dust, count);
  const motes = useMemo(() => Array.from({ length: n }, (_, i) => ({ x: rand('dust', id, i, 'x'), y: rand('dust', id, i, 'y'), r: randRange(0.8, 2.2, 'dust', id, i, 'r') })), [id, n]);
  const t = frame / 30;
  return (
    <g data-part="dust">
      {motes.map((m, i) => {
        const x = rect.x + (((m.x + smoothNoise(t / 6, 'dx', id, i) * 0.08 + t * 0.004) % 1) + 1) % 1 * rect.w;
        const y = rect.y + (((m.y + smoothNoise(t / 7, 'dy', id, i) * 0.08 - t * 0.003) % 1) + 1) % 1 * rect.h;
        let op = 0.35 + 0.25 * smoothNoise(t * 1.3, 'tw', id, i);
        if (hot) {
          const d = Math.hypot(x - hot.x, y - hot.y) / hot.r;
          op += Math.max(0, 1 - d) * 0.55;
        }
        return <circle key={i} cx={x} cy={y} r={m.r} fill={color} opacity={Math.max(0, Math.min(1, op))} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Steam
/** 3–5 curling ribbons rising from an anchor, widening and fading, pushed by the set wind. */
export const Steam: React.FC<{ id: string; anchor: { x: number; y: number }; height?: number; ribbons?: number; setId?: string; color?: string; scale?: number }> = ({ id, anchor, height = 120, ribbons = 4, setId, color = '#FFFFFF', scale = 1 }) => {
  const frame = useCurrentFrame();
  const H = height * scale;
  useLifeMotion(`steam:${id}`, 0, { x: anchor.x - H * 0.5, y: anchor.y - H, w: H, h: H });
  const n = Math.min(CAP.steam, ribbons);
  const t = frame / 30;
  const w = setId ? wind(frame, setId) : 0;
  const SEG = 9;
  return (
    <g data-part="steam" fill="none" strokeLinecap="round">
      {Array.from({ length: n }, (_, r) => {
        const loop = randRange(2.6, 3.6, 'steam', id, r, 'loop');
        const phase = ((t / loop + rand('steam', id, r, 'ph')) % 1 + 1) % 1; // ribbon life 0..1
        const pts = Array.from({ length: SEG + 1 }, (_, k) => {
          const h = k / SEG;
          const age = phase * 0.6 + h * 0.4;
          const curl = smoothNoise(t * 0.9 - h * 2.2, 'curl', id, r) * 14 * scale * (0.3 + h);
          return { x: anchor.x + (r - (n - 1) / 2) * 4 * scale + curl + w * 26 * scale * h * h, y: anchor.y - h * H * (0.45 + phase * 0.55), a: age };
        });
        const fade = Math.sin(phase * Math.PI);
        return pts.slice(1).map((p, k) => {
          const q = pts[k];
          const h = (k + 1) / SEG;
          return (
            <line key={`${r}-${k}`} x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke={color} strokeWidth={(2 + h * 9) * scale} opacity={0.22 * fade * (1 - h * 0.85)} />
          );
        });
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Haze
/** 1–2 large soft gradient bands drifting very slowly across far layers. */
export const Haze: React.FC<{ id: string; rect: Rect; color?: string; bands?: 1 | 2; period?: number; opacity?: number }> = ({ id, rect, color = '#DDE4EC', bands = 2, period = 1013, opacity = 0.22 }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`haze:${id}`, period, rect);
  const gid = `allf-haze-${id}`;
  return (
    <g data-part="haze" style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor={color} stopOpacity={opacity} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: bands }, (_, b) => {
        const ph = (frame / period + b * 0.5) % 1;
        const cx = rect.x - rect.w * 0.3 + ph * rect.w * 1.6;
        const cy = rect.y + rect.h * (0.4 + b * 0.25);
        return <ellipse key={b} cx={cx} cy={cy} rx={rect.w * 0.45} ry={rect.h * 0.22} fill={`url(#${gid})`} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Bokeh
/** Out-of-focus city lights: soft circles of mixed sizes and colours with a slight shimmer. */
export const Bokeh: React.FC<{ id: string; rect: Rect; count?: number; palette?: readonly string[]; maxR?: number }> = ({ id, rect, count = 26, palette = ['#FFD59A', '#FFB46B', '#BFD8FF', '#FFE9C7'], maxR = 26 }) => {
  const frame = useCurrentFrame();
  useLifeMotion(`bokeh:${id}`, 0, rect);
  const n = Math.min(CAP.bokeh, count);
  const dots = useMemo(
    () => Array.from({ length: n }, (_, i) => ({ x: rect.x + rand('bk', id, i, 'x') * rect.w, y: rect.y + rand('bk', id, i, 'y') * rect.h, r: randRange(maxR * 0.3, maxR, 'bk', id, i, 'r'), c: palette[Math.floor(rand('bk', id, i, 'c') * palette.length)] })),
    [id, n, rect.x, rect.y, rect.w, rect.h, maxR, palette]
  );
  const t = frame / 30;
  return (
    <g data-part="bokeh" style={{ mixBlendMode: 'screen' }}>
      <defs>
        {palette.map((c, i) => (
          <radialGradient key={c} id={`allf-bokeh-${id}-${i}`}>
            <stop offset="0" stopColor={c} stopOpacity={0.55} />
            <stop offset="0.75" stopColor={c} stopOpacity={0.35} />
            <stop offset="1" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={`url(#allf-bokeh-${id}-${palette.indexOf(d.c)})`} opacity={0.55 + 0.35 * smoothNoise(t * 0.8, 'bks', id, i)} />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ LightLeak
/** Warm soft wash sliding across frame (10–20 frames, transitions only). progress 0..1. */
export const LightLeak: React.FC<{ progress: number; color?: string; width?: number; height?: number }> = ({ progress, color = '#FFB070', width = 1920, height = 1080 }) => {
  if (progress <= 0 || progress >= 1) return null;
  const x = -width * 0.5 + progress * width * 2;
  return (
    <g style={{ mixBlendMode: 'screen' }} data-part="light-leak">
      <defs>
        <radialGradient id="allf-leak">
          <stop offset="0" stopColor={color} stopOpacity={0.75 * Math.sin(progress * Math.PI)} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={height * 0.45} rx={width * 0.55} ry={height * 0.8} fill="url(#allf-leak)" />
    </g>
  );
};
