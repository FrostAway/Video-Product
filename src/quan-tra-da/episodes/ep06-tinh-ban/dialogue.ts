import type { EpisodeScript } from '../../shared/types';

export const S01_RUN_LEAD_SEC = 0.28;
/** Lead-in before Match 1 & Match 5 dialogue so the final whistle lands before Tuấn reacts. */
export const S04_WHISTLE_LEAD_SEC = 0.72;
/** Silent Match 11 collapse hold duration (third final whistle + motionless single-tear beat). */
export const S04C_HOLD_SEC = 2.2;
/** S05 post-dialogue beat: natural pause (0.45s) -> horn -> jump/spill -> awkward silence. */
export const S05_HORN_OFFSET_SEC = 0.45;
export const S05_POST_DIALOGUE_SEC = 2.65;
/** Brief silent emotional processing lead-in at the start of S07 before Tuấn speaks. */
export const S07_SILENT_LEAD_SEC = 0.45;
/** S08 silent visual sequence: staggered standing group hug -> return to stools -> Tuấn exits frame. */
export const S08_DURATION_SEC = 6.4;
/** S09 pre-dialogue beat: 0.40s frozen smile hold -> synchronized drop & sigh before Hùng speaks. */
export const S09_REVERSAL_HOLD_SEC = 0.4;
export const S09_REVERSAL_LEAD_SEC = 1.25;
/** Scene 5 silent visual punchline durations (total 4.80s, within 4-5s target). */
export const S11_DURATION_SEC = 2.3;
export const S12_DURATION_SEC = 2.5;
export const END_CARD_SEC = 1.5;

/**
 * Approved final dialogue for Episode 06 — "Tình bạn" (15 beats: Tuấn 8, Minh 5, Lực 2; Chú Bảy 0).
 * Vietnamese text with diacritics in `textVn` is locked verbatim for subtitles;
 * `ttsText` carries ElevenLabs audio tags and phonetic "Mờ U" where needed.
 */
export const EPISODE: EpisodeScript = {
  id: 'ep06-tinh-ban',
  number: 6,
  title: 'Tình bạn',
  beats: [
    // ---- Scene 1 (S01–S03) ----
    {
      id: 'ep06_b01',
      speakerId: 'tuan',
      mood: 'breathless, loud, excited, overjoyed',
      textVn: 'Tụi mày ơi! Ơn giời!',
      textEn: 'Guys! Thank goodness!',
      ttsText: '[breathless] [excited] Tụi mày ơi! Ơn giời!',
      pauseAfterSec: 0.45,
    },
    {
      id: 'ep06_b02',
      speakerId: 'tuan',
      mood: 'overjoyed, triumphant',
      textVn: 'Sau 11 trận, cuối cùng tao cũng được nếm lại cảm giác chiến thắng!',
      textEn: 'After 11 matches, I finally get to taste victory again!',
      ttsText:
        '[overjoyed] [triumphant] Sau 11 trận, cuối cùng tao cũng được nếm lại cảm giác chiến thắng!',
      pauseAfterSec: 0.55,
    },
    {
      id: 'ep06_b03',
      speakerId: 'tuan',
      mood: 'cheerful, calling out',
      textVn: 'Chú Bảy! Có nước gì ngon cho cháu ba cốc!',
      textEn: 'Uncle Bay! Whatever good drink you have, give me three glasses!',
      ttsText: '[cheerfully] [calling out] Chú Bảy! Có nước gì ngon cho cháu ba cốc!',
      pauseAfterSec: 0.4,
    },

    // ---- Scene 2 (S04_intro, S04a–S04c, S05) ----
    {
      id: 'ep06_b04',
      speakerId: 'minh',
      mood: 'friendly, warm',
      textVn: 'Nào! Kể anh em nghe xem nào!',
      textEn: 'Come on! Tell us all about it!',
      ttsText: '[friendly] [warmly] Nào! Kể anh em nghe xem nào!',
      pauseAfterSec: 0.25,
    },
    {
      id: 'ep06_b05',
      speakerId: 'tuan',
      mood: 'somber, reflective',
      textVn: 'Chúng mày không biết 11 trận vừa qua tao đã sống thế nào đâu!',
      textEn: "You guys have no idea how I've been living through those 11 matches!",
      ttsText:
        '[heavy sigh] [somber] Chúng mày không biết 11 trận vừa qua tao đã sống thế nào đâu!',
      pauseAfterSec: 0.3 + S04_WHISTLE_LEAD_SEC,
    },
    {
      id: 'ep06_b06',
      speakerId: 'tuan',
      mood: 'confident, optimistic',
      textVn: 'Không sao! Mới có một trận!',
      textEn: "It's fine! It's only been one match!",
      ttsText: '[confident] [optimistic] Không sao! Mới có một trận!',
      pauseAfterSec: 0.25 + S04_WHISTLE_LEAD_SEC,
    },
    {
      id: 'ep06_b07',
      speakerId: 'tuan',
      mood: 'exhausted, uncertain',
      textVn: 'Rồi mọi chuyện sẽ ổn thôi...',
      textEn: 'Everything will be fine eventually...',
      ttsText: '[exhausted] [uncertain] Rồi mọi chuyện sẽ ổn thôi...',
      pauseAfterSec: 0.25 + S04C_HOLD_SEC,
    },
    {
      id: 'ep06_b08',
      speakerId: 'tuan',
      mood: 'weary, serious',
      textVn: 'Đến mức bây giờ tao nghe thấy tiếng còi là giật mình!',
      textEn: 'To the point that now I flinch whenever I hear a whistle!',
      ttsText:
        '[weary] [serious] Đến mức bây giờ tao nghe thấy tiếng còi là giật mình!',
      pauseAfterSec: S05_POST_DIALOGUE_SEC,
    },

    // ---- Scene 3 (S06–S08: True Friendship) ----
    {
      id: 'ep06_b09',
      speakerId: 'minh',
      mood: 'gently, comforting, sincere',
      textVn: 'Thôi! Những ngày tháng khó khăn nhất rồi cũng sẽ qua.',
      textEn: 'Come on! The hardest days will eventually pass too.',
      ttsText: '[gently] [comforting] Thôi! Những ngày tháng khó khăn nhất rồi cũng sẽ qua.',
      pauseAfterSec: 0.22,
    },
    {
      id: 'ep06_b10',
      speakerId: 'luc',
      mood: 'warmly, encouraging, sincere',
      textVn: 'Đúng đấy! Một trận thắng có thể là khởi đầu cho tất cả.',
      textEn: 'That is right! One win can be the start of everything.',
      ttsText:
        '[warmly] [encouraging] Đúng đấy! Một trận thắng có thể là khởi đầu cho tất cả.',
      pauseAfterSec: 0.22,
    },
    {
      id: 'ep06_b11',
      speakerId: 'minh',
      mood: 'sincerely, reassuring',
      textVn: 'Cố lên! Anh em tin mùa này MU nhất định sẽ trụ hạng thành công!',
      textEn: 'Stay strong! We believe MU will definitely avoid relegation this season!',
      ttsText:
        '[sincerely] [reassuring] Cố lên! Anh em tin mùa này Mờ U nhất định sẽ trụ hạng thành công!',
      pauseAfterSec: 0.18 + S07_SILENT_LEAD_SEC,
    },
    {
      id: 'ep06_b12',
      speakerId: 'tuan',
      mood: 'choked up, deeply grateful',
      textVn: 'Cảm ơn chúng mày! Những lúc thế này mới biết thế nào là bạn bè!',
      textEn: 'Thank you guys! It is at times like these you truly know what friends are!',
      ttsText:
        '[choked up] [deeply grateful] Cảm ơn chúng mày! Những lúc thế này mới biết thế nào là bạn bè!',
      pauseAfterSec: 0.35 + S08_DURATION_SEC + S09_REVERSAL_LEAD_SEC,
    },

    // ---- Scene 4 (S09–S10: Bộ mặt thật) ----
    {
      id: 'ep06_b13',
      speakerId: 'minh',
      mood: 'relieved',
      textVn: 'Ơn giời! Cuối cùng cũng thắng được một trận!',
      textEn: 'Thank goodness! They finally won a match!',
      ttsText: '[relieved] Ơn giời! Cuối cùng cũng thắng được một trận!',
      pauseAfterSec: 0.25,
    },
    {
      id: 'ep06_b14',
      speakerId: 'luc',
      mood: 'earnestly, worried',
      textVn: 'Tao chỉ mong MU mùa này trụ hạng thành công.',
      textEn: 'I just hope MU manages to avoid relegation this season.',
      ttsText: '[earnestly] [worried] Tao chỉ mong Mờ U mùa này trụ hạng thành công.',
      pauseAfterSec: 0.2,
    },
    {
      id: 'ep06_b15',
      speakerId: 'minh',
      mood: 'deadpan, matter-of-fact',
      textVn: 'Ừ! Cả giải trông chờ vào cái kho điểm đấy!',
      textEn: 'Yeah! The whole league depends on that points warehouse!',
      ttsText: '[deadpan] [matter-of-fact] Ừ! Cả giải trông chờ vào cái kho điểm đấy!',
      pauseAfterSec: 0.12 + S11_DURATION_SEC + S12_DURATION_SEC,
    },
  ],
};
