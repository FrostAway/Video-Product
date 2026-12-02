import { DEFAULT_CHARACTER } from '@pinla/character-kit/presets/poses';
import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';
import generatedTimeline from '../../../../public/office-english/audio/ep06_timeline.json';

const timelineById = new Map(generatedTimeline.beats.map((beat) => [beat.id, beat]));

const normalizeToken = (token: string) =>
  token.toLowerCase().replace(/[^a-z0-9']/g, '');

export const EP06_VOCAB_CARDS: readonly FlashcardItem[] = [
  { phraseEn: 'Touch base', meaningVn: 'Trao đổi nhanh / cập nhật tình hình' },
  { phraseEn: 'On the same page', meaningVn: 'Cùng chung một hướng / hiểu giống nhau' },
  { phraseEn: 'Action items', meaningVn: 'Các đầu việc cụ thể cần thực hiện' },
  { phraseEn: 'Take this offline', meaningVn: 'Bàn riêng sau cuộc họp' },
];

type ChunkTuple = [en: string, vi: string, highlight?: string[]];

const makeBeat = (
  id: string,
  speakerId: string,
  mood: string,
  pauseAfterSec: number,
  textEn: string,
  chunks: ChunkTuple[]
) => {
  const timeline = timelineById.get(id);
  const beatStart = timeline?.startSec ?? 0;
  const beatEnd = timeline?.endSec ?? 1;
  const words = timeline?.words ?? [];

  let wordCursor = 0;
  let priorEnd = beatStart;

  return {
    id,
    speakerId,
    mood,
    startSec: beatStart,
    endSec: beatEnd,
    pauseAfterSec,
    textEn,
    textVn: chunks.map((c) => c[1]).join(' '),
    subtitleChunks: chunks.map(([en, vi, highlight]) => {
      const phraseWords = en
        .split(/\s+/)
        .map(normalizeToken)
        .filter(Boolean);
      let foundStart = -1;
      let foundEnd = -1;
      for (
        let start = wordCursor;
        start <= words.length - phraseWords.length;
        start++
      ) {
        const matches = phraseWords.every(
          (word, offset) =>
            normalizeToken(words[start + offset]!.word) === word
        );
        if (matches) {
          foundStart = start;
          foundEnd = start + phraseWords.length - 1;
          break;
        }
      }
      const startSec =
        foundStart >= 0 ? words[foundStart]!.startSec : priorEnd;
      const endSec =
        foundEnd >= 0
          ? words[foundEnd]!.endSec
          : Math.min(beatEnd, startSec + (beatEnd - beatStart) / chunks.length);
      if (foundEnd >= 0) wordCursor = foundEnd + 1;
      priorEnd = endSec;
      return {
        startSec,
        endSec: Math.max(startSec + 0.08, endSec),
        en,
        vi,
        ...(highlight ? { highlight } : {}),
      };
    }),
  };
};

export const EP06_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp06',
  episodeNumber: 6,
  title: 'This Could Have Been an Email',
  subtitle: 'A "quick 5-minute sync" that lasts two hours',
  fps: 30,
  outroPaddingSec: 2.5,
  masterAudio: {
    src: 'office-english/audio/ep06_master_voice.mp3',
    useAudio: true,
    durationSec: generatedTimeline.totalDurationSec,
    volume: 1,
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
            leftHandProp: null,
            rightHandProp: null,
          },
        },
        defaultView: 'front',
        defaultPose: 'idle',
        defaultEmotion: 'sad',
        scale: 1.0,
      },
    },
    maya: {
      id: 'maya',
      displayName: 'Maya',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep06-maya',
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
        defaultPose: 'idle',
        defaultEmotion: 'smug',
        scale: 0.94,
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
        scale: 1.0,
      },
    },
    richard: {
      id: 'richard',
      displayName: 'Richard',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep06-richard',
          strokeWidth: 3.5,
          strokeColor: '#1E293B',
          colors: {
            skin: '#E5B293',
            hair: '#1F2937',
            hairHighlight: '#9CA3AF',
            beard: '#374151',
            shirt: '#1E3A8A',
            accent: '#FFFFFF',
            coatColor: '#1E3A8A',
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
            earring: null,
            necklace: 'tie',
          },
        },
        defaultView: 'front',
        defaultPose: 'idle',
        defaultEmotion: 'happy',
        scale: 1.08,
      },
    },
  },
  beats: [
    makeBeat(
      'VO_01',
      'leo',
      'sad',
      0.8,
      "A 'quick five-minute sync' that lasts two hours. Welcome to corporate prison.",
      [
        [
          "A 'quick five-minute sync' that lasts two hours.",
          "Một buổi 'họp nhanh 5 phút' kéo dài suốt 2 tiếng.",
          ['five-minute', 'two hours'],
        ],
        [
          'Welcome to corporate prison.',
          'Chào mừng đến với nhà tù công sở.',
          ['corporate prison'],
        ],
      ]
    ),
    makeBeat(
      'VO_02',
      'richard',
      'happy',
      1.3,
      "Thanks for coming, everyone! Let's just touch base for five minutes so we're all on the same page.",
      [
        ['Thanks for coming, everyone!', 'Cảm ơn mọi người đã tới!'],
        [
          "Let's just touch base for five minutes...",
          'Ta chỉ trao đổi nhanh 5 phút...',
          ['touch base'],
        ],
        [
          "...so we're all on the same page.",
          '...để mọi người cùng nắm chung một hướng.',
          ['on the same page'],
        ],
      ]
    ),
    makeBeat(
      'VO_03',
      'leo',
      'awkward_sweat',
      0.5,
      "Maya, how are you still taking notes? He hasn't said a single real thing.",
      [
        [
          'Maya, how are you still taking notes?',
          'Maya, sao cô vẫn ghi chép được hay vậy?',
        ],
        [
          "He hasn't said a single real thing.",
          'Sếp chưa nói câu nào có nội dung luôn đấy.',
        ],
      ]
    ),
    makeBeat(
      'VO_04',
      'maya',
      'smug',
      0.9,
      "Oh, these aren't notes. I'm planning my dinner.",
      [
        ["Oh, these aren't notes.", 'Ồ, có phải ghi chép đâu.'],
        [
          "I'm planning my dinner.",
          'Tôi đang lên thực đơn bữa tối đấy.',
          ['dinner'],
        ],
      ]
    ),
    makeBeat(
      'VO_05',
      'leo',
      'panicked',
      0.6,
      "Sorry, Richard—we've been here two hours. What are our actual action items?",
      [
        [
          "Sorry, Richard—we've been here two hours.",
          'Xin lỗi sếp Richard—ta họp 2 tiếng rồi ạ.',
        ],
        [
          'What are our actual action items?',
          'Rốt cuộc các đầu việc cần làm của tụi em là gì?',
          ['action items'],
        ],
      ]
    ),
    makeBeat(
      'VO_06',
      'richard',
      'cold_pro',
      0.8,
      "Great question, Leo! That's a bit too detailed... let's take this offline.",
      [
        [
          "Great question, Leo! That's a bit too detailed...",
          'Câu hỏi hay lắm Leo! Chuyện đó hơi chi tiết quá...',
        ],
        [
          "...let's take this offline.",
          '...để ta bàn riêng sau nhé.',
          ['take this offline'],
        ],
      ]
    ),
    makeBeat(
      'VO_07',
      'leo',
      'angry',
      0.7,
      "We're ALREADY offline! This entire meeting could have been an email!",
      [
        [
          "We're ALREADY offline!",
          'Ta ĐANG họp trực tiếp rồi mà!',
          ['ALREADY offline'],
        ],
        [
          'This entire meeting could have been an email!',
          'Cả buổi họp này gửi một cái email là xong!',
          ['an email'],
        ],
      ]
    ),
    makeBeat(
      'VO_08',
      'richard',
      'happy',
      0.6,
      "Alright, looks like we're out of time! Unless anyone has a quick question...",
      [
        [
          "Alright, looks like we're out of time!",
          'Được rồi, có vẻ hết giờ mất rồi!',
        ],
        [
          'Unless anyone has a quick question...',
          'Trừ khi ai đó còn một câu hỏi nhanh...',
          ['quick question'],
        ],
      ]
    ),
    makeBeat(
      'VO_09',
      'brad',
      'happy',
      0.9,
      "Ooh! Can we book a follow-up meeting... to plan next week's meeting?",
      [
        [
          'Ooh! Can we book a follow-up meeting...',
          'Ồ! Ta đặt lịch thêm một buổi họp nối tiếp...',
          ['follow-up meeting'],
        ],
        [
          "...to plan next week's meeting?",
          '...để lên kế hoạch cho buổi họp tuần sau nhé?',
        ],
      ]
    ),
    makeBeat(
      'VO_10',
      'richard',
      'smug',
      0.9,
      "Love that initiative, Brad! Everyone, sit back down—let's align our calendars!",
      [
        ['Love that initiative, Brad!', 'Thích sự chủ động đó lắm Brad!'],
        [
          "Everyone, sit back down—let's align our calendars!",
          'Mọi người ngồi xuống lại nào—ta khớp lịch luôn nhé!',
          ['sit back down'],
        ],
      ]
    ),
    makeBeat(
      'VO_11',
      'maya',
      'smug',
      2.5,
      'Save these for your next pointless meeting... and sit far away from Brad.',
      [
        [
          'Save these for your next pointless meeting...',
          'Lưu ngay mấy cụm này cho buổi họp vô nghĩa tiếp theo...',
          ['Save these'],
        ],
        [
          '...and sit far away from Brad.',
          '...và nhớ ngồi xa Brad ra nhé.',
          ['far away from Brad'],
        ],
      ]
    ),
  ],
  sfxCues: [],
};
