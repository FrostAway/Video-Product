import generated from '../../../../public/quan-tra-da/audio/ep04-do-goc-quay-thoi_timeline.json';
import React from 'react';
import { FPS, secondsToFrames } from '../../series.config';
import { resolveAndValidateShots, type Anchor, type Shot, type ShotFraming } from '../../shared/shots';
import { EP04_END_CARD_DURATION_SEC, EPISODE } from './dialogue';
import { EP04_SHOT_PLAN } from './shots';
import { EP04_WORD_CUE_PLAN } from './wordCues';
import { EpisodePhoneInsert, Scene1PerspectiveInsert, Scene1PhoneInsert } from './Scene1Inserts';
import { ArchaeologyInsert, HistoricalHandballInsert } from './Scene3Inserts';
import { BanknoteOverhead } from './Scene4Table';

const generatedBeats = new Map(generated.beats.map((beat) => [beat.id, beat]));

export const EP04_BEATS = EPISODE.beats.map((beat) => {
  const audio = generatedBeats.get(beat.id);
  if (!audio || audio.textVn !== beat.textVn || audio.speakerId !== beat.speakerId) {
    throw new Error(`EP04 audio metadata missing or stale for ${beat.id}`);
  }
  return { ...beat, startSec: audio.startSec, endSec: audio.endSec };
});

const normalize = (word: string) => word.normalize('NFKD').toLowerCase()
  .replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]/gu, '');

export function ep04Words(beatId: string) {
  const beat = generatedBeats.get(beatId);
  if (!beat) return [];
  return beat.words.flatMap(({ word, startSec, endSec }) => {
    const start = Math.max(beat.startSec, startSec);
    const end = Math.min(beat.endSec, endSec);
    return end > start ? [{ word, start, end }] : [];
  });
}

export function ep04AlignedPhrase(beatId: string, phrase: string, occurrence = 0) {
  const words = ep04Words(beatId);
  const target = phrase.trim().split(/\s+/).map(normalize);
  const aligned = words.map(({ word, start }) => ({ word: normalize(word), start }));
  // Spoken year variants keep the first real token's timestamp.
  for (let i = 0; i < aligned.length; i++) {
    const year = ['hai', 'nghin', 'khong', 'tram', 'hai', 'muoi', 'ba'];
    const variants = [year, ['hai', 'ngan', ...year.slice(2)], ['hai', 'nghin', ...year.slice(4)], ['hai', 'ngan', ...year.slice(4)]];
    const variant = variants.find((tokens) => tokens.every((word, offset) => aligned[i + offset]?.word === word));
    if (variant && target.includes('2023')) {
      aligned.splice(i, variant.length, { word: '2023', start: aligned[i].start });
    }
  }
  return aligned.filter((_, i) => target.every((word, j) => aligned[i + j]?.word === word))[occurrence]?.start;
}

export const EP04_WORD_CUES = EP04_WORD_CUE_PLAN.map(([beatId, phrase]) =>
  ({ beatId, phrase, timeSec: ep04AlignedPhrase(beatId, phrase) }));

const scene1CueSpec = {
  showPhone: [1, 'Đây', 0.03],
  quiet: [2, 'im ắng', 0.60],
  teasing: [2, 'thế nhỉ', 0.81],
  challenge: [3, 'Ngoài', 0.10],
  photoshop: [3, 'Photoshop à', 0.73],
  line: [4, 'vạch trắng', 0.38],
  angle: [5, 'góc quay', 0.12],
  perspective: [5, 'phối cảnh', 0.45],
  topDown: [5, 'từ trên xuống', 0.79],
  agree: [6, 'Ừ đúng', 0.60],
  lecture: [7, 'Luật bóng đá', 0.15],
  wholeBall: [7, 'toàn bộ quả bóng', 0.36],
  touchline: [7, 'vạch vôi', 0.59],
  dismiss: [7, 'Học luật', 0.77],
  sarcasm: [8, 'Kinh', 0.04],
  pointHung: [9, 'Gyökeres nhà mày', 0.19],
  redirect: [9, 'Còn quả này', 0.67],
  emphatic: [9, 'rõ ràng', 0.91],
  slap: [10, 'RÕ', 0.24],
} as const;

export function scene1WordCues() {
  return Object.entries(scene1CueSpec).map(([name, [index, phrase, proportion]]) => {
    const beat = EP04_BEATS[index - 1];
    const aligned = ep04AlignedPhrase(beat.id, phrase);
    return { name, beatId: beat.id, phrase, aligned, timeSec: aligned ?? beat.startSec + (beat.endSec - beat.startSec) * proportion };
  });
}

export const SCENE1_CUES = Object.fromEntries(
  scene1WordCues().map(({ name, timeSec }) => [name, timeSec]),
) as Record<keyof typeof scene1CueSpec, number>;
export const SCENE1_SLAP_FRAME = secondsToFrames(SCENE1_CUES.slap);

const scene2CueSpec = {
  greet: [11, 'Minh ơi', 0.03],
  innocent: [12, 'Ơ', 0.06],
  perspective: [12, 'phối cảnh', 0.80],
  photoshop: [13, 'Photoshop', 0.74],
  agree: [14, 'Ừ đúng', 0.10],
  hesitate: [15, 'Thì', 0.20],
  reasonable: [15, 'trọng tài cũng là con người', 0.41],
  excuse: [15, 'Ai mà chẳng', 0.73],
  opening: [16, 'Ơ kìa', 0.03],
  ownTeam: [16, 'trọng tài nhà tao', 0.46],
  question: [16, 'không phải con người à', 0.73],
} as const;

export function scene2WordCues() {
  return Object.entries(scene2CueSpec).map(([name, [index, phrase, proportion]]) => {
    const beat = EP04_BEATS[index - 1];
    const aligned = ep04AlignedPhrase(beat.id, phrase);
    return { name, beatId: beat.id, phrase, aligned, timeSec: aligned ?? beat.startSec + (beat.endSec - beat.startSec) * proportion };
  });
}

export const SCENE2_CUES = Object.fromEntries(
  scene2WordCues().map(({ name, timeSec }) => [name, timeSec]),
) as Record<keyof typeof scene2CueSpec, number>;

const scene3CueSpec = {
  counter: [17, 'Thế quả Ødegaard', 0.02], year: [17, 'năm 2023', 0.33],
  ask: [18, 'bao nhiêu', 0.38], answer: [19, 'hai mươi ba', 0.73],
  desperate: [20, 'cùng cực', 0.10], draw: [20, 'lôi được', 0.30],
  oldYear: [20, 'tận năm 2023', 0.53], settle: [20, 'ra nhỉ', 0.93],
  tease: [21, 'chuyển sang', 0.50], archaeology: [21, 'khảo cổ học', 0.65],
  nod: [22, 'Ừ đúng', 0.15], history: [23, 'Lịch sử', 0.05],
  emphasize: [23, 'không được phép', 0.40], remember: [23, 'lãng quên', 0.73],
  agree: [24, 'đồng ý', 0.14], nostalgic: [24, 'Ngày xưa', 0.43], alex: [24, 'Sir Alex', 0.65],
  stop: [25, 'Thôi', 0.10], sarcasm: [25, 'Lại thêm', 0.42],
} as const;

export function scene3WordCues() {
  return Object.entries(scene3CueSpec).map(([name, [index, phrase, proportion]]) => {
    const beat = EP04_BEATS[index - 1];
    const aligned = ep04AlignedPhrase(beat.id, phrase);
    return { name, beatId: beat.id, phrase, aligned, timeSec: aligned ?? beat.startSec + (beat.endSec - beat.startSec) * proportion };
  });
}

export const SCENE3_CUES = Object.fromEntries(
  scene3WordCues().map(({ name, timeSec }) => [name, timeSec]),
) as Record<keyof typeof scene3CueSpec, number>;

const scene4CueSpec = {
  address: [26, 'Minh', 0.03], ledger: [26, 'Tiền trà', 0.31], total: [26, 'hai mươi nghìn', 0.80],
  missing: [27, 'Còn thiếu', 0.08], hesitant: [28, 'Chú', 0.08], suggest: [28, 'thử nhìn', 0.47],
  anotherAngle: [28, 'góc khác xem', 0.73], angle: [29, 'góc nào', 0.22], certainty: [29, 'vẫn là mười nghìn', 0.63],
  photoshop: [30, 'Photoshop', 0.33], add: [30, 'thêm cho tao', 0.54], zero: [30, 'một số không', 0.72],
  agree: [31, 'Ừ đúng', 0.25],
} as const;

export function scene4WordCues() {
  return Object.entries(scene4CueSpec).map(([name, [index, phrase, proportion]]) => {
    const beat = EP04_BEATS[index - 1];
    const aligned = ep04AlignedPhrase(beat.id, phrase);
    return { name, aligned, timeSec: aligned ?? beat.startSec + (beat.endSec - beat.startSec) * proportion };
  });
}

export const SCENE4_CUES = Object.fromEntries(
  scene4WordCues().map(({ name, timeSec }) => [name, timeSec]),
) as Record<keyof typeof scene4CueSpec, number>;
export const SCENE4_NOTE_CONTACT = 17;
export const SCENE4_FREEZE_LEAD = 12;

const scene1Framing: Readonly<Partial<Record<string, ShotFraming>>> = {
  S01: { preset: 'MCU', target: 'tuan' },
  S02: { preset: 'INSERT', render: () => React.createElement(Scene1PhoneInsert) },
  S03: { preset: 'MCU', target: 'hung' },
  S04: { preset: 'MCU', target: 'minh' },
  S05: { preset: 'MS', target: 'tuan' },
  S06: { preset: 'CU', target: 'minh' },
  S07: { preset: 'INSERT', render: ({ frame }) => React.createElement(Scene1PerspectiveInsert, {
    view: frame >= secondsToFrames(SCENE1_CUES.topDown) ? 'overhead'
      : frame >= secondsToFrames(SCENE1_CUES.perspective) ? 'elevated' : 'low',
  }) },
  S08: { preset: 'MCU', target: 'luc' },
  S09: { preset: 'MS', target: 'minh' },
  S10: { preset: 'MCU', target: 'hung' },
  S11: { preset: 'MCU', target: 'minh' },
  S12: { preset: 'CU', target: 'minh' },
  S13: { preset: 'WS' },
  S14: { preset: 'MS', target: 'chu_bay' },
};

const starts: Anchor[] = EP04_SHOT_PLAN.map(({ id, start }) => {
  if (start.at !== 'word') return start;
  const time = ep04AlignedPhrase(start.beat, start.phrase, start.occurrence);
  const audio = generatedBeats.get(start.beat);
  if (time === undefined || !audio) throw new Error(`EP04 ${id}: missing aligned cue "${start.phrase}"`);
  return { beat: start.beat, at: 'start', offsetSec: time - audio.startSec };
});

const scene2Framing: Readonly<Partial<Record<string, ShotFraming>>> = {
  S15: { preset: 'WS' },
  S16: { preset: 'MS', target: 'tuan' },
  S17: { preset: 'INSERT', render: () => React.createElement(EpisodePhoneInsert, { state: 'referee_admission' }) },
  S18: { preset: 'CU', target: 'minh' },
  S19: { preset: 'MCU', target: 'hung' },
  S20: { preset: 'MCU', target: 'tuan' },
  S21: { preset: 'MS', target: 'luc' },
  S22: { preset: 'CU', target: 'minh' },
  S23: { preset: 'MCU', target: 'minh' },
  S24: { preset: 'WS' },
  S25: { preset: 'MCU', target: 'hung' },
  S26: { preset: 'TWO_SHOT', targets: ['minh', 'tuan'] },
};

const scene3Framing: Readonly<Partial<Record<string, ShotFraming>>> = {
  S27: { preset: 'MCU', target: 'minh' },
  S28: { preset: 'INSERT', render: ({ shotFrame }) => React.createElement(HistoricalHandballInsert, { shotFrame }) },
  S29: { preset: 'CU', target: 'hung' },
  S30: { preset: 'CU', target: 'hung' },
  S31: { preset: 'MCU', target: 'minh' },
  S32: { preset: 'TWO_SHOT', targets: ['hung', 'minh'] },
  S33: { preset: 'MCU', target: 'hung' },
  S34: { preset: 'MS', target: 'tuan' },
  S35: { preset: 'INSERT', render: ({ shotFrame }) => React.createElement(ArchaeologyInsert, { shotFrame }) },
  S36: { preset: 'MCU', target: 'luc' },
  S37: { preset: 'MCU', target: 'minh' },
  S38: { preset: 'MCU', target: 'tuan' },
  S39: { preset: 'CU', target: 'tuan' },
  S40: { preset: 'MCU', target: 'hung' },
  S41: { preset: 'TWO_SHOT', targets: ['minh', 'tuan'] },
};

const scene4Framing: Readonly<Partial<Record<string, ShotFraming>>> = {
  S42: { preset: 'TWO_SHOT', targets: ['minh', 'chu_bay'] },
  S43: { preset: 'MCU', target: 'minh' }, // The stage camera crops to the live hand and note.
  S44: { preset: 'MCU', target: 'chu_bay' },
  S45: { preset: 'MCU', target: 'minh' },
  S46: { preset: 'MS', target: 'chu_bay' },
  S47: { preset: 'MS', target: 'chu_bay' },
  S48: { preset: 'INSERT', render: () => React.createElement(BanknoteOverhead) },
  S49: { preset: 'MCU', target: 'chu_bay' },
  S50: { preset: 'CU', target: 'minh' },
  S51: { preset: 'MCU', target: 'chu_bay' },
  S52: { preset: 'CU', target: 'minh' },
  S53: { preset: 'MCU', target: 'luc' },
  S54: { preset: 'WS' },
};

export const EP04_END_CARD_FRAME = secondsToFrames(generated.totalDurationSec);
export const EP04_DURATION_FRAMES = EP04_END_CARD_FRAME + secondsToFrames(EP04_END_CARD_DURATION_SEC);
const lastBeat = EP04_BEATS[EP04_BEATS.length - 1];

export const EP04_SHOTS: readonly Shot[] = EP04_SHOT_PLAN.map(({ id }, index) => ({
  id,
  start: starts[index],
  end: starts[index + 1] ?? { beat: lastBeat.id, at: 'pauseEnd' },
  framing: scene1Framing[id] ?? scene2Framing[id] ?? scene3Framing[id] ?? scene4Framing[id] ?? { preset: 'WS' },
  cues: id === 'S13' ? [{
    id: 'table_slap',
    at: { beat: 'ep04_b10', at: 'start', offsetSec: SCENE1_SLAP_FRAME / FPS - EP04_BEATS[9].startSec },
  }] : id === 'S41' ? [{ id: 'glass_shatter', at: { beat: 'ep04_b25', at: 'end', offsetSec: 2 / FPS }, gainOffsetDb: -11 }]
    : id === 'S54' ? [{ id: 'comedic_sting', at: { beat: 'ep04_b31', at: 'end', offsetSec: SCENE4_FREEZE_LEAD / FPS }, gainOffsetDb: -5 }]
    : undefined,
}));

export const EP04_RESOLVED_SHOTS = resolveAndValidateShots(
  EP04_SHOTS, EP04_BEATS, EP04_END_CARD_FRAME / FPS, FPS,
);
