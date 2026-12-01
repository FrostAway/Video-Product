import {VISEME_IDS, type VisemeId} from './visemes';

export interface VisemeCue {
  /** Seconds from the start of the audio clip. */
  start: number;
  end: number;
  viseme: VisemeId;
}

/** Canonical lip-sync data. Every adapter (Rhubarb, amplitude, text timing) produces this. */
export interface VisemeTrack {
  version: 1;
  duration: number;
  /** Sorted, non-overlapping. Gaps are treated as silence (X). */
  cues: VisemeCue[];
}

const isViseme = (v: unknown): v is VisemeId =>
  typeof v === 'string' && (VISEME_IDS as readonly string[]).includes(v);

/** Returns a list of problems; empty = valid. */
export function validateTrack(track: VisemeTrack): string[] {
  const problems: string[] = [];
  let prevEnd = 0;
  track.cues.forEach((cue, i) => {
    if (!isViseme(cue.viseme)) problems.push(`cue ${i}: unknown viseme ${String(cue.viseme)}`);
    if (!(cue.end > cue.start)) problems.push(`cue ${i}: end must be > start`);
    if (cue.start < prevEnd - 1e-9) problems.push(`cue ${i}: overlaps previous cue`);
    prevEnd = Math.max(prevEnd, cue.end);
  });
  return problems;
}

/** Adapter for Rhubarb Lip Sync JSON output (`rhubarb -f json`). */
export function fromRhubarbJson(input: unknown): VisemeTrack {
  const cuesRaw = (input as {mouthCues?: unknown} | null)?.mouthCues;
  if (!Array.isArray(cuesRaw)) {
    throw new Error('fromRhubarbJson: expected an object with a "mouthCues" array');
  }
  const cues: VisemeCue[] = cuesRaw.map((raw: unknown, i: number) => {
    const c = raw as {start?: unknown; end?: unknown; value?: unknown};
    if (typeof c.start !== 'number' || typeof c.end !== 'number' || !isViseme(c.value)) {
      throw new Error(`fromRhubarbJson: invalid cue at index ${i}`);
    }
    return {start: c.start, end: c.end, viseme: c.value};
  });
  const duration = cues.length > 0 ? (cues[cues.length - 1]?.end ?? 0) : 0;
  return {version: 1, duration, cues};
}

export interface CleanOptions {
  /** Cues shorter than this (seconds) are absorbed by a neighbour. ~1.5 frames at 30 fps. */
  minDuration: number;
}

/**
 * Removes flicker: merges equal neighbours and absorbs very short cues.
 * Bilabial closures (A) are kept even when short so lips visibly meet on P/B/M.
 */
export function cleanTrack(track: VisemeTrack, options: CleanOptions = {minDuration: 0.05}): VisemeTrack {
  let cues = track.cues.map((c) => ({...c}));
  let changed = true;
  while (changed) {
    changed = false;
    // merge equal neighbours that touch
    const merged: VisemeCue[] = [];
    for (const cue of cues) {
      const prev = merged[merged.length - 1];
      if (prev && prev.viseme === cue.viseme && cue.start - prev.end < 1e-6) {
        prev.end = cue.end;
        changed = true;
      } else {
        merged.push(cue);
      }
    }
    cues = merged;
    // absorb short cues
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i];
      if (!cue) continue;
      if (cue.end - cue.start >= options.minDuration || cue.viseme === 'A') continue;
      const prev = cues[i - 1];
      const next = cues[i + 1];
      if (prev && prev.end >= cue.start - 1e-6) {
        prev.end = cue.end;
      } else if (next && next.start <= cue.end + 1e-6) {
        next.start = cue.start;
      } else {
        continue;
      }
      cues.splice(i, 1);
      changed = true;
      break;
    }
  }
  return {version: 1, duration: track.duration, cues};
}
