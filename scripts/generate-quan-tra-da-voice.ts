import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  createRng,
  dbToGain,
  softLimit,
  type StereoBuffer,
} from '../src/quan-tra-da/shared/audio/dsp/core.ts';
import {
  applyBiquad,
  applyReverb,
} from '../src/quan-tra-da/shared/audio/dsp/filters.ts';
import type {
  DialogueBeat,
  EpisodeScript,
  GeneratedBeatTiming,
  GeneratedChorusMemberTiming,
  GeneratedEpisodeTimeline,
  SpeakerId,
  WordTimestamp,
} from '../src/quan-tra-da/shared/types.ts';
import {
  ELEVENLABS_MODEL_ID,
  getVoiceSettingsForMood,
  QUAN_TRA_DA_VOICES,
  type ElevenLabsVoiceSettings,
} from '../src/quan-tra-da/voiceConfig.ts';

interface CliArgs {
  ep: string;
  only?: string;
  force: boolean;
  dryRun: boolean;
  rebuildOnly: boolean;
  rawOnly: boolean;
}

interface AlignmentData {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

function parseArgs(argv: string[]): CliArgs {
  let ep = '';
  let only: string | undefined;
  let force = false;
  let dryRun = false;
  let rebuildOnly = false;
  let rawOnly = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--ep' && argv[i + 1]) {
      ep = argv[++i];
    } else if (arg === '--only' && argv[i + 1]) {
      only = argv[++i];
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--rebuild-only') {
      rebuildOnly = true;
    } else if (arg === '--raw-only') {
      rawOnly = true;
    }
  }

  if (!ep) {
    console.error(
      'Usage: node scripts/generate-quan-tra-da-voice.ts --ep <ep01-mua-tai|ep01|1> [--only <beatId>] [--force] [--dry-run] [--rebuild-only | --raw-only]'
    );
    process.exit(1);
  }

  if (rawOnly && rebuildOnly) throw new Error('--raw-only cannot be combined with --rebuild-only.');
  return { ep, only, force, dryRun, rebuildOnly, rawOnly };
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
    throw new Error(
      `Episode folder not found for "${epArg}" inside ${episodesRoot}`
    );
  }
  return { epDir: path.join(episodesRoot, match), epSlug: match };
}

function loadApiKey(): string {
  if (process.env.ELEVENLABS_API_KEY) {
    return process.env.ELEVENLABS_API_KEY.trim();
  }
  const envPath = path.resolve(process.cwd(), '.env');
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
    path.resolve(
      process.cwd(),
      'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'
    ),
    path.resolve(
      process.cwd(),
      'node_modules/@remotion/compositor-darwin-arm64/ffmpeg'
    ),
    path.resolve(
      process.cwd(),
      'node_modules/@remotion/compositor-darwin-x64/ffmpeg'
    ),
    path.resolve(
      process.cwd(),
      'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg'
    ),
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
    if (fs.existsSync(bin)) {
      return bin;
    }
  }

  throw new Error(
    'ffmpeg not found on PATH or in node_modules/@remotion/compositor-*'
  );
}

function getAudioDurationSec(ffmpegBin: string, filePath: string): number {
  const res = spawnSync(ffmpegBin, ['-i', filePath, '-f', 'null', '-'], {
    encoding: 'utf8',
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  const stderr = res.stderr ?? '';
  const match = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  return (
    Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
  );
}

function computeBeatHash(
  textVn: string,
  voiceId: string,
  modelId: string,
  settings: ElevenLabsVoiceSettings
): string {
  const payload = JSON.stringify({ textVn, voiceId, modelId, settings });
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 16);
}

function extractWordTimestamps(alignment?: AlignmentData): WordTimestamp[] {
  if (!alignment || !alignment.characters?.length) return [];
  const words: WordTimestamp[] = [];
  let currentWord = '';
  let wordStart: number | null = null;
  let wordEnd = 0;
  let inBracket = false;

  for (let i = 0; i < alignment.characters.length; i++) {
    const ch = alignment.characters[i];
    const start = alignment.character_start_times_seconds[i] ?? 0;
    const end = alignment.character_end_times_seconds[i] ?? start;

    if (ch === '[') {
      if (currentWord.length > 0 && wordStart !== null) {
        words.push({ word: currentWord, startSec: wordStart, endSec: wordEnd });
        currentWord = '';
        wordStart = null;
      }
      inBracket = true;
      continue;
    }
    if (ch === ']') {
      inBracket = false;
      continue;
    }
    if (inBracket) continue;

    if (/\s/.test(ch)) {
      if (currentWord.length > 0 && wordStart !== null) {
        words.push({ word: currentWord, startSec: wordStart, endSec: wordEnd });
        currentWord = '';
        wordStart = null;
      }
    } else {
      if (wordStart === null) wordStart = start;
      currentWord += ch;
      wordEnd = end;
    }
  }
  if (currentWord.length > 0 && wordStart !== null) {
    words.push({ word: currentWord, startSec: wordStart, endSec: wordEnd });
  }
  return words;
}

/**
 * Maps word timestamps extracted from `ttsText` (which may contain phonetic spellings like
 * "Bác-xê-lô-na", "Ai-pát", "đơ-bi", "Da-man", or lowercase "MU thắng!") onto the clean
 * whitespace-delimited words of `textVn`, so word cues always match `textVn`.
 */
function mapWordsToTextVn(rawWords: WordTimestamp[], textVn: string): WordTimestamp[] {
  const targetTokens = textVn.trim().split(/\s+/).filter(Boolean);
  if (!targetTokens.length || !rawWords.length) return rawWords;

  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

  const rawNorms = rawWords.map((w) => norm(w.word));
  const tgtNorms = targetTokens.map((t) => norm(t));

  // Fast path: same token count and all normalized tokens match
  if (
    rawWords.length === targetTokens.length &&
    rawNorms.every((rn, idx) => rn === tgtNorms[idx])
  ) {
    return targetTokens.map((word, idx) => ({
      word,
      startSec: rawWords[idx].startSec,
      endSec: rawWords[idx].endSec,
    }));
  }

  // LCS on normalized tokens to find exact anchors, then proportionally distribute spans between anchors
  const m = rawNorms.length;
  const n = tgtNorms.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (rawNorms[i] && rawNorms[i] === tgtNorms[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const anchors: Array<{ r: number; t: number }> = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (rawNorms[i] && rawNorms[i] === tgtNorms[j]) {
      anchors.push({ r: i, t: j });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const out: WordTimestamp[] = new Array(n);
  let prevR = -1;
  let prevT = -1;

  const fillGap = (rStart: number, rEnd: number, tStart: number, tEnd: number) => {
    const tCount = tEnd - tStart;
    if (tCount <= 0) return;
    let spanStart: number;
    let spanEnd: number;
    if (rStart < rEnd) {
      spanStart = rawWords[rStart].startSec;
      spanEnd = rawWords[rEnd - 1].endSec;
    } else {
      const leftEnd = rStart > 0 ? rawWords[rStart - 1].endSec : rawWords[0].startSec;
      const rightStart = rStart < m ? rawWords[rStart].startSec : rawWords[m - 1].endSec;
      spanStart = leftEnd;
      spanEnd = Math.max(leftEnd, rightStart);
    }
    const spanDur = Math.max(0, spanEnd - spanStart);
    const weights = targetTokens
      .slice(tStart, tEnd)
      .map((tok) => Math.max(1, norm(tok).length));
    const totalW = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let k = 0; k < tCount; k++) {
      const wStart = spanStart + (spanDur * acc) / totalW;
      acc += weights[k];
      const wEnd = spanStart + (spanDur * acc) / totalW;
      out[tStart + k] = {
        word: targetTokens[tStart + k],
        startSec: Number(wStart.toFixed(3)),
        endSec: Number(wEnd.toFixed(3)),
      };
    }
  };

  for (const anchor of anchors) {
    fillGap(prevR + 1, anchor.r, prevT + 1, anchor.t);
    out[anchor.t] = {
      word: targetTokens[anchor.t],
      startSec: rawWords[anchor.r].startSec,
      endSec: rawWords[anchor.r].endSec,
    };
    prevR = anchor.r;
    prevT = anchor.t;
  }
  fillGap(prevR + 1, m, prevT + 1, n);

  return out;
}

function resolveEpisodeScriptPath(epDir: string): string {
  const scriptPath = path.join(epDir, 'script.ts');
  if (fs.existsSync(scriptPath)) return scriptPath;
  const dialoguePath = path.join(epDir, 'dialogue.ts');
  if (fs.existsSync(dialoguePath)) return dialoguePath;
  throw new Error(`Episode script not found in ${epDir} (expected script.ts or dialogue.ts)`);
}

async function loadEpisodeScript(epDir: string): Promise<EpisodeScript> {
  const scriptPath = resolveEpisodeScriptPath(epDir);
  const require = createRequire(import.meta.url);
  const esbuild = require('esbuild') as typeof import('esbuild');
  const result = await esbuild.build({
    entryPoints: [scriptPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    logLevel: 'silent',
  });
  const mod = { exports: {} as Record<string, unknown> };
  const fn = new Function(
    'exports',
    'require',
    'module',
    result.outputFiles[0].text
  );
  fn(mod.exports, require, mod);
  const episode =
    (mod.exports.EPISODE as EpisodeScript | undefined) ??
    (mod.exports.default as EpisodeScript | undefined) ??
    (Object.values(mod.exports).find(
      (v) =>
        typeof v === 'object' &&
        v !== null &&
        'beats' in v &&
        Array.isArray((v as EpisodeScript).beats)
    ) as EpisodeScript | undefined);

  if (!episode) {
    throw new Error(`No EpisodeScript export found in ${scriptPath}`);
  }
  return episode;
}

async function generateBeatAudio(
  apiKey: string,
  beat: DialogueBeat,
  speakerId: SpeakerId,
  hash: string,
  prevText: string | undefined,
  nextText: string | undefined,
  outMp3Path: string,
  outAlignPath: string
): Promise<void> {
  const profile = QUAN_TRA_DA_VOICES[speakerId];
  if (!profile || profile.voiceId.startsWith('TODO_')) {
    throw new Error(
      `Voice ID for "${speakerId}" is missing or placeholder. Update src/quan-tra-da/voiceConfig.ts first.`
    );
  }

  const modelId = profile.modelId ?? ELEVENLABS_MODEL_ID;
  const voiceSettings = getVoiceSettingsForMood(profile, beat.mood);

  const ttsInput = beat.ttsText ?? beat.textVn;

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${profile.voiceId}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: ttsInput,
        model_id: modelId,
        language_code: 'vi',
        voice_settings: voiceSettings,
        previous_text: prevText,
        next_text: nextText,
      }),
    }
  );

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(
      `ElevenLabs TTS failed for ${beat.id} (${speakerId} / ${profile.voiceName} / ${profile.voiceId}): ${res.status} ${errBody}`
    );
  }

  const data = (await res.json()) as {
    audio_base64: string;
    alignment?: AlignmentData;
  };

  fs.writeFileSync(outMp3Path, Buffer.from(data.audio_base64, 'base64'));
  fs.writeFileSync(
    outAlignPath,
    JSON.stringify(
      {
        id: beat.id,
        speakerId,
        voiceId: profile.voiceId,
        voiceName: profile.voiceName,
        modelId,
        hash,
        textVn: beat.textVn,
        alignment: data.alignment ?? null,
      },
      null,
      2
    )
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { epDir, epSlug } = resolveEpisodeDir(args.ep);
  const episode = await loadEpisodeScript(epDir);
  const beats = episode.beats;

  if (!beats.length) {
    console.log(`No beats found in ${epSlug}.`);
    return;
  }

  console.log(
    `[Quán Trà Đá TTS] Episode=${epSlug} ("${episode.title}") | Model=${ELEVENLABS_MODEL_ID} | Beats=${beats.length}`
  );

  if (args.dryRun) {
    for (const beat of beats) {
      if (args.only && beat.id !== args.only) continue;
      const profile = QUAN_TRA_DA_VOICES[beat.speakerId];
      const modelId = profile.modelId ?? ELEVENLABS_MODEL_ID;
      const settings = getVoiceSettingsForMood(profile, beat.mood);
      const hash = computeBeatHash(beat.ttsText ?? beat.textVn, profile.voiceId, modelId, settings);
      const simTag = beat.simultaneousWith
        ? ` [sim:${beat.simultaneousWith}]`
        : '';
      const extraTag = beat.extraGapAfterSec
        ? ` (+${beat.extraGapAfterSec}s gap)`
        : '';
      console.log(
        `  - ${beat.id}${simTag} | ${beat.speakerId} (${profile.voiceName}) | mood="${beat.mood}" | pause=${beat.pauseAfterSec}s${extraTag} | hash=${hash} | "${beat.textVn}"`
      );
    }
    return;
  }

  const ffmpegBin = args.rawOnly ? undefined : findFfmpeg();

  const beatsDir = path.resolve(
    process.cwd(),
    `public/quan-tra-da/audio/${epSlug}_beats`
  );
  fs.mkdirSync(beatsDir, { recursive: true });

  // 1. Generate (or reuse cached) per-beat audio + alignment JSON
  if (!args.rebuildOnly) {
    let apiKey: string | undefined;
    for (let i = 0; i < beats.length; i++) {
      const beat = beats[i];
      if (args.only && beat.id !== args.only) continue;
      if (beat.playbackOf) {
        console.log(`  [playback] ${beat.id} reuses ${beat.playbackOf.episode}/${beat.playbackOf.beatId}, skipping TTS`);
        continue;
      }

      const speakers: readonly SpeakerId[] =
        beat.chorusSpeakers && beat.chorusSpeakers.length > 0
          ? beat.chorusSpeakers
          : [beat.speakerId];
      const isChorus = Boolean(beat.chorusSpeakers && beat.chorusSpeakers.length > 0);

      for (const speakerId of speakers) {
        const profile = QUAN_TRA_DA_VOICES[speakerId];
        const modelId = profile.modelId ?? ELEVENLABS_MODEL_ID;
        const settings = getVoiceSettingsForMood(profile, beat.mood);
        const ttsInput = beat.ttsText ?? beat.textVn;
        const hash = computeBeatHash(ttsInput, profile.voiceId, modelId, settings);

        const stem = isChorus ? `${beat.id}_${speakerId}` : beat.id;
        const rawMp3 = path.join(beatsDir, `${stem}.mp3`);
        const alignJson = path.join(beatsDir, `${stem}.timestamps.json`);

        if (
          !args.force &&
          !args.only &&
          fs.existsSync(rawMp3) &&
          fs.existsSync(alignJson)
        ) {
          try {
            const cached = JSON.parse(fs.readFileSync(alignJson, 'utf8')) as {
              hash?: string;
            };
            if (cached.hash === hash) {
              console.log(`  [cache] ${stem} unchanged (hash=${hash}), skipping`);
              continue;
            }
          } catch {
            // Regenerate if metadata is malformed
          }
        }

        // Use adjacent takes only within the same voice (and never for chorus beats)
        // so cross-speaker prompts never leak into a short take.
        const contextText = (neighbor: DialogueBeat | undefined) =>
          !isChorus &&
          neighbor &&
          !neighbor.chorusSpeakers?.length &&
          neighbor.speakerId === speakerId
            ? neighbor.ttsText ?? neighbor.textVn
            : undefined;
        const prevText = contextText(beats[i - 1]);
        const nextText = contextText(beats[i + 1]);

        console.log(
          `  [tts] ${stem} (${speakerId} -> ${profile.voiceName}, hash=${hash})...`
        );
        await generateBeatAudio(
          apiKey ??= loadApiKey(),
          beat,
          speakerId,
          hash,
          prevText,
          nextText,
          rawMp3,
          alignJson
        );
      }
    }
  }

  if (!ffmpegBin) return;

  // 2. Decode every beat to 48 kHz PCM WAV (trimmed -50 dBFS, <=20ms head/tail),
  //    measure exact duration from sample count, and round timeline to 30fps frames.
  const FPS = 30;
  const roundToFrameSec = (sec: number): number =>
    Number((Math.round(sec * FPS) / FPS).toFixed(3));

  const trimWavSilence = (
    wavPath: string,
    thresholdDbfs = -50,
    maxPadSec = 0.02
  ): number => {
    const buf = fs.readFileSync(wavPath);
    let offset = 12;
    let sampleRate = 48000;
    let dataOffset = -1;
    let dataSize = 0;
    while (offset + 8 <= buf.length) {
      const id = buf.toString('ascii', offset, offset + 4);
      const size = buf.readUInt32LE(offset + 4);
      if (id === 'fmt ' && size >= 16) {
        sampleRate = buf.readUInt32LE(offset + 12);
      } else if (id === 'data') {
        dataOffset = offset + 8;
        dataSize = size;
        break;
      }
      offset += 8 + size + (size % 2);
    }
    if (dataOffset < 0 || dataSize <= 0) {
      throw new Error(`Invalid WAV header in ${wavPath}`);
    }

    const totalSamples = Math.floor(dataSize / 2);
    const ampThreshold = Math.round(32768 * Math.pow(10, thresholdDbfs / 20));
    let firstActive = -1;
    let lastActive = -1;
    for (let s = 0; s < totalSamples; s++) {
      const val = Math.abs(buf.readInt16LE(dataOffset + s * 2));
      if (val >= ampThreshold) {
        if (firstActive < 0) firstActive = s;
        lastActive = s;
      }
    }

    if (firstActive >= 0 && lastActive >= firstActive) {
      const padSamples = Math.round(sampleRate * maxPadSec);
      const startSample = Math.max(0, firstActive - padSamples);
      const endSample = Math.min(totalSamples, lastActive + 1 + padSamples);
      const trimmedBytes = (endSample - startSample) * 2;
      const header = Buffer.from(buf.subarray(0, dataOffset));
      const body = buf.subarray(
        dataOffset + startSample * 2,
        dataOffset + endSample * 2
      );
      const out = Buffer.concat([header, body]);
      out.writeUInt32LE(out.length - 8, 4); // RIFF chunk size
      out.writeUInt32LE(trimmedBytes, dataOffset - 4); // data chunk size
      fs.writeFileSync(wavPath, out);
      return (endSample - startSample) / sampleRate;
    }
    return totalSamples / sampleRate;
  };

  const timelineBeats: GeneratedBeatTiming[] = [];
  const beatStartById = new Map<string, number>();
  const wavFiles: Array<{ file: string; startSec: number }> = [];

  let cursorSec = episode.openingDurationSec ?? 0;

  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    const phoneWav = path.join(beatsDir, `${beat.id}_phone.wav`);
    const rawMp3 = path.join(beatsDir, `${beat.id}.mp3`);
    const outWav = path.join(beatsDir, `${beat.id}.wav`);

    const isChorus = Boolean(beat.chorusSpeakers && beat.chorusSpeakers.length > 0);
    let dur = 0;
    let alignPayload: { hash?: string; alignment?: AlignmentData } = {};
    let chorusMembers: GeneratedChorusMemberTiming[] | undefined;

    if (isChorus) {
      const speakers = beat.chorusSpeakers!;
      const rng = createRng(4501);
      const rawOffsets = speakers.map(() => Math.round(rng() * 80)); // 0..80 ms
      const minOffset = Math.min(...rawOffsets);
      const offsetsMs = rawOffsets.map((o) => o - minOffset);

      const memberInfo: Array<{
        speakerId: SpeakerId;
        wavPath: string;
        alignPath: string;
        offsetSec: number;
        durationSec: number;
      }> = [];

      for (let sIdx = 0; sIdx < speakers.length; sIdx++) {
        const sp = speakers[sIdx];
        const spMp3 = path.join(beatsDir, `${beat.id}_${sp}.mp3`);
        const spWav = path.join(beatsDir, `${beat.id}_${sp}.wav`);
        const spAlign = path.join(beatsDir, `${beat.id}_${sp}.timestamps.json`);
        if (!fs.existsSync(spMp3)) {
          throw new Error(`Missing chorus member audio: ${spMp3}`);
        }
        if (args.force || !fs.existsSync(spWav)) {
          execFileSync(
            ffmpegBin,
            [
              '-y',
              '-i',
              spMp3,
              '-af',
              'loudnorm=I=-16:TP=-1.5:LRA=11',
              '-ar',
              '48000',
              '-ac',
              '1',
              '-c:a',
              'pcm_s16le',
              spWav,
            ],
            { stdio: 'ignore' }
          );
        }
        const spDur = trimWavSilence(spWav, -50, 0.02);
        memberInfo.push({
          speakerId: sp,
          wavPath: spWav,
          alignPath: spAlign,
          offsetSec: Number((offsetsMs[sIdx] / 1000).toFixed(3)),
          durationSec: spDur,
        });
      }

      // Mix all chorus members into outWav in pure 48 kHz mono PCM as ONE beat; beat ends when the last file ends.
      const sampleRate = 48000;
      const decodedMembers = memberInfo.map((m) => {
        const raw = fs.readFileSync(m.wavPath);
        let dataOff = 12;
        let dataSz = 0;
        while (dataOff + 8 <= raw.length) {
          const id = raw.toString('ascii', dataOff, dataOff + 4);
          const sz = raw.readUInt32LE(dataOff + 4);
          if (id === 'data') {
            dataOff += 8;
            dataSz = sz;
            break;
          }
          dataOff += 8 + sz + (sz % 2);
        }
        const n = Math.floor(dataSz / 2);
        const samples = new Float32Array(n);
        for (let s = 0; s < n; s++) {
          samples[s] = raw.readInt16LE(dataOff + s * 2) / 32768;
        }
        const offsetSamples = Math.round(m.offsetSec * sampleRate);
        return { samples, offsetSamples };
      });
      const totalSamples = Math.max(
        1,
        ...decodedMembers.map((d) => d.offsetSamples + d.samples.length)
      );
      const mixL = new Float32Array(totalSamples);
      const mixR = new Float32Array(totalSamples);
      const perVoiceGain = 1 / Math.sqrt(decodedMembers.length);
      for (const d of decodedMembers) {
        for (let s = 0; s < d.samples.length; s++) {
          const v = d.samples[s] * perVoiceGain;
          mixL[d.offsetSamples + s] += v;
          mixR[d.offsetSamples + s] += v;
        }
      }
      const mixBuf: StereoBuffer = { sampleRate, left: mixL, right: mixR };
      softLimit(mixBuf, dbToGain(-1));
      const dataBuf = Buffer.alloc(totalSamples * 2);
      for (let s = 0; s < totalSamples; s++) {
        const v = Math.max(-1, Math.min(1, mixBuf.left[s]));
        dataBuf.writeInt16LE(Math.round(v * 32767), s * 2);
      }
      const wavHdr = Buffer.alloc(44);
      wavHdr.write('RIFF', 0);
      wavHdr.writeUInt32LE(36 + dataBuf.length, 4);
      wavHdr.write('WAVE', 8);
      wavHdr.write('fmt ', 12);
      wavHdr.writeUInt32LE(16, 16);
      wavHdr.writeUInt16LE(1, 20);
      wavHdr.writeUInt16LE(1, 22);
      wavHdr.writeUInt32LE(sampleRate, 24);
      wavHdr.writeUInt32LE(sampleRate * 2, 28);
      wavHdr.writeUInt16LE(2, 32);
      wavHdr.writeUInt16LE(16, 34);
      wavHdr.write('data', 36);
      wavHdr.writeUInt32LE(dataBuf.length, 40);
      fs.writeFileSync(outWav, Buffer.concat([wavHdr, dataBuf]));
      dur = totalSamples / sampleRate;
      if (fs.existsSync(memberInfo[0].alignPath)) {
        alignPayload = JSON.parse(fs.readFileSync(memberInfo[0].alignPath, 'utf8')) as {
          hash?: string;
          alignment?: AlignmentData;
        };
      }

      const rawStartSec =
        beat.simultaneousWith && beatStartById.has(beat.simultaneousWith)
          ? beatStartById.get(beat.simultaneousWith)!
          : cursorSec;
      const startSec = roundToFrameSec(rawStartSec);
      const endSec = roundToFrameSec(startSec + dur);
      beatStartById.set(beat.id, startSec);

      chorusMembers = memberInfo.map((m) => {
        const spPayload = fs.existsSync(m.alignPath)
          ? (JSON.parse(fs.readFileSync(m.alignPath, 'utf8')) as { alignment?: AlignmentData })
          : {};
        const spStart = Number((startSec + m.offsetSec).toFixed(3));
        const spWords = mapWordsToTextVn(extractWordTimestamps(spPayload.alignment), beat.textVn).map((w) => ({
          word: w.word,
          startSec: Number((spStart + w.startSec).toFixed(3)),
          endSec: Number((spStart + w.endSec).toFixed(3)),
        }));
        return {
          speakerId: m.speakerId,
          audioFile: `${beat.id}_${m.speakerId}.wav`,
          offsetSec: m.offsetSec,
          startSec: spStart,
          endSec: Number((spStart + m.durationSec).toFixed(3)),
          durationSec: Number(m.durationSec.toFixed(3)),
          words: spWords,
        };
      });

      const leadWords = chorusMembers[0]?.words ?? [];
      timelineBeats.push({
        id: beat.id,
        speakerId: beat.speakerId,
        mood: beat.mood,
        textVn: beat.textVn,
        hash: alignPayload.hash ?? '',
        ...(beat.simultaneousWith ? { simultaneousWith: beat.simultaneousWith } : {}),
        chorusMembers,
        startSec,
        endSec,
        durationSec: Number(dur.toFixed(3)),
        words: leadWords,
      });

      wavFiles.push({ file: outWav, startSec });

      const gapSec = (beat.pauseAfterSec ?? 0) + (beat.extraGapAfterSec ?? 0);
      cursorSec = roundToFrameSec(Math.max(cursorSec, endSec) + gapSec);
      continue;
    }

    let sourceAudio: string;
    let alignJson = path.join(beatsDir, `${beat.id}.timestamps.json`);
    const ffmpegTrimArgs: string[] = [];

    if (beat.playbackOf) {
      const refBeatsDir = path.resolve(
        process.cwd(),
        `public/quan-tra-da/audio/${beat.playbackOf.episode}_beats`
      );
      const refWav = path.join(refBeatsDir, `${beat.playbackOf.beatId}.wav`);
      const refMp3 = path.join(refBeatsDir, `${beat.playbackOf.beatId}.mp3`);
      sourceAudio = fs.existsSync(refWav) ? refWav : refMp3;
      alignJson = path.join(refBeatsDir, `${beat.playbackOf.beatId}.timestamps.json`);
      if (beat.playbackOf.trimStartSec !== undefined) {
        ffmpegTrimArgs.push('-ss', String(beat.playbackOf.trimStartSec));
      }
      if (beat.playbackOf.trimDurationSec !== undefined) {
        ffmpegTrimArgs.push('-t', String(beat.playbackOf.trimDurationSec));
      }
    } else {
      sourceAudio =
        beat.voiceFx === 'phone' && fs.existsSync(phoneWav) ? phoneWav : rawMp3;
    }

    if (!fs.existsSync(sourceAudio)) {
      throw new Error(`Missing beat audio: ${sourceAudio}`);
    }

    const fxMode = beat.voiceFx ?? (beat.inner ? 'inner' : undefined);

    if (args.force || !fs.existsSync(outWav)) {
      execFileSync(
        ffmpegBin,
        [
          '-y',
          ...ffmpegTrimArgs,
          '-i',
          sourceAudio,
          '-af',
          'loudnorm=I=-16:TP=-1.5:LRA=11',
          '-ar',
          '48000',
          '-ac',
          '1',
          '-c:a',
          'pcm_s16le',
          outWav,
        ],
        { stdio: 'ignore' }
      );

      if (fxMode === 'phone' || fxMode === 'inner' || fxMode === 'radio') {
        const raw = fs.readFileSync(outWav);
        let dataOff = 12;
        let dataSz = 0;
        while (dataOff + 8 <= raw.length) {
          const id = raw.toString('ascii', dataOff, dataOff + 4);
          const sz = raw.readUInt32LE(dataOff + 4);
          if (id === 'data') {
            dataOff += 8;
            dataSz = sz;
            break;
          }
          dataOff += 8 + sz + (sz % 2);
        }
        if (dataSz > 0) {
          const n = Math.floor(dataSz / 2);
          const left = new Float32Array(n);
          const right = new Float32Array(n);
          for (let s = 0; s < n; s++) {
            const v = raw.readInt16LE(dataOff + s * 2) / 32768;
            left[s] = v;
            right[s] = v;
          }
          const buf: StereoBuffer = { sampleRate: 48000, left, right };
          if (fxMode === 'phone' && !(beat.voiceFx === 'phone' && fs.existsSync(phoneWav))) {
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
          } else if (fxMode === 'radio') {
            // Old transistor radio filter: band-pass ~400–3000 Hz + light static noise underneath
            applyBiquad(buf, 'highpass', 400, 0.8);
            applyBiquad(buf, 'highpass', 400, 0.8);
            applyBiquad(buf, 'lowpass', 3000, 0.85);
            applyBiquad(buf, 'lowpass', 3000, 0.85);
            const rng = createRng(3107);
            const staticGain = dbToGain(-34);
            for (let s = 0; s < buf.left.length; s++) {
              const hiss = (rng() * 2 - 1) * staticGain;
              const crackle = rng() < 0.0012 ? (rng() * 2 - 1) * dbToGain(-22) : 0;
              const v = buf.left[s] * 1.18 + hiss + crackle;
              buf.left[s] = v;
              buf.right[s] = v;
            }
            softLimit(buf, dbToGain(-1));
          } else if (fxMode === 'inner') {
            applyBiquad(buf, 'lowpass', 2400, 0.707);
            applyReverb(buf, { wet: 0.35, decaySec: 0.9 });
            softLimit(buf, dbToGain(-1));
          }
          for (let s = 0; s < n; s++) {
            const m = Math.max(-1, Math.min(1, 0.5 * (buf.left[s] + buf.right[s])));
            raw.writeInt16LE(Math.round(m * 32767), dataOff + s * 2);
          }
          fs.writeFileSync(outWav, raw);
        }
      }
    }

    dur = trimWavSilence(outWav, -50, 0.02);

    if (fxMode === 'far_fade') {
      const raw = fs.readFileSync(outWav);
      let dataOff = 12;
      let dataSz = 0;
      while (dataOff + 8 <= raw.length) {
        const id = raw.toString('ascii', dataOff, dataOff + 4);
        const sz = raw.readUInt32LE(dataOff + 4);
        if (id === 'data') {
          dataOff += 8;
          dataSz = sz;
          break;
        }
        dataOff += 8 + sz + (sz % 2);
      }
      if (dataSz > 0) {
        const n = Math.floor(dataSz / 2);
        const left = new Float32Array(n);
        const right = new Float32Array(n);
        for (let s = 0; s < n; s++) {
          const v = raw.readInt16LE(dataOff + s * 2) / 32768;
          left[s] = v;
          right[s] = v;
        }
        const buf: StereoBuffer = { sampleRate: 48000, left, right };
        applyReverb(buf, { wet: 0.55, decaySec: 1.8 });
        const fadeStart = Math.floor(n * 0.15);
        for (let s = fadeStart; s < n; s++) {
          const t = (s - fadeStart) / Math.max(1, n - fadeStart);
          const gain = Math.max(0.05, 1 - 0.95 * t);
          buf.left[s] *= gain;
          buf.right[s] *= gain;
        }
        softLimit(buf, dbToGain(-1));
        for (let s = 0; s < n; s++) {
          const m = Math.max(-1, Math.min(1, 0.5 * (buf.left[s] + buf.right[s])));
          raw.writeInt16LE(Math.round(m * 32767), dataOff + s * 2);
        }
        fs.writeFileSync(outWav, raw);
      }
    }
    const rawStartSec =
      beat.simultaneousWith && beatStartById.has(beat.simultaneousWith)
        ? beatStartById.get(beat.simultaneousWith)!
        : cursorSec;
    const startSec = roundToFrameSec(rawStartSec);
    const endSec = roundToFrameSec(startSec + dur);
    beatStartById.set(beat.id, startSec);

    alignPayload = fs.existsSync(alignJson)
      ? (JSON.parse(fs.readFileSync(alignJson, 'utf8')) as {
          hash?: string;
          alignment?: AlignmentData;
        })
      : {};

    const trimStart = beat.playbackOf?.trimStartSec ?? 0;
    const trimEnd =
      beat.playbackOf?.trimDurationSec !== undefined
        ? trimStart + beat.playbackOf.trimDurationSec
        : Infinity;

    const extracted = extractWordTimestamps(alignPayload.alignment).filter(
      (w) => w.startSec >= trimStart - 0.01 && w.endSec <= trimEnd + 0.05
    );
    const aligned = beat.playbackOf ? extracted : mapWordsToTextVn(extracted, beat.textVn);
    const words = aligned.map((w) => ({
      word: w.word,
      startSec: Number((startSec + (w.startSec - trimStart)).toFixed(3)),
      endSec: Number((startSec + (w.endSec - trimStart)).toFixed(3)),
    }));

    timelineBeats.push({
      id: beat.id,
      speakerId: beat.speakerId,
      mood: beat.mood,
      textVn: beat.textVn,
      hash: alignPayload.hash ?? '',
      ...(beat.simultaneousWith
        ? { simultaneousWith: beat.simultaneousWith }
        : {}),
      startSec,
      endSec,
      durationSec: Number(dur.toFixed(3)),
      words,
    });

    wavFiles.push({ file: outWav, startSec });

    const gapSec = (beat.pauseAfterSec ?? 0) + (beat.extraGapAfterSec ?? 0);
    cursorSec = roundToFrameSec(Math.max(cursorSec, endSec) + gapSec);
  }

  const totalDurationSec = Number(cursorSec.toFixed(3));

  // 3. Build reference/export master_voice.wav using adelay in one filter_complex (no MP3 concat)
  const masterOut = path.resolve(
    process.cwd(),
    `public/quan-tra-da/audio/${epSlug}_master_voice.wav`
  );
  const ffmpegInputs: string[] = ['-y'];
  const filterParts: string[] = [];
  for (let i = 0; i < wavFiles.length; i++) {
    ffmpegInputs.push('-i', wavFiles[i].file);
    const delayMs = Math.round(wavFiles[i].startSec * 1000);
    filterParts.push(`[${i}:a]adelay=${delayMs}|${delayMs}[a${i}]`);
  }
  const mixInputs = wavFiles.map((_, i) => `[a${i}]`).join('');
  filterParts.push(
    `${mixInputs}amix=inputs=${wavFiles.length}:duration=longest:normalize=0[out]`
  );

  execFileSync(
    ffmpegBin,
    [
      ...ffmpegInputs,
      '-filter_complex',
      filterParts.join(';'),
      '-map',
      '[out]',
      '-ar',
      '48000',
      '-ac',
      '1',
      '-c:a',
      'pcm_s16le',
      masterOut,
    ],
    { stdio: 'ignore' }
  );

  const masterDur = trimWavSilence(masterOut, -120, 0);
  const timelineOut = path.resolve(
    process.cwd(),
    `public/quan-tra-da/audio/${epSlug}_timeline.json`
  );
  const timelinePayload: GeneratedEpisodeTimeline = {
    episode: epSlug,
    modelId: ELEVENLABS_MODEL_ID,
    totalDurationSec: Number(Math.max(totalDurationSec, masterDur).toFixed(3)),
    beats: timelineBeats,
  };
  fs.writeFileSync(timelineOut, JSON.stringify(timelinePayload, null, 2));

  // 4. Write measured frame-rounded startSec/endSec back to script.ts / dialogue.ts
  const scriptPath = resolveEpisodeScriptPath(epDir);
  let scriptSrc = fs.readFileSync(scriptPath, 'utf8');
  for (const tb of timelineBeats) {
    const beatPattern = new RegExp(
      `(id:\\s*'${tb.id}'[\\s\\S]*?startSec:\\s*)[0-9.]+(,[\\s\\S]*?endSec:\\s*)[0-9.]+`,
      'm'
    );
    scriptSrc = scriptSrc.replace(beatPattern, `$1${tb.startSec}$2${tb.endSec}`);
  }
  fs.writeFileSync(scriptPath, scriptSrc, 'utf8');

  console.log('\nDone!');
  console.log(`  Master Audio: ${masterOut} (${masterDur.toFixed(3)}s)`);
  console.log(`  Timeline:     ${timelineOut}`);
  console.log(`  Script:       ${scriptPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
