import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { EPISODE, TAIL_HOLD_SEC } from './dialogue';

export interface Ep08Shot {
  id: string;
  /** Beat / pause the shot is anchored to. */
  anchor: string;
  startSec: number;
  endSec: number;
}

/**
 * Shot starts, relative to a beat:
 * - `start` / `end`: the beat's own start / end.
 * - `before`: `offsetSec` before the beat starts (fixed-length shots at the tail of the previous pause).
 * - `word`: the first word cue of the beat matching `word` (mid-beat cuts).
 */
type ShotStart =
  | { beat: string; at: 'start' | 'end' }
  | { beat: string; at: 'before'; offsetSec: number }
  | { beat: string; at: 'word'; word: string; offsetSec?: number };

const start = (beat: string): ShotStart => ({ beat, at: 'start' });
const end = (beat: string): ShotStart => ({ beat, at: 'end' });
const before = (beat: string, offsetSec: number): ShotStart => ({ beat, at: 'before', offsetSec });
const word = (beat: string, w: string, offsetSec = 0): ShotStart => ({ beat, at: 'word', word: w, offsetSec });

const SHOT_PLAN: ReadonlyArray<readonly [id: string, anchor: string, start: ShotStart]> = [
  ['S01', 'b01', start('b01')],
  ['S02', 'pause(b01)', end('b01')],
  ['S03', 'pause(b01) 1.3s', before('b02', 3.5)],
  ['S04', 'pause(b01) 1.4s', before('b02', 2.2)],
  ['S05', 'pause(b01) 0.8s', before('b02', 0.8)],
  ['S06', 'b02', start('b02')],
  ['S07', 'b03', start('b03')],
  ['S08', 'b04', start('b04')],
  // New 1.1 s pause after b04: the last 0.8 s is the "114" chest close-up.
  ['S08b', 'pause(b04) 0.8s', before('b05', 0.8)],
  ['S09', 'b05', start('b05')],
  ['S10', 'pause(b05)', end('b05')],
  ['S11', 'b06', start('b06')],
  ['S12', 'b07', start('b07')],
  ['S13', 'pause(b07)', end('b07')],
  ['S14a', 'b08', start('b08')],
  // Hard cut 0.6 s after "Thì…" starts: the walk to the chair is never shown.
  ['S14b', 'b08 after "Thì…"', word('b08', 'Thì', 0.6)],
  ['S15', 'pause(b08) 0.8s', before('b09', 3.4)],
  ['S16', 'pause(b08) 1.0s', before('b09', 2.6)],
  ['S17', 'pause(b08) 1.6s', before('b09', 1.6)],
  ['S18', 'b09', start('b09')],
  ['S19', 'b10', start('b10')],
  ['S20', 'pause(b10)', end('b10')],
  ['S21', 'pause(b10) 1.0s', before('b11', 1.0)],
  ['S22', 'b11', start('b11')],
  ['S23', 'pause(b11) 1.2s', end('b11')],
  ['S24', 'pause(b11) 1.4s', before('b12', 1.4)],
  ['S25', 'b12', start('b12')],
  ['S26', 'b13', start('b13')],
  ['S27', 'b14', start('b14')],
  ['S28', 'b15', start('b15')],
  ['S29', 'b16', start('b16')],
  ['S30', 'pause(b16) 1.4s', before('b17', 2.2)],
  ['S31', 'pause(b16) 0.8s', before('b17', 0.8)],
  ['S32', 'b17', start('b17')],
  ['S33', 'b18', start('b18')],
  ['S34', 'pause(b18) 1.4s', end('b18')],
  ['S35', 'b19', start('b19')],
  ['S36', 'b20', start('b20')],
  ['S37', 'pause(b20)', end('b20')],
  ['S38', 'b21 first part', start('b21')],
  ['S39', 'b21 last part', word('b21', 'có')],
  ['S40', 'b22 first part', start('b22')],
  ['S41', 'b22 rest', word('b22', 'Hôm')],
  ['S42', 'pause(b22)', end('b22')],
  ['S43', 'b23', start('b23')],
  ['S44', 'b24', start('b24')],
  // Chú Bảy stands up and walks out (hard cut), writes on the sign, then the sign insert (0.7 s).
  ['S45a', 'pause(b24) 1.0s', before('b25', 3.6)],
  ['S45b', 'pause(b24) 1.9s', before('b25', 2.6)],
  ['S46', 'pause(b24) 0.7s', before('b25', 0.7)],
  ['S47', 'b25', start('b25')],
  ['S48', 'pause(b25), freeze frame', end('b25')],
];

/** Resolves S01–S48 against the generated timeline (falls back to the timings written in dialogue.ts). */
export function resolveEp08Shots(generated?: GeneratedEpisodeTimeline): {
  shots: Ep08Shot[];
  totalDurationSec: number;
} {
  const generatedById = new Map(generated?.beats.map((b) => [b.id, b]));
  const lastBeat = EPISODE.beats[EPISODE.beats.length - 1];
  const timelineSec =
    generated?.totalDurationSec ?? (lastBeat.endSec ?? 0) + lastBeat.pauseAfterSec;
  const totalDurationSec = timelineSec + TAIL_HOLD_SEC;

  const resolveStart = (spec: ShotStart): number => {
    const id = `ep08_${spec.beat}`;
    const gen = generatedById.get(id);
    const beat = EPISODE.beats.find((b) => b.id === id);
    const startSec = gen?.startSec ?? beat?.startSec ?? 0;
    const endSec = gen?.endSec ?? beat?.endSec ?? startSec;
    switch (spec.at) {
      case 'start':
        return startSec;
      case 'end':
        return endSec;
      case 'before':
        return startSec - spec.offsetSec;
      case 'word': {
        const hit = gen?.words.find((w) => w.word.startsWith(spec.word));
        return (hit?.startSec ?? (startSec + endSec) / 2) + (spec.offsetSec ?? 0);
      }
    }
  };

  const starts = SHOT_PLAN.map(([, , spec]) => resolveStart(spec));
  const shots = SHOT_PLAN.map(([id, anchor], i) => ({
    id,
    anchor,
    startSec: starts[i],
    endSec: starts[i + 1] ?? totalDurationSec,
  }));

  return { shots, totalDurationSec };
}
