import {cleanTrack, type VisemeCue, type VisemeTrack} from './track';
import type {VisemeId} from './visemes';

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

/**
 * Maps a single word into a sequence of coarse visemes (Rhubarb A-H set)
 * using English grapheme rules (docs/04):
 * - Bilabials (M, B, P) -> 'A'
 * - Labiodentals (F, V, PH) -> 'G'
 * - Alveolar lateral (L) -> 'H'
 * - Rounded / puckered (W, U, OO, OU, OW) -> 'F'
 * - Mid-rounded (O) -> 'E'
 * - Wide open (A) -> 'D'
 * - Open front (E) -> 'C'
 * - Clenched / spread (I, Y, S, Z, T, D, K, G, N, R, C, J, H, Q, X) -> 'B'
 */
export function wordToVisemes(rawWord: string): VisemeId[] {
  const cleaned = rawWord.toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned.length === 0) return ['X'];

  const tokens: VisemeId[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const two = cleaned.slice(i, i + 2);
    if (two === 'PH') {
      tokens.push('G');
      i += 2;
      continue;
    }
    if (two === 'OO' || two === 'OU' || two === 'OW') {
      tokens.push('F');
      i += 2;
      continue;
    }
    if (two === 'EE' || two === 'EA' || two === 'SH' || two === 'CH' || two === 'TH') {
      tokens.push('B');
      i += 2;
      continue;
    }
    if (two === 'AH' || two === 'AR' || two === 'AA') {
      tokens.push('D');
      i += 2;
      continue;
    }

    const ch = cleaned[i]!;
    if (ch === 'M' || ch === 'B' || ch === 'P') {
      tokens.push('A');
    } else if (ch === 'F' || ch === 'V') {
      tokens.push('G');
    } else if (ch === 'L') {
      tokens.push('H');
    } else if (ch === 'W' || ch === 'U') {
      tokens.push('F');
    } else if (ch === 'O') {
      tokens.push('E');
    } else if (ch === 'A') {
      tokens.push('D');
    } else if (ch === 'E') {
      tokens.push('C');
    } else {
      tokens.push('B');
    }
    i += 1;
  }

  // Collapse consecutive duplicates inside the same word (except keep at most 4 segments per word)
  const deduped: VisemeId[] = [];
  for (const v of tokens) {
    if (deduped[deduped.length - 1] !== v) {
      deduped.push(v);
    }
  }

  // Ensure every spoken word has at least one open vowel shape if it has no vowels
  if (deduped.length === 0) return ['C'];
  return deduped.slice(0, 5);
}

/**
 * Converts word-level timestamps into a cleaned `VisemeTrack` (docs/04).
 */
export function fromWordTimings(
  words: readonly WordTiming[],
  totalDuration?: number,
): VisemeTrack {
  const cues: VisemeCue[] = [];
  let cursor = 0;

  for (const w of words) {
    const wStart = Number(w.start.toFixed(4));
    const wEnd = Number(w.end.toFixed(4));
    if (wEnd <= wStart) continue;
    if (wStart > cursor + 0.04) {
      cues.push({start: cursor, end: wStart, viseme: 'X'});
      cursor = wStart;
    }
    const start = Math.max(cursor, wStart);
    const dur = wEnd - start;
    if (dur <= 0.01) continue;

    const visemes = wordToVisemes(w.word);
    // Give bilabial 'A' closures a crisp ~0.055s slot and distribute remaining time across vowels/consonants
    const weights = visemes.map((v) =>
      v === 'A' ? 0.6 : v === 'D' || v === 'C' || v === 'E' ? 1.4 : 0.9,
    );
    const weightSum = weights.reduce((a, b) => a + b, 0);

    let subCursor = start;
    for (let idx = 0; idx < visemes.length; idx++) {
      const segDur = (dur * weights[idx]!) / weightSum;
      const rawEnd = idx === visemes.length - 1 ? wEnd : subCursor + segDur;
      const segEnd = Math.max(subCursor + 0.001, Number(rawEnd.toFixed(4)));
      if (segEnd <= wEnd + 1e-6) {
        cues.push({
          start: subCursor,
          end: segEnd,
          viseme: visemes[idx]!,
        });
        subCursor = segEnd;
      }
    }
    cursor = subCursor;
  }

  const endDuration = Math.max(cursor, totalDuration ?? cursor);
  if (endDuration > cursor + 0.02) {
    cues.push({
      start: Number(cursor.toFixed(4)),
      end: Number(endDuration.toFixed(4)),
      viseme: 'X',
    });
  }

  return cleanTrack(
    {
      version: 1,
      duration: Number(endDuration.toFixed(4)),
      cues,
    },
    {minDuration: 0.045},
  );
}

/**
 * Converts a plain text line + start time + duration into a cleaned `VisemeTrack`
 * by distributing word durations proportionally to character count and punctuation pauses.
 */
export function fromTextAndDuration(
  text: string,
  start: number,
  duration: number,
): VisemeTrack {
  const rawTokens = text
    .trim()
    .split(/\s+/)
    .filter((tok) => tok.length > 0);
  if (rawTokens.length === 0 || duration <= 0) {
    return {version: 1, duration: Math.max(0, start + duration), cues: []};
  }

  const weights = rawTokens.map((tok) => {
    const letters = tok.replace(/[^a-zA-Z]/g, '').length || 1;
    const hasPause = /[,.;!?]$/.test(tok);
    return {letters, pauseWeight: hasPause ? 1.8 : 0.25};
  });

  const totalUnits = weights.reduce((acc, w) => acc + w.letters + w.pauseWeight, 0);
  const words: WordTiming[] = [];
  let cursor = start;

  for (let i = 0; i < rawTokens.length; i++) {
    const w = weights[i]!;
    const wordDur = (duration * w.letters) / totalUnits;
    const pauseDur = (duration * w.pauseWeight) / totalUnits;
    const wordStart = cursor;
    const wordEnd = wordStart + wordDur;
    words.push({
      word: rawTokens[i]!,
      start: wordStart,
      end: wordEnd,
    });
    cursor = wordEnd + pauseDur;
  }

  return fromWordTimings(words, start + duration);
}
