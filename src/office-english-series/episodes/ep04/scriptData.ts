import { DEFAULT_CHARACTER } from '@pinla/character-kit/presets/poses';
import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';

export interface Ep04VocabCardSpec {
  id: string;
  startSec: number;
  endSec: number;
  phraseEn: string;
  meaningVn: string;
  subNote?: string;
}

export const EP04_VOCAB_CARDS: readonly Ep04VocabCardSpec[] = [
  {
    id: 'vocab-1',
    startSec: 11.5,
    endSec: 13.8,
    phraseEn: 'Treat someone to',
    meaningVn: 'Khao / mời ai đó (một món gì)',
  },
  {
    id: 'vocab-2',
    startSec: 14.8,
    endSec: 17.1,
    phraseEn: 'Up for grabs',
    meaningVn: 'Có sẵn, ai nhanh thì lấy',
  },
  {
    id: 'vocab-3',
    startSec: 18.1,
    endSec: 19.75,
    phraseEn: 'First come, first served',
    meaningVn: 'Ai đến trước được trước',
  },
  {
    id: 'vocab-4',
    startSec: 41.1,
    endSec: 43.6,
    phraseEn: 'Help yourself',
    meaningVn: 'Cứ tự nhiên (lấy ăn/uống) nhé',
    subNote: 'Số nhiều: Help yourselves',
  },
];

export const EP04_FLASHCARDS: readonly FlashcardItem[] = [
  {
    phraseEn: 'Treat someone to',
    meaningVn: 'Khao / mời ai đó (một món gì)',
  },
  {
    phraseEn: 'Up for grabs',
    meaningVn: 'Có sẵn, ai nhanh thì lấy',
  },
  {
    phraseEn: 'First come, first served',
    meaningVn: 'Ai đến trước được trước',
  },
  {
    phraseEn: 'Help yourself',
    meaningVn: 'Cứ tự nhiên (lấy ăn/uống) nhé',
  },
];

export const EP04_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp04',
  episodeNumber: 4,
  title: 'Free Food Radar',
  subtitle: 'Corporate Wellness Boba Trap',
  fps: 30,
  outroPaddingSec: 0,
  masterAudio: {
    src: 'office-english/audio/ep04_master_voice.mp3',
    useAudio: true,
    durationSec: 72.86,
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
        scale: 2.0,
      },
    },
    maya: {
      id: 'maya',
      displayName: 'Maya',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep04-maya',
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
        defaultPose: 'wave_right',
        defaultEmotion: 'happy',
        scale: 1.93,
      },
    },
    kevin: {
      id: 'kevin',
      displayName: 'Kevin',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep04-kevin',
          strokeWidth: 3.5,
          strokeColor: '#1E293B',
          colors: {
            skin: '#F5D0BA',
            hair: '#27272A',
            hairHighlight: '#3F3F46',
            shirt: '#64748B',
            accent: '#F8FAFC',
            propColor: '#60A5FA',
            propAccent: '#FFFFFF',
            pants: '#1E293B',
            shoes: '#334155',
          },
          styles: {
            headShape: 'round',
            hairStyle: 'messy_bedhead',
            beardStyle: 'none',
            outfitStyle: 'sweater_over_shirt',
          },
          accessories: {
            hat: null,
            glasses: null,
            necklace: 'lanyard',
          },
        },
        defaultView: 'three_quarter_left',
        defaultPose: 'idle',
        defaultEmotion: 'tired_monday',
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
        defaultPose: 'hands_on_hips',
        defaultEmotion: 'suspicious',
        scale: 2.0,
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
        defaultEmotion: 'disgusted_green',
        scale: 1.95,
      },
    },
    richard: {
      id: 'richard',
      displayName: 'Richard',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep04-richard',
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
        defaultView: 'three_quarter_left',
        defaultPose: 'crossed_arms',
        defaultEmotion: 'smug',
        scale: 2.15,
      },
    },
  },
  beats: [
    {
      id: 'VO_01',
      speakerId: 'narrator',
      startSec: 0,
      endSec: 8.05,
      pauseAfterSec: 1.0,
      textEn:
        'Three PM at Synergy Inc. The office workers have zero energy left... unless they hear two magic words.',
      textVn:
        '3 giờ chiều tại Synergy Inc. Dân văn phòng đã cạn sạch năng lượng... trừ khi họ nghe thấy hai từ thần kỳ.',
      mood: 'neutral',
      subtitleChunks: [
        {
          startSec: 0,
          endSec: 2.45,
          en: '3 PM at Synergy Inc.',
          vi: '3 giờ chiều tại Synergy Inc.',
        },
        {
          startSec: 2.45,
          endSec: 5.6,
          en: 'The office workers have zero energy left...',
          vi: 'Dân văn phòng đã cạn sạch năng lượng...',
        },
        {
          startSec: 5.6,
          endSec: 8.05,
          en: '...unless they hear two magic words.',
          vi: '...trừ khi họ nghe thấy hai từ thần kỳ.',
        },
      ],
    },
    {
      id: 'VO_02',
      speakerId: 'maya',
      startSec: 9.05,
      endSec: 13.65,
      pauseAfterSec: 0.7,
      textEn: 'Guys! Free food alert! Richard just treated the team to boba!',
      highlightEn: ['Free food', 'treated the team to'],
      textVn:
        'Mọi người ơi! Báo động đồ ăn miễn phí! Sếp Richard vừa khao cả team trà sữa đấy!',
      mood: 'happy',
      subtitleChunks: [
        {
          startSec: 9.05,
          endSec: 11.48,
          en: 'Guys! Free food alert!',
          vi: 'Mọi người ơi! Báo động đồ ăn miễn phí!',
          highlight: ['Free food'],
        },
        {
          startSec: 11.48,
          endSec: 13.65,
          en: 'Richard just treated the team to boba!',
          vi: 'Sếp Richard vừa khao cả team trà sữa đấy!',
          highlight: ['treated the team to'],
        },
      ],
    },
    {
      id: 'VO_03',
      speakerId: 'maya',
      startSec: 14.35,
      endSec: 18.79,
      pauseAfterSec: 1.0,
      textEn:
        'Twenty cups are up for grabs in the pantry... First come, first served!',
      highlightEn: ['up for grabs', 'First come, first served'],
      textVn:
        '20 ly miễn phí đang chờ ai nhanh tay ở pantry. Ai đến trước được trước nhé!',
      mood: 'happy',
      subtitleChunks: [
        {
          startSec: 14.35,
          endSec: 16.95,
          en: 'Twenty cups are up for grabs in the pantry...',
          vi: '20 ly miễn phí đang chờ ai nhanh tay ở pantry.',
          highlight: ['up for grabs'],
        },
        {
          startSec: 16.95,
          endSec: 18.79,
          en: 'First come, first served!',
          vi: 'Ai đến trước được trước nhé!',
          highlight: ['First come, first served'],
        },
      ],
    },
    {
      id: 'VO_04',
      speakerId: 'leo',
      startSec: 19.79,
      endSec: 23.42,
      pauseAfterSec: 0.3,
      textEn: 'Did she just say... free boba?! Move!',
      highlightEn: ['free boba'],
      textVn: 'Cô ấy vừa nói... trà sữa miễn phí á?! Tránh đường!',
      mood: 'surprised',
      subtitleChunks: [
        {
          startSec: 19.79,
          endSec: 23.42,
          en: 'Did she just say... free boba?! Move!',
          vi: 'Cô ấy vừa nói... trà sữa miễn phí á?! Tránh đường!',
          highlight: ['free boba'],
        },
      ],
    },
    {
      id: 'VO_05',
      speakerId: 'kevin',
      startSec: 23.72,
      endSec: 26.88,
      pauseAfterSec: 0.7,
      textEn: "Out of my way! I'm claiming the brown sugar one!",
      textVn: 'Tránh ra coi! Ly đường đen là của tôi!',
      mood: 'panicked',
      subtitleChunks: [
        {
          startSec: 23.72,
          endSec: 24.8,
          en: 'Out of my way!',
          vi: 'Tránh ra coi!',
        },
        {
          startSec: 24.8,
          endSec: 26.88,
          en: "I'm claiming the brown sugar one!",
          vi: 'Ly đường đen là của tôi!',
        },
      ],
    },
    {
      id: 'VO_06',
      speakerId: 'victoria',
      startSec: 27.58,
      endSec: 33.77,
      pauseAfterSec: 0.5,
      textEn:
        "Hold on. Free boba... from Richard? Guys, there's always a catch.",
      highlightEn: ['always a catch'],
      textVn:
        'Khoan đã. Trà sữa miễn phí... từ sếp Richard á? Mấy cậu ơi, đời nào có chuyện ngon ăn vậy.',
      mood: 'suspicious',
      subtitleChunks: [
        {
          startSec: 27.58,
          endSec: 31.3,
          en: 'Hold on. Free boba... from Richard?',
          vi: 'Khoan đã. Trà sữa miễn phí... từ sếp Richard á?',
        },
        {
          startSec: 31.3,
          endSec: 33.77,
          en: "Guys, there's always a catch.",
          vi: 'Mấy cậu ơi, đời nào có chuyện ngon ăn vậy.',
          highlight: ['always a catch'],
        },
      ],
    },
    {
      id: 'VO_07',
      speakerId: 'leo',
      startSec: 34.27,
      endSec: 38.06,
      pauseAfterSec: 1.5,
      textEn: "Relax, Victoria! Free calories don't count!",
      textVn: 'Bình tĩnh nào Victoria! Đồ miễn phí không tính calo đâu!',
      mood: 'happy',
      subtitleChunks: [
        {
          startSec: 34.27,
          endSec: 35.9,
          en: 'Relax, Victoria!',
          vi: 'Bình tĩnh nào Victoria!',
        },
        {
          startSec: 35.9,
          endSec: 38.06,
          en: "Free calories don't count!",
          vi: 'Đồ miễn phí không tính calo đâu!',
        },
      ],
    },
    {
      id: 'VO_08',
      speakerId: 'richard',
      startSec: 39.56,
      endSec: 42.88,
      pauseAfterSec: 0.4,
      textEn: 'Impressive speed. Help yourselves, everyone.',
      highlightEn: ['Help yourselves'],
      textVn: 'Tốc độ ấn tượng đấy. Mọi người cứ tự nhiên nhé.',
      mood: 'smug',
      subtitleChunks: [
        {
          startSec: 39.56,
          endSec: 41.2,
          en: 'Impressive speed.',
          vi: 'Tốc độ ấn tượng đấy.',
        },
        {
          startSec: 41.2,
          endSec: 42.88,
          en: 'Help yourselves, everyone.',
          vi: 'Mọi người cứ tự nhiên nhé.',
          highlight: ['Help yourselves'],
        },
      ],
    },
    {
      id: 'VO_09',
      speakerId: 'brad',
      startSec: 43.28,
      endSec: 46.13,
      pauseAfterSec: 1.3,
      textEn: "Uh... guys... wait, don't—",
      textVn: 'Ờ... mấy ông ơi... khoan, đừng—',
      mood: 'panicked',
      subtitleChunks: [
        {
          startSec: 43.28,
          endSec: 46.13,
          en: "Uh... guys... wait, don't—",
          vi: 'Ờ... mấy ông ơi... khoan, đừng—',
        },
      ],
    },
    {
      id: 'VO_10',
      speakerId: 'kevin',
      startSec: 47.43,
      endSec: 53.23,
      pauseAfterSec: 0.4,
      textEn:
        'Wait... why does this taste like grass?! Is this... kale and celery boba?!',
      highlightEn: ['taste like grass', 'kale and celery boba'],
      textVn:
        'Khoan... sao uống như nhai cỏ thế này?! Đây là... trà sữa cải xoăn cần tây à?!',
      mood: 'panicked',
      subtitleChunks: [
        {
          startSec: 47.43,
          endSec: 50.45,
          en: 'Wait... why does this taste like grass?!',
          vi: 'Khoan... sao uống như nhai cỏ thế này?!',
          highlight: ['taste like grass'],
        },
        {
          startSec: 50.45,
          endSec: 53.23,
          en: 'Is this... kale and celery boba?!',
          vi: 'Đây là... trà sữa cải xoăn cần tây à?!',
          highlight: ['kale and celery boba'],
        },
      ],
    },
    {
      id: 'VO_11',
      speakerId: 'leo',
      startSec: 53.63,
      endSec: 58.31,
      pauseAfterSec: 0.5,
      textEn: "My soul just left my body. Where's the brown sugar?!",
      textVn: 'Hồn tôi vừa lìa khỏi xác rồi. Trà sữa đường đen đâu rồi?!',
      mood: 'angry',
      subtitleChunks: [
        {
          startSec: 53.63,
          endSec: 56.23,
          en: 'My soul just left my body.',
          vi: 'Hồn tôi vừa lìa khỏi xác rồi.',
        },
        {
          startSec: 56.23,
          endSec: 58.31,
          en: "Where's the brown sugar?!",
          vi: 'Trà sữa đường đen đâu rồi?!',
        },
      ],
    },
    {
      id: 'VO_12',
      speakerId: 'richard',
      startSec: 58.81,
      endSec: 62.94,
      pauseAfterSec: 1.7,
      textEn: 'Zero sugar. Corporate Wellness Week. Drink up.',
      highlightEn: ['Corporate Wellness Week'],
      textVn: 'Không đường. Tuần lễ Sức khỏe Công ty. Uống hết đi.',
      mood: 'cold_pro',
      subtitleChunks: [
        {
          startSec: 58.81,
          endSec: 61.8,
          en: 'Zero sugar. Corporate Wellness Week.',
          vi: 'Không đường. Tuần lễ Sức khỏe Công ty.',
          highlight: ['Corporate Wellness Week'],
        },
        {
          startSec: 61.8,
          endSec: 62.94,
          en: 'Drink up.',
          vi: 'Uống hết đi.',
        },
      ],
    },
    {
      id: 'VO_13',
      speakerId: 'narrator',
      startSec: 64.64,
      endSec: 70.36,
      pauseAfterSec: 2.5,
      textEn: 'The free food radar... has its limits. Save this before three PM.',
      highlightEn: ['Save this'],
      textVn:
        'Radar đồ ăn miễn phí... cũng có giới hạn của nó. Lưu lại trước 3 giờ chiều nhé.',
      mood: 'neutral',
      subtitleChunks: [
        {
          startSec: 64.64,
          endSec: 68.15,
          en: 'The free food radar... has its limits.',
          vi: 'Radar đồ ăn miễn phí... cũng có giới hạn của nó.',
        },
        {
          startSec: 68.15,
          endSec: 70.36,
          en: 'Save this before 3 PM.',
          vi: 'Lưu lại trước 3 giờ chiều nhé.',
          highlight: ['Save this'],
        },
      ],
    },
  ],
  sfxCues: [
    // Scene 1: soft clock tick + slack ping + whoosh
    { id: 'sfx-ep04-tick-1', type: 'clock_tick_slow', startSec: 0.4, volume: 0.35 },
    { id: 'sfx-ep04-tick-2', type: 'clock_tick_slow', startSec: 3.4, volume: 0.35 },
    { id: 'sfx-ep04-slack', type: 'slack_ping', startSec: 8.15, volume: 0.85 },
    { id: 'sfx-ep04-whoosh-1', type: 'whoosh_transition', startSec: 8.65, volume: 0.7 },

    // Scene 2: 3 VocabPopCards + Radar pulse
    { id: 'sfx-ep04-pop-1', type: 'pop_ding', startSec: 11.5, volume: 0.75 },
    { id: 'sfx-ep04-pop-2', type: 'pop_ding', startSec: 14.8, volume: 0.75 },
    { id: 'sfx-ep04-pop-3', type: 'pop_ding', startSec: 18.1, volume: 0.75 },
    { id: 'sfx-ep04-radar', type: 'radar_beep', startSec: 18.8, volume: 0.8 },

    // Scene 3: Power-up + Victoria footsteps + Sprint exit
    { id: 'sfx-ep04-powerup', type: 'power_up_charge', startSec: 19.79, volume: 0.8 },
    { id: 'sfx-ep04-boom', type: 'boom_impact', startSec: 20.15, volume: 0.75 },
    { id: 'sfx-ep04-steps', type: 'heavy_footsteps', startSec: 26.9, volume: 0.7 },
    { id: 'sfx-ep04-sprint', type: 'cartoon_sprint_whoosh', startSec: 38.1, volume: 0.85 },
    { id: 'sfx-ep04-whoosh-2', type: 'whoosh_transition', startSec: 39.1, volume: 0.65 },

    // Scene 4: Skid stop, VocabPopCard #4, slurp + freeze, power down
    { id: 'sfx-ep04-skid', type: 'skid_stop', startSec: 39.56, volume: 0.8 },
    { id: 'sfx-ep04-pop-4', type: 'pop_ding', startSec: 41.1, volume: 0.75 },
    { id: 'sfx-ep04-slurp', type: 'slurp_drink', startSec: 46.25, volume: 0.85 },
    { id: 'sfx-ep04-scratch', type: 'record_scratch', startSec: 46.9, volume: 0.9 },
    { id: 'sfx-ep04-powerdown', type: 'power_down_fail', startSec: 63.0, volume: 0.85 },
    { id: 'sfx-ep04-crickets', type: 'crickets_short', startSec: 63.85, volume: 0.7 },

    // Scene 5: 4 FlashcardRecap flips
    { id: 'sfx-ep04-flip-1', type: 'card_flip', startSec: 64.64, volume: 0.75 },
    { id: 'sfx-ep04-flip-2', type: 'card_flip', startSec: 64.99, volume: 0.75 },
    { id: 'sfx-ep04-flip-3', type: 'card_flip', startSec: 65.34, volume: 0.75 },
    { id: 'sfx-ep04-flip-4', type: 'card_flip', startSec: 65.69, volume: 0.75 },
  ],
};
