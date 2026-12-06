/**
 * Builds an episode's per-beat voice timing from existing ElevenLabs beat files. No TTS calls.
 *
 *   node scripts/build-quan-tra-da-beat-timing.ts <episode-id>
 *
 * Reads   public/quan-tra-da/audio/<episode-id>_beats/<beat>.mp3 + <beat>.timestamps.json
 * Writes  src/quan-tra-da/episodes/<episode-id>/voiceTiming.json
 *
 * Each entry holds the playable duration and beat-relative word timings converted from the
 * character alignment. Entries whose alignment hash is unchanged keep their measured duration.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  alignmentToWords,
  clampWordsToDuration,
  playableDurationSec,
  wordsMatchText,
  type AlignedWord,
  type CharacterAlignment,
} from '../src/quan-tra-da/shared/audio/alignmentWords.ts';

interface BeatAlignmentFile {
  id: string;
  speakerId: string;
  textVn: string;
  hash?: string;
  alignment: CharacterAlignment;
}

interface BeatTimingEntry {
  id: string;
  speakerId: string;
  textVn: string;
  hash?: string;
  fileDurationSec?: number;
  durationSec: number;
  words: AlignedWord[];
}

const episodeId = process.argv[2];
if (!episodeId) throw new Error('Usage: node scripts/build-quan-tra-da-beat-timing.ts <episode-id>');

const root = path.resolve(import.meta.dirname, '..');
const beatsDir = path.join(root, 'public', 'quan-tra-da', 'audio', `${episodeId}_beats`);
const outFile = path.join(root, 'src', 'quan-tra-da', 'episodes', episodeId, 'voiceTiming.json');
if (!fs.existsSync(beatsDir)) throw new Error(`Missing beat folder: ${beatsDir}`);

const previous = new Map<string, BeatTimingEntry>(fs.existsSync(outFile)
  ? (JSON.parse(fs.readFileSync(outFile, 'utf8')) as BeatTimingEntry[]).map((entry) => [entry.id, entry])
  : []);

function probeDuration(file: string): number {
  const result = spawnSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'csv=p=0', `"${file}"`], { cwd: root, encoding: 'utf8', shell: true });
  const value = Number(result.stdout.trim().split(/\r?\n/).pop());
  if (result.status !== 0 || !Number.isFinite(value) || value <= 0) {
    throw new Error(`ffprobe failed for ${file}: ${result.stderr}`);
  }
  return value;
}

const ids = fs.readdirSync(beatsDir)
  .filter((name) => name.endsWith('.timestamps.json'))
  .map((name) => name.replace(/\.timestamps\.json$/, ''))
  .sort();

const problems: string[] = [];
const entries: BeatTimingEntry[] = ids.flatMap((id) => {
  const mp3 = path.join(beatsDir, `${id}.mp3`);
  if (!fs.existsSync(mp3)) { problems.push(`${id}: missing mp3`); return []; }
  const source = JSON.parse(fs.readFileSync(path.join(beatsDir, `${id}.timestamps.json`), 'utf8')) as BeatAlignmentFile;
  const cached = previous.get(id);
  const reuse = cached && cached.hash !== undefined && cached.hash === source.hash && cached.fileDurationSec;
  const fileDurationSec = reuse ? cached.fileDurationSec! : Number(probeDuration(mp3).toFixed(6));
  const durationSec = playableDurationSec(fileDurationSec);
  const words = clampWordsToDuration(alignmentToWords(source.alignment), durationSec);
  if (!words.length) problems.push(`${id}: no aligned words`);
  if (!wordsMatchText(words, source.textVn)) problems.push(`${id}: aligned words differ from textVn`);
  console.log(`  ${id}  ${durationSec.toFixed(2)}s  ${words.length} words${reuse ? ' (cached)' : ''}`);
  return [{ id, speakerId: source.speakerId, textVn: source.textVn, hash: source.hash,
    fileDurationSec, durationSec, words }];
});

fs.writeFileSync(outFile, `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Wrote ${entries.length} beats to ${path.relative(root, outFile)}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
