import { FPS, secondsToFrames } from '../../series.config';
import { atKeyword, resolveAndValidateShots } from '../../shared/shots/timing';
import type { Anchor, Shot } from '../../shared/shots/types';
import type { GeneratedEpisodeTimeline, WordTimestamp } from '../../shared/types';
import {
  END_CARD_SEC,
  EPISODE,
  S01_RUN_LEAD_SEC,
  S04_WHISTLE_LEAD_SEC,
  S04C_HOLD_SEC,
  S05_HORN_OFFSET_SEC,
  S05_POST_DIALOGUE_SEC,
  S07_SILENT_LEAD_SEC,
  S08_DURATION_SEC,
  S09_REVERSAL_HOLD_SEC,
  S09_REVERSAL_LEAD_SEC,
  S11_DURATION_SEC,
  S12_DURATION_SEC,
} from './dialogue';
import voiceTiming from './voiceTiming.json';

const beatId = (n: number) => `ep06_b${String(n).padStart(2, '0')}`;
const start = (n: number, offsetSec = 0): Anchor => ({ beat: beatId(n), at: 'start', offsetSec });
const end = (n: number, offsetSec = 0): Anchor => ({ beat: beatId(n), at: 'end', offsetSec });

const normalize = (word: string) =>
  word
    .normalize('NFKD')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]/gu, '');

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;
export const VOICE_PATHS = EPISODE.beats.map(({ id }) => `${AUDIO_BASE}_beats/${id}.mp3`);

export interface MeasuredBeatEntry {
  id: string;
  speakerId: string;
  textVn: string;
  durationSec: number;
  words: WordTimestamp[];
}

/**
 * Maps phonetic TTS pronunciation tokens ("Mờ" + "U") back to the original
 * Vietnamese subtitle word ("MU") while preserving exact measured audio spans.
 */
function mapPhoneticWords(words: readonly WordTimestamp[]): WordTimestamp[] {
  const out: WordTimestamp[] = [];
  for (let i = 0; i < words.length; i++) {
    const cur = words[i];
    const next = words[i + 1];
    if (next && normalize(cur.word) === 'mo' && normalize(next.word) === 'u') {
      out.push({
        word: 'MU',
        startSec: cur.startSec,
        endSec: next.endSec,
      });
      i++;
    } else {
      out.push(cur);
    }
  }
  return out;
}

const MEASURED_BEATS: readonly MeasuredBeatEntry[] = voiceTiming as readonly MeasuredBeatEntry[];
const voiceById = new Map(MEASURED_BEATS.map((entry) => [entry.id, entry]));

export function buildTimeline(generated?: GeneratedEpisodeTimeline, useMeasuredVoice = false) {
  if (generated && (generated.episode !== EPISODE.id || generated.beats.length !== EPISODE.beats.length)) {
    throw new Error('EP06 generated timeline has the wrong episode or beat count.');
  }

  const measured = new Map(generated?.beats.map((beat) => [beat.id, beat]));
  const wordsByBeat = new Map<string, WordTimestamp[]>();
  let cursor = S01_RUN_LEAD_SEC;

  const beats = EPISODE.beats.map((beat) => {
    const audio = measured.get(beat.id);
    const raw = !generated && useMeasuredVoice ? voiceById.get(beat.id) : undefined;
    if (
      generated &&
      (!audio ||
        audio.textVn !== beat.textVn ||
        audio.speakerId !== beat.speakerId ||
        !Number.isFinite(audio.startSec) ||
        !Number.isFinite(audio.endSec) ||
        audio.endSec <= audio.startSec)
    ) {
      throw new Error(`EP06 missing, invalid, or stale audio timing for ${beat.id}`);
    }
    if (raw && (raw.id !== beat.id || raw.speakerId !== beat.speakerId || raw.textVn !== beat.textVn)) {
      throw new Error(`EP06 voice timing differs from the approved script for ${beat.id}`);
    }

    // Provisional rehearsal pacing until real voice recordings exist.
    const wordCount = beat.textVn.split(/\s+/).length;
    const estimate = Math.max(1.35, wordCount * 0.24 + 0.42);
    const startSec = audio?.startSec ?? cursor;
    const endSec = audio?.endSec ?? startSec + (raw?.durationSec ?? estimate);

    if (audio) wordsByBeat.set(beat.id, mapPhoneticWords(audio.words));
    if (raw) {
      wordsByBeat.set(
        beat.id,
        mapPhoneticWords(
          raw.words.map((word) => ({
            ...word,
            startSec: startSec + word.startSec,
            endSec: startSec + word.endSec,
          }))
        )
      );
    }

    cursor = endSec + beat.pauseAfterSec;
    return { ...beat, startSec, endSec };
  });

  const unresolvedCues: string[] = [];
  const cueSec = (beatNumber: number, phrase: string): number => {
    const beat = beats[beatNumber - 1];
    const words = wordsByBeat.get(beat.id) ?? [];
    const target = phrase.split(/\s+/).map(normalize);
    const aligned = words.find(
      (word, i) =>
        word.startSec >= beat.startSec &&
        word.startSec < beat.endSec &&
        target.every((token, j) => normalize(words[i + j]?.word ?? '') === token)
    );
    if (!aligned) unresolvedCues.push(`${beat.id}: ${phrase}`);
    return aligned?.startSec ?? atKeyword(beats, beat.id, phrase);
  };

  const episodeBodyEndSec = Math.max(cursor, generated?.totalDurationSec ?? 0);
  const totalSec = episodeBodyEndSec + END_CARD_SEC;

  // Shot boundaries (S01–S03 preserved unchanged; clamp S01 lead-in when generated beat 1 starts at 0s)
  const s01Lead = Math.min(S01_RUN_LEAD_SEC, beats[0].startSec);
  const shots: Shot[] = [
    // Scene 1
    { id: 'S01', start: start(1, -s01Lead), end: start(2), framing: { preset: 'WS' } },
    {
      id: 'S02',
      start: start(2),
      end: start(3),
      framing: { preset: 'MCU', target: 'tuan', pushIn: 1.07 },
    },
    { id: 'S03', start: start(3), end: start(4), framing: { preset: 'MS', target: 'tuan' } },

    // Scene 2
    {
      id: 'S04_intro',
      start: start(4),
      end: start(6, -S04_WHISTLE_LEAD_SEC),
      framing: { preset: 'WS' },
    },
    {
      id: 'S04a',
      start: start(6, -S04_WHISTLE_LEAD_SEC),
      end: start(7, -S04_WHISTLE_LEAD_SEC),
      framing: { preset: 'WS' },
    },
    {
      id: 'S04b',
      start: start(7, -S04_WHISTLE_LEAD_SEC),
      end: end(7, 0.25),
      framing: { preset: 'WS' },
    },
    {
      id: 'S04c',
      start: end(7, 0.25),
      end: start(8),
      framing: { preset: 'WS' },
    },
    {
      id: 'S05',
      start: start(8),
      end: start(9),
      framing: { preset: 'WS' },
    },

    // Scene 3 (True Friendship)
    {
      id: 'S06',
      start: start(9),
      end: start(12, -S07_SILENT_LEAD_SEC),
      framing: { preset: 'MS', target: 'luc' },
    },
    {
      id: 'S07',
      start: start(12, -S07_SILENT_LEAD_SEC),
      end: end(12, 0.35),
      framing: { preset: 'MCU', target: 'tuan', pushIn: 1.07 },
    },
    {
      id: 'S08',
      start: end(12, 0.35),
      end: end(12, 0.35 + S08_DURATION_SEC),
      framing: { preset: 'WS' },
    },

    // Scene 4 (Bộ mặt thật)
    {
      id: 'S09',
      start: end(12, 0.35 + S08_DURATION_SEC),
      end: start(14),
      framing: { preset: 'WS' },
    },
    {
      id: 'S10',
      start: start(14),
      end: end(15, 0.12),
      framing: { preset: 'MS', target: 'minh', pushIn: 1.07 },
    },

    // Scene 5 (Kho điểm của cả giải — purely visual, no spoken dialogue)
    {
      id: 'S11',
      start: end(15, 0.12),
      end: end(15, 0.12 + S11_DURATION_SEC),
      framing: { preset: 'WS' },
    },
    {
      id: 'S12',
      start: end(15, 0.12 + S11_DURATION_SEC),
      end: end(15, 0.12 + S11_DURATION_SEC + S12_DURATION_SEC),
      framing: { preset: 'WS' },
    },
  ];

  const resolved = resolveAndValidateShots(shots, beats, episodeBodyEndSec, FPS);
  if (
    resolved.some(({ startFrame, endFrame }) => endFrame <= startFrame) ||
    beats.some((beat) => !resolved.some(({ startSec, endSec }) => beat.startSec < endSec && beat.endSec > startSec))
  ) {
    throw new Error('EP06 shots must be positive-length and cover every dialogue beat.');
  }

  const s04aShot = resolved[4];
  const s04bShot = resolved[5];
  const s04cShot = resolved[6];
  const b08 = beats[7];

  const s04aWhistleSec = s04aShot.startSec + 0.24;
  const s04bWhistleSec = s04bShot.startSec + 0.24;
  const s04cWhistleSec = s04cShot.startSec + 0.36;
  const s05HornSec = b08.endSec + S05_HORN_OFFSET_SEC;
  const s05SpillSec = s05HornSec + 0.14;

  return {
    beats,
    shots: resolved,
    wordsByBeat,
    cues: {
      // Scene 1 cues
      s02ElevenMatches: cueSec(2, '11 trận'),
      s02Finally: cueSec(2, 'cuối cùng'),
      s02FeelVictory: cueSec(2, 'cảm giác'),
      s02Victory: cueSec(2, 'chiến thắng'),
      s03ChuBay: cueSec(3, 'Chú Bảy'),
      s03ThreeGlasses: cueSec(3, 'ba cốc'),
      // Scene 2 cues
      s04aWhistleSec,
      s04bWhistleSec,
      s04cWhistleSec,
      s04cHoldSec: S04C_HOLD_SEC,
      s05HornSec,
      s05SpillSec,
      // Scene 3 cues
      s06RelegationSec: cueSec(11, 'trụ hạng'),
      s07ThankYouSec: cueSec(12, 'Cảm ơn'),
      s07FriendsSec: cueSec(12, 'bạn bè'),
      // Scene 4 cues
      s09DropSec: resolved[11].startSec + S09_REVERSAL_HOLD_SEC,
      s09LeadSec: S09_REVERSAL_LEAD_SEC,
      s10KhoDiemSec: cueSec(15, 'kho điểm'),
    },
    scene1EndFrame: resolved[2].endFrame,
    scene2StartFrame: resolved[3].startFrame,
    scene2EndFrame: resolved[7].endFrame,
    scene3StartFrame: resolved[8].startFrame,
    scene3EndFrame: resolved[10].endFrame,
    scene4StartFrame: resolved[11].startFrame,
    scene4EndFrame: resolved[12].endFrame,
    scene5StartFrame: resolved[13].startFrame,
    scene5EndFrame: resolved[14].endFrame,
    cardFrame: secondsToFrames(episodeBodyEndSec),
    durationInFrames: secondsToFrames(totalSec),
    unresolvedCues,
  };
}

export type Ep06Timeline = ReturnType<typeof buildTimeline>;

export const rehearsalTimeline = buildTimeline();
export const measuredTimeline = buildTimeline(undefined, true);
