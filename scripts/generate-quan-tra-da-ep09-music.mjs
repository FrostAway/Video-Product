/**
 * EP09 music cues (ElevenLabs Music, original, instrumental). Same API as the series' mafia_sting.
 * Usage: node scripts/generate-quan-tra-da-ep09-music.mjs [--force]
 * Raw takes are kept in `audio/music/raw/` so re-trimming costs no credits.
 * EPIC_CHOIR_FAIL = choir build as long as line b11 (read from the voice timeline) + trombone tail.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const force = process.argv.includes('--force');
const OUT = 'src/quan-tra-da/episodes/ep09-cat-chuoi/audio/music';
const RAW = path.join(OUT, 'raw');
const FFMPEG = 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe';
fs.mkdirSync(RAW, { recursive: true });

const NO_COPY = 'Original composition, instrumental, no lyrics; must not resemble any existing anthem, theme or song.';
const TAKES = {
  hero_choir: { ms: 3000, prompt: 'One single sustained epic heroic choir chord (wordless "aah"), full orchestra pad, immediate attack, no melody.' },
  choir_build: { ms: 6000, prompt: 'Epic cinematic build up: pounding war drums and wordless epic choir rising in intensity the whole time, loudest at the very end, no resolution.' },
  trombone_wah: { ms: 3000, prompt: 'Short comic deflating solo trombone "wah wah waaah", descending notes, cartoon failure sting, starts immediately, dry.' },
  western_standoff: { ms: 4000, prompt: 'Lonely spaghetti western standoff: a solitary human whistle phrase over silence, then one deep church bell hit.' },
  sad_hero: { ms: 8000, prompt: 'Very slow sad solo piano with a solo violin, "fallen hero" mood, soft, steady quiet texture that can loop.' },
};

const apiKey = () => {
  const m = fs.readFileSync('.env', 'utf8').match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m);
  if (!m) throw new Error('ELEVENLABS_API_KEY missing in .env');
  return m[1].trim().replace(/^['"]|['"]$/g, '');
};

const ffmpeg = (args) => execFileSync(FFMPEG, ['-y', ...args], { stdio: 'ignore' });
const durationOf = (file) => {
  const m = spawnSync(FFMPEG, ['-i', file, '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
};

for (const [id, take] of Object.entries(TAKES)) {
  const mp3 = path.join(RAW, `${id}.mp3`);
  if (!force && fs.existsSync(mp3)) {
    console.log(`  [cache] ${id}`);
    continue;
  }
  const res = await fetch('https://api.elevenlabs.io/v1/music', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: `${take.prompt} ${NO_COPY}`, music_length_ms: take.ms, force_instrumental: true }),
  });
  if (!res.ok) throw new Error(`ElevenLabs Music failed for ${id}: ${res.status} ${await res.text()}`);
  fs.writeFileSync(mp3, Buffer.from(await res.arrayBuffer()));
  console.log(`  [music] ${id} -> ${mp3}`);
}

// Remotion's bundled ffmpeg has no silenceremove/afade, so trimming and fades are done on the PCM samples.
const SR = 48000;
const CH = 2;

/** Decodes a raw take (loudness-normalised, optionally sped up) to interleaved s16 samples, leading silence removed. */
const load = (id, tempo = 1) => {
  const tmp = path.join(RAW, `${id}.clean.wav`);
  const af = [...(tempo !== 1 ? [`atempo=${tempo.toFixed(4)}`] : []), 'loudnorm=I=-16:TP=-1.5:LRA=11'].join(',');
  ffmpeg(['-i', path.join(RAW, `${id}.mp3`), '-af', af, '-ar', String(SR), '-ac', String(CH), '-c:a', 'pcm_s16le', tmp]);
  const buf = fs.readFileSync(tmp);
  const at = buf.indexOf('data');
  const body = buf.subarray(at + 8, at + 8 + buf.readUInt32LE(at + 4));
  const samples = new Int16Array(Math.floor(body.length / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = body.readInt16LE(i * 2);
  const first = samples.findIndex((v) => Math.abs(v) > 184); // -45 dBFS
  return samples.subarray(Math.max(0, first - (first % CH)));
};

/** `length` seconds from `from`, padded with silence if the take is shorter, with linear fades. */
const cut = (samples, { from = 0, length, fadeIn = 0.02, fadeOut = 0.15 }) => {
  const frames = Math.round(length * SR);
  const offset = Math.round(from * SR);
  const out = new Int16Array(frames * CH);
  for (let f = 0; f < frames; f++) {
    const gain = Math.max(0, Math.min(1, f / (fadeIn * SR), (frames - 1 - f) / (fadeOut * SR)));
    for (let c = 0; c < CH; c++) out[f * CH + c] = Math.round((samples[(offset + f) * CH + c] ?? 0) * gain);
  }
  return out;
};

const save = (name, ...parts) => {
  const data = Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(CH, 22);
  head.writeUInt32LE(SR, 24);
  head.writeUInt32LE(SR * CH * 2, 28);
  head.writeUInt16LE(CH * 2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([head, data]));
};

const timeline = JSON.parse(fs.readFileSync('public/quan-tra-da/audio/ep09-cat-chuoi_timeline.json', 'utf8'));
const b11 = timeline.beats.find((b) => b.id === 'ep09_b11');
const buildSec = b11.endSec - b11.startSec;
const WAH_SEC = 1.2;

save('hero_choir_short.wav', cut(load('hero_choir'), { length: 1.2, fadeOut: 0.25 }));
save('western_standoff.wav', cut(load('western_standoff'), { length: 3, fadeOut: 0.4 }));
save('sad_hero.wav', cut(load('sad_hero'), { length: 6, fadeIn: 0.1, fadeOut: 0.5 }));

// Build: cut so it ENDS on the take's climax (loudest 0.25 s; takes often die away after it),
// so the collapse lands exactly on the end of b11.
const build = load('choir_build');
const win = SR / 4;
let climaxSec = 0;
let best = -1;
for (let f = 0; (f + win) * CH <= build.length; f += win) {
  let energy = 0;
  for (let i = f * CH; i < (f + win) * CH; i++) energy += build[i] * build[i];
  if (energy > best && (f + win) / SR >= buildSec) {
    best = energy;
    climaxSec = (f + win) / SR;
  }
}
const buildPart = cut(build, { from: climaxSec - buildSec, length: buildSec, fadeIn: 0.01, fadeOut: 0.05 });
// Tail: the whole "wah-wah" squeezed into 1.2 s (max 2x speed).
const wahTempo = Math.min(2, Math.max(1, load('trombone_wah').length / CH / SR / WAH_SEC));
save('epic_choir_fail.wav', buildPart, cut(load('trombone_wah', wahTempo), { length: WAH_SEC, fadeOut: 0.12 }));

for (const f of fs.readdirSync(OUT).filter((n) => n.endsWith('.wav'))) {
  console.log(`  ${f}: ${durationOf(path.join(OUT, f)).toFixed(2)}s`);
}
