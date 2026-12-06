/**
 * Writes processed voice files for an episode's `voiceFx: 'phone'` and `inner` beats. No TTS calls,
 * no master WAV.
 *
 *   node scripts/process-quan-tra-da-beat-fx.ts <episode-id>
 *
 * Reads   public/quan-tra-da/audio/<episode-id>_beats/<beat>.mp3
 *         src/quan-tra-da/episodes/<episode-id>/dialogue.ts   (beat flags)
 *         src/quan-tra-da/episodes/<episode-id>/voiceTiming.json (playable durations)
 * Writes  public/quan-tra-da/audio/<episode-id>_beats/<beat>_fx.wav (48 kHz mono 16-bit)
 *
 * The phone and inner chains are the ones `generate-quan-tra-da-voice.ts` applies while building a master,
 * built from the shared DSP helpers. Loudness normalization is left out so processed beats keep the level of
 * the neighbouring raw beats. Each file is cut at the beat's playable length with a short fade so a reverb
 * tail never runs into the next line.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRng, dbToGain, softLimit, type StereoBuffer } from '../src/quan-tra-da/shared/audio/dsp/core.ts';
import { applyBiquad, applyReverb } from '../src/quan-tra-da/shared/audio/dsp/filters.ts';
import type { DialogueBeat, EpisodeScript } from '../src/quan-tra-da/shared/types.ts';

const SAMPLE_RATE = 48_000;
const FADE_SEC = 0.08;

const episodeId = process.argv[2];
if (!episodeId) throw new Error('Usage: node scripts/process-quan-tra-da-beat-fx.ts <episode-id>');
const root = path.resolve(import.meta.dirname, '..');
const episodeDir = path.join(root, 'src', 'quan-tra-da', 'episodes', episodeId);
const beatsDir = path.join(root, 'public', 'quan-tra-da', 'audio', `${episodeId}_beats`);

const { EPISODE } = await import(pathToFileURL(path.join(episodeDir, 'dialogue.ts')).href) as { EPISODE: EpisodeScript };
const timing = new Map((JSON.parse(fs.readFileSync(path.join(episodeDir, 'voiceTiming.json'), 'utf8')) as
  { id: string; durationSec: number }[]).map(({ id, durationSec }) => [id, durationSec]));

const ffmpeg = ['ffmpeg', path.join(root, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'),
  path.join(root, 'node_modules/@remotion/compositor-darwin-arm64/ffmpeg'),
  path.join(root, 'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg')]
  .find((bin) => {
    try { execFileSync(bin, ['-version'], { stdio: 'ignore' }); return true; } catch { return false; }
  });
if (!ffmpeg) throw new Error('ffmpeg not found (system PATH or Remotion compositor).');

function decode(file: string): Float32Array {
  // The Remotion ffmpeg build has no raw PCM muxer, so decode through a temporary WAV.
  const tmp = path.join(os.tmpdir(), `qtd-fx-${process.pid}-${path.basename(file, '.mp3')}.wav`);
  execFileSync(ffmpeg!, ['-y', '-v', 'error', '-i', file, '-ar', String(SAMPLE_RATE), '-ac', '1',
    '-c:a', 'pcm_s16le', tmp]);
  const wav = fs.readFileSync(tmp);
  fs.rmSync(tmp);
  let offset = 12;
  while (offset + 8 <= wav.length) {
    const id = wav.toString('ascii', offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (id === 'data') {
      const samples = new Float32Array(Math.min(size, wav.length - offset - 8) >> 1);
      for (let i = 0; i < samples.length; i++) samples[i] = wav.readInt16LE(offset + 8 + i * 2) / 32768;
      return samples;
    }
    offset += 8 + size + (size % 2);
  }
  throw new Error(`No PCM data decoded from ${file}`);
}

/** Same chain as the voice generator's phone treatment. */
function phoneVoice(buf: StereoBuffer) {
  applyBiquad(buf, 'highpass', 300, 0.75);
  applyBiquad(buf, 'highpass', 300, 0.75);
  applyBiquad(buf, 'lowpass', 3000, 0.85);
  applyBiquad(buf, 'lowpass', 3000, 0.85);
  const rng = createRng(2029);
  const hissGain = dbToGain(-40);
  for (let i = 0; i < buf.left.length; i++) {
    const hiss = (rng() * 2 - 1) * hissGain;
    const ax = Math.abs(buf.left[i]);
    const comp = ax <= 0.25 ? buf.left[i] * 1.25 : Math.sign(buf.left[i]) * (0.25 + (ax - 0.25) / 3) * 1.25;
    buf.left[i] = comp + hiss;
    buf.right[i] = comp + hiss;
  }
  softLimit(buf, dbToGain(-1));
}

/** Same chain as the voice generator's inner-monologue treatment. */
function innerVoice(buf: StereoBuffer) {
  applyBiquad(buf, 'lowpass', 2400, 0.707);
  applyReverb(buf, { wet: 0.35, decaySec: 0.9 });
  softLimit(buf, dbToGain(-1));
}

function writeWav(file: string, mono: Float32Array) {
  const data = Buffer.alloc(mono.length * 2);
  mono.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24); header.writeUInt32LE(SAMPLE_RATE * 2, 28); header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([header, data]));
}

const mode = (beat: DialogueBeat) => beat.voiceFx ?? (beat.inner ? 'inner' : undefined);
const targets = EPISODE.beats.filter((beat) => mode(beat) === 'phone' || mode(beat) === 'inner');
for (const beat of targets) {
  const durationSec = timing.get(beat.id);
  if (!durationSec) throw new Error(`${beat.id}: missing from voiceTiming.json`);
  const source = decode(path.join(beatsDir, `${beat.id}.mp3`));
  const buf: StereoBuffer = { sampleRate: SAMPLE_RATE, left: source, right: Float32Array.from(source) };
  if (mode(beat) === 'phone') phoneVoice(buf); else innerVoice(buf);

  const length = Math.min(buf.left.length, Math.round(durationSec * SAMPLE_RATE));
  const fade = Math.round(FADE_SEC * SAMPLE_RATE);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const gain = Math.min(1, (length - i) / fade);
    out[i] = 0.5 * (buf.left[i] + buf.right[i]) * gain;
  }
  const file = path.join(beatsDir, `${beat.id}_fx.wav`);
  writeWav(file, out);
  console.log(`  ${beat.id}  ${mode(beat)}  source ${(source.length / SAMPLE_RATE).toFixed(3)}s -> ${(length / SAMPLE_RATE).toFixed(3)}s (playable ${durationSec}s)`);
}
console.log(`Processed ${targets.length} beats for ${episodeId}.`);
