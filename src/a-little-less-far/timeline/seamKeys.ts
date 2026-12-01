/**
 * Seam keyframes for every split shot.
 *
 * Keys are anchored to the timeline, never to absolute frames:
 * - S(n)        → n frames after the shot's first frame
 * - E(n)        → n frames before the shot's last frame (E(0) = last frame)
 * - B(n)        → on the n-th beat inside the shot (B(0) = first beat in the shot)
 * - H(hit, n)   → n frames after a hit (negative = before), e.g. H('N3', -5)
 * Re-timing a shot or a hit in timeline.ts moves its seam animation with it.
 * Full-frame shots have no seam (seamAt returns null).
 *
 * Story arc of the seam:
 * - Act 1: steady, warm-white glow, closed.
 * - Act 2: hairline crack appears and grows; the halves drift apart; flash at N3 - 5.
 * - Act 3: widest gap, dimmest glow, deep crack; the rebuild shot starts closing it.
 * - Act 4: gap closes in beat-steps (shot 34), glow blooms (shot 35) and the seam vanishes
 *   exactly at peakB, the cut into full-frame shot 36.
 */
import { interpolate } from 'remotion';
import { HITS, SHOTS, beatsInShot, shot, type HitId } from './timeline';

export interface SeamState {
  /** Gap between the two halves, in px (0 = touching). */
  gap: number;
  /** Glow intensity 0..1. */
  glow: number;
  /** Crack amount 0..1 (0 = clean line, 1 = fully cracked). */
  crack: number;
  /** Tilt of the seam in degrees (+ = top leans frame-right). */
  tilt: number;
}

export type Anchor =
  | { kind: 'start'; offset: number }
  | { kind: 'end'; offset: number }
  | { kind: 'beat'; index: number }
  | { kind: 'hit'; hit: HitId; offset: number };

export interface SeamKey extends SeamState {
  at: Anchor;
}

export interface SeamTrack {
  keys: readonly SeamKey[];
  /** Hold each value until the next beat, so changes land as steps on the beat grid. */
  stepOnBeats?: boolean;
}

export const S = (offset = 0): Anchor => ({ kind: 'start', offset });
export const E = (offset = 0): Anchor => ({ kind: 'end', offset });
export const B = (index: number): Anchor => ({ kind: 'beat', index });
export const H = (hit: HitId, offset = 0): Anchor => ({ kind: 'hit', hit, offset });

const CALM: SeamState = { gap: 0, glow: 0.6, crack: 0, tilt: 0 };

const k = (at: Anchor, s: Partial<SeamState> = {}): SeamKey => ({ at, ...CALM, ...s });
const track = (...keys: SeamKey[]): SeamTrack => ({ keys });

const SEAM_TRACKS: Readonly<Record<number, SeamTrack>> = {
  // Act 1 — Routine
  1: track(k(S(), { glow: 0 }), k(E(), { glow: 0.5 })),
  2: track(k(S(), { glow: 0.5 }), k(E(), { glow: 0.6 })),
  4: track(k(H('N1'), { glow: 1 }), k(B(2)), k(E())), // N1 flash, settles within 2 beats
  12: track(k(S()), k(E(), { glow: 0.15 })), // break: seam dims
  17: track(k(S(), { glow: 0.4 }), k(E(), { glow: 0.5, crack: 0.05 })),
  // Act 2 — Crack
  18: track(k(S(), { glow: 0.5, crack: 0.05 }), k(E(), { glow: 0.45, crack: 0.15, gap: 2 })),
  20: track(k(S(), { glow: 0.45, crack: 0.15, gap: 2 }), k(E(), { glow: 0.4, crack: 0.25, gap: 4 })),
  21: track(k(S(), { glow: 0.4, crack: 0.25, gap: 4 }), k(E(), { glow: 0.35, crack: 0.35, gap: 6 })),
  22: track(k(S(), { glow: 0.35, crack: 0.35, gap: 6 }), k(E(), { glow: 0.3, crack: 0.45, gap: 9, tilt: -1 })),
  23: track(
    k(S(), { glow: 0.3, crack: 0.45, gap: 9, tilt: -1 }),
    k(H('N3', -7), { glow: 0.25, crack: 0.6, gap: 12, tilt: -2 }),
    k(H('N3', -5), { glow: 1, crack: 0.8, gap: 12, tilt: -2 }), // flash at N3 - 5
    k(E(), { glow: 0.6, crack: 0.9, gap: 14, tilt: -2 }),
  ),
  // Act 3 — Bottom
  24: track(
    k(H('N3'), { glow: 0.9, crack: 1, gap: 16, tilt: -2 }), // N3: cracks; the handwritten text heals over it
    k(B(4), { glow: 0.3, crack: 1, gap: 24 }),
    k(E(), { glow: 0.3, crack: 0.5, gap: 24 }),
  ),
  25: track(k(S(), { glow: 0.3, crack: 0.5, gap: 24 }), k(E(), { glow: 0.25, crack: 0.6, gap: 32 })),
  26: track(k(S(), { glow: 0.25, crack: 0.6, gap: 32 }), k(E(), { glow: 0.2, crack: 0.65, gap: 38 })),
  27: track(k(S(), { glow: 0.2, crack: 0.65, gap: 38 }), k(E(), { glow: 0.2, crack: 0.7, gap: 40 })),
  28: track(k(S(), { glow: 0.2, crack: 0.7, gap: 40 }), k(E(), { glow: 0.3, crack: 0.7, gap: 40 })),
  29: track(k(S(), { glow: 0.2, crack: 0.7, gap: 44 }), k(E(), { glow: 0.12, crack: 0.75, gap: 56 })),
  30: track(k(S(), { glow: 0.12, crack: 0.75, gap: 56 }), k(E(), { glow: 0.1, crack: 0.8, gap: 60 })),
  31: track(k(S(), { glow: 0.08, crack: 0.8, gap: 60 }), k(E(), { glow: 0.05, crack: 0.8, gap: 60 })),
  32: track(k(S(), { glow: 0.05, crack: 0.8, gap: 60 }), k(E(), { glow: 0.1, crack: 0.75, gap: 58 })),
  33: { keys: [k(S(), { glow: 0.1, crack: 0.75, gap: 58 }), k(E(), { glow: 0.5, crack: 0.3, gap: 20 })], stepOnBeats: true }, // rebuild montage
  // Act 4 — Reunion
  34: { keys: [k(H('N4'), { glow: 0.6, crack: 0.25, gap: 18 }), k(E(), { glow: 0.8, crack: 0.1, gap: 6 })], stepOnBeats: true }, // closes in steps, one per beat
  35: track(k(H('peakA'), { glow: 1, crack: 0.1, gap: 6 }), k(H('peakB', -1), { glow: 1, crack: 0, gap: 0 })), // blooms; vanishes at peakB (cut to full-frame 36)
};

const DEFAULT_TRACK: SeamTrack = track(k(S()), k(E()));

/** Shot-local frame of an anchor inside shot `n`. */
export const resolveAnchor = (n: number, at: Anchor): number => {
  const s = shot(n);
  switch (at.kind) {
    case 'start':
      return at.offset;
    case 'end':
      return s.durationInFrames - 1 - at.offset;
    case 'beat': {
      const beats = beatsInShot(n);
      const f = beats[at.index];
      if (f === undefined) throw new Error(`[seamKeys] shot ${n} has no beat ${at.index} (it has ${beats.length})`);
      return f;
    }
    case 'hit':
      return HITS[at.hit] + at.offset - s.from;
  }
};

export const seamTrackFor = (n: number): SeamTrack | null => {
  if (shot(n).layout === 'full') return null;
  return SEAM_TRACKS[n] ?? DEFAULT_TRACK;
};

/** Seam state for shot `n` at shot-local frame `localFrame`, or null for full-frame shots. */
export const seamAt = (n: number, localFrame: number): SeamState | null => {
  const tr = seamTrackFor(n);
  if (!tr) return null;
  let f = localFrame;
  if (tr.stepOnBeats) {
    // Hold the value of the most recent beat in this shot (frame 0 if none yet).
    const beats = beatsInShot(n);
    f = beats.filter((b) => b <= localFrame).pop() ?? 0;
    // Make the last step land on the final key value.
    if (beats.length > 0 && f === beats[beats.length - 1]) f = shot(n).durationInFrames - 1;
  }
  const frames = tr.keys.map((key) => resolveAnchor(n, key.at));
  const opts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const field = (name: keyof SeamState) =>
    tr.keys.length === 1 ? tr.keys[0][name] : interpolate(f, frames, tr.keys.map((key) => key[name]), opts);
  return { gap: field('gap'), glow: field('glow'), crack: field('crack'), tilt: field('tilt') };
};

export const validateSeamKeys = (): void => {
  const errors: string[] = [];
  for (const [nStr, tr] of Object.entries(SEAM_TRACKS)) {
    const n = Number(nStr);
    if (!SHOTS[n - 1]) {
      errors.push(`seam keys for unknown shot ${n}`);
      continue;
    }
    if (shot(n).layout === 'full') errors.push(`seam keys for full-frame shot ${n}`);
    let prev = -Infinity;
    tr.keys.forEach((key, i) => {
      let f: number;
      try {
        f = resolveAnchor(n, key.at);
      } catch (e) {
        errors.push((e as Error).message);
        return;
      }
      if (f < 0 || f >= shot(n).durationInFrames) errors.push(`shot ${n} key ${i} resolves to local ${f}, outside the shot`);
      if (f <= prev) errors.push(`shot ${n} key ${i}: frames must increase (${prev} → ${f})`);
      prev = f;
    });
  }
  if (errors.length > 0) throw new Error(`[seamKeys] invalid:\n- ${errors.join('\n- ')}`);
};

validateSeamKeys();
