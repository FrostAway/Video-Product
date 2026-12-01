import { DEFAULT_CHARACTER } from '@pinla/character-kit/presets/poses';
import type { FlashcardItem } from '../../components/ui';
import type { EpisodeSchema } from '../../types';
import generatedTimeline from '../../../../public/office-english/audio/ep05_timeline.json';

const timelineById = new Map(generatedTimeline.beats.map((beat) => [beat.id, beat]));

const normalizeToken = (token: string) => token.toLowerCase()
  .replace(/^12(?=-|$)/, 'twelve')
  .replace(/^10(?=-|$)/, 'ten')
  .replace(/[^a-z0-9']/g, '');

export const EP05_VOCAB_CARDS: readonly FlashcardItem[] = [
  { phraseEn: 'Dress down', meaningVn: 'Mặc đồ thoải mái hơn thường ngày' },
  { phraseEn: 'Out of place', meaningVn: 'Lạc quẻ / không hợp xung quanh' },
  { phraseEn: 'Pushing it', meaningVn: 'Hơi quá đà / đang thử giới hạn' },
  { phraseEn: 'Pull it off', meaningVn: 'Mặc/làm thứ gì khó mà vẫn hợp' },
];

const makeBeat = (
  id: string,
  speakerId: string,
  mood: string,
  pauseAfterSec: number,
  textEn: string,
  chunks: Array<[string, string, string?]>
) => ({
  id,
  speakerId,
  mood,
  startSec: timelineById.get(id)?.startSec ?? 0,
  endSec: timelineById.get(id)?.endSec ?? 1,
  pauseAfterSec,
  textEn,
  textVn: chunks.map((c) => c[1]).join(' '),
  subtitleChunks: (() => {
    const timeline = timelineById.get(id);
    const words = timeline?.words ?? [];
    let wordCursor = 0;
    let priorEnd = timeline?.startSec ?? 0;
    return chunks.map(([en, vi, highlight], chunkIndex) => {
      const phraseWords = (en.match(/[\w']+/g) ?? []).map(normalizeToken).filter(Boolean);
      let foundStart = -1;
      let foundEnd = -1;
      for (let start = wordCursor; start <= words.length - phraseWords.length; start++) {
        const matches = phraseWords.every((word, offset) => normalizeToken(words[start + offset]!.word) === word);
        if (matches) {
          foundStart = start;
          foundEnd = start + phraseWords.length - 1;
          break;
        }
      }
      const beatStart = timeline?.startSec ?? 0;
      const beatEnd = timeline?.endSec ?? 1;
      const startSec = foundStart >= 0 ? words[foundStart]!.startSec : priorEnd;
      const endSec = foundEnd >= 0 ? words[foundEnd]!.endSec : Math.min(beatEnd, startSec + (beatEnd - beatStart) / chunks.length);
      if (foundEnd >= 0) wordCursor = foundEnd + 1;
      priorEnd = endSec;
      return { startSec, endSec: Math.max(startSec + 0.08, endSec), en, vi, ...(highlight ? { highlight: [highlight] } : {}) };
    });
  })(),
});

export const EP05_DATA: EpisodeSchema = {
  id: 'OfficeEnglishEp05',
  episodeNumber: 5,
  title: 'Smart Casual Confusion',
  subtitle: 'Casual Friday: Smart Casual Means Smart',
  fps: 30,
  outroPaddingSec: 2.5,
  masterAudio: {
    src: 'office-english/audio/ep05_master_voice.mp3',
    useAudio: true,
    durationSec: generatedTimeline.totalDurationSec,
    volume: 1,
  },
  cast: {
    leo: {
      id: 'leo', displayName: 'Leo', kitProps: {
        presetId: 'preset-01-minh',
        appearanceOverrides: {
          styles: {
            hairStyle: 'side_part',
            outfitStyle: 'stiff_smart_casual',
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
        defaultView: 'front', defaultPose: 'idle', defaultEmotion: 'panicked', scale: 2,
      },
    },
    maya: {
      id: 'maya', displayName: 'Maya', kitProps: {
        appearance: { ...DEFAULT_CHARACTER, id: 'ep05-maya', strokeWidth: 3.5, strokeColor: '#1E293B', colors: { skin: '#FBD3B6', hair: '#4A2C2A', hairHighlight: '#6D423E', shirt: '#0D9488', accent: '#FFFBEB', pants: '#1E293B', shoes: '#1E293B' }, styles: { headShape: 'oval', hairStyle: 'high_ponytail', beardStyle: 'none', outfitStyle: 'cropped_blazer' }, accessories: { hat: null, glasses: null, earring: 'hoop_earrings', necklace: null } },
        defaultView: 'front', defaultPose: 'idle', defaultEmotion: 'smug', scale: 1.94,
      },
    },
    richard: {
      id: 'richard', displayName: 'Richard', kitProps: {
        appearance: { ...DEFAULT_CHARACTER, id: 'ep05-richard', strokeWidth: 3.5, strokeColor: '#1E293B', colors: { skin: '#E8BFA3', hair: '#1F2937', hairHighlight: '#9CA3AF', beard: '#374151', shirt: '#1E3A8A', accent: '#FFFFFF', coatColor: '#1E3A8A', pants: '#991B1B', shoes: '#1E293B' }, styles: { headShape: 'square_jaw', hairStyle: 'slick_back_executive', beardStyle: 'trimmed_executive_beard', outfitStyle: 'suit_jacket' }, accessories: { hat: null, glasses: null, earring: null, necklace: 'tie' } },
        defaultView: 'front', defaultPose: 'idle', defaultEmotion: 'happy', scale: 2.08,
      },
    },
    clara: {
      id: 'clara', displayName: 'Clara', kitProps: {
        appearance: { ...DEFAULT_CHARACTER, id: 'ep05-clara', strokeWidth: 3.5, strokeColor: '#1E293B', colors: { skin: '#E8C3A8', hair: '#D9B878', hairHighlight: '#EFE0B9', shirt: '#581C87', coatColor: '#581C87', coatShadow: '#3B0764', accent: '#F8FAFC', pants: '#CBD5E1', shoes: '#1E293B' }, styles: { headShape: 'square_jaw', hairStyle: 'bun', beardStyle: 'none', outfitStyle: 'turtleneck' }, accessories: { hat: null, glasses: 'sharp_hr_glasses', earring: 'stud_left', necklace: null } },
        defaultView: 'front', defaultPose: 'idle', defaultEmotion: 'cold_pro', scale: 1.01,
      },
    },
    dave: {
      id: 'dave', displayName: 'Dave', kitProps: {
        appearance: { ...DEFAULT_CHARACTER, id: 'ep05-dave', strokeWidth: 3.5, strokeColor: '#1E293B', colors: { skin: '#F3C9A8', hair: '#27272A', hairHighlight: '#3F3F46', beard: '#3F3F46', shirt: '#64748B', accent: '#475569', pants: '#D6B88D', shoes: '#FEF3C7' }, styles: { headShape: 'square_jaw', hairStyle: 'shaggy_it_hair', beardStyle: 'stubble', outfitStyle: 'it_casual_friday', footwearStyle: 'honeycomb_sandals' }, accessories: { hat: null, glasses: null, earring: null, necklace: 'neck_headphones' } },
        defaultView: 'front', defaultPose: 'idle', defaultEmotion: 'neutral', scale: 2,
      },
    },
  },
  beats: [
    makeBeat('VO_01', 'leo', 'panicked', 0.8, "HR sent an email: 'Friday is Smart Casual.' Sounds nice, right? Wrong. It's a psychological trap.", [["HR sent an email: 'Friday is Smart Casual.'", "HR vừa gửi mail: 'Thứ Sáu mặc Smart Casual.'"], ['Sounds nice, right? Wrong.', 'Nghe thích nhỉ? Sai rồi.'], ["It's a psychological trap.", 'Đó là một cái bẫy tâm lý.', 'psychological trap']]),
    makeBeat('VO_02', 'maya', 'smug', 0.6, 'Leo, you were supposed to dress down today. Why do you look like you\'re pitching to a bank?', [['Leo, you were supposed to dress down today.', 'Leo, hôm nay ông được mặc thoải mái hơn mà.', 'dress down'], ['Why do you look like you\'re pitching to a bank?', 'Sao nhìn ông như sắp đi gọi vốn ngân hàng thế?']]),
    makeBeat('VO_03', 'leo', 'awkward_sweat', 0.7, "I read HR's twelve-page dress code PDF! Too casual, I look lazy. Too formal, I feel totally out of place.", [["I read HR's 12-page dress code PDF!", 'Tôi đọc hết file PDF 12 trang của HR đấy!'], ['Too casual, I look lazy.', 'Thoải mái quá thì trông lười.'], ['Too formal, I feel totally out of place.', 'Nghiêm túc quá thì thấy lạc quẻ hoàn toàn.', 'out of place']]),
    makeBeat('VO_04', 'clara', 'cold_pro', 1, "Morning, Leo. Love the effort. Just... fix that collar next time, okay? We do have standards.", [['Morning, Leo. Love the effort.', 'Chào buổi sáng, Leo. Rất ghi nhận nỗ lực nhé.'], ['Just... fix that collar next time, okay?', 'Chỉ là... lần sau chỉnh lại cổ áo chút nhé?'], ['We do have standards.', 'Ta vẫn có tiêu chuẩn mà.']]),
    makeBeat('VO_05', 'leo', 'surprised', 0.6, 'Wait... is Dave wearing a faded T-shirt and... rubber sandals?!', [['Wait... is Dave wearing a faded T-shirt...', 'Khoan... anh Dave đang mặc áo thun bạc màu...'], ['...and rubber sandals?!', '...với dép tổ ong á?!', 'rubber sandals']]),
    makeBeat('VO_06', 'clara', 'angry', 0.8, "Dave! Casual Friday means 'Smart Casual', not 'beach day'. You're really pushing it.", [["Dave! Casual Friday means 'Smart Casual', not 'beach day'.", "Dave! Thứ Sáu tự do là 'Smart Casual', không phải 'đi biển'."], ["You're really pushing it.", 'Anh đang hơi quá đà rồi đấy.', 'pushing it']]),
    makeBeat('VO_07', 'dave', 'cold_pro', 1, "Fair enough. I'll go home and change. Just a heads-up... the payroll server crashes in ten minutes without my fix.", [["Fair enough. I'll go home and change.", 'Hợp lý thôi. Để tôi về nhà thay đồ.'], ['Just a heads-up...', 'Nhắn nhẹ trước nhé...'], ['The payroll server crashes in 10 minutes without my fix.', 'Hệ thống tính lương sẽ sập sau 10 phút nếu thiếu bản vá của tôi.', 'payroll server crashes']]),
    makeBeat('VO_08', 'richard', 'happy', 0.7, "Whoa, Clara, let's not rush! Honestly, Dave... those sandals? You really pull them off.", [["Whoa, Clara, let's not rush!", 'Khoan đã Clara, đừng vội!'], ['Honestly, Dave... those sandals?', 'Thật lòng nhé Dave... đôi dép đó ấy hả?'], ['You really pull them off.', 'Anh đi cực kỳ hợp luôn.', 'pull them off']]),
    makeBeat('VO_09', 'clara', 'awkward_sweat', 0.6, 'Right! Very... minimalist tech-chic. Carry on, Dave!', [['Right! Very... minimalist tech-chic.', 'Đúng rồi! Rất... tối giản chuẩn dân công nghệ.'], ['Carry on, Dave!', 'Anh cứ tự nhiên nhé, Dave!']]),
    makeBeat('VO_10', 'dave', 'smug', 0.9, 'Thought so.', [['Thought so.', 'Tôi cũng nghĩ vậy.']]),
    makeBeat('VO_11', 'maya', 'smug', 1, "Lesson learned, Leo. The dress code only applies... if you're replaceable.", [['Lesson learned, Leo.', 'Bài học rút ra nhé Leo.'], ['The dress code only applies...', 'Quy định trang phục chỉ áp dụng...'], ["...if you're replaceable.", '...khi bạn có thể bị thay thế thôi.', 'replaceable']]),
    makeBeat('VO_12', 'leo', 'sad', 2.5, 'Save these before next Friday... and go learn how to code.', [['Save these before next Friday...', 'Lưu ngay mấy cụm này trước thứ Sáu tuần sau...', 'Save these'], ['...and go learn how to code.', '...rồi đi học lập trình đi.', 'learn how to code']]),
  ],
  sfxCues: [
    { id: 'ep05-email', type: 'email_ping', startSec: 0.32, volume: 0.85 },
    { id: 'ep05-heels-maya', type: 'heels_footsteps', startSec: 8.1, volume: 0.7 },
    { id: 'ep05-pop-dress-down', type: 'pop_ding', startSec: 10.45, volume: 0.72 },
    { id: 'ep05-pop-out-of-place', type: 'pop_ding', startSec: 22.5, volume: 0.72 },
    { id: 'ep05-heels-clara', type: 'heels_footsteps', startSec: 23.8, volume: 0.72 },
    { id: 'ep05-sandal-slap-1', type: 'sandal_slap', startSec: 32.45, volume: 0.82 },
    { id: 'ep05-sandal-slap-2', type: 'sandal_slap', startSec: 32.92, volume: 0.82 },
    { id: 'ep05-sandal-insert', type: 'sandal_slap', startSec: 33.04, volume: 0.75 },
    { id: 'ep05-record-scratch', type: 'record_scratch', startSec: 33.04, volume: 0.88 },
    { id: 'ep05-pop-pushing', type: 'pop_ding', startSec: 45.0, volume: 0.72 },
    { id: 'ep05-heels-clara-2', type: 'heels_footsteps', startSec: 39.35, volume: 0.7 },
    { id: 'ep05-sip', type: 'coffee_sip', startSec: 46.0, volume: 0.82 },
    { id: 'ep05-crickets', type: 'crickets_short', startSec: 54.26, volume: 0.72 },
    { id: 'ep05-door', type: 'door_slam_open', startSec: 54.72, volume: 0.9 },
    { id: 'ep05-whoosh-door', type: 'whoosh_transition', startSec: 54.85, volume: 0.74 },
    { id: 'ep05-run-richard', type: 'heavy_footsteps', startSec: 54.8, volume: 0.72 },
    { id: 'ep05-pop-pull-off', type: 'pop_ding', startSec: 61.0, volume: 0.72 },
    { id: 'ep05-switch', type: 'switch_click', startSec: 62.78, volume: 0.75 },
    { id: 'ep05-sandal-exit', type: 'sandal_slap', startSec: 69.5, volume: 0.72 },
    { id: 'ep05-paper-drop', type: 'paper_drop', startSec: 70.0, volume: 0.82 },
    { id: 'ep05-whoosh-outro', type: 'whoosh_transition', startSec: 75.8, volume: 0.7 },
    { id: 'ep05-card-flip-1', type: 'card_flip', startSec: 80.6, volume: 0.72 },
    { id: 'ep05-card-flip-2', type: 'card_flip', startSec: 80.95, volume: 0.72 },
    { id: 'ep05-card-flip-3', type: 'card_flip', startSec: 81.3, volume: 0.72 },
    { id: 'ep05-card-flip-4', type: 'card_flip', startSec: 81.65, volume: 0.72 },
  ],
};
