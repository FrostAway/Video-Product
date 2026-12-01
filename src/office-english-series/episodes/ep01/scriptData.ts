import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';

export interface TranslatorRule {
  id: string;
  startSec: number;
  endSec: number;
  rawPhrase: string;
  corporatePhrase: string;
  meaningVn: string;
  realMeaningVn: string;
}

export const EP01_TRANSLATOR_RULES: readonly TranslatorRule[] = [
  {
    id: 'rule-1',
    startSec: 33.4,
    endSec: 41.0,
    rawPhrase: 'Read my old email',
    corporatePhrase: 'Per my last email...',
    meaningVn: 'Như đã nêu trong email trước',
    realMeaningVn: 'Mắt để đâu?',
  },
  {
    id: 'rule-2',
    startSec: 41.0,
    endSec: 49.6,
    rawPhrase: "I'm not repeating myself",
    corporatePhrase: 'As previously mentioned...',
    meaningVn: 'Như đã đề cập trước đó',
    realMeaningVn: 'Đừng bắt nói lần 3!',
  },
  {
    id: 'rule-3',
    startSec: 49.6,
    endSec: 55.8,
    rawPhrase: 'Scroll down!',
    corporatePhrase: 'Just a kind reminder to check the thread below.',
    meaningVn: 'Nhắc nhẹ xem chuỗi mail dưới',
    realMeaningVn: 'Kéo chuột xuống đi!',
  },
];

export const EP01_FLASHCARDS: readonly FlashcardItem[] = [
  {
    phraseEn: 'Per my last email',
    meaningVn: 'Như đã nêu trong email trước',
  },
  {
    phraseEn: 'As previously mentioned',
    meaningVn: 'Như đã đề cập trước đó',
  },
  {
    phraseEn: 'Just a kind reminder',
    meaningVn: 'Nhắc nhẹ một chút',
  },
  {
    phraseEn: 'My bad',
    meaningVn: 'Lỗi của tôi',
  },
];

export const EP01_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp01',
  episodeNumber: 1,
  title: 'Per My Last Email',
  subtitle: 'How to say "LEARN TO READ" in Corporate English',
  fps: 30,
  outroPaddingSec: 0,
  masterAudio: {
    src: 'office-english/audio/ep01_master_voice.mp3',
    useAudio: true,
    durationSec: 85.473,
    volume: 1.0,
  },
  cast: {
    leo: {
      id: 'leo',
      displayName: 'Leo',
      kitProps: {
        presetId: 'preset-01-minh',
        appearanceOverrides: {
          styles: {
            hairStyle: 'side_part',
            outfitStyle: 'collared_shirt',
            beardStyle: 'none',
          },
          accessories: {
            hat: null,
            glasses: 'round',
            necklace: 'tie',
          },
        },
        defaultView: 'front',
        defaultPose: 'idle',
        defaultEmotion: 'neutral',
        scale: 2.05,
      },
    },
    brad: {
      id: 'brad',
      displayName: 'Brad',
      kitProps: {
        presetId: 'preset-05-tuan',
        appearanceOverrides: {
          styles: {
            hairStyle: 'short_spiky',
            outfitStyle: 'tshirt',
            beardStyle: 'none',
          },
          accessories: {
            hat: null,
            glasses: null,
          },
        },
        defaultView: 'front',
        defaultPose: 'idle',
        defaultEmotion: 'happy',
        scale: 2.0,
      },
    },
    victoria: {
      id: 'victoria',
      displayName: 'Victoria',
      kitProps: {
        presetId: 'preset-29-quynh',
        appearanceOverrides: {
          styles: {
            hairStyle: 'bob_cut',
            outfitStyle: 'suit_jacket',
            beardStyle: 'none',
          },
          accessories: {
            hat: null,
            glasses: 'square',
          },
        },
        defaultView: 'three_quarter_left',
        defaultPose: 'crossed_arms',
        defaultEmotion: 'suspicious',
        scale: 2.05,
      },
    },
  },
  beats: [
    {
      id: 'VO_01',
      speakerId: 'leo',
      startSec: 0.63,
      endSec: 5.25,
      textEn:
        "How do you tell a coworker 'LEARN TO READ'... without getting fired?",
      highlightEn: ['LEARN TO READ'],
      textVn: "Làm sao bảo đồng nghiệp 'ĐỌC ĐI' mà không bị đuổi việc?",
      subtitleChunks: [
        {
          startSec: 0.63,
          endSec: 3.45,
          en: "How do you tell a coworker 'LEARN TO READ'...",
          vi: "Làm sao bảo đồng nghiệp 'ĐỌC ĐI'...",
          highlight: 'LEARN TO READ',
        },
        {
          startSec: 3.45,
          endSec: 5.25,
          en: '...without getting fired?',
          vi: '...mà không bị đuổi việc?',
        },
      ],
      mood: 'panicked',
      view: 'front',
      pose: 'surprised_jump',
    },
    {
      id: 'VO_02',
      speakerId: 'brad',
      startSec: 7.86,
      endSec: 13.84,
      textEn:
        'Hey Leo! Quick question! Can you send me the Q3 budget? The client needs it ASAP!',
      highlightEn: ['Quick question', 'ASAP'],
      textVn: 'Leo ơi hỏi nhanh! Gửi file ngân sách Q3 nhé? Khách cần gấp!',
      subtitleChunks: [
        {
          startSec: 7.86,
          endSec: 9.65,
          en: 'Hey Leo! Quick question!',
          vi: 'Leo ơi hỏi nhanh!',
          highlight: 'Quick question',
        },
        {
          startSec: 9.65,
          endSec: 11.95,
          en: 'Can you send me the Q3 budget?',
          vi: 'Gửi file ngân sách Q3 nhé?',
        },
        {
          startSec: 11.95,
          endSec: 13.84,
          en: 'The client needs it ASAP!',
          vi: 'Khách cần gấp!',
          highlight: 'ASAP',
        },
      ],
      mood: 'happy',
      view: 'front',
      pose: 'wave_right',
    },
    {
      id: 'VO_03',
      speakerId: 'leo',
      startSec: 15.52,
      endSec: 21.76,
      textEn:
        "I sent it TWICE, Brad! Just type 'Q3' in the search bar! It’s TWO KEYS!",
      highlightEn: ['TWICE', 'TWO KEYS'],
      textVn:
        "Tôi gửi HAI LẦN rồi Brad! Gõ 'Q3' vào ô tìm kiếm đi! Có HAI PHÍM thôi!",
      subtitleChunks: [
        {
          startSec: 15.52,
          endSec: 17.55,
          en: 'I sent it TWICE, Brad!',
          vi: 'Tôi gửi HAI LẦN rồi Brad!',
          highlight: 'TWICE',
        },
        {
          startSec: 17.55,
          endSec: 20.15,
          en: "Just type 'Q3' in the search bar!",
          vi: "Gõ 'Q3' vào ô tìm kiếm đi!",
        },
        {
          startSec: 20.15,
          endSec: 21.76,
          en: 'It’s TWO KEYS!',
          vi: 'Có HAI PHÍM thôi!',
          highlight: 'TWO KEYS',
        },
      ],
      mood: 'angry',
      view: 'front',
      pose: 'sit_typing',
    },
    {
      id: 'VO_04',
      speakerId: 'victoria',
      startSec: 25.21,
      endSec: 32.34,
      textEn:
        'Stop. Send that, and HR will escort you out by noon. Let’s translate your rage into Corporate English.',
      highlightEn: ['Corporate English'],
      textVn:
        'Dừng lại. Gửi câu đó là trưa nay HR mời lên uống trà đấy. Hãy dịch cơn giận sang tiếng Anh công sở.',
      subtitleChunks: [
        {
          startSec: 25.21,
          endSec: 29.35,
          en: 'Stop. Send that, and HR will escort you out by noon.',
          vi: 'Dừng lại. Gửi câu đó là trưa nay HR mời lên uống trà đấy.',
        },
        {
          startSec: 29.35,
          endSec: 32.34,
          en: 'Let’s translate your rage into Corporate English.',
          vi: 'Hãy dịch cơn giận sang tiếng Anh công sở.',
          highlight: 'Corporate English',
        },
      ],
      mood: 'suspicious',
      view: 'three_quarter_left',
      pose: 'point_forward',
    },
    {
      id: 'VO_05',
      speakerId: 'victoria',
      startSec: 33.7,
      endSec: 40.02,
      textEn:
        "Rule one. Instead of 'Read my old email', say: 'Per my last email...'",
      highlightEn: ['Per my last email'],
      textVn: 'Quy tắc 1. Thay vì bảo đọc lại mail cũ, hãy nói: Per my last email...',
      subtitleChunks: [
        {
          startSec: 33.7,
          endSec: 37.15,
          en: "Rule one. Instead of 'Read my old email',",
          vi: 'Quy tắc 1. Thay vì bảo đọc lại mail cũ,',
        },
        {
          startSec: 37.15,
          endSec: 40.02,
          en: "say: 'Per my last email...'",
          vi: 'hãy nói: Per my last email...',
          highlight: 'Per my last email',
        },
      ],
      mood: 'smug',
      view: 'three_quarter_left',
      pose: 'point_forward',
    },
    {
      id: 'VO_06',
      speakerId: 'victoria',
      startSec: 41.38,
      endSec: 48.59,
      textEn:
        "Rule two. Instead of 'I’m not repeating myself', hit them with: 'As previously mentioned...'",
      highlightEn: ['As previously mentioned'],
      textVn:
        'Quy tắc 2. Thay vì bảo tôi không nói lại nữa, hãy dùng: As previously mentioned...',
      subtitleChunks: [
        {
          startSec: 41.38,
          endSec: 45.2,
          en: "Rule two. Instead of 'I’m not repeating myself',",
          vi: 'Quy tắc 2. Thay vì bảo tôi không nói lại nữa,',
        },
        {
          startSec: 45.2,
          endSec: 48.59,
          en: "hit them with: 'As previously mentioned...'",
          vi: 'hãy dùng: As previously mentioned...',
          highlight: 'As previously mentioned',
        },
      ],
      mood: 'smug',
      view: 'three_quarter_left',
      pose: 'point_forward',
    },
    {
      id: 'VO_07',
      speakerId: 'victoria',
      startSec: 50.0,
      endSec: 54.8,
      textEn:
        "And finish politely: 'Just a kind reminder to check the thread below.'",
      highlightEn: ['Just a kind reminder'],
      textVn:
        'Và chốt lại thật lịch sự: Just a kind reminder to check the thread below.',
      subtitleChunks: [
        {
          startSec: 50.0,
          endSec: 51.7,
          en: 'And finish politely:',
          vi: 'Và chốt lại thật lịch sự:',
        },
        {
          startSec: 51.7,
          endSec: 54.8,
          en: "'Just a kind reminder to check the thread below.'",
          vi: 'Just a kind reminder to check the thread below.',
          highlight: 'Just a kind reminder',
        },
      ],
      mood: 'happy',
      view: 'three_quarter_left',
      pose: 'hands_on_hips',
    },
    {
      id: 'VO_08',
      speakerId: 'leo',
      startSec: 56.45,
      endSec: 59.09,
      textEn: 'Brutally polite. I love it.',
      highlightEn: ['Brutally polite'],
      textVn: 'Lịch sự một cách tàn nhẫn. Tôi thích rồi đấy.',
      mood: 'smug',
      view: 'front',
      pose: 'hands_clasped',
    },
    {
      id: 'VO_09',
      speakerId: 'brad',
      startSec: 63.43,
      endSec: 69.72,
      textEn:
        'Thanks bro! You’re a lifesaver! Oh, by the way... you forgot to attach the file.',
      highlightEn: ['forgot to attach the file'],
      textVn:
        'Cảm ơn ông bạn! Cứu tinh luôn! À nhân tiện... ông quên đính kèm file rồi.',
      subtitleChunks: [
        {
          startSec: 63.43,
          endSec: 66.15,
          en: 'Thanks bro! You’re a lifesaver!',
          vi: 'Cảm ơn ông bạn! Cứu tinh luôn!',
        },
        {
          startSec: 66.15,
          endSec: 69.72,
          en: 'Oh, by the way... you forgot to attach the file.',
          vi: 'À nhân tiện... ông quên đính kèm file rồi.',
          highlight: 'forgot to attach the file',
        },
      ],
      mood: 'laugh',
      view: 'front',
      pose: 'idle',
    },
    {
      id: 'VO_10',
      speakerId: 'leo',
      startSec: 72.1,
      endSec: 74.4,
      textEn: 'My bad...',
      highlightEn: ['My bad'],
      textVn: 'Lỗi của tôi...',
      mood: 'sad',
      view: 'front',
      pose: 'slump_desk',
    },
    {
      id: 'VO_11',
      speakerId: 'victoria',
      startSec: 77.79,
      endSec: 82.57,
      textEn: 'Save this before you email HR. Follow for Episode 2.',
      highlightEn: ['Episode 2'],
      textVn: 'Lưu lại kẻo lỡ gửi mail cho HR nhé. Follow để xem Tập 2!',
      subtitleChunks: [
        {
          startSec: 77.79,
          endSec: 80.35,
          en: 'Save this before you email HR.',
          vi: 'Lưu lại kẻo lỡ gửi mail cho HR nhé.',
        },
        {
          startSec: 80.35,
          endSec: 82.57,
          en: 'Follow for Episode 2.',
          vi: 'Follow để xem Tập 2!',
          highlight: 'Episode 2',
        },
      ],
      mood: 'smug',
      view: 'three_quarter_left',
      pose: 'hands_on_hips',
    },
  ],
  sfxCues: [
    { id: 'sfx-hook-alarm', type: 'alarm_pulse', startSec: 0.0, volume: 0.75 },
    { id: 'sfx-hook-whoosh', type: 'whoosh_transition', startSec: 5.25, volume: 0.7 },
    { id: 'sfx-slack-1', type: 'slack_ping', startSec: 6.85, volume: 0.65 },
    { id: 'sfx-slack-2', type: 'slack_ping', startSec: 7.15, volume: 0.7 },
    { id: 'sfx-slack-3', type: 'slack_ping', startSec: 7.45, volume: 0.8 },
    { id: 'sfx-meter-crash', type: 'boom_impact', startSec: 13.84, volume: 0.6 },
    { id: 'sfx-keyboard-smash', type: 'keyboard_smash', startSec: 21.76, volume: 0.85 },
    { id: 'sfx-record-scratch', type: 'record_scratch', startSec: 24.35, volume: 0.85 },
    { id: 'sfx-translator-in', type: 'whoosh_transition', startSec: 32.34, volume: 0.7 },
    { id: 'sfx-sparkle-1', type: 'sparkle_ding', startSec: 40.05, volume: 0.7 },
    { id: 'sfx-sparkle-2', type: 'sparkle_ding', startSec: 48.62, volume: 0.7 },
    { id: 'sfx-sparkle-3', type: 'sparkle_ding', startSec: 54.85, volume: 0.7 },
    { id: 'sfx-leo-smug-whoosh', type: 'whoosh_transition', startSec: 55.6, volume: 0.65 },
    { id: 'sfx-send-boom', type: 'boom_impact', startSec: 59.9, volume: 0.9 },
    { id: 'sfx-victory-fanfare', type: 'victory_fanfare', startSec: 60.5, volume: 0.8 },
    { id: 'sfx-twist-slack', type: 'slack_ping', startSec: 62.7, volume: 1.0 },
    { id: 'sfx-crickets', type: 'crickets_loop', startSec: 69.8, volume: 0.75 },
    { id: 'sfx-recap-whoosh', type: 'whoosh_transition', startSec: 77.2, volume: 0.7 },
  ],
};
