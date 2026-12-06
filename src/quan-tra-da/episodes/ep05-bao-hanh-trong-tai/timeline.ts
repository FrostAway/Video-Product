import { FPS, secondsToFrames } from '../../series.config';
import { atKeyword, resolveAndValidateShots } from '../../shared/shots/timing';
import type { Anchor, Shot } from '../../shared/shots/types';
import type { GeneratedEpisodeTimeline, WordTimestamp } from '../../shared/types';
import { END_CARD_SEC, EPISODE, HOOK_REACTION_SEC, REWIND_SEC } from './dialogue';
import voiceTiming from './voiceTiming.json';

/** S48–S50 boundaries inside b34's pause, in seconds after b34 ends. */
export const SCENE5_S49_OFFSET = 0.97;
export const SCENE5_S50_OFFSET = 1.845;

const beatId = (n: number) => `ep05_b${String(n).padStart(2, '0')}`;
const start = (n: number, offsetSec = 0): Anchor => ({ beat: beatId(n), at: 'start', offsetSec });
const end = (n: number, offsetSec = 0): Anchor => ({ beat: beatId(n), at: 'end', offsetSec });
const normalize = (word: string) => word.normalize('NFKD').toLowerCase()
  .replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]/gu, '');

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;
/** Measured beat files (see scripts/build-quan-tra-da-beat-timing.ts), played one Sequence per beat. */
export const VOICE_PATHS = voiceTiming.map(({ id }) => `${AUDIO_BASE}_beats/${id}.mp3`);
const voiceById = new Map(voiceTiming.map((entry) => [entry.id, entry]));

export function buildTimeline(generated?: GeneratedEpisodeTimeline, useMeasuredVoice = false) {
  if (generated && (generated.episode !== EPISODE.id || generated.beats.length !== EPISODE.beats.length)) {
    throw new Error('EP05 generated timeline has the wrong episode or beat count.');
  }

  const measured = new Map(generated?.beats.map((beat) => [beat.id, beat]));
  const wordsByBeat = new Map<string, WordTimestamp[]>();
  let cursor = 0;
  const beats = EPISODE.beats.map((beat) => {
    const audio = measured.get(beat.id);
    const raw = !generated && useMeasuredVoice ? voiceById.get(beat.id) : undefined;
    if (generated && (!audio || audio.textVn !== beat.textVn || audio.speakerId !== beat.speakerId ||
      !Number.isFinite(audio.startSec) || !Number.isFinite(audio.endSec) ||
      audio.endSec <= audio.startSec || audio.startSec < cursor - 1 / FPS)) {
      throw new Error(`EP05 missing, invalid, or stale audio timing for ${beat.id}`);
    }
    if (raw && (raw.id !== beat.id || raw.speakerId !== beat.speakerId || raw.textVn !== beat.textVn)) {
      throw new Error(`EP05 voice timing differs from the approved script for ${beat.id}`);
    }

    // Silent rehearsal pacing. Generated beat boundaries take precedence.
    const estimate = Math.max(0.58, beat.textVn.split(/\s+/).length * 0.19 + 0.18);
    const startSec = audio?.startSec ?? cursor;
    const endSec = audio?.endSec ?? startSec + (raw?.durationSec ?? estimate);
    if (audio) wordsByBeat.set(beat.id, audio.words);
    if (raw) wordsByBeat.set(beat.id, raw.words.map((word) => ({
      ...word, startSec: startSec + word.startSec, endSec: startSec + word.endSec,
    })));
    cursor = endSec + beat.pauseAfterSec;
    return { ...beat, startSec, endSec };
  });

  const unresolvedCues: string[] = [];
  const cue = (n: number, phrase: string): Anchor => {
    const beat = beats[n];
    const words = wordsByBeat.get(beat.id) ?? [];
    const target = phrase.split(/\s+/).map(normalize);
    const aligned = words.find((word, i) =>
      word.startSec > beat.startSec && word.startSec < beat.endSec &&
      target.every((token, j) => normalize(words[i + j]?.word ?? '') === token),
    );
    if (!aligned) unresolvedCues.push(`${beat.id}: ${phrase}`);
    const time = aligned?.startSec ?? atKeyword(beats, beat.id, phrase);
    return start(n, time - beat.startSec);
  };

  const plan: readonly (readonly [string, Anchor])[] = [
    ['H01', start(0)], ['H02', end(0)], ['H03', end(0, HOOK_REACTION_SEC)],
    ['S01', end(0, HOOK_REACTION_SEC + REWIND_SEC)],
    ['S02', start(1)], ['S03', start(2)], ['S04', start(3)], ['S05', end(3)],
    ['S06', start(4)], ['S07', start(5)], ['S08', start(6)],
    ['S09', start(7)], ['S10', cue(7, 'Quả của Van Dijk')], ['S11', start(8)],
    ['S12', start(9)], ['S13', start(10)], ['S14', start(11)], ['S15', end(11)],
    ['S16', start(12)], ['S17', start(13)], ['S18', cue(13, 'mày đem nộp')],
    ['S19', start(14)], ['S20', start(15)], ['S21', start(16)], ['S22', end(16)],
    ['S23', start(17)], ['S24', cue(17, 'Tao cũng là người')], ['S25', end(17)],
    ['S26', start(18)], ['S27', cue(18, 'Gói cơ bản hay')], ['S28', start(19)],
    ['S29', start(20)], ['S30', start(21)], ['S31', start(22)], ['S32', start(23)],
    ['S33', cue(23, 'Gói cao cấp là')], ['S34', start(24)], ['S35', start(26)],
    ['S36', start(27)], ['S37', start(28)], ['S38', end(28)],
    ['S39', start(29)], ['S40', cue(29, 'Có được bảo hành')], ['S41', start(30)],
    ['S42', cue(30, 'nhưng không cứu')], ['S43', end(30)], ['S44', start(31)],
    ['S45', start(32)], ['S46', end(32)], ['S47', start(34)],
    // b34's 2.3 s pause (Prompt F): knee bump at +0.90 s, glass slides and falls, ground impact at +1.875 s.
    // Scene5Acting checks that the impact lands in the first frames of S50.
    ['S48', end(34)], ['S49', end(34, SCENE5_S49_OFFSET)], ['S50', end(34, SCENE5_S50_OFFSET)],
    ['S51', start(35)], ['S52', start(36)], ['S53', cue(36, 'Tác động không đáng kể')],
    ['S54', start(37)], ['S55', start(38)], ['S56', start(39)], ['S57', start(40)],
    ['S58', end(40)],
  ];

  const cardStartSec = Math.max(cursor, generated?.totalDurationSec ?? 0);
  const totalSec = cardStartSec + END_CARD_SEC;
  const shots: Shot[] = plan.map(([id, anchor], index) => ({
    id,
    start: anchor,
    end: plan[index + 1]?.[1] ?? end(40, totalSec - beats[40].endSec),
    framing: id === 'H01' ? { preset: 'MCU', target: 'hung', pushIn: 1.035 }
      : id === 'H02' ? { preset: 'CU', target: 'minh' } : { preset: 'WS' },
  }));
  const resolved = resolveAndValidateShots(shots, beats, totalSec, FPS);
  if (new Set(shots.map(({ id }) => id)).size !== 61 ||
    resolved.some(({ startFrame, endFrame }) => endFrame <= startFrame) ||
    beats.some((beat) => !resolved.some(({ startSec, endSec }) => beat.startSec < endSec && beat.endSec > startSec))) {
    throw new Error('EP05 requires 61 unique positive-length shots covering every dialogue beat.');
  }
  return { beats, shots: resolved, wordsByBeat, cardFrame: secondsToFrames(cardStartSec),
    durationInFrames: secondsToFrames(totalSec), unresolvedCues };
}

export const rehearsalTimeline = buildTimeline();
export const measuredTimeline = buildTimeline(undefined, true);
