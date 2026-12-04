import type { DialogueBeat, EpisodeScript } from '../../shared/types';

/**
 * Episode 2 ("Tiến bộ") — 19 dialogue beats with ElevenLabs (`eleven_v4`) timings.
 * Source of timings: `public/quan-tra-da/audio/ep02-tien-bo_timeline.json`.
 */
export const EP02_END_CARD_DURATION_SEC = 1.5;

export const EP02_BEATS: readonly DialogueBeat[] = [
  {
    id: 'ep02_b01',
    speakerId: 'tuan',
    mood: 'excited',
    textVn: 'Anh em ơi! Đêm qua MU tiến bộ vượt bậc!',
    pauseAfterSec: 0.4,
    startSec: 0,
    endSec: 3.067,
  },
  {
    id: 'ep02_b02',
    speakerId: 'hung',
    mood: 'flat bored',
    textVn: 'Thắng à?',
    pauseAfterSec: 0.4,
    startSec: 3.467,
    endSec: 4.1,
  },
  {
    id: 'ep02_b03',
    speakerId: 'tuan',
    mood: 'deflated',
    textVn: '…Thua hai một.',
    pauseAfterSec: 1.2,
    startSec: 4.5,
    endSec: 5.633,
  },
  {
    id: 'ep02_b04',
    speakerId: 'tuan',
    mood: 'lecturing',
    textVn: 'Các ông nhìn đây này. Trận trước nữa thua bốn không…',
    pauseAfterSec: 0.2,
    startSec: 6.833,
    endSec: 10.2,
  },
  {
    id: 'ep02_b05',
    speakerId: 'hung',
    mood: 'mocking',
    textVn: 'Trận trước thua bốn không, ngay sân nhà!',
    pauseAfterSec: 0.3,
    startSec: 10.4,
    endSec: 13.033,
  },
  {
    id: 'ep02_b06',
    speakerId: 'tuan',
    mood: 'hyped fast',
    textVn:
      '…Đêm qua thua hai một. Thủng lưới giảm một nửa! Ghi bàn từ không lên một, tức là tăng vô cực phần trăm!',
    pauseAfterSec: 0.3,
    startSec: 13.333,
    endSec: 19.933,
  },
  {
    id: 'ep02_b07',
    speakerId: 'minh',
    mood: 'proud chanting',
    textVn: 'Cái bốn không đầu tiên là tụi tao cho đấy nhé!',
    pauseAfterSec: 0.3,
    startSec: 20.233,
    endSec: 22.467,
  },
  {
    id: 'ep02_b08',
    speakerId: 'tuan',
    mood: 'proud',
    textVn: 'Lại còn kiểm soát bóng sáu mươi phần trăm. Áp đảo hoàn toàn!',
    pauseAfterSec: 0.3,
    startSec: 22.767,
    endSec: 26.4,
  },
  {
    id: 'ep02_b09',
    speakerId: 'hung',
    mood: 'smug',
    textVn: 'Thì sao nào? Bóng thì giữ, điểm thì không.',
    pauseAfterSec: 0.6,
    startSec: 26.7,
    endSec: 29.8,
  },
  {
    id: 'ep02_b10',
    speakerId: 'tuan',
    mood: 'visionary',
    textVn:
      'Hiệu số âm bốn, âm bốn, rồi âm một. Cứ đà này, thứ Bảy gặp Coventry là thắng hai không. Tháng Mười Chín vô địch!',
    pauseAfterSec: 0.5,
    startSec: 30.4,
    endSec: 39.033,
  },
  {
    id: 'ep02_b11',
    speakerId: 'khai',
    mood: 'businesslike approving',
    textVn: 'Về mặt kế toán thì cậu ấy nói cũng có lý.',
    pauseAfterSec: 0.4,
    startSec: 39.533,
    endSec: 42.567,
  },
  {
    id: 'ep02_b12',
    speakerId: 'ong_sau',
    mood: 'grumpy old man',
    textVn:
      'Hồi tao còn xem ở sân Vinh, thua là thua, không có "tiến bộ" gì sất.',
    pauseAfterSec: 0.6,
    startSec: 42.967,
    endSec: 48,
  },
  {
    id: 'ep02_b13',
    speakerId: 'tuan',
    mood: 'accusing',
    textVn: 'Lực! Mày là fan MU mà!',
    pauseAfterSec: 0.3,
    startSec: 48.6,
    endSec: 50.767,
  },
  {
    id: 'ep02_b14',
    speakerId: 'luc',
    mood: 'sleepy honest',
    textVn: 'Ừ đúng. Đến phút ba mươi.',
    pauseAfterSec: 0.4,
    startSec: 51.067,
    endSec: 53.2,
  },
  {
    id: 'ep02_b15',
    speakerId: 'tuan',
    mood: 'suspicious',
    textVn: 'Thế sau phút ba mươi?',
    pauseAfterSec: 0.3,
    startSec: 53.6,
    endSec: 55.133,
  },
  {
    id: 'ep02_b16',
    speakerId: 'luc',
    mood: 'innocent proud',
    textVn: 'Sau phút ba mươi thì… ừ đúng, Newcastle.',
    pauseAfterSec: 0.8,
    startSec: 55.433,
    endSec: 59.1,
  },
  {
    id: 'ep02_b17',
    speakerId: 'chu_bay',
    mood: 'deadpan',
    textVn:
      'Lần trước nữa mày nợ bốn mươi nghìn, lần trước bốn mươi nghìn, lần này hai mươi mốt nghìn. Tiến bộ đấy. Nhưng vẫn là nợ.',
    pauseAfterSec: 0.8,
    startSec: 59.9,
    endSec: 68.633,
  },
  {
    id: 'ep02_b18',
    speakerId: 'tuan',
    mood: 'defiant',
    textVn: 'Chú cứ đợi thứ Bảy. MU thắng là cháu trả hết!',
    pauseAfterSec: 0.3,
    startSec: 69.433,
    endSec: 72.533,
  },
  {
    id: 'ep02_b19',
    speakerId: 'chu_bay',
    mood: 'deadpan',
    textVn: 'Trả tiền trà rồi hẵng cãi.',
    pauseAfterSec: 2.5,
    startSec: 72.833,
    endSec: 74.633,
  },
];

export const EPISODE: EpisodeScript = {
  id: 'ep02-tien-bo',
  number: 2,
  title: 'Tiến bộ',
  logline:
    'Tuấn phân tích trận thua 1-2 trước Newcastle như một bước tiến vượt bậc, cho đến khi Chú Bảy mở Sổ Nợ.',
  beats: EP02_BEATS,
};

const LAST_BEAT = EP02_BEATS[EP02_BEATS.length - 1];
/** Total episode duration computed from timeline: last beat pauseEnd + 1.5s end card. */
export const EP02_TOTAL_DURATION_SEC = Number(
  (
    (LAST_BEAT.endSec ?? 0) +
    LAST_BEAT.pauseAfterSec +
    EP02_END_CARD_DURATION_SEC
  ).toFixed(3)
);
