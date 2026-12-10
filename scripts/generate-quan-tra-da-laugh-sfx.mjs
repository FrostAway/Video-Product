/**
 * Generates the shared Quán Trà Đá laughter SFX in src/quan-tra-da/assets/sfx/laugh_group.wav.
 * The API key has no `sound_generation` permission, so the laughs come from ElevenLabs text-to-speech
 * (eleven_v4 audio tags: [laughs], [laughs harder]) with three of the series' voices, mixed into one group laugh.
 * Usage: node scripts/generate-quan-tra-da-laugh-sfx.mjs [--force]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('src/quan-tra-da/assets/sfx');
const TMP_DIR = path.resolve('out/laugh-sfx');
const FFMPEG = path.resolve('node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const force = process.argv.includes('--force');

const TAKES = [
  { name: 'a', voiceId: 'wPgxFwKcmada0fdCo6vh', delayMs: 0, text: '[laughs hysterically] Ha ha ha ha! [laughs harder] Hahaha! [wheezing]' },
  { name: 'b', voiceId: '1hnuv14srL5mY1wpKVVZ', delayMs: 140, text: '[laughs] Hahaha! [laughs harder] Ha ha ha ha ha!' },
  { name: 'c', voiceId: '3IFH0asSGeaS6l7GSPkp', delayMs: 260, text: '[laughing out loud] Ha ha! [cackles] Hehehe hahaha!' },
];

const outWav = path.join(OUT_DIR, 'laugh_group.wav');
if (fs.existsSync(outWav) && !force) {
  console.log('[skip] laugh_group.wav exists');
  process.exit(0);
}

const key =
  process.env.ELEVENLABS_API_KEY?.trim() ??
  fs.readFileSync('.env', 'utf8').match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
if (!key) throw new Error('ELEVENLABS_API_KEY not found');

fs.mkdirSync(TMP_DIR, { recursive: true });
const files = [];
for (const take of TAKES) {
  const cached = path.join(TMP_DIR, `laugh_${take.name}.mp3`);
  if (fs.existsSync(cached) && !force) {
    files.push(cached);
    console.log(`[cache] take ${take.name}`);
    continue;
  }
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${take.voiceId}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: take.text,
        model_id: 'eleven_v4',
        voice_settings: { stability: 0.3, similarity_boost: 0.75, style: 0.7 },
      }),
    }
  );
  if (!res.ok) throw new Error(`TTS failed (${take.name}): ${res.status} ${await res.text()}`);
  const mp3 = path.join(TMP_DIR, `laugh_${take.name}.mp3`);
  fs.writeFileSync(mp3, Buffer.from(await res.arrayBuffer()));
  files.push(mp3);
  console.log(`[ok] take ${take.name}`);
}

const inputs = files.flatMap((f) => ['-i', f]);
const delays = TAKES.map((t, i) => `[${i}:a]adelay=${t.delayMs}|${t.delayMs}[d${i}]`).join(';');
const mix = TAKES.map((_, i) => `[d${i}]`).join('');
execFileSync(FFMPEG, [
  '-y',
  ...inputs,
  '-filter_complex',
  `${delays};${mix}amix=inputs=${TAKES.length}:duration=longest:normalize=0,volume=0.55[out]`,
  '-map', '[out]', '-t', '4', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outWav,
]);
console.log(`[ok] ${outWav}`);
