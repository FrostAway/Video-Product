import { DEFAULT_CHARACTER } from '@pinla/character-kit/presets/poses';
import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';

export interface Ep03VocabCardSpec {
  id: string;
  startSec: number;
  endSec: number;
  phraseEn: string;
  meaningVn: string;
  subNote?: string;
}

export const EP03_VOCAB_CARDS: readonly Ep03VocabCardSpec[] = [
  {
    id: 'vocab-1',
    startSec: 23.5,
    endSec: 25.6,
    phraseEn: 'My bad',
    meaningVn: 'Lỗi của tôi',
  },
  {
    id: 'vocab-2',
    startSec: 25.8,
    endSec: 28.1,
    phraseEn: 'Damage control',
    meaningVn: 'Chữa cháy / khắc phục hậu quả',
  },
  {
    id: 'vocab-3',
    startSec: 29.4,
    endSec: 31.9,
    phraseEn: 'Please disregard',
    meaningVn: 'Vui lòng bỏ qua',
  },
  {
    id: 'vocab-4',
    startSec: 45.65,
    endSec: 48.15,
    phraseEn: 'Own up to a mistake',
    meaningVn: 'Thẳng thắn nhận lỗi',
  },
];

export const EP03_FLASHCARDS: readonly FlashcardItem[] = [
  {
    phraseEn: 'My bad',
    meaningVn: 'Lỗi của tôi',
  },
  {
    phraseEn: 'Damage control',
    meaningVn: 'Chữa cháy / khắc phục hậu quả',
  },
  {
    phraseEn: 'Please disregard',
    meaningVn: 'Vui lòng bỏ qua',
  },
  {
    phraseEn: 'Own up to a mistake',
    meaningVn: 'Thẳng thắn nhận lỗi',
  },
];

export const EP03_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp03',
  episodeNumber: 3,
  title: 'Reply All Nightmare',
  subtitle: 'Corporate Email Disaster Survival',
  fps: 30,
  outroPaddingSec: 0,
  masterAudio: {
    src: 'office-english/audio/ep03_master_voice.mp3',
    useAudio: true,
    durationSec: 68.467,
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
    maya: {
      id: 'maya',
      displayName: 'Maya',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep03-maya',
          strokeWidth: 3.5,
          strokeColor: '#1E293B',
          colors: {
            skin: '#FBD3B6',
            hair: '#4A2C2A',
            hairHighlight: '#6D423E',
            shirt: '#0D9488',
            accent: '#FFFBEB',
            pants: '#1E293B',
            shoes: '#1E293B',
          },
          styles: {
            headShape: 'oval',
            hairStyle: 'high_ponytail',
            beardStyle: 'none',
            outfitStyle: 'cropped_blazer',
          },
          accessories: {
            hat: null,
            glasses: null,
            earring: 'hoop_earrings',
            necklace: null,
          },
        },
        defaultView: 'front',
        defaultPose: 'shake_phone',
        defaultEmotion: 'angry',
        scale: 1.93,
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
        defaultPose: 'hands_on_hips',
        defaultEmotion: 'cold_pro',
        scale: 2.0,
      },
    },
    richard: {
      id: 'richard',
      displayName: 'Richard',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep03-richard',
          strokeWidth: 3.5,
          strokeColor: '#1E293B',
          colors: {
            skin: '#E5B293',
            hair: '#1F2937',
            hairHighlight: '#9CA3AF',
            beard: '#374151',
            shirt: '#1E3A8A',
            accent: '#FFFFFF',
            propColor: '#1E293B',
            propAccent: '#475569',
            pants: '#1E293B',
            shoes: '#0F172A',
          },
          styles: {
            headShape: 'square_jaw',
            hairStyle: 'slick_back_executive',
            beardStyle: 'trimmed_executive_beard',
            outfitStyle: 'suit_jacket',
          },
          accessories: {
            hat: null,
            glasses: null,
            necklace: 'tie',
          },
        },
        defaultView: 'front',
        defaultPose: 'idle',
        defaultEmotion: 'cold_pro',
        scale: 2.21,
      },
    },
  },
  beats: [
    {
      id: 'VO_01',
      speakerId: 'leo',
      startSec: 0.6,
      endSec: 6.35,
      textEn: 'Two words that can ruin your career in one second: Reply. All.',
      highlightEn: ['Reply', 'All'],
      textVn: 'Hai từ có thể hủy diệt sự nghiệp bạn trong một giây: Reply. All.',
      subtitleChunks: [
        {
          startSec: 0.6,
          endSec: 4.15,
          en: 'Two words that can ruin your career in one second:',
          vi: 'Hai từ có thể hủy diệt sự nghiệp bạn trong một giây:',
        },
        {
          startSec: 4.15,
          endSec: 6.35,
          en: 'Reply. All.',
          vi: 'Reply. All.',
          highlight: ['Reply', 'All'],
        },
      ],
      mood: 'panicked',
      view: 'front',
      pose: 'idle',
    },
    {
      id: 'VO_02',
      speakerId: 'brad',
      startSec: 8.41,
      endSec: 15.41,
      textEn:
        'No coffee after ten AM?! Who came up with this? Forwarding to Maya... aaaand SEND!',
      highlightEn: ['SEND'],
      textVn:
        'Cấm cà phê sau 10 giờ sáng á?! Ai nghĩ ra trò này vậy? Chuyển tiếp cho Maya... và GỬI!',
      subtitleChunks: [
        {
          startSec: 8.41,
          endSec: 11.75,
          en: 'No coffee after ten AM?! Who came up with this?',
          vi: 'Cấm cà phê sau 10 giờ sáng á?! Ai nghĩ ra trò này vậy?',
        },
        {
          startSec: 11.75,
          endSec: 15.41,
          en: 'Forwarding to Maya... aaaand SEND!',
          vi: 'Chuyển tiếp cho Maya... và GỬI!',
          highlight: 'SEND',
        },
      ],
      mood: 'angry',
      view: 'front',
      pose: 'sit_typing',
    },
    {
      id: 'VO_03',
      speakerId: 'leo',
      startSec: 17.45,
      endSec: 20.95,
      textEn: "Brad... tell me you didn't just hit Reply All.",
      highlightEn: ['Reply All'],
      textVn: 'Brad... nói với tôi là ông không vừa bấm Trả lời tất cả đi.',
      mood: 'panicked',
      view: 'three_quarter_left',
      pose: 'point_forward',
    },
    {
      id: 'VO_04',
      speakerId: 'brad',
      startSec: 22.62,
      endSec: 27.45,
      textEn:
        "Two hundred people?! Oh, my bad! Don't worry, I'll do some damage control!",
      highlightEn: ['my bad', 'damage control'],
      textVn: 'Hai trăm người á?! Ôi, lỗi của tôi! Đừng lo, để tôi chữa cháy ngay!',
      subtitleChunks: [
        {
          startSec: 22.62,
          endSec: 25.05,
          en: 'Two hundred people?! Oh, my bad!',
          vi: 'Hai trăm người á?! Ôi, lỗi của tôi!',
          highlight: 'my bad',
        },
        {
          startSec: 25.05,
          endSec: 27.45,
          en: "Don't worry, I'll do some damage control!",
          vi: 'Đừng lo, để tôi chữa cháy ngay!',
          highlight: 'damage control',
        },
      ],
      mood: 'panicked',
      view: 'front',
      pose: 'sit_typing',
    },
    {
      id: 'VO_05',
      speakerId: 'brad',
      startSec: 29.28,
      endSec: 34.56,
      textEn: 'Please disregard my last email. My cat walked on my keyboard.',
      highlightEn: ['Please disregard'],
      textVn: 'Vui lòng bỏ qua email trước. Mèo nhà tôi vừa đi ngang bàn phím.',
      subtitleChunks: [
        {
          startSec: 29.28,
          endSec: 31.85,
          en: 'Please disregard my last email.',
          vi: 'Vui lòng bỏ qua email trước.',
          highlight: 'Please disregard',
        },
        {
          startSec: 31.85,
          endSec: 34.56,
          en: 'My cat walked on my keyboard.',
          vi: 'Mèo nhà tôi vừa đi ngang bàn phím.',
        },
      ],
      mood: 'happy',
      view: 'front',
      pose: 'sit_typing',
    },
    {
      id: 'VO_06',
      speakerId: 'maya',
      startSec: 35.55,
      endSec: 40.54,
      textEn: "Brad, we're AT the office! And you just hit Reply All AGAIN!",
      highlightEn: ['AT the office', 'Reply All AGAIN'],
      textVn:
        'Brad, ta đang Ở VĂN PHÒNG đấy! Với lại ông vừa bấm Trả lời tất cả THÊM LẦN NỮA rồi!',
      subtitleChunks: [
        {
          startSec: 35.55,
          endSec: 37.9,
          en: "Brad, we're AT the office!",
          vi: 'Brad, ta đang Ở VĂN PHÒNG đấy!',
          highlight: 'AT the office',
        },
        {
          startSec: 37.9,
          endSec: 40.54,
          en: 'And you just hit Reply All AGAIN!',
          vi: 'Với lại ông vừa bấm Trả lời tất cả THÊM LẦN NỮA rồi!',
          highlight: 'Reply All AGAIN',
        },
      ],
      mood: 'angry',
      view: 'front',
      pose: 'shake_phone',
    },
    {
      id: 'VO_07',
      speakerId: 'victoria',
      startSec: 43.39,
      endSec: 48.74,
      textEn:
        'Stop digging a deeper hole. Just own up to your mistake before Richard sees it.',
      highlightEn: ['own up to your mistake'],
      textVn:
        'Đừng tự đào hố chôn mình nữa. Cứ thẳng thắn nhận lỗi trước khi sếp Richard thấy.',
      subtitleChunks: [
        {
          startSec: 43.39,
          endSec: 45.45,
          en: 'Stop digging a deeper hole.',
          vi: 'Đừng tự đào hố chôn mình nữa.',
        },
        {
          startSec: 45.45,
          endSec: 48.74,
          en: 'Just own up to your mistake before Richard sees it.',
          vi: 'Cứ thẳng thắn nhận lỗi trước khi sếp Richard thấy.',
          highlight: 'own up to your mistake',
        },
      ],
      mood: 'cold_pro',
      view: 'three_quarter_left',
      pose: 'point_forward',
    },
    {
      id: 'VO_08',
      speakerId: 'richard',
      startSec: 50.42,
      endSec: 55.67,
      textEn:
        "Actually, Brad's cat makes a great point. Keep the coffee machine unlocked.",
      highlightEn: ['unlocked'],
      textVn:
        'Thật ra, con mèo của Brad nói có lý đấy. Cứ mở khóa máy pha cà phê đi.',
      subtitleChunks: [
        {
          startSec: 50.42,
          endSec: 53.2,
          en: "Actually, Brad's cat makes a great point.",
          vi: 'Thật ra, con mèo của Brad nói có lý đấy.',
        },
        {
          startSec: 53.2,
          endSec: 55.67,
          en: 'Keep the coffee machine unlocked.',
          vi: 'Cứ mở khóa máy pha cà phê đi.',
          highlight: 'unlocked',
        },
      ],
      mood: 'cold_pro',
      view: 'front',
      pose: 'idle',
    },
    {
      id: 'VO_09',
      speakerId: 'brad',
      startSec: 57.81,
      endSec: 59.51,
      textEn: "You're welcome, everyone.",
      textVn: 'Không có gì đâu mọi người.',
      mood: 'smug',
      view: 'front',
      pose: 'thumbs_up',
    },
    {
      id: 'VO_10',
      speakerId: 'victoria',
      startSec: 62.54,
      endSec: 65.67,
      textEn: 'Save these before your next email disaster.',
      highlightEn: ['Save these'],
      textVn: 'Lưu ngay mấy cụm này trước thảm họa email tiếp theo của bạn.',
      mood: 'smug',
      view: 'front',
      pose: 'hands_on_hips',
    },
  ],
  sfxCues: [
    { id: 'sfx-ep03-alarm', type: 'alarm_pulse', startSec: 0.0, volume: 0.75 },
    { id: 'sfx-ep03-whoosh-1', type: 'whoosh_transition', startSec: 6.35, volume: 0.7 },
    { id: 'sfx-ep03-ping-intro', type: 'email_ping', startSec: 7.05, volume: 0.75 },
    { id: 'sfx-ep03-keys-1', type: 'keyboard_smash', startSec: 10.7, volume: 0.55 },
    { id: 'sfx-ep03-send-1', type: 'whoosh_send', startSec: 15.41, volume: 0.85 },
    { id: 'sfx-ep03-boom', type: 'boom_impact', startSec: 15.51, volume: 0.85 },
    { id: 'sfx-ep03-ping-1', type: 'email_ping', startSec: 15.7, volume: 0.8 },
    { id: 'sfx-ep03-ping-2', type: 'email_ping', startSec: 15.95, volume: 0.8 },
    { id: 'sfx-ep03-ping-3', type: 'email_ping', startSec: 16.2, volume: 0.85 },
    { id: 'sfx-ep03-scratch', type: 'record_scratch', startSec: 20.95, volume: 0.85 },
    { id: 'sfx-ep03-pop-1', type: 'pop_ding', startSec: 23.5, volume: 0.8 },
    { id: 'sfx-ep03-pop-2', type: 'pop_ding', startSec: 25.8, volume: 0.8 },
    { id: 'sfx-ep03-keys-2', type: 'keyboard_smash', startSec: 27.45, volume: 0.8 },
    { id: 'sfx-ep03-pop-3', type: 'pop_ding', startSec: 29.4, volume: 0.8 },
    { id: 'sfx-ep03-send-2', type: 'whoosh_send', startSec: 34.56, volume: 0.85 },
    { id: 'sfx-ep03-ping-4', type: 'email_ping', startSec: 34.95, volume: 0.8 },
    { id: 'sfx-ep03-ping-5', type: 'email_ping', startSec: 35.2, volume: 0.85 },
    { id: 'sfx-ep03-storm-1', type: 'email_ping', startSec: 40.54, volume: 0.8 },
    { id: 'sfx-ep03-storm-2', type: 'email_ping', startSec: 40.84, volume: 0.8 },
    { id: 'sfx-ep03-storm-3', type: 'email_ping', startSec: 41.14, volume: 0.85 },
    { id: 'sfx-ep03-storm-4', type: 'email_ping', startSec: 41.44, volume: 0.9 },
    { id: 'sfx-ep03-steps', type: 'heavy_footsteps', startSec: 42.3, volume: 0.82 },
    { id: 'sfx-ep03-pop-4', type: 'pop_ding', startSec: 45.65, volume: 0.8 },
    { id: 'sfx-ep03-gong', type: 'boss_email_gong', startSec: 48.74, volume: 0.9 },
    { id: 'sfx-ep03-crickets', type: 'crickets_short', startSec: 55.67, volume: 0.75 },
    { id: 'sfx-ep03-sparkle', type: 'sparkle_ding', startSec: 56.27, volume: 0.85 },
    { id: 'sfx-ep03-fanfare', type: 'victory_fanfare', startSec: 56.37, volume: 0.8 },
    { id: 'sfx-ep03-whoosh-2', type: 'whoosh_transition', startSec: 60.5, volume: 0.7 },
    { id: 'sfx-ep03-flip-1', type: 'card_flip', startSec: 61.1, volume: 0.75 },
    { id: 'sfx-ep03-flip-2', type: 'card_flip', startSec: 61.45, volume: 0.75 },
    { id: 'sfx-ep03-flip-3', type: 'card_flip', startSec: 61.8, volume: 0.75 },
    { id: 'sfx-ep03-flip-4', type: 'card_flip', startSec: 62.15, volume: 0.75 },
  ],
};
