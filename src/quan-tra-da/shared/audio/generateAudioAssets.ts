import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import type { StereoBuffer } from './dsp/core';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild') as typeof import('esbuild');

function loadTsModule<T>(absPath: string): T {
  const result = esbuild.buildSync({
    entryPoints: [absPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    logLevel: 'silent',
  });
  const mod = { exports: {} as T };
  const fn = new Function('exports', 'require', 'module', result.outputFiles[0].text);
  fn(mod.exports, require, mod);
  return mod.exports;
}

const AUDIO_DIR = path.resolve(process.cwd(), 'src/quan-tra-da/shared/audio');
const { AUDIO_ASSETS, MUSIC_ASSETS_SPEC } = loadTsModule<typeof import('./audioAssets')>(
  path.join(AUDIO_DIR, 'audioAssets.ts')
);
const { dbToGain, encodeWav16Bit, SAMPLE_RATE, softLimit } = loadTsModule<typeof import('./dsp')>(
  path.join(AUDIO_DIR, 'dsp/index.ts')
);
const { applyPhoneFilter, PHONE_FILTER_SPEC } = loadTsModule<typeof import('./phoneFilter')>(
  path.join(AUDIO_DIR, 'phoneFilter.ts')
);
const { SFX_GENERATORS } = loadTsModule<typeof import('./sfx-generators')>(
  path.join(AUDIO_DIR, 'sfx-generators/index.ts')
);

interface CacheManifest {
  hashes: Record<string, string>;
}

const ROOT = process.cwd();
const SFX_OUT_DIR = path.resolve(ROOT, 'src/quan-tra-da/assets/sfx');
const MUSIC_OUT_DIR = path.resolve(ROOT, 'src/quan-tra-da/assets/music');
const CACHE_PATH = path.resolve(ROOT, 'src/quan-tra-da/assets/.audio-cache.json');
const EP01_BEATS_DIR = path.resolve(ROOT, 'public/quan-tra-da/audio/ep01-mua-tai_beats');

function parseArgs(argv: string[]): { force: boolean; skipMusic: boolean } {
  return {
    force: argv.includes('--force'),
    skipMusic: argv.includes('--skip-music'),
  };
}

function sha256Short(payload: unknown): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 16);
}

function loadCache(): CacheManifest {
  if (!fs.existsSync(CACHE_PATH)) return { hashes: {} };
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')) as CacheManifest;
  } catch {
    return { hashes: {} };
  }
}

function saveCache(cache: CacheManifest): void {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
}

function loadApiKey(): string {
  if (process.env.ELEVENLABS_API_KEY) {
    return process.env.ELEVENLABS_API_KEY.trim();
  }
  const envPath = path.resolve(ROOT, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env file not found and ELEVENLABS_API_KEY is not set.');
  }
  const envText = fs.readFileSync(envPath, 'utf8');
  const match = envText.match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m);
  if (!match) {
    throw new Error('ELEVENLABS_API_KEY not found inside .env');
  }
  return match[1].trim().replace(/^['"]|['"]$/g, '');
}

function findFfmpeg(): string {
  const candidates = [
    'ffmpeg',
    path.resolve(ROOT, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'),
    path.resolve(ROOT, 'node_modules/@remotion/compositor-darwin-arm64/ffmpeg'),
    path.resolve(ROOT, 'node_modules/@remotion/compositor-darwin-x64/ffmpeg'),
    path.resolve(ROOT, 'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg'),
  ];
  for (const bin of candidates) {
    if (bin === 'ffmpeg') {
      try {
        execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
        return 'ffmpeg';
      } catch {
        continue;
      }
    }
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('ffmpeg not found on PATH or in node_modules/@remotion/compositor-*');
}

/** Decodes any audio file to a 48 kHz stereo StereoBuffer via ffmpeg WAV temp file. */
function decodeAudioToStereo48k(ffmpegBin: string, inputPath: string): StereoBuffer {
  const tmpWav = path.join(
    os.tmpdir(),
    `quantrada-decode-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.wav`
  );
  try {
    const res = spawnSync(
      ffmpegBin,
      [
        '-y',
        '-i',
        inputPath,
        '-acodec',
        'pcm_s16le',
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        '2',
        '-f',
        'wav',
        tmpWav,
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    );
    if (res.status !== 0 || !fs.existsSync(tmpWav)) {
      throw new Error(`ffmpeg decode failed for ${inputPath}: ${res.stderr?.toString('utf8') ?? ''}`);
    }
    const wav = fs.readFileSync(tmpWav);
    let offset = 12; // Skip 'RIFF' + size + 'WAVE'
    let dataStart = -1;
    let dataSize = 0;
    while (offset + 8 <= wav.length) {
      const id = wav.toString('ascii', offset, offset + 4);
      const size = wav.readUInt32LE(offset + 4);
      if (id === 'data') {
        dataStart = offset + 8;
        dataSize = Math.min(size, wav.length - dataStart);
        break;
      }
      offset += 8 + size + (size % 2);
    }
    if (dataStart < 0) {
      throw new Error(`Decoded WAV for ${inputPath} missing data chunk`);
    }
    const numFrames = Math.floor(dataSize / 4);
    const left = new Float32Array(numFrames);
    const right = new Float32Array(numFrames);
    for (let i = 0; i < numFrames; i++) {
      const pos = dataStart + i * 4;
      left[i] = wav.readInt16LE(pos) / 32768;
      right[i] = wav.readInt16LE(pos + 2) / 32768;
    }
    return { sampleRate: SAMPLE_RATE, left, right };
  } finally {
    if (fs.existsSync(tmpWav)) {
      fs.unlinkSync(tmpWav);
    }
  }
}

/**
 * Finds the strongest `targetSec` window by RMS energy, trims, applies `fadeOutSec` fade-out,
 * and soft-limits at -1 dBTP.
 */
function trimStrongestWindow(
  src: StereoBuffer,
  targetSec: number,
  fadeOutSec: number
): StereoBuffer {
  const sr = src.sampleRate;
  const winLen = Math.min(src.left.length, Math.round(targetSec * sr));
  const step = Math.round(0.25 * sr);
  let bestStart = 0;
  let bestEnergy = -1;

  for (let start = 0; start + winLen <= src.left.length; start += step) {
    let energy = 0;
    for (let i = 0; i < winLen; i += 8) {
      const l = src.left[start + i];
      const r = src.right[start + i];
      energy += l * l + r * r;
    }
    if (energy > bestEnergy) {
      bestEnergy = energy;
      bestStart = start;
    }
  }

  const left = new Float32Array(winLen);
  const right = new Float32Array(winLen);
  const fadeSamples = Math.min(winLen, Math.round(fadeOutSec * sr));
  const fadeInSamples = Math.min(winLen, Math.round(0.02 * sr));

  for (let i = 0; i < winLen; i++) {
    let g = 1;
    if (i < fadeInSamples) {
      g *= i / fadeInSamples;
    }
    if (i >= winLen - fadeSamples) {
      const rem = (winLen - 1 - i) / fadeSamples;
      g *= Math.max(0, rem);
    }
    left[i] = src.left[bestStart + i] * g;
    right[i] = src.right[bestStart + i] * g;
  }

  return softLimit({ sampleRate: sr, left, right }, dbToGain(-1));
}

async function generateMafiaSting(
  ffmpegBin: string,
  cache: CacheManifest,
  force: boolean
): Promise<{ generated: boolean; creditsHeader?: string }> {
  const spec = MUSIC_ASSETS_SPEC.mafia_sting;
  const hash = sha256Short({ ...spec, version: 1 });
  const outWav = path.join(MUSIC_OUT_DIR, `${spec.id}.wav`);

  if (!force && cache.hashes[spec.id] === hash && fs.existsSync(outWav)) {
    console.log(`  [cache] ${spec.id} unchanged (hash=${hash}), skipping`);
    return { generated: false };
  }

  const apiKey = loadApiKey();
  console.log(`  [elevenlabs-music] Composing ${spec.id} (${spec.requestedLengthMs}ms, instrumental)...`);

  const res = await fetch('https://api.elevenlabs.io/v1/music', {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: spec.prompt,
      music_length_ms: spec.requestedLengthMs,
      force_instrumental: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs Music API failed (${res.status}): ${errText}`);
  }

  const creditsHeader =
    res.headers.get('character-cost') ??
    res.headers.get('x-character-count') ??
    res.headers.get('x-credit-cost') ??
    undefined;

  const mp3Bytes = Buffer.from(await res.arrayBuffer());
  const rawMp3Path = path.join(MUSIC_OUT_DIR, `${spec.id}_raw_10s.mp3`);
  fs.writeFileSync(rawMp3Path, mp3Bytes);

  const decoded = decodeAudioToStereo48k(ffmpegBin, rawMp3Path);
  const trimmed = trimStrongestWindow(decoded, spec.targetDurationSec, spec.fadeOutSec);
  fs.writeFileSync(outWav, encodeWav16Bit(trimmed));
  cache.hashes[spec.id] = hash;

  console.log(
    `  [music] Wrote ${outWav} (${(trimmed.left.length / SAMPLE_RATE).toFixed(2)}s)` +
      (creditsHeader ? ` | credits/cost header: ${creditsHeader}` : '')
  );
  return { generated: true, creditsHeader };
}

function generatePhoneFilteredBeat(
  ffmpegBin: string,
  beatId: string,
  cache: CacheManifest,
  force: boolean
): boolean {
  const srcMp3 = path.join(EP01_BEATS_DIR, `${beatId}.mp3`);
  const outWav = path.join(EP01_BEATS_DIR, `${beatId}_phone.wav`);
  if (!fs.existsSync(srcMp3)) {
    throw new Error(`Missing source beat audio for phone filter: ${srcMp3}`);
  }

  const srcStat = fs.statSync(srcMp3);
  const hash = sha256Short({
    beatId,
    srcSize: srcStat.size,
    srcMtimeMs: Math.round(srcStat.mtimeMs),
    spec: PHONE_FILTER_SPEC,
  });

  const cacheKey = `${beatId}_phone`;
  if (!force && cache.hashes[cacheKey] === hash && fs.existsSync(outWav)) {
    console.log(`  [cache] ${cacheKey} unchanged (hash=${hash}), skipping`);
    return false;
  }

  console.log(`  [phone-fx] Filtering ${srcMp3} -> ${outWav}...`);
  const decoded = decodeAudioToStereo48k(ffmpegBin, srcMp3);
  const filtered = applyPhoneFilter(decoded);
  fs.writeFileSync(outWav, encodeWav16Bit(filtered));
  cache.hashes[cacheKey] = hash;
  console.log(
    `  [phone-fx] Wrote ${outWav} (${(filtered.left.length / SAMPLE_RATE).toFixed(2)}s)`
  );
  return true;
}

async function main() {
  const { force, skipMusic } = parseArgs(process.argv.slice(2));
  fs.mkdirSync(SFX_OUT_DIR, { recursive: true });
  fs.mkdirSync(MUSIC_OUT_DIR, { recursive: true });

  const cache = loadCache();
  let generatedCount = 0;

  console.log('[Quán Trà Đá Audio] Checking procedural SFX & ambience...');
  for (const entry of Object.values(SFX_GENERATORS)) {
    const hash = sha256Short({ spec: entry.spec, sampleRate: SAMPLE_RATE, v: 1 });
    const outPath = path.join(SFX_OUT_DIR, `${entry.id}.wav`);

    if (!force && cache.hashes[entry.id] === hash && fs.existsSync(outPath)) {
      console.log(`  [cache] ${entry.id} unchanged (hash=${hash}), skipping`);
      continue;
    }

    console.log(`  [synth] Generating ${entry.id} (${entry.durationSec}s @ ${SAMPLE_RATE}Hz)...`);
    const buf = entry.generate(SAMPLE_RATE);
    fs.writeFileSync(outPath, encodeWav16Bit(buf));
    cache.hashes[entry.id] = hash;
    generatedCount++;
  }
  saveCache(cache);

  // Only resolve ffmpeg when music or phone-fx needs generation
  const musicSpec = MUSIC_ASSETS_SPEC.mafia_sting;
  const musicHash = sha256Short({ ...musicSpec, version: 1 });
  const musicWav = path.join(MUSIC_OUT_DIR, `${musicSpec.id}.wav`);
  const needsMusic =
    !skipMusic && (force || cache.hashes[musicSpec.id] !== musicHash || !fs.existsSync(musicWav));

  const phoneMp3 = path.join(EP01_BEATS_DIR, 'ep01_b29.mp3');
  const phoneWav = path.join(EP01_BEATS_DIR, 'ep01_b29_phone.wav');
  const phoneStat = fs.existsSync(phoneMp3) ? fs.statSync(phoneMp3) : null;
  const phoneHash = phoneStat
    ? sha256Short({
        beatId: 'ep01_b29',
        srcSize: phoneStat.size,
        srcMtimeMs: Math.round(phoneStat.mtimeMs),
        spec: PHONE_FILTER_SPEC,
      })
    : '';
  const needsPhone =
    force || cache.hashes['ep01_b29_phone'] !== phoneHash || !fs.existsSync(phoneWav);

  if (needsPhone || needsMusic) {
    const ffmpegBin = findFfmpeg();
    if (needsPhone) {
      if (generatePhoneFilteredBeat(ffmpegBin, 'ep01_b29', cache, force)) {
        generatedCount++;
        saveCache(cache);
      }
    } else {
      console.log(`  [cache] ep01_b29_phone unchanged (hash=${phoneHash}), skipping`);
    }

    if (needsMusic) {
      const musicRes = await generateMafiaSting(ffmpegBin, cache, force);
      if (musicRes.generated) {
        generatedCount++;
        saveCache(cache);
      }
    } else if (!skipMusic) {
      console.log(`  [cache] mafia_sting unchanged (hash=${musicHash}), skipping`);
    } else {
      console.log('  [skip] mafia_sting skipped via --skip-music');
    }
  } else {
    console.log(`  [cache] ep01_b29_phone unchanged (hash=${phoneHash}), skipping`);
    if (!skipMusic) {
      console.log(`  [cache] mafia_sting unchanged (hash=${musicHash}), skipping`);
    } else {
      console.log('  [skip] mafia_sting skipped via --skip-music');
    }
  }

  saveCache(cache);
  console.log(
    `\nDone! Generated ${generatedCount} asset(s). Manifest contains ${Object.keys(AUDIO_ASSETS).length} entries.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
