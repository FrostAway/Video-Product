import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { EPISODE, TAIL_HOLD_SEC } from './dialogue';

export interface Ep09Shot {
  id: string;
  num: number;
  /** Beat / pause the shot is anchored to. */
  anchor: string;
  startSec: number;
  endSec: number;
}

/**
 * Shot starts, relative to a beat:
 * - `start` / `end`: the beat's own start / end.
 * - `before`: `offsetSec` before the beat starts (fixed-length shots at the tail of the previous pause).
 * - `word`: the first word cue of the beat starting with `word` (mid-beat cuts).
 */
type ShotStart =
  | { beat: string; at: 'start' | 'end' }
  | { beat: string; at: 'before'; offsetSec: number }
  | { beat: string; at: 'word'; word: string };

const start = (beat: string): ShotStart => ({ beat, at: 'start' });
const end = (beat: string): ShotStart => ({ beat, at: 'end' });
const before = (beat: string, offsetSec: number): ShotStart => ({ beat, at: 'before', offsetSec });
const word = (beat: string, w: string): ShotStart => ({ beat, at: 'word', word: w });

const SHOT_PLAN: ReadonlyArray<readonly [id: string, anchor: string, start: ShotStart]> = [
  ['S01', 'b01', start('b01')],
  ['S02', 'b02', start('b02')],
  ['S03', 'pause(b02) 0.8s', end('b02')],
  ['S04', 'b03', start('b03')],
  ['S05', 'b04', start('b04')],
  ['S06', 'pause(b04) first 1.2s', end('b04')],
  ['S07', 'pause(b04) last 0.9s + b05 (ramp + freeze tag)', before('b05', 0.9)],
  ['S08', 'b06', start('b06')],
  ['S10', 'b08', start('b08')],
  ['S11', 'b09', start('b09')],
  ['S12', 'b10', start('b10')],
  ['S13', 'b11 first sentence', start('b11')],
  ['S14', 'b11 second sentence', word('b11', 'Bọn')],
  ['S15', 'pause(b11) first 1.2s', end('b11')],
  ['S16', 'pause(b11) last 0.4s', before('b12', 0.4)],
  ['S17', 'b12', start('b12')],
  ['S18', 'b13', start('b13')],
  ['S19', 'pause(b13) first 0.9s', end('b13')],
  ['S20', 'pause(b13) last 0.5s', before('b15', 0.5)],
  ['S22', 'b15', start('b15')],
  ['S23', 'b16', start('b16')],
  ['S24', 'pause(b16) 0.6s', end('b16')],
  ['S25', 'b17', start('b17')],
  ['S26', 'pause(b17) first 1.2s (shutter + title card)', end('b17')],
  ['S27', 'pause(b17) last 1.6s (scene 2 opens)', before('b18', 1.6)],
  ['S28', 'b18', start('b18')],
  ['S29', 'b19', start('b19')],
  ['S30', 'b20', start('b20')],
  ['S31', 'b21 (0.8 s slide-out + sip, then the line)', before('b21', 0.8)],
  ['S32', 'b22', start('b22')],
  ['S33', 'pause(b22) 0.5s (lean)', end('b22')],
  ['S34', 'b23', start('b23')],
  ['S35', 'pause(b23) 3.0s (jaw drop, freeze after 1.2s)', end('b23')],
];

/** First shot of scene 2 (early morning, 10 Dec). */
export const SCENE2_FIRST_SHOT = 27;
/** S35 plays live this long, then holds a freeze frame. */
export const S35_LIVE_SEC = 1.2;

export const shotByNum = (shots: readonly Ep09Shot[], num: number): Ep09Shot =>
  shots.find((s) => s.num === num)!;

/** Resolves S01–S35 against the generated timeline (falls back to the timings written in dialogue.ts). */
export function resolveEp09Shots(generated?: GeneratedEpisodeTimeline): {
  shots: Ep09Shot[];
  totalDurationSec: number;
} {
  const generatedById = new Map(generated?.beats.map((b) => [b.id, b]));
  const lastBeat = EPISODE.beats[EPISODE.beats.length - 1];
  const timelineSec =
    generated?.totalDurationSec ?? (lastBeat.endSec ?? 0) + lastBeat.pauseAfterSec;
  const totalDurationSec = timelineSec + TAIL_HOLD_SEC;

  const resolveStart = (spec: ShotStart): number => {
    const id = `ep09_${spec.beat}`;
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
        // Without word timings: split proportionally by character count.
        const text = beat?.textVn ?? '';
        const ratio = text.indexOf(spec.word) / Math.max(1, text.length);
        return hit?.startSec ?? startSec + (endSec - startSec) * ratio;
      }
    }
  };

  const starts = SHOT_PLAN.map(([, , spec]) => resolveStart(spec));
  // S01 also covers the opening before b01.
  starts[0] = 0;
  const shots = SHOT_PLAN.map(([id, anchor], i) => ({
    id,
    // The number comes from the id, so removing a shot leaves the others' numbers alone.
    num: Number(id.slice(1)),
    anchor,
    startSec: starts[i],
    endSec: starts[i + 1] ?? totalDurationSec,
  }));

  return { shots, totalDurationSec };
}
