import { DEFAULT_CHARACTER } from '@pinla/character-kit/presets/poses';
import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';

export interface Ep02VocabCardSpec {
  id: string;
  startSec: number;
  endSec: number;
  phraseEn: string;
  meaningVn: string;
  subNote?: string;
}

export const EP02_VOCAB_CARDS: readonly Ep02VocabCardSpec[] = [
  {
    id: 'vocab-1',
    startSec: 10.1,
    endSec: 12.6,
    phraseEn: 'Case of the Mondays',
    meaningVn: 'Hội chứng uể oải sáng thứ Hai',
  },
  {
    id: 'vocab-2',
    startSec: 15.5,
    endSec: 18.0,
    phraseEn: 'Grab a quick cup',
    meaningVn: 'Làm nhanh một ly (cà phê/trà)',
  },
  {
    id: 'vocab-3',
    startSec: 22.3,
    endSec: 24.8,
    phraseEn: 'Catch up',
    meaningVn: 'Tám chuyện / Cập nhật tình hình',
  },
  {
    id: 'vocab-4',
    startSec: 33.5,
    endSec: 36.1,
    phraseEn: 'Circle back',
    meaningVn: 'Quay lại bàn tiếp sau',
    subNote: 'Dịch thật: Nói cho sang mồm!',
  },
];

export const EP02_FLASHCARDS: readonly FlashcardItem[] = [
  {
    phraseEn: 'Case of the Mondays',
    meaningVn: 'Hội chứng uể oải sáng thứ Hai',
  },
  {
    phraseEn: 'Grab a quick cup',
    meaningVn: 'Làm nhanh một ly (cà phê/trà)',
  },
  {
    phraseEn: 'Catch up',
    meaningVn: 'Tám chuyện / cập nhật tình hình',
  },
  {
    phraseEn: 'Circle back',
    meaningVn: 'Quay lại bàn tiếp sau',
  },
];

export const EP02_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp02',
  episodeNumber: 2,
  title: 'The Coffee Machine Alliance',
  subtitle: 'Corporate Pantry Survival Guide',
  fps: 30,
  outroPaddingSec: 0,
  masterAudio: {
    src: 'office-english/audio/ep02_master_voice.mp3',
    useAudio: true,
    durationSec: 64.758,
    volume: 1.0,
  },
  cast: {
    maya: {
      id: 'maya',
      displayName: 'Maya',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep02-maya',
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
        scale: 1.93,
      },
    },
    kevin: {
      id: 'kevin',
      displayName: 'Kevin',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep02-kevin',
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
        defaultPose: 'zombie_slouch',
        defaultEmotion: 'tired_monday',
        scale: 2.05,
      },
    },
    richard: {
      id: 'richard',
      displayName: 'Richard',
      kitProps: {
        appearance: {
          ...DEFAULT_CHARACTER,
          id: 'ep02-richard',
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
        defaultEmotion: 'suspicious',
        scale: 2.21,
      },
    },
  },
  beats: [
    {
      id: 'VO_01',
      speakerId: 'maya',
      startSec: 0.6,
      endSec: 5.75,
      textEn:
        'Rule number one of Monday morning: Never work... until the caffeine hits.',
      highlightEn: ['Never work', 'caffeine'],
      textVn:
        'Luật số một sáng thứ Hai: Đừng bao giờ làm việc... cho tới khi caffeine ngấm.',
      subtitleChunks: [
        {
          startSec: 0.6,
          endSec: 2.95,
          en: 'Rule number one of Monday morning:',
          vi: 'Luật số một sáng thứ Hai:',
        },
        {
          startSec: 2.95,
          endSec: 5.75,
          en: 'Never work... until the caffeine hits.',
          vi: 'Đừng bao giờ làm việc... cho tới khi caffeine ngấm.',
          highlight: ['Never work', 'caffeine'],
        },
      ],
      mood: 'smug',
      view: 'front',
      pose: 'whisper_secret',
    },
    {
      id: 'VO_02',
      speakerId: 'maya',
      startSec: 7.05,
      endSec: 12.35,
      textEn:
        'Whoa, Kevin. Rough weekend? You’ve got a serious case of the Mondays.',
      highlightEn: ['case of the Mondays'],
      textVn:
        'Ối giời Kevin. Cuối tuần tơi tả quá à? Nhìn ông đúng chuẩn hội chứng chán thứ Hai luôn đấy.',
      subtitleChunks: [
        {
          startSec: 7.05,
          endSec: 9.2,
          en: 'Whoa, Kevin. Rough weekend?',
          vi: 'Ối giời Kevin. Cuối tuần tơi tả quá à?',
        },
        {
          startSec: 9.2,
          endSec: 12.35,
          en: 'You’ve got a serious case of the Mondays.',
          vi: 'Nhìn ông đúng chuẩn hội chứng chán thứ Hai luôn đấy.',
          highlight: 'case of the Mondays',
        },
      ],
      mood: 'smug',
      view: 'three_quarter_right',
      pose: 'hands_on_hips',
    },
    {
      id: 'VO_03',
      speakerId: 'kevin',
      startSec: 13.66,
      endSec: 20.04,
      textEn:
        'Don’t even start. I just came to grab a quick cup... and hide from my inbox.',
      highlightEn: ['grab a quick cup'],
      textVn:
        'Đừng nhắc nữa. Tôi chỉ ra đây làm nhanh một ly... rồi trốn cái hòm thư thôi.',
      subtitleChunks: [
        {
          startSec: 13.66,
          endSec: 17.2,
          en: 'Don’t even start. I just came to grab a quick cup...',
          vi: 'Đừng nhắc nữa. Tôi chỉ ra đây làm nhanh một ly...',
          highlight: 'grab a quick cup',
        },
        {
          startSec: 17.2,
          endSec: 20.04,
          en: '...and hide from my inbox.',
          vi: '...rồi trốn cái hòm thư thôi.',
        },
      ],
      mood: 'tired_monday',
      view: 'three_quarter_left',
      pose: 'zombie_slouch',
    },
    {
      id: 'VO_04',
      speakerId: 'maya',
      startSec: 21.32,
      endSec: 26.72,
      textEn:
        "Ooh, since we're here, let’s catch up! Did you see that viral celebrity breakup online—",
      highlightEn: ['catch up'],
      textVn:
        'Ồ, tiện ở đây thì tám chuyện chút đi! Ông có xem vụ drama chia tay của đôi sao đang rần rần trên mạng—',
      subtitleChunks: [
        {
          startSec: 21.32,
          endSec: 23.85,
          en: "Ooh, since we're here, let’s catch up!",
          vi: 'Ồ, tiện ở đây thì tám chuyện chút đi!',
          highlight: 'catch up',
        },
        {
          startSec: 23.85,
          endSec: 26.72,
          en: 'Did you see that viral celebrity breakup online—',
          vi: 'Ông có xem vụ drama chia tay của đôi sao đang rần rần trên mạng—',
        },
      ],
      mood: 'excited_gossip',
      view: 'three_quarter_right',
      pose: 'show_phone',
    },
    {
      id: 'VO_05',
      speakerId: 'maya',
      startSec: 28.03,
      endSec: 31.06,
      textEn: 'Boss at three o’clock. Switch to corporate mode. NOW!',
      highlightEn: ['corporate mode'],
      textVn: 'Sếp hướng 3 giờ. Bật chế độ công sở. NGAY!',
      mood: 'panicked',
      view: 'front',
      pose: 'hide_behind_back',
    },
    {
      id: 'VO_06',
      speakerId: 'maya',
      startSec: 32.18,
      endSec: 36.39,
      textEn: '...and THAT is why we need to circle back on the Q4 strategy, Kevin!',
      highlightEn: ['circle back'],
      textVn:
        '...và ĐÓ là lý do ta cần quay lại bàn kỹ hơn về chiến lược Q4 đấy, Kevin!',
      subtitleChunks: [
        {
          startSec: 32.18,
          endSec: 34.55,
          en: '...and THAT is why we need to circle back...',
          vi: '...và ĐÓ là lý do ta cần quay lại bàn kỹ hơn...',
          highlight: 'circle back',
        },
        {
          startSec: 34.55,
          endSec: 36.39,
          en: '...on the Q4 strategy, Kevin!',
          vi: '...về chiến lược Q4 đấy, Kevin!',
        },
      ],
      mood: 'smug',
      view: 'three_quarter_right',
      pose: 'point_forward',
    },
    {
      id: 'VO_07',
      speakerId: 'kevin',
      startSec: 37.43,
      endSec: 43.47,
      textEn: 'Yes! Huge synergy! Very... dark roast... KPIs!',
      highlightEn: ['dark roast... KPIs'],
      textVn: 'Đúng vậy! Phối hợp cực mạnh! Những chỉ số KPI... rang đậm!',
      mood: 'awkward_sweat',
      view: 'three_quarter_left',
      pose: 'thumbs_up',
    },
    {
      id: 'VO_08',
      speakerId: 'richard',
      startSec: 46.68,
      endSec: 53.42,
      textEn:
        "Great 'strategy meeting'. Now catch me up... who actually cheated in that viral breakup?",
      highlightEn: ['catch me up'],
      textVn:
        "Cuộc họp chiến lược 'tuyệt vời' đấy. Giờ thì kể tôi nghe xem... rốt cuộc ai là người ngoại tình trong vụ drama chia tay đó?",
      subtitleChunks: [
        {
          startSec: 46.68,
          endSec: 48.9,
          en: "Great 'strategy meeting'.",
          vi: "Cuộc họp chiến lược 'tuyệt vời' đấy.",
        },
        {
          startSec: 48.9,
          endSec: 50.65,
          en: 'Now catch me up...',
          vi: 'Giờ thì kể tôi nghe xem...',
          highlight: 'catch me up',
        },
        {
          startSec: 50.65,
          endSec: 53.42,
          en: '...who actually cheated in that viral breakup?',
          vi: '...rốt cuộc ai là người ngoại tình trong vụ drama chia tay đó?',
        },
      ],
      mood: 'suspicious',
      view: 'three_quarter_left',
      pose: 'idle',
    },
    {
      id: 'VO_09',
      speakerId: 'maya',
      startSec: 54.39,
      endSec: 56.32,
      textEn: 'Oh, grab a chair, Richard!',
      textVn: 'Ồ, kéo ghế ngồi luôn đi sếp Richard!',
      mood: 'excited_gossip',
      view: 'three_quarter_right',
      pose: 'show_phone',
    },
    {
      id: 'VO_10',
      speakerId: 'richard',
      startSec: 59.32,
      endSec: 62.25,
      textEn: 'Save this before your boss walks by.',
      highlightEn: ['Save this'],
      textVn: 'Lưu lại trước khi sếp đi ngang qua nhé.',
      mood: 'wink_smug',
      view: 'front',
      pose: 'toast_cup',
    },
  ],
  sfxCues: [
    { id: 'sfx-ep02-hiss', type: 'coffee_hiss', startSec: 0.0, volume: 0.65 },
    { id: 'sfx-ep02-brew-1', type: 'coffee_machine_brew', startSec: 5.75, volume: 0.7 },
    { id: 'sfx-ep02-zombie', type: 'zombie_footsteps', startSec: 5.9, volume: 0.8 },
    { id: 'sfx-ep02-pop-1', type: 'pop_ding', startSec: 10.1, volume: 0.8 },
    { id: 'sfx-ep02-btn', type: 'button_click', startSec: 13.66, volume: 0.85 },
    { id: 'sfx-ep02-brew-2', type: 'coffee_machine_brew', startSec: 13.66, volume: 0.65 },
    { id: 'sfx-ep02-pop-2', type: 'pop_ding', startSec: 15.5, volume: 0.8 },
    { id: 'sfx-ep02-pop-3', type: 'pop_ding', startSec: 22.3, volume: 0.8 },
    { id: 'sfx-ep02-scratch', type: 'record_scratch', startSec: 26.72, volume: 0.88 },
    { id: 'sfx-ep02-steps-1', type: 'heavy_footsteps', startSec: 26.85, volume: 0.78 },
    { id: 'sfx-ep02-radar', type: 'radar_alert', startSec: 27.0, volume: 0.8 },
    { id: 'sfx-ep02-switch', type: 'switch_click', startSec: 31.06, volume: 0.9 },
    { id: 'sfx-ep02-whoosh-1', type: 'whoosh_transition', startSec: 31.16, volume: 0.7 },
    { id: 'sfx-ep02-pop-4', type: 'pop_ding', startSec: 33.5, volume: 0.8 },
    { id: 'sfx-ep02-steps-2', type: 'heavy_footsteps', startSec: 43.5, volume: 0.82 },
    { id: 'sfx-ep02-sip', type: 'coffee_sip', startSec: 44.9, volume: 0.75 },
    { id: 'sfx-ep02-crickets', type: 'crickets_short', startSec: 53.42, volume: 0.75 },
    { id: 'sfx-ep02-sparkle', type: 'sparkle_ding', startSec: 53.92, volume: 0.85 },
    { id: 'sfx-ep02-whoosh-2', type: 'whoosh_transition', startSec: 56.6, volume: 0.7 },
    { id: 'sfx-ep02-flip-1', type: 'card_flip', startSec: 57.4, volume: 0.75 },
    { id: 'sfx-ep02-flip-2', type: 'card_flip', startSec: 57.75, volume: 0.75 },
    { id: 'sfx-ep02-flip-3', type: 'card_flip', startSec: 58.1, volume: 0.75 },
    { id: 'sfx-ep02-flip-4', type: 'card_flip', startSec: 58.45, volume: 0.75 },
  ],
};
