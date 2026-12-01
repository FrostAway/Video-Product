/**
 * The glowing divider between Huy's and Mai's halves. Renders seamKeys data (SeamState) plus visual extras.
 * - Bright core #FFF4DC, layered glow from gradients (no filters), tiny light particles drifting along it.
 * - Always breathing: core width ±1.5 px on beat pulse(); glow follows the high-band audio energy.
 * - crack > 0: the core turns grey, a jagged seeded crack spreads along it, a few glass-like shards fall.
 * - stitch > 0: small light stitches cross the seam (healing).
 * - bloom > 0: the seam swells into a wide light band and throws soft rays into both halves.
 * - flash > 0: full-frame white (the 3-frame flash when the halves slam together at peakB).
 * Coordinates are SCREEN space (draw it above both halves and their grades).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../constants';
import { useLifeMotion } from '../craft/life/LifeContext';
import { rand, randRange } from '../craft/random';
import { energy, pulse } from '../timeline/beat';
import type { SeamState } from '../timeline/seamKeys';

export interface SeamVisual extends SeamState {
  bloom?: number;
  stitch?: number;
  flash?: number;
}

const CORE = '#FFF4DC';
const CRACKED = '#9AA0A8';

const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('')}`;
};

export const Seam: React.FC<{
  state: SeamVisual;
  /** Global film frame (for beat pulse and audio energy). Defaults to the local frame. */
  globalFrame?: number;
  /** Seam centre x in screen px. */
  cx?: number;
  seed?: string;
}> = ({ state, globalFrame, cx = WIDTH / 2, seed = 'seam' }) => {
  const local = useCurrentFrame();
  const g = globalFrame ?? local;
  useLifeMotion(`seam:${seed}`, 0, { x: cx - 40, y: 0, w: 80, h: HEIGHT });
  const { gap, glow, crack, tilt } = state;
  const bloom = Math.max(0, Math.min(1, state.bloom ?? 0));
  const stitch = Math.max(0, Math.min(1, state.stitch ?? 0));
  const flash = Math.max(0, Math.min(1, state.flash ?? 0));
  const p = pulse(g, 0.5);
  const hi = energy(g, 'high');
  const coreW = 4 + (p - 0.35) * 3; // ±1.5 px around 4
  const glowK = glow * (0.75 + 0.5 * hi);
  const coreColor = mix(CORE, CRACKED, Math.min(1, crack * 1.2));

  const particles = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ y: rand('seam-p', seed, i, 'y'), v: randRange(0.6, 2.2, 'seam-p', seed, i, 'v'), dx: randRange(-14, 14, 'seam-p', seed, i, 'dx'), r: randRange(0.8, 2.2, 'seam-p', seed, i, 'r') })), [seed]);
  const crackPts = useMemo(() => {
    const n = 34;
    return Array.from({ length: n + 1 }, (_, i) => ({ y: (i / n) * HEIGHT, o: (rand('seam-crack', seed, i) * 2 - 1) }));
  }, [seed]);

  const halfGap = gap / 2;
  const edges = gap > 0.5 ? [-halfGap, halfGap] : [0];
  const glowLayers = [
    { w: 28 + 50 * bloom, o: 0.5 },
    { w: 90 + 260 * bloom, o: 0.24 },
    { w: 220 + 700 * bloom, o: 0.1 + 0.12 * bloom },
  ];
  return (
    <g data-part="seam" transform={`rotate(${tilt}, ${cx}, ${HEIGHT / 2})`}>
      <defs>
        <linearGradient id={`allf-seam-glow-${seed}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={CORE} stopOpacity={0} />
          <stop offset="0.5" stopColor={CORE} stopOpacity={1} />
          <stop offset="1" stopColor={CORE} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`allf-seam-ray-r-${seed}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={CORE} stopOpacity={0.5} />
          <stop offset="1" stopColor={CORE} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`allf-seam-ray-l-${seed}`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor={CORE} stopOpacity={0.5} />
          <stop offset="1" stopColor={CORE} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* gap between the halves */}
      {gap > 0.5 && <rect x={cx - halfGap} y={-60} width={gap} height={HEIGHT + 120} fill="#06070B" />}
      {/* layered glow */}
      <g style={{ mixBlendMode: 'screen' }}>
        {glowLayers.map((l, i) => (
          <rect key={i} x={cx - (l.w + gap) / 2} y={-60} width={l.w + gap} height={HEIGHT + 120} fill={`url(#allf-seam-glow-${seed})`} opacity={l.o * glowK * (1 - crack * 0.5)} />
        ))}
        {/* bloom rays into both halves */}
        {bloom > 0.01 &&
          [-1, 1].flatMap((side) =>
            [0.18, 0.42, 0.66, 0.86].map((yk, i) => {
              const y = yk * HEIGHT;
              const len = 380 + 520 * bloom;
              const spread = 60 + 140 * bloom;
              return (
                <polygon
                  key={`${side}-${i}`}
                  points={`${cx},${y - 10} ${cx + side * len},${y - spread} ${cx + side * len},${y + spread} ${cx},${y + 10}`}
                  fill={`url(#allf-seam-ray-${side < 0 ? 'l' : 'r'}-${seed})`}
                  opacity={0.35 * bloom}
                />
              );
            })
          )}
      </g>
      {/* core line(s) */}
      {edges.map((ex, i) => (
        <rect key={i} x={cx + ex - coreW / 2} y={-60} width={coreW} height={HEIGHT + 120} fill={coreColor} opacity={0.75 + 0.25 * glow} />
      ))}
      {/* crack */}
      {crack > 0.01 && (
        <>
          <polyline
            points={crackPts.map((c) => `${cx + c.o * (3 + crack * 16)},${c.y}`).join(' ')}
            fill="none"
            stroke="#F2F4F7"
            strokeWidth={1.4 + crack * 1.6}
            strokeLinejoin="miter"
            opacity={Math.min(1, crack * 1.4)}
          />
          {crackPts
            .filter((_, i) => i % 6 === 3)
            .map((c, i) => (
              <path key={i} d={`M ${cx + c.o * 10} ${c.y} l ${(i % 2 ? 1 : -1) * 22 * crack} ${8 * crack} l ${(i % 2 ? 1 : -1) * 10 * crack} ${14 * crack}`} fill="none" stroke="#E6E9EE" strokeWidth={1.1} opacity={crack} />
            ))}
          {/* falling shards */}
          {crack > 0.3 &&
            Array.from({ length: 6 }, (_, i) => {
              const period = Math.round(randRange(70, 130, 'shard', seed, i, 'p'));
              const t = ((local + rand('shard', seed, i, 'o') * period) % period) / period;
              const x = cx + randRange(-16, 16, 'shard', seed, i, 'x') + t * randRange(-30, 30, 'shard', seed, i, 'dx');
              const y = randRange(80, 700, 'shard', seed, i, 'y') + t * t * 420;
              const s = randRange(3, 7, 'shard', seed, i, 's');
              return <polygon key={i} points={`0,${-s} ${s * 0.7},${s * 0.6} ${-s * 0.6},${s * 0.4}`} transform={`translate(${x}, ${y}) rotate(${t * 540})`} fill="#E9EEF4" opacity={(1 - t) * 0.8 * crack} />;
            })}
        </>
      )}
      {/* stitches */}
      {stitch > 0.01 &&
        Array.from({ length: 11 }, (_, i) => {
          const y = ((i + 0.5) / 11) * HEIGHT;
          const w = 10 * stitch;
          return <path key={i} d={`M ${cx - w} ${y - w} L ${cx + w} ${y + w} M ${cx + w} ${y - w} L ${cx - w} ${y + w}`} stroke={CORE} strokeWidth={2} strokeLinecap="round" opacity={stitch} />;
        })}
      {/* particles drifting up along the seam */}
      {particles.map((pt, i) => {
        const y = ((((pt.y * HEIGHT - local * pt.v) % HEIGHT) + HEIGHT) % HEIGHT);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(local * 0.07 + i));
        return <circle key={i} cx={cx + pt.dx * (0.6 + bloom)} cy={y} r={pt.r} fill={CORE} opacity={tw * glowK * (1 - crack * 0.6)} />;
      })}
      {flash > 0 && <rect x={-WIDTH} y={-HEIGHT} width={WIDTH * 3} height={HEIGHT * 3} fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};
