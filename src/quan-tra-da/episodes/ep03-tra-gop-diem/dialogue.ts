import { FPS } from '../../series.config';
import type { DialogueBeat, EpisodeScript } from '../../shared/types';

/**
 * Episode 3 ("Trả góp điểm") — 24 TTS beats.
 * Opening (S01–S04) occupies 6.533 s (196 frames @ 30fps) before `ep03_b01` starts:
 * - S01 (1.500s): flash-forward to Hùng’s soot-covered reaction with exhaust smoke and SFX.
 * - S02 (2.733s): reuse ep01_b08 "Ờ. Tụi tao mua tài đấy. Thì sao nào?"
 * - S03 (1.500s): "4 TRẬN SAU…" + record_scratch
 * - S04 (0.800s): MS hung before b01
 * Source of timings: `public/quan-tra-da/audio/ep03-tra-gop-diem_timeline.json`.
 */
export const EP03_OPENING_DURATION_SEC = 6.533;
export const EP03_END_CARD_DURATION_SEC = 1.5;
export const S19_ENTRANCE_FRAMES = 45;

export const EP03_BEATS: readonly DialogueBeat[] = [
  {
    id: 'ep03_b01',
    speakerId: 'tuan',
    mood: 'shouting',
    textVn: 'HÙNG PHÁO!',
    ttsText: '[sudden loud shout] HÙNG PHÁO!',
    pauseAfterSec: 0.2,
    startSec: 6.533,
    endSec: 7.3,
  },
  {
    id: 'ep03_b02',
    speakerId: 'tuan',
    mood: 'mocking',
    textVn: 'Mua tài kiểu gì mà hòa bốn trận liền thế?',
    ttsText: '[mocking, sing-song] Mua tài kiểu gì mà hòa bốn trận liền thế?',
    pauseAfterSec: 0.3,
    startSec: 7.5,
    endSec: 10.633,
  },
  {
    id: 'ep03_b03',
    speakerId: 'luc',
    mood: 'sleepy agreeing',
    textVn: 'Ừ đúng.',
    ttsText: '[sleepy, agreeing] Ừ đúng.',
    pauseAfterSec: 0.3,
    startSec: 10.933,
    endSec: 11.9,
  },
  {
    id: 'ep03_b04',
    speakerId: 'hung',
    mood: 'dejected then determined',
    textVn: 'Tụi tao đang trả góp. Kỳ này còn chưa gom đủ tiền đóng. Cuối tuần phải sang nhà thằng Tốt Gà đòi điểm mới được!',
    ttsText: '[dejected, frustrated] Tụi tao đang trả góp. Kỳ này còn chưa gom đủ tiền đóng. [sighs] [determined, growing confident] Cuối tuần phải sang nhà thằng Tốt Gà đòi điểm mới được!',
    pauseAfterSec: 0.2,
    startSec: 12.2,
    endSec: 19.2,
  },
  {
    id: 'ep03_b05',
    speakerId: 'bac_tai',
    mood: 'curious cheerful',
    textVn: 'Đi đòi nợ hả cháu? Bác chở đi, đòi được tiền thì trả bác.',
    ttsText: '[curious, cheerful] Đi đòi nợ hả cháu? [friendly, enthusiastic] Bác chở đi, đòi được tiền thì trả bác.',
    pauseAfterSec: 0.2,
    startSec: 19.4,
    endSec: 23.167,
  },
  {
    id: 'ep03_b06',
    speakerId: 'hung',
    mood: 'flustered denial',
    textVn: 'Dạ không ạ!',
    ttsText: '[confused, flustered] Dạ không ạ!',
    pauseAfterSec: 0.5,
    startSec: 23.367,
    endSec: 24.367,
  },
  {
    id: 'ep03_b07',
    speakerId: 'tuan',
    mood: 'mocking',
    textVn: 'Đá đấm chả có vẹo gì mà còn đòi điểm. Biết thằng Tốt Gà dạo này đang vào phom không?',
    ttsText: '[scoffs] [mocking, sarcastic] Đá đấm chả có vẹo gì mà còn đòi điểm. [taunting] Biết thằng Tốt Gà dạo này đang vào phom không?',
    pauseAfterSec: 0.3,
    startSec: 24.867,
    endSec: 30.467,
  },
  {
    id: 'ep03_b08',
    speakerId: 'luc',
    mood: 'sleepy agreeing',
    textVn: 'Ừ đúng.',
    ttsText: '[sleepy, casually agreeing] Ừ đúng.',
    pauseAfterSec: 0.6,
    startSec: 30.767,
    endSec: 31.867,
  },
  {
    id: 'ep03_b09',
    speakerId: 'hung',
    mood: 'forced defiant whisper',
    textVn: '…Thì sao nào?',
    ttsText: '[whispering, trying to sound tough] …Thì sao nào?',
    pauseAfterSec: (10 + S19_ENTRANCE_FRAMES + 10) / FPS,
    startSec: 32.467,
    endSec: 33.167,
  },
  {
    id: 'ep03_b10',
    speakerId: 'khai',
    mood: 'boastful',
    textVn:
      'Bốn điểm thôi đấy. Tiền không phải vấn đề. Bên tao không trả góp, bên tao trả một cục.',
    ttsText:
      '[slow, smug] Bốn điểm thôi đấy. Tiền không phải vấn đề. [boastful] Bên tao không trả góp, bên tao trả một cục.',
    pauseAfterSec: 0.3,
    startSec: 35.333,
    endSec: 41.133,
  },
  {
    id: 'ep03_b11',
    speakerId: 'hung',
    mood: 'sly',
    textVn: 'Ông Khải này. Trả một cục thì sổ sách kiểm tra xong chưa?',
    ttsText: '[sly, teasing] Ông Khải này. Trả một cục thì… sổ sách kiểm tra xong chưa?',
    pauseAfterSec: 1.0,
    startSec: 41.433,
    endSec: 45.733,
  },
  {
    id: 'ep03_b12',
    speakerId: 'tuan',
    mood: 'mocking',
    textVn:
      'Đá thì bị gỡ phút tám mươi tám. Arteta còn phải lên khán đài ngồi kia kìa!',
    ttsText:
      '[mocking] Đá thì bị gỡ phút tám mươi tám. [laughs] Arteta còn phải lên khán đài ngồi kia kìa!',
    pauseAfterSec: 0.3,
    startSec: 46.733,
    endSec: 52.2,
  },
  {
    id: 'ep03_b13',
    speakerId: 'hung',
    mood: 'smug',
    textVn: 'Ngồi trên cao cho dễ nhìn. Chiến thuật đấy.',
    ttsText: '[smug, regaining confidence] Ngồi trên cao cho dễ nhìn. Chiến thuật đấy.',
    pauseAfterSec: 0.3,
    startSec: 52.5,
    endSec: 55.3,
  },
  {
    id: 'ep03_b14',
    speakerId: 'hung',
    mood: 'proud lecturing',
    textVn: 'Đây gọi là trả góp điểm. Nhà giàu người ta góp từ từ.',
    ttsText: '[proud, lecturing] Đây gọi là trả góp điểm. Nhà giàu người ta góp từ từ.',
    pauseAfterSec: 2.2,
    startSec: 55.6,
    endSec: 59.567,
  },
  {
    id: 'ep03_b15',
    speakerId: 'tuan',
    mood: 'shouting',
    textVn: 'PHÚT TÁM MƯƠI TÁM!',
    ttsText: '[shouting suddenly] PHÚT TÁM MƯƠI TÁM!',
    pauseAfterSec: 0.6,
    startSec: 61.767,
    endSec: 62.767,
  },
  {
    id: 'ep03_b16',
    speakerId: 'tuan',
    mood: 'mocking',
    textVn: 'Góp kiểu này thì bao giờ mới đủ cúp?',
    ttsText: '[mocking laugh] Góp kiểu này thì bao giờ mới đủ cúp?',
    pauseAfterSec: 0.3,
    startSec: 63.367,
    endSec: 66.167,
  },
  {
    id: 'ep03_b17',
    speakerId: 'hung',
    mood: 'counterattack',
    textVn: 'Thế MU tháng này góp được mấy điểm?',
    ttsText: '[sharp, counterattacking] Thế MU tháng này góp được mấy điểm?',
    pauseAfterSec: 1.0,
    startSec: 66.467,
    endSec: 68.567,
  },
  {
    id: 'ep03_b18',
    speakerId: 'tuan',
    mood: 'cay inner whisper',
    textVn: 'Cay thế nhỉ…',
    ttsText: '[whispering to himself, through clenched teeth] Cay thế nhỉ…',
    inner: true,
    voiceFx: 'inner',
    pauseAfterSec: 0.2,
    startSec: 69.567,
    endSec: 70.7,
  },
  {
    id: 'ep03_b19',
    speakerId: 'tuan',
    mood: 'gritted defiant',
    textVn: 'Tụi tao… đang tiến bộ!',
    ttsText: '[gritting teeth, defiant] Tụi tao… đang tiến bộ!',
    pauseAfterSec: 0.3,
    startSec: 70.9,
    endSec: 72.933,
  },
  {
    id: 'ep03_b20',
    speakerId: 'luc',
    mood: 'sleepy then emphatic',
    textVn: 'Ừ đúng, ừ đúng. Đang tiến bộ!',
    ttsText: '[sleepy, indifferent] Ừ đúng, ừ đúng. [short pause] [firm, emphatic, confidently] Đang tiến bộ!',
    pauseAfterSec: 0.6,
    startSec: 73.233,
    endSec: 76.6,
  },
  {
    id: 'ep03_b21',
    speakerId: 'hung',
    mood: 'pleading',
    textVn: 'Chú Bảy ơi, tiền trà hôm nay cháu xin trả góp.',
    ttsText: '[pleading, sweet-talking] Chú Bảy ơi, tiền trà hôm nay cháu xin trả góp.',
    pauseAfterSec: 0.8,
    startSec: 77.2,
    endSec: 80.2,
  },
  {
    id: 'ep03_b22',
    speakerId: 'chu_bay',
    mood: 'weary deadpan sigh',
    textVn: '…Lại trả góp. Kỳ thứ tư rồi đấy.',
    ttsText: '[long tired sigh] …Lại trả góp. [weary, flat] Kỳ thứ tư rồi đấy.',
    pauseAfterSec: 1.0,
    startSec: 81,
    endSec: 84.8,
  },
  {
    id: 'ep03_b23',
    speakerId: 'hung',
    mood: 'urgent calling',
    textVn: 'BÁC TÀI ƠI! Chở cháu đến nhà thằng Tốt Gà!',
    textEn: "UNCLE TÀI! Take me to Tốt Gà’s house!",
    ttsText: '[shouting, urgent] BÁC TÀI ƠI! [calling out, energetic] Chở cháu đến nhà thằng Tốt Gà!',
    pauseAfterSec: 0.8,
    startSec: 85.8,
    endSec: 88.333,
  },
  {
    id: 'ep03_b24',
    speakerId: 'bac_tai',
    mood: 'far fading',
    textVn: 'Trả góp thì đi bộ điiii…',
    ttsText: '[shouting from far away, drawn out] Trả góp thì đi bộ điiii…',
    voiceFx: 'far_fade',
    pauseAfterSec: 2.5,
    startSec: 89.133,
    endSec: 91.067,
  },
];

export const EPISODE: EpisodeScript = {
  id: 'ep03-tra-gop-diem',
  number: 3,
  title: 'Trả góp điểm',
  logline:
    'Hùng Pháo chống chế chuỗi 4 trận hòa bằng triết lý "trả góp điểm", cho đến khi xin trả góp tiền trà đá với Chú Bảy.',
  openingDurationSec: EP03_OPENING_DURATION_SEC,
  beats: EP03_BEATS,
};

const LAST_BEAT = EP03_BEATS[EP03_BEATS.length - 1];
/** Total episode duration computed from timeline: last beat pauseEnd + 1.5s end card. */
export const EP03_TOTAL_DURATION_SEC = Number(
  (
    (LAST_BEAT.endSec ?? 0) +
    LAST_BEAT.pauseAfterSec +
    EP03_END_CARD_DURATION_SEC
  ).toFixed(3)
);
