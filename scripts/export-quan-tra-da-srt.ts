import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { DialogueBeat, EpisodeScript } from '../src/quan-tra-da/shared/types';

const NO_TRAILING_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'to',
  'in',
  'on',
  'at',
  'for',
  'with',
  'by',
  'from',
  'and',
  'or',
  'but',
]);

function isForbiddenTrailingWord(word: string): boolean {
  const norm = word.toLowerCase().replace(/[^a-z]/g, '');
  return NO_TRAILING_WORDS.has(norm);
}

function wrapWordsToLines(words: string[], maxCharsPerLine: number): string[] {
  const lineWords: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const word of words) {
    if (current.length === 0) {
      current.push(word);
      currentLen = word.length;
    } else if (currentLen + 1 + word.length <= maxCharsPerLine) {
      current.push(word);
      currentLen += 1 + word.length;
    } else {
      lineWords.push(current);
      current = [word];
      currentLen = word.length;
    }
  }
  if (current.length > 0) lineWords.push(current);

  // Never end a line on an article or preposition if shifting to next line fits
  for (let i = 0; i < lineWords.length - 1; i++) {
    const cur = lineWords[i];
    const next = lineWords[i + 1];
    if (cur.length > 1 && isForbiddenTrailingWord(cur[cur.length - 1])) {
      const moved = cur[cur.length - 1];
      const nextLen = next.join(' ').length + 1 + moved.length;
      if (nextLen <= maxCharsPerLine + 4) {
        cur.pop();
        next.unshift(moved);
      }
    }
  }

  return lineWords.map((lw) => lw.join(' '));
}

function splitEnglishSubtitleChunks(
  text: string,
  maxCharsPerLine = 32,
  maxLines = 2
): string[][] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const rawSegments = cleaned
    .split(/(?<=[.!?,;:\u2014])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const maxChunkChars = maxCharsPerLine * maxLines - 4;
  const segments: string[] = [];
  for (const seg of rawSegments) {
    const prev = segments[segments.length - 1];
    if (
      prev &&
      !/[.!?]$/.test(prev) &&
      prev.length + 1 + seg.length <= maxChunkChars
    ) {
      const merged = `${prev} ${seg}`;
      if (
        wrapWordsToLines(merged.split(/\s+/), maxCharsPerLine).length <= maxLines
      ) {
        segments[segments.length - 1] = merged;
        continue;
      }
    }
    segments.push(seg);
  }

  const wordChunks: string[][] = [];
  for (const seg of segments) {
    const words = seg.split(/\s+/).filter(Boolean);
    const wrapped = wrapWordsToLines(words, maxCharsPerLine);
    if (wrapped.length <= maxLines) {
      wordChunks.push(words);
    } else {
      for (let i = 0; i < wrapped.length; i += maxLines) {
        const subWords = wrapped.slice(i, i + maxLines).join(' ').split(/\s+/);
        wordChunks.push(subWords);
      }
    }
  }

  // Never end a non-final chunk on an article/preposition
  for (let i = 0; i < wordChunks.length - 1; i++) {
    const cur = wordChunks[i];
    if (cur.length > 1 && isForbiddenTrailingWord(cur[cur.length - 1])) {
      wordChunks[i + 1].unshift(cur.pop()!);
    }
  }

  return wordChunks.map((words) => wrapWordsToLines(words, maxCharsPerLine));
}

function formatSrtTimestamp(sec: number): string {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');
  return `${pad2(h)}:${pad2(m)}:${pad2(s)},${pad3(ms)}`;
}

function resolveEpisodeDir(epArg: string): { epDir: string; epSlug: string } {
  const episodesRoot = path.resolve(
    process.cwd(),
    'src/quan-tra-da/episodes'
  );
  const direct = path.join(episodesRoot, epArg);
  if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) {
    return { epDir: direct, epSlug: epArg };
  }
  const prefix = /^\d+$/.test(epArg)
    ? `ep${epArg.padStart(2, '0')}`
    : epArg.toLowerCase();
  const entries = fs.readdirSync(episodesRoot);
  const match = entries.find(
    (name) =>
      name.toLowerCase() === prefix ||
      name.toLowerCase().startsWith(`${prefix}-`)
  );
  if (!match) {
    throw new Error(`Episode folder not found for "${epArg}"`);
  }
  return { epDir: path.join(episodesRoot, match), epSlug: match };
}

interface SrtCue {
  lines: string[];
  startSec: number;
  endSec: number;
}

function buildEpisodeCues(
  epSlug: string,
  beats: readonly DialogueBeat[],
  lang: 'en' | 'vn'
): SrtCue[] {
  const cues: SrtCue[] = [];

  for (const beat of beats) {
    if (beat.simultaneousWith) continue;
    if (beat.startSec === undefined || beat.endSec === undefined) continue;

    const rawText = lang === 'vn' ? beat.textVn : (beat.textEn ?? '');
    const chunks = splitEnglishSubtitleChunks(rawText, 32, 2);
    if (chunks.length === 0) continue;

    const totalChars = chunks.reduce((sum, c) => sum + c.join(' ').length, 0);
    const dur = Math.max(0.05, beat.endSec - beat.startSec);
    let cursor = beat.startSec;

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const weight =
        totalChars > 0 ? chunk.join(' ').length / totalChars : 1 / chunks.length;
      const end =
        i === chunks.length - 1 ? beat.endSec : cursor + dur * weight;
      cues.push({ lines: chunk, startSec: cursor, endSec: end });
      cursor = end;
    }
  }

  // Episode 1 S21 notebook insert cues synced to each handwritten line's write-on
  if (epSlug === 'ep01-mua-tai') {
    const b18 = beats.find((b) => b.id === 'ep01_b18');
    if (b18 && b18.endSec !== undefined) {
      const t0 = b18.endSec;
      const insertLines = [
        { text: 'Payment 1: 1 iced tea', startSec: t0, endSec: t0 + 0.62 },
        {
          text: 'Payment 2: 1 pack of sunflower seeds',
          startSec: t0 + 0.62,
          endSec: t0 + 1.24,
        },
        { text: 'Payment 3: owed', startSec: t0 + 1.24, endSec: t0 + 2.7 },
      ];
      for (const item of insertLines) {
        cues.push({
          lines: wrapWordsToLines(item.text.split(/\s+/), 32).slice(0, 2),
          startSec: item.startSec,
          endSec: item.endSec,
        });
      }
    }
  }

  cues.sort((a, b) => a.startSec - b.startSec);

  // Ensure strictly non-overlapping sequential cues
  for (let i = 0; i < cues.length - 1; i++) {
    if (cues[i].endSec > cues[i + 1].startSec) {
      cues[i].endSec = cues[i + 1].startSec;
    }
  }

  return cues;
}

async function main() {
  const argv = process.argv.slice(2);
  let ep = 'ep01-mua-tai';
  let outArg = '';
  let lang: 'en' | 'vn' = 'en';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ep' && argv[i + 1]) ep = argv[++i];
    else if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i];
    else if (argv[i] === '--lang' && argv[i + 1]) {
      const val = argv[++i].toLowerCase();
      lang = val === 'vn' || val === 'vi' ? 'vn' : 'en';
    }
  }

  const { epDir, epSlug } = resolveEpisodeDir(ep);
  const scriptCandidate = path.join(epDir, 'script.ts');
  const dialogueCandidate = path.join(epDir, 'dialogue.ts');
  const scriptFile = fs.existsSync(scriptCandidate)
    ? scriptCandidate
    : dialogueCandidate;
  const scriptUrl = pathToFileURL(scriptFile).href;
  const mod = (await import(scriptUrl)) as { EPISODE: EpisodeScript };
  const cues = buildEpisodeCues(epSlug, mod.EPISODE.beats, lang);

  const srtText =
    cues
      .map(
        (c, idx) =>
          `${idx + 1}\n${formatSrtTimestamp(c.startSec)} --> ${formatSrtTimestamp(c.endSec)}\n${c.lines.join('\n')}`
      )
      .join('\n\n') + '\n';

  const ext = lang === 'vn' ? 'vi.srt' : 'en.srt';
  const outPath = outArg
    ? path.resolve(process.cwd(), outArg)
    : path.resolve(process.cwd(), `out/quan-tra-da/${epSlug}.${ext}`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, srtText, 'utf8');

  const lastCue = cues[cues.length - 1];
  console.log(`Exported ${cues.length} cues -> ${outPath}`);
  if (lastCue) {
    console.log(`Last cue ends at: ${formatSrtTimestamp(lastCue.endSec)} (${lastCue.endSec.toFixed(3)}s)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
