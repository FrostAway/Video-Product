/**
 * ElevenLabs character alignment -> word timings.
 *
 * Shared by build scripts (run directly by Node, so this file uses erasable TypeScript only and no imports)
 * and episode code. Bracketed audio tags such as `[deadpan]` are skipped.
 */
export interface CharacterAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

export interface AlignedWord {
  word: string;
  startSec: number;
  endSec: number;
}

/** Resolution of the ElevenLabs alignment timestamps. */
export const ALIGNMENT_GRID_SEC = 0.08;

export function alignmentToWords(alignment?: CharacterAlignment): AlignedWord[] {
  if (!alignment?.characters?.length) return [];
  const words: AlignedWord[] = [];
  let word = '';
  let startSec: number | null = null;
  let endSec = 0;
  let inTag = false;
  const flush = () => {
    if (word && startSec !== null) words.push({ word, startSec, endSec });
    word = '';
    startSec = null;
  };

  alignment.characters.forEach((ch, i) => {
    const start = alignment.character_start_times_seconds[i] ?? 0;
    const end = alignment.character_end_times_seconds[i] ?? start;
    if (ch === '[') { flush(); inTag = true; return; }
    if (ch === ']') { inTag = false; return; }
    if (inTag) return;
    if (/\s/.test(ch)) { flush(); return; }
    if (startSec === null) startSec = start;
    word += ch;
    endSec = end;
  });
  flush();
  return words;
}

/** Playable length of a beat file: the decoded duration floored to the alignment grid (drops MP3 frame padding). */
export function playableDurationSec(fileDurationSec: number, grid: number = ALIGNMENT_GRID_SEC): number {
  return Math.round(Math.floor(fileDurationSec / grid + 1e-6) * grid * 1000) / 1000;
}

/** Keeps word timings inside the playable beat length. */
export function clampWordsToDuration(words: readonly AlignedWord[], durationSec: number): AlignedWord[] {
  return words.filter(({ startSec }) => startSec < durationSec)
    .map((word) => ({ ...word, endSec: Math.min(word.endSec, durationSec) }));
}

const plain = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** True when the aligned words spell the approved subtitle text. */
export function wordsMatchText(words: readonly AlignedWord[], textVn: string): boolean {
  return plain(words.map(({ word }) => word).join(' ')) === plain(textVn);
}
