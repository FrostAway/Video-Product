import alignment from '../../../../public/quan-tra-da/audio/ep03-tra-gop-diem_timeline.json';

function wordsFor(beatId: string) {
  return alignment.beats.find((beat) => beat.id === beatId)?.words ?? [];
}

export function ep03WordTimings(beatId: string, start: number, end: number) {
  return wordsFor(beatId)
    .map((word) => ({ word: word.word, start: Math.max(start, word.startSec), end: Math.min(end, word.endSec) }))
    .filter((word) => word.end > word.start);
}

export function alignedPhrase(beatId: string, phrase: string, occurrence = 0): number {
  const normalize = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const target = phrase.split(' ').map(normalize);
  const words = wordsFor(beatId);
  const matches = words.filter((_, index) =>
    target.every((word, offset) => normalize(words[index + offset]?.word ?? '') === word)
  );
  const match = matches[occurrence];
  if (!match) throw new Error(`Missing EP03 alignment: ${beatId} / ${phrase}`);
  return match.startSec;
}
