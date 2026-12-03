import type { DialogueBeat, EpisodeScript } from '../../shared/types';

/**
 * Episode 1 ("Mùa Tái") — 30 dialogue beats with generated ElevenLabs (`eleven_v4`) timings.
 *
 * Timing notes:
 * - `ep01_b24b` starts simultaneously with `ep01_b24a` (`simultaneousWith: 'ep01_b24a'`).
 * - `ep01_b27` includes `extraGapAfterSec: 0.8` (fade to night) after its 2.5s pause before `ep01_b28`.
 * - Source of timings: `public/quan-tra-da/audio/ep01-mua-tai_timeline.json`.
 */
export const EP01_END_CARD_DURATION_SEC = 1.5;
export const EP01_MASTER_AUDIO_PATH =
  'quan-tra-da/audio/ep01-mua-tai_master_voice.mp3';

export const EP01_BEATS: readonly DialogueBeat[] = [
  {
    id: 'ep01_b01',
    speakerId: 'tuan',
    mood: 'angry',
    textVn:
      'Phút 97! Gvardiol đánh đầu, bóng đang bay vào lưới thì đập tay Gyökeres. Thế mà không phạt!',
    textEn: "97th minute! Gvardiol heads it, it's going in, and it hits Gyökeres's hand. And no penalty!",
    pauseAfterSec: 0.3,
    startSec: 0,
    endSec: 5.933,
  },
  {
    id: 'ep01_b02',
    speakerId: 'luc',
    mood: 'flat agreeing',
    textVn: 'Ừ đúng.',
    textEn: "Yep, true.",
    pauseAfterSec: 0.3,
    startSec: 6.233,
    endSec: 7.4,
  },
  {
    id: 'ep01_b03',
    speakerId: 'tuan',
    mood: 'outraged mocking',
    textVn:
      'VAR xem lại hẳn hoi, bảo "tư thế tay tự nhiên"! Tay tao tự nhiên thì nó nằm trong túi quần, chứ ai đi cản bóng!',
    textEn: "VAR checked it properly and said \"natural arm position\"! My arms' natural position is in my pockets, not blocking the ball!",
    pauseAfterSec: 0.4,
    startSec: 7.7,
    endSec: 16.033,
  },
  {
    id: 'ep01_b04',
    speakerId: 'luc',
    mood: 'earnest',
    textVn: 'Ừ đúng, tự nhiên thế này này.',
    textEn: "Yep, true. Natural, like this.",
    pauseAfterSec: 0.3,
    startSec: 16.433,
    endSec: 18.533,
  },
  {
    id: 'ep01_b05',
    speakerId: 'tuan',
    mood: 'dramatic',
    textVn:
      'Maresca còn bảo cả thế giới đang chờ một lời giải thích kia kìa!',
    textEn: "Maresca even said the whole world is waiting for an explanation!",
    pauseAfterSec: 0.3,
    startSec: 18.833,
    endSec: 22.867,
  },
  {
    id: 'ep01_b06',
    speakerId: 'luc',
    mood: 'innocent',
    textVn: 'Cả thế giới. Chú có chờ không chú?',
    textEn: "The whole world. Are you waiting, Uncle?",
    pauseAfterSec: 0.4,
    startSec: 23.167,
    endSec: 25.467,
  },
  {
    id: 'ep01_b07',
    speakerId: 'chu_bay',
    mood: 'deadpan tired',
    textVn: 'Tao chờ tụi bây trả tiền trà.',
    textEn: "I'm waiting for you lot to pay for your tea.",
    pauseAfterSec: 2.2,
    startSec: 25.867,
    endSec: 27.833,
  },
  {
    id: 'ep01_b08',
    speakerId: 'hung',
    mood: 'smug calm',
    textVn: 'Ờ. Tụi tao mua tài đấy. Thì sao nào?',
    textEn: "Yeah. We bought the refs. So what?",
    pauseAfterSec: 2.8,
    startSec: 30.033,
    endSec: 32.767,
  },
  {
    id: 'ep01_b09',
    speakerId: 'tuan',
    mood: 'mocking triumphant',
    textVn:
      'Mua tài giỏi thế sao chưa có cái C1 nào? Lên tận chung kết còn sút penalty lên trời!',
    textEn: "If you're so good at buying refs, why no Champions League? You made the final and still sent a penalty into orbit!",
    pauseAfterSec: 0.3,
    startSec: 35.567,
    endSec: 41.733,
  },
  {
    id: 'ep01_b10',
    speakerId: 'luc',
    mood: 'eager',
    textVn: 'Ừ đúng!',
    textEn: "Yep, true!",
    pauseAfterSec: 0.4,
    startSec: 42.033,
    endSec: 43,
  },
  {
    id: 'ep01_b11',
    speakerId: 'hung',
    mood: 'philosophical calm',
    textVn: 'Thế tao hỏi mày. Arsenal có cúp V-League chưa?',
    textEn: "Let me ask you. Has Arsenal ever won the V-League?",
    pauseAfterSec: 0.3,
    startSec: 43.4,
    endSec: 46.233,
  },
  {
    id: 'ep01_b12',
    speakerId: 'tuan',
    mood: 'confused',
    textVn: '…Hả?',
    textEn: "...Huh?",
    pauseAfterSec: 0.5,
    startSec: 46.533,
    endSec: 47.1,
  },
  {
    id: 'ep01_b13',
    speakerId: 'hung',
    mood: 'matter-of-fact',
    textVn:
      'Chưa! Cúp AFC cũng chưa! Mày thấy tao kêu câu nào chưa?',
    textEn: "Nope! No AFC Cup either! You hear me complaining?",
    pauseAfterSec: 0.3,
    startSec: 47.6,
    endSec: 51.6,
  },
  {
    id: 'ep01_b14',
    speakerId: 'tuan',
    mood: 'hesitant',
    textVn: 'Nhưng V-League thì liên quan gì…',
    textEn: "But what's the V-League got to do with it...",
    pauseAfterSec: 0.6,
    startSec: 51.9,
    endSec: 54.033,
  },
  {
    id: 'ep01_b15',
    speakerId: 'hung',
    mood: 'loud triumphant',
    textVn:
      'ĐẤY! Ngoại hạng với C1 thì liên quan gì nhau? Tao mua tài Ngoại hạng, chứ có mua tài châu Âu đâu!',
    textEn: "EXACTLY! What's the Premier League got to do with the Champions League? I bought Premier League refs, not European ones!",
    pauseAfterSec: 0.6,
    startSec: 54.633,
    endSec: 60.1,
  },
  {
    id: 'ep01_b16',
    speakerId: 'luc',
    mood: 'nervous',
    textVn: 'Ừ đ… …ừ… không.',
    textEn: "Yep, tr... ...uh... no.",
    pauseAfterSec: 0.8,
    startSec: 60.7,
    endSec: 63.333,
  },
  {
    id: 'ep01_b17',
    speakerId: 'tuan',
    mood: 'provoking',
    textVn: 'Thì mua luôn tài C1 đi!',
    textEn: "Then buy the Champions League refs too!",
    pauseAfterSec: 0.4,
    startSec: 64.133,
    endSec: 65.767,
  },
  {
    id: 'ep01_b18',
    speakerId: 'hung',
    mood: 'weary self-important',
    textVn:
      'Mày tưởng dễ à? Tài Ngoại hạng tao còn đang trả góp. Kỳ hạn hai mươi hai năm, mới trả được ba kỳ.',
    textEn: "You think it's that easy? I'm still paying off the Premier League refs in installments. A 22-year plan, three payments made so far.",
    pauseAfterSec: 2.7,
    startSec: 66.167,
    endSec: 71.7,
  },
  {
    id: 'ep01_b19',
    speakerId: 'tuan',
    mood: 'speechless then mocking',
    textVn:
      '…Giàu thế mà cũng trả góp à? Góp kiểu này thì bao giờ mới có C1?',
    textEn: "...That rich and still on installments? At this rate, when will you ever win the Champions League?",
    pauseAfterSec: 0.4,
    startSec: 74.4,
    endSec: 79.033,
  },
  {
    id: 'ep01_b20',
    speakerId: 'luc',
    mood: 'whisper',
    textVn: 'Kỳ 3 còn đang nợ kìa.',
    textEn: "Payment 3 is still unpaid.",
    pauseAfterSec: 0.5,
    startSec: 79.433,
    endSec: 81,
  },
  {
    id: 'ep01_b21',
    speakerId: 'hung',
    mood: 'cold counterattack',
    textVn: 'Thế Man United bao giờ mới có lại cúp Ngoại hạng?',
    textEn: "And when will Man United win the Premier League again?",
    pauseAfterSec: 1.5,
    startSec: 81.5,
    endSec: 84.367,
  },
  {
    id: 'ep01_b22',
    speakerId: 'luc',
    mood: 'nervous',
    textVn: 'Ừ đ… …ừ… không biết.',
    textEn: "Yep, tr... ...uh... dunno.",
    pauseAfterSec: 2.0,
    startSec: 85.867,
    endSec: 88.567,
  },
  {
    id: 'ep01_b23',
    speakerId: 'chu_bay',
    mood: 'deadpan',
    textVn:
      'Cãi nhau cúp này cúp nọ mãi. Cúp thì quán tao nhiều nhất phố.',
    textEn: "Cups this, cups that, all day long. If it's cups, my shop has the most on the whole street.",
    pauseAfterSec: 0.3,
    startSec: 90.567,
    endSec: 95.067,
  },
  {
    id: 'ep01_b24a',
    speakerId: 'hung',
    mood: 'curious',
    textVn: 'Cúp gì hả chú?',
    textEn: "What cups, Uncle?",
    pauseAfterSec: 0,
    startSec: 95.367,
    endSec: 96.3,
  },
  {
    id: 'ep01_b24b',
    speakerId: 'tuan',
    mood: 'curious',
    textVn: 'Cúp gì hả chú?',
    textEn: "What cups, Uncle?",
    pauseAfterSec: 0.5,
    simultaneousWith: 'ep01_b24a',
    startSec: 95.367,
    endSec: 96.367,
  },
  {
    id: 'ep01_b25',
    speakerId: 'chu_bay',
    mood: 'deadpan',
    textVn: 'Cúp điện. Tuần ba lần, khỏi cần mua trọng tài.',
    textEn: "Power cuts. Three a week. Didn't even have to buy a ref.",
    pauseAfterSec: 1.5,
    startSec: 96.867,
    endSec: 100.4,
  },
  {
    id: 'ep01_b26',
    speakerId: 'luc',
    mood: 'innocent awed',
    textVn: 'Vậy… chú Bảy là người nhiều danh hiệu nhất ở đây ạ?',
    textEn: "So... Uncle Bảy is the most decorated one here?",
    pauseAfterSec: 0.3,
    startSec: 101.9,
    endSec: 104.9,
  },
  {
    id: 'ep01_b27',
    speakerId: 'chu_bay',
    mood: 'proud deadpan',
    textVn: 'Ừ đúng.',
    textEn: "Yep, true.",
    pauseAfterSec: 2.5,
    extraGapAfterSec: 0.8, // extra 0.8s fade-to-night gap before ep01_b28
    startSec: 105.2,
    endSec: 106.167,
  },
  {
    id: 'ep01_b28',
    speakerId: 'hung',
    mood: 'secretive whisper',
    textVn: 'Alo… mua trọng tài C1 có trả góp không ạ?',
    textEn: "Hello... do you sell Champions League refs on installments?",
    pauseAfterSec: 0.4,
    startSec: 109.467,
    endSec: 112.667,
  },
  {
    id: 'ep01_b29',
    speakerId: 'tong_dai',
    mood: 'polite robotic female operator',
    textVn: 'Thuê bao quý khách vừa gọi hiện… không có cúp.',
    textEn: "The number you have dialed is currently... out of cups.",
    pauseAfterSec: 1.2,
    voiceFx: 'phone',
    startSec: 113.067,
    endSec: 115.933,
  },
];

export const EPISODE: EpisodeScript = {
  id: 'ep01-mua-tai',
  number: 1,
  title: 'Mùa Tái',
  logline:
    'Quán trà đá vỉa hè: tranh cãi phạt đền phút 97, sổ trả góp mua trọng tài và cú chốt hạ của Chú Bảy.',
  beats: EP01_BEATS,
};

const LAST_BEAT = EP01_BEATS[EP01_BEATS.length - 1];
/** Total episode duration computed from timeline: last beat pauseEnd + 1.5s end card (123.34s). */
export const EP01_TOTAL_DURATION_SEC = Number(
  (
    (LAST_BEAT.endSec ?? 0) +
    LAST_BEAT.pauseAfterSec +
    EP01_END_CARD_DURATION_SEC
  ).toFixed(2)
);
