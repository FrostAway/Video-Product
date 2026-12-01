import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { DialogueBeat, EpisodeSchema } from '../src/office-english-series/types.ts';
import {
  ELEVENLABS_MODEL_ID,
  getVoiceSettingsForMood,
  OFFICE_ENGLISH_VOICE_CAST,
} from '../src/office-english-series/voiceConfig.ts';

interface CliArgs {
  ep: string;
  only?: string;
  pauseSec: number;
  force: boolean;
  dryRun: boolean;
}

interface AlignmentData {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

interface WordTimestamp {
  word: string;
  startSec: number;
  endSec: number;
}

function parseArgs(argv: string[]): CliArgs {
  let ep = '';
  let only: string | undefined;
  let pauseSec = 0.2;
  let force = false;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--ep' && argv[i + 1]) {
      ep = argv[++i];
    } else if (arg === '--only' && argv[i + 1]) {
      only = argv[++i];
    } else if (arg === '--pause' && argv[i + 1]) {
      pauseSec = Math.max(0, Number(argv[++i]) || 0.2);
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    }
  }

  if (!ep) {
    console.error(
      'Usage: node scripts/generate-office-voice.ts --ep <4|ep04> [--only <beatId>] [--pause 0.2] [--force] [--dry-run]'
    );
    process.exit(1);
  }

  const normalizedEp = /^\d+$/.test(ep)
    ? `ep${ep.padStart(2, '0')}`
    : ep.toLowerCase();

  return { ep: normalizedEp, only, pauseSec, force, dryRun };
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

function extractWordTimestamps(alignment?: AlignmentData): WordTimestamp[] {
  if (!alignment || !alignment.characters?.length) return [];
  const words: WordTimestamp[] = [];
  let currentWord = '';
  let wordStart: number | null = null;
  let wordEnd = 0;

  for (let i = 0; i < alignment.characters.length; i++) {
    const ch = alignment.characters[i];
    const start = alignment.character_start_times_seconds[i] ?? 0;
    const end = alignment.character_end_times_seconds[i] ?? start;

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

async function generateBeatAudio(
  apiKey: string,
  beat: DialogueBeat,
  prevText: string | undefined,
  nextText: string | undefined,
  outMp3Path: string,
  outAlignPath: string
): Promise<void> {
  const profile =
    OFFICE_ENGLISH_VOICE_CAST[beat.speakerId] ??
    OFFICE_ENGLISH_VOICE_CAST.narrator;

  const voiceSettings = getVoiceSettingsForMood(profile, beat.mood);

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${profile.voiceId}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: beat.textEn,
        model_id: ELEVENLABS_MODEL_ID,
        voice_settings: voiceSettings,
        previous_text: prevText,
        next_text: nextText,
      }),
    }
  );

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(
      `ElevenLabs TTS failed for ${beat.id} (${profile.voiceName}): ${res.status} ${errBody}`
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
        beatId: beat.id,
        speakerId: beat.speakerId,
        voiceId: profile.voiceId,
        voiceName: profile.voiceName,
        modelId: ELEVENLABS_MODEL_ID,
        alignment: data.alignment ?? null,
      },
      null,
      2
    )
  );
}

async function loadEpisodeData(ep: string): Promise<EpisodeSchema> {
  const scriptPath = path.resolve(
    process.cwd(),
    `src/office-english-series/episodes/${ep}/scriptData.ts`
  );
  if (!fs.existsSync(scriptPath)) {
    throw new Error(`Episode scriptData not found: ${scriptPath}`);
  }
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
  const fn = new Function('exports', 'require', 'module', result.outputFiles[0].text);
  fn(mod.exports, require, mod);
  const dataKey = Object.keys(mod.exports).find((k) => /^EP\d+_DATA$/.test(k));
  if (!dataKey) {
    throw new Error(`No EPXX_DATA export found in ${scriptPath}`);
  }
  return mod.exports[dataKey] as EpisodeSchema;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const episode = await loadEpisodeData(args.ep);
  const beats = episode.beats;

  if (!beats.length) {
    console.log(`No beats found in ${args.ep}.`);
    return;
  }

  console.log(
    `[ElevenLabs] Episode=${args.ep} (${episode.title}) | Model=${ELEVENLABS_MODEL_ID} | Beats=${beats.length}`
  );

  if (args.dryRun) {
    for (const beat of beats) {
      if (args.only && beat.id !== args.only) continue;
      const profile =
        OFFICE_ENGLISH_VOICE_CAST[beat.speakerId] ??
        OFFICE_ENGLISH_VOICE_CAST.narrator;
      console.log(
        `  - ${beat.id} | ${beat.speakerId} -> ${profile.voiceName} (${profile.voiceId}) | mood=${beat.mood ?? 'default'} | "${beat.textEn}"`
      );
    }
    return;
  }

  const apiKey = loadApiKey();
  const ffmpegBin = findFfmpeg();

  const beatsDir = path.resolve(
    process.cwd(),
    `public/office-english/audio/${args.ep}_beats`
  );
  const normDir = path.join(beatsDir, 'normalized');
  fs.mkdirSync(normDir, { recursive: true });

  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    if (args.only && beat.id !== args.only) continue;

    const rawMp3 = path.join(beatsDir, `${beat.id}.mp3`);
    const alignJson = path.join(beatsDir, `${beat.id}.timestamps.json`);

    if (!args.force && !args.only && fs.existsSync(rawMp3)) {
      console.log(`  [skip] ${beat.id} already exists (use --force or --only)`);
      continue;
    }

    const prevText = i > 0 ? beats[i - 1].textEn : undefined;
    const nextText = i < beats.length - 1 ? beats[i + 1].textEn : undefined;
    const profile =
      OFFICE_ENGLISH_VOICE_CAST[beat.speakerId] ??
      OFFICE_ENGLISH_VOICE_CAST.narrator;

    console.log(
      `  [tts] ${beat.id} (${beat.speakerId} -> ${profile.voiceName})...`
    );
    await generateBeatAudio(
      apiKey,
      beat,
      prevText,
      nextText,
      rawMp3,
      alignJson
    );
  }

  // Normalize & trim silence per beat, then concatenate into master MP3
  const silenceCache = new Map<number, string>();
  const getSilenceFile = (sec: number): string => {
    const key = Number(sec.toFixed(3));
    const existing = silenceCache.get(key);
    if (existing) return existing;
    const out = path.join(normDir, `_pause_${key}s.mp3`);
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-f',
        'lavfi',
        '-i',
        'anullsrc=r=44100:cl=mono',
        '-t',
        String(key),
        '-ar',
        '44100',
        '-ac',
        '1',
        '-b:a',
        '128k',
        out,
      ],
      { stdio: 'ignore' }
    );
    silenceCache.set(key, out);
    return out;
  };

  const concatEntries: string[] = [];
  const timelineBeats: Array<{
    id: string;
    speakerId: string;
    startSec: number;
    endSec: number;
    durationSec: number;
    textEn: string;
    words: WordTimestamp[];
  }> = [];

  let cursorSec = 0;

  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    const rawMp3 = path.join(beatsDir, `${beat.id}.mp3`);
    const normMp3 = path.join(normDir, `${beat.id}.mp3`);
    const alignJson = path.join(beatsDir, `${beat.id}.timestamps.json`);

    if (!fs.existsSync(rawMp3)) {
      throw new Error(`Missing beat audio: ${rawMp3}`);
    }

    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-i',
        rawMp3,
        '-af',
        'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-ar',
        '44100',
        '-ac',
        '1',
        '-b:a',
        '128k',
        normMp3,
      ],
      { stdio: 'ignore' }
    );

    const dur = getAudioDurationSec(ffmpegBin, normMp3);
    const alignPayload = fs.existsSync(alignJson)
      ? (JSON.parse(fs.readFileSync(alignJson, 'utf8')) as {
          alignment?: AlignmentData;
        })
      : {};
    const words = extractWordTimestamps(alignPayload.alignment).map((w) => ({
      word: w.word,
      startSec: Number((cursorSec + w.startSec).toFixed(3)),
      endSec: Number((cursorSec + w.endSec).toFixed(3)),
    }));

    timelineBeats.push({
      id: beat.id,
      speakerId: beat.speakerId,
      startSec: Number(cursorSec.toFixed(3)),
      endSec: Number((cursorSec + dur).toFixed(3)),
      durationSec: Number(dur.toFixed(3)),
      textEn: beat.textEn,
      words,
    });

    concatEntries.push(`file '${normMp3.replace(/'/g, "'\\''")}'`);
    cursorSec += dur;

    const gapSec =
      i < beats.length - 1 ? (beat.pauseAfterSec ?? args.pauseSec) : 0;
    if (gapSec > 0) {
      const gapFile = getSilenceFile(gapSec);
      concatEntries.push(`file '${gapFile.replace(/'/g, "'\\''")}'`);
      cursorSec += gapSec;
    }
  }

  const concatListPath = path.join(normDir, 'concat.txt');
  fs.writeFileSync(concatListPath, concatEntries.join('\n'));

  const masterOut = path.resolve(
    process.cwd(),
    `public/office-english/audio/${args.ep}_master_voice.mp3`
  );
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatListPath,
      '-c',
      'copy',
      masterOut,
    ],
    { stdio: 'ignore' }
  );

  const masterDur = getAudioDurationSec(ffmpegBin, masterOut);
  const timelineOut = path.resolve(
    process.cwd(),
    `public/office-english/audio/${args.ep}_timeline.json`
  );
  fs.writeFileSync(
    timelineOut,
    JSON.stringify(
      {
        episode: args.ep,
        modelId: ELEVENLABS_MODEL_ID,
        totalDurationSec: Number(masterDur.toFixed(3)),
        pauseSec: args.pauseSec,
        beats: timelineBeats,
      },
      null,
      2
    )
  );

  console.log(`\nDone!`);
  console.log(`  Master Audio: ${masterOut} (${masterDur.toFixed(3)}s)`);
  console.log(`  Timeline:     ${timelineOut}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
