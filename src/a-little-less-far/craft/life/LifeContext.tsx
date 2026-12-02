/**
 * LIFE REGISTRY + DEAD-FRAME DETECTOR (CLAUDE.md rule 8: ≥3 independent in-world motions per frame).
 *
 * Every moving life / atmos / light component calls useLifeMotion(id, period, bbox) during render.
 * - Only VISIBLE motions count: the bbox (world coords) must intersect the current camera view
 *   (which, inside a SplitStage half, is already limited to that half's clip).
 * - Deduped by id (re-renders never double count).
 * - period in frames (0 = aperiodic seeded noise). Motions whose periods are near-integer multiples of each
 *   other (ratio ≤ 8, within ±0.08) are grouped: they visibly lock together and count as ONE independent motion.
 * - Camera moves never register.
 * <LifeOverlay/> (dev only; render it as the LAST child of the provider) shows the count: red < 3,
 * yellow when multiple-period pairs exist. It never belongs in a final render.
 */
import React, { createContext, useContext, useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { type Rect, intersects, useCamera } from '../../core/cameraContext';

export interface LifeMotion {
  id: string;
  /** Frames; 0 = aperiodic. */
  period: number;
  /**
   * Motions that are ONE idea (two identical clock tickers, a curtain and its reflection / shadow) share a
   * group: they count once and are never flagged as a multiple-period clash.
   */
  group?: string;
}

class LifeRegistry {
  motions = new Map<string, LifeMotion>();
}

const LifeContext = createContext<LifeRegistry | null>(null);

export const LifeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  // a fresh registry per frame
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reg = useMemo(() => new LifeRegistry(), [frame]);
  return <LifeContext.Provider value={reg}>{children}</LifeContext.Provider>;
};

/** Register an in-world motion for the dead-frame detector. bbox is in world coordinates. */
export const useLifeMotion = (id: string, period: number, bbox?: Rect, active = true, group?: string): void => {
  const reg = useContext(LifeContext);
  const cam = useCamera();
  if (!reg || !active) return;
  if (bbox && !intersects(bbox, cam.view)) return;
  if (!reg.motions.has(id)) reg.motions.set(id, { id, period: Math.max(0, period), ...(group ? { group } : {}) });
};

/**
 * Two periods visibly lock when their ratio is close to a small integer (≤ 8): within ±0.08 of it.
 * Larger ratios (e.g. a 30-frame tick vs a 2000-frame drift) never read as a repeating pattern.
 */
const isMultiple = (a: number, b: number) => {
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  if (small <= 0) return false;
  const r = big / small;
  return r <= 8.5 && Math.abs(r - Math.round(r)) < 0.08;
};

export interface LifeSummary {
  independent: number;
  motions: LifeMotion[];
  multiplePairs: Array<[string, string]>;
}

export const summarizeLife = (all: LifeMotion[]): LifeSummary => {
  // one idea = one motion (see LifeMotion.group)
  const seen = new Set<string>();
  const motions = all.filter((m) => {
    if (!m.group) return true;
    if (seen.has(m.group)) return false;
    seen.add(m.group);
    return true;
  });
  const periodic = motions.filter((m) => m.period > 0);
  const aperiodic = motions.filter((m) => m.period <= 0);
  const parent = periodic.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const pairs: Array<[string, string]> = [];
  for (let i = 0; i < periodic.length; i++) {
    for (let j = i + 1; j < periodic.length; j++) {
      if (isMultiple(periodic[i].period, periodic[j].period)) {
        pairs.push([periodic[i].id, periodic[j].id]);
        parent[find(i)] = find(j);
      }
    }
  }
  const groups = new Set(periodic.map((_, i) => find(i))).size;
  return { independent: groups + aperiodic.length, motions: all, multiplePairs: pairs };
};

/** Dev overlay. Place as the LAST child inside <LifeProvider>. `logLow` prints frames with < 3 motions to the console. */
export const LifeOverlay: React.FC<{ x?: number; y?: number; logLow?: boolean; label?: string }> = ({ x = 1560, y = 20, logLow = false, label }) => {
  const reg = useContext(LifeContext);
  const frame = useCurrentFrame();
  if (!reg) return null;
  const s = summarizeLife([...reg.motions.values()]);
  const red = s.independent < 3;
  const yellow = !red && s.multiplePairs.length > 0;
  if (logLow && red) {
    // eslint-disable-next-line no-console
    console.log(`[life-dead-frame] ${label ?? ''} frame=${frame} independent=${s.independent}`);
  }
  const color = red ? '#D7263D' : yellow ? '#E0A800' : '#2F8F4E';
  return (
    <g data-part="life-overlay" fontFamily='"Segoe UI", Arial, sans-serif'>
      <rect x={x} y={y} width={340} height={30 + Math.min(8, s.motions.length) * 17 + (s.multiplePairs.length ? 18 : 0)} rx={8} fill="#111418" opacity={0.78} />
      <circle cx={x + 18} cy={y + 17} r={8} fill={color} />
      <text x={x + 34} y={y + 22} fontSize={15} fill="#FFFFFF">
        life: {s.independent} independent / {s.motions.length} visible
      </text>
      {s.motions.slice(0, 8).map((m, i) => (
        <text key={m.id} x={x + 14} y={y + 44 + i * 17} fontSize={12} fill="#C8CED6">
          {m.id} · {m.period > 0 ? `${m.period.toFixed(0)} f` : 'noise'}
        </text>
      ))}
      {s.multiplePairs.length > 0 && (
        <text x={x + 14} y={y + 44 + Math.min(8, s.motions.length) * 17} fontSize={12} fill="#E0A800">
          multiples: {s.multiplePairs.map((p) => p.join('≈')).join(', ')}
        </text>
      )}
    </g>
  );
};
