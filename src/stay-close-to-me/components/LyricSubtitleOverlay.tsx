import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export interface LyricCue {
  startFrame: number;
  endFrame: number;
  en: string;
  vi: string;
}

/**
 * Song lyrics transcribed from `public/stay-close-to-me.mp3` (30fps, 0..6150 frames),
 * synced to vocal onset & phrase endings and split into short natural phrases.
 * Note: Spoken character dialogues in DialogueOverlay.tsx remain English-only.
 */
export const LYRIC_CUES: LyricCue[] = [
  // Verse 1 (vocals 10.4s..33.2s -> frames 312..996, ~85.5 frames per 2-part line)
  { startFrame: 312, endFrame: 355, en: 'Rain on the window,', vi: 'Mưa rơi ngoài khung cửa,' },
  { startFrame: 355, endFrame: 398, en: "the city's asleep", vi: 'thành phố đã ngủ yên' },
  { startFrame: 398, endFrame: 441, en: 'Your coat on that chair,', vi: 'Áo khoác trên chiếc ghế,' },
  { startFrame: 441, endFrame: 484, en: 'your tea going cold', vi: 'tách trà dần nguội lạnh' },
  { startFrame: 484, endFrame: 527, en: 'I spent years chasing things', vi: 'Anh từng đuổi theo bao điều' },
  { startFrame: 527, endFrame: 570, en: "I couldn't keep", vi: 'chẳng thể nào giữ nổi' },
  { startFrame: 570, endFrame: 613, en: 'Never knew home was', vi: 'Nào hay mái nhà chính là' },
  { startFrame: 613, endFrame: 656, en: 'a hand I could hold', vi: 'bàn tay anh được nắm' },
  { startFrame: 656, endFrame: 699, en: 'Now I count your breathing', vi: 'Giờ anh đếm nhịp thở em' },
  { startFrame: 699, endFrame: 742, en: 'instead of the miles', vi: 'thay cho những dặm đường' },
  { startFrame: 742, endFrame: 785, en: 'Funny how quiet', vi: 'Lạ thật, sự tĩnh lặng' },
  { startFrame: 785, endFrame: 828, en: 'can sound like a song', vi: 'cũng ngân như khúc ca' },
  { startFrame: 828, endFrame: 870, en: 'Every little thing you do', vi: 'Mỗi điều nhỏ bé em làm' },
  { startFrame: 870, endFrame: 912, en: 'makes me smile', vi: 'đều khiến anh mỉm cười' },
  { startFrame: 912, endFrame: 954, en: 'And I finally know', vi: 'Và cuối cùng anh đã biết' },
  { startFrame: 954, endFrame: 996, en: 'where I belong', vi: 'nơi mình thuộc về' },

  // Pre-Chorus 1 (vocals 34.2s..45.2s -> frames 1026..1356)
  { startFrame: 1026, endFrame: 1068, en: "I swore I'd never let", vi: 'Anh từng thề chẳng bao giờ' },
  { startFrame: 1068, endFrame: 1110, en: 'the walls come down', vi: 'hạ bức tường lòng xuống' },
  { startFrame: 1110, endFrame: 1194, en: 'Never let anyone get through', vi: 'Chẳng để một ai bước vào trong' },
  { startFrame: 1194, endFrame: 1278, en: 'But you waited soft and patient', vi: 'Nhưng em đã dịu dàng kiên nhẫn đợi' },
  { startFrame: 1278, endFrame: 1356, en: 'And my heart just knew', vi: 'Và trái tim anh tự khắc hiểu ra' },

  // Chorus 1 (vocals 46.0s..1:09.6 -> frames 1380..2090)
  { startFrame: 1380, endFrame: 1452, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 1452, endFrame: 1506, en: 'Like a tide to the shore,', vi: 'Như thủy triều tìm bờ,' },
  { startFrame: 1506, endFrame: 1560, en: 'like a moon to the sea', vi: 'như trăng hướng về biển' },
  { startFrame: 1560, endFrame: 1615, en: 'When the night gets loud', vi: 'Khi màn đêm ồn ã' },
  { startFrame: 1615, endFrame: 1670, en: 'and the lights go low', vi: 'và ánh đèn dần tắt' },
  { startFrame: 1670, endFrame: 1755, en: "You're the only place I know", vi: 'Em là chốn bình yên duy nhất' },
  { startFrame: 1755, endFrame: 1845, en: 'Through the storms and the everyday', vi: 'Qua giông bão và những ngày thường' },
  { startFrame: 1845, endFrame: 1902, en: 'Every time I breathe your name,', vi: 'Mỗi lần anh gọi tên em,' },
  { startFrame: 1902, endFrame: 1955, en: 'stay close', vi: 'hãy ở gần bên anh' },
  { startFrame: 1955, endFrame: 2022, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 2022, endFrame: 2090, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },

  // Verse 2 (vocals 1:10.3..1:32.2 -> frames 2110..2766)
  { startFrame: 2110, endFrame: 2151, en: 'Sunday morning,', vi: 'Sáng Chủ nhật,' },
  { startFrame: 2151, endFrame: 2192, en: 'sunlight on the floor', vi: 'nắng rọi trên sàn nhà' },
  { startFrame: 2192, endFrame: 2233, en: 'I steal your hoodie,', vi: 'Anh mặc trộm áo em,' },
  { startFrame: 2233, endFrame: 2274, en: 'you pretend you mind', vi: 'em giả vờ không thích' },
  { startFrame: 2274, endFrame: 2315, en: 'Dancing in the kitchen', vi: 'Khiêu vũ trong gian bếp' },
  { startFrame: 2315, endFrame: 2356, en: 'wanting nothing more', vi: 'chẳng mong cầu gì hơn' },
  { startFrame: 2356, endFrame: 2397, en: 'Just ordinary luck', vi: 'Chỉ là may mắn giản đơn' },
  { startFrame: 2397, endFrame: 2438, en: "I never thought I'd find", vi: 'anh ngỡ chẳng thể tìm' },
  { startFrame: 2438, endFrame: 2479, en: 'You used to hide the cracks,', vi: 'Em từng giấu những vết nứt,' },
  { startFrame: 2479, endFrame: 2520, en: "afraid I'd leave", vi: 'sợ rằng anh sẽ rời đi' },
  { startFrame: 2520, endFrame: 2561, en: 'But I just trace them softly', vi: 'Nhưng anh khẽ vuốt ve chúng' },
  { startFrame: 2561, endFrame: 2602, en: 'with my hand', vi: 'bằng chính bàn tay mình' },
  { startFrame: 2602, endFrame: 2643, en: "Now I think you're finally", vi: 'Giờ anh nghĩ cuối cùng' },
  { startFrame: 2643, endFrame: 2684, en: 'starting to believe', vi: 'em cũng bắt đầu tin' },
  { startFrame: 2684, endFrame: 2725, en: 'That I see you whole,', vi: 'Rằng anh thấy trọn vẹn em,' },
  { startFrame: 2725, endFrame: 2766, en: 'and here I stand', vi: 'và anh vẫn đứng đây' },

  // Pre-Chorus 2 (vocals 1:33.0..1:46.5 -> frames 2790..3195)
  { startFrame: 2790, endFrame: 2890, en: "I'm not afraid of the years now", vi: 'Giờ anh chẳng còn sợ năm tháng trôi' },
  { startFrame: 2890, endFrame: 2990, en: 'Not of what the clock can steal', vi: 'Chẳng sợ những gì thời gian cướp đi' },
  { startFrame: 2990, endFrame: 3092, en: "'Cause wherever this road is going", vi: 'Bởi dù con đường này có dẫn về đâu' },
  { startFrame: 3092, endFrame: 3195, en: "You're the reason it feels real", vi: 'Em là lý do khiến mọi thứ chân thật' },

  // Chorus 2 (vocals 1:48.0..2:10.8 -> frames 3240..3924)
  { startFrame: 3240, endFrame: 3310, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 3310, endFrame: 3364, en: 'Like a tide to the shore,', vi: 'Như thủy triều tìm bờ,' },
  { startFrame: 3364, endFrame: 3418, en: 'like a moon to the sea', vi: 'như trăng hướng về biển' },
  { startFrame: 3418, endFrame: 3472, en: 'When the night gets loud', vi: 'Khi màn đêm ồn ã' },
  { startFrame: 3472, endFrame: 3526, en: 'and the lights go low', vi: 'và ánh đèn dần tắt' },
  { startFrame: 3526, endFrame: 3608, en: "You're the only place I know", vi: 'Em là chốn bình yên duy nhất' },
  { startFrame: 3608, endFrame: 3695, en: 'Through the storms and the everyday', vi: 'Qua giông bão và những ngày thường' },
  { startFrame: 3695, endFrame: 3750, en: 'Every time I breathe your name,', vi: 'Mỗi lần anh gọi tên em,' },
  { startFrame: 3750, endFrame: 3802, en: 'stay close', vi: 'hãy ở gần bên anh' },
  { startFrame: 3802, endFrame: 3864, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 3864, endFrame: 3924, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },

  // Rap (vocals 2:11.8..2:31.5 -> frames 3954..4545, ~37 frames per short phrase)
  { startFrame: 3954, endFrame: 3992, en: 'Yeah, used to sleep with the TV on', vi: 'Ừ, từng bật TV khi ngủ' },
  { startFrame: 3992, endFrame: 4029, en: 'to drown out the quiet', vi: 'để át đi khoảng lặng' },
  { startFrame: 4029, endFrame: 4066, en: 'Pockets full of plans,', vi: 'Túi đầy những dự định,' },
  { startFrame: 4066, endFrame: 4103, en: 'head full of riot', vi: 'đầu óc đầy hỗn loạn' },
  { startFrame: 4103, endFrame: 4140, en: "Now it's 2 AM,", vi: 'Giờ là 2 giờ sáng,' },
  { startFrame: 4140, endFrame: 4177, en: "we're driving with no route", vi: 'ta lái xe không định hướng' },
  { startFrame: 4177, endFrame: 4214, en: 'Radio low,', vi: 'Radio mở khẽ,' },
  { startFrame: 4214, endFrame: 4251, en: "you're singing every word out", vi: 'em hát theo từng câu chữ' },
  { startFrame: 4251, endFrame: 4288, en: 'Never been the type to say it,', vi: 'Anh vốn chẳng hay nói ra,' },
  { startFrame: 4288, endFrame: 4325, en: "so I'm saying it now", vi: 'nên giờ anh nói lúc này' },
  { startFrame: 4325, endFrame: 4362, en: "You're the reason I stopped running,", vi: 'Em là lý do anh ngừng chạy,' },
  { startFrame: 4362, endFrame: 4399, en: "you're the reason I slowed down", vi: 'lý do anh bước chậm lại' },
  { startFrame: 4399, endFrame: 4436, en: 'If the weight gets heavy,', vi: 'Nếu gánh nặng quá sức,' },
  { startFrame: 4436, endFrame: 4472, en: 'hand it over to me', vi: 'hãy trao hết cho anh' },
  { startFrame: 4472, endFrame: 4508, en: "I'll carry both of us,", vi: 'Anh sẽ gánh cho cả hai,' },
  { startFrame: 4508, endFrame: 4545, en: 'just stay close to me', vi: 'chỉ cần ở gần bên anh' },

  // Bridge (vocals 2:32.2..2:47.2 -> frames 4566..5016)
  { startFrame: 4566, endFrame: 4606, en: 'If I lose the words,', vi: 'Nếu anh lạc mất lời,' },
  { startFrame: 4606, endFrame: 4646, en: 'if I lose my way', vi: 'nếu anh lạc mất lối' },
  { startFrame: 4646, endFrame: 4720, en: "I'll still know the sound of you", vi: 'Anh vẫn nhận ra thanh âm của em' },
  { startFrame: 4720, endFrame: 4796, en: 'If every light goes out someday', vi: 'Nếu một ngày mọi ánh đèn vụt tắt' },
  { startFrame: 4796, endFrame: 4842, en: "I'll find you in the dark,", vi: 'Anh sẽ tìm thấy em trong bóng tối,' },
  { startFrame: 4842, endFrame: 4888, en: "I'll find you", vi: 'anh sẽ tìm thấy em' },
  { startFrame: 4888, endFrame: 4954, en: "You're not just someone I love", vi: 'Em không chỉ là một người anh yêu' },
  { startFrame: 4954, endFrame: 5016, en: "You're where I'm from now", vi: 'Em là nơi anh thuộc về từ nay' },

  // Final Chorus (vocals 2:48.0..3:11.6 -> frames 5040..5748)
  { startFrame: 5040, endFrame: 5118, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 5118, endFrame: 5174, en: 'Like a tide to the shore,', vi: 'Như thủy triều tìm bờ,' },
  { startFrame: 5174, endFrame: 5230, en: 'like a moon to the sea', vi: 'như trăng hướng về biển' },
  { startFrame: 5230, endFrame: 5286, en: 'When the night gets loud', vi: 'Khi màn đêm ồn ã' },
  { startFrame: 5286, endFrame: 5342, en: 'and the lights go low', vi: 'và ánh đèn dần tắt' },
  { startFrame: 5342, endFrame: 5426, en: "You're the only place I know", vi: 'Em là chốn bình yên duy nhất' },
  { startFrame: 5426, endFrame: 5516, en: 'Through the storms and the everyday', vi: 'Qua giông bão và những ngày thường' },
  { startFrame: 5516, endFrame: 5572, en: 'Every time I breathe your name,', vi: 'Mỗi lần anh gọi tên em,' },
  { startFrame: 5572, endFrame: 5626, en: 'stay close', vi: 'hãy ở gần bên anh' },
  { startFrame: 5626, endFrame: 5688, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },
  { startFrame: 5688, endFrame: 5748, en: 'Stay close to me', vi: 'Hãy ở gần bên anh' },

  // Outro (vocals 3:12.4..3:20.7 -> frames 5772..6020)
  { startFrame: 5772, endFrame: 5885, en: 'Close to me...', vi: 'Gần bên anh...' },
  { startFrame: 5895, endFrame: 6020, en: 'Mmm, stay close', vi: 'Mmm, hãy ở gần bên anh' },
];

const EN_FONT_SIZE = 34;
const VI_FONT_SIZE = Number((EN_FONT_SIZE * 0.9).toFixed(1)); // 30.6px (90% of English)

export const LyricSubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  const activeCue = LYRIC_CUES.find(
    (cue) => frame >= cue.startFrame && frame < cue.endFrame
  );
  if (!activeCue) {
    return null;
  }

  const dur = activeCue.endFrame - activeCue.startFrame;
  const localFrame = frame - activeCue.startFrame;
  const fadeDur = Math.min(4, Math.max(1, Math.floor(dur / 6)));
  const fadeOutStart = Math.max(fadeDur, dur - fadeDur);

  const opacity = interpolate(
    localFrame,
    [0, fadeDur, fadeOutStart, dur],
    [0, 1, 1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    }
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 42,
        left: 0,
        right: 0,
        zIndex: 60,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'center',
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: '78%',
          background: 'rgba(6, 10, 18, 0.56)',
          backdropFilter: 'blur(6px)',
          padding: '10px 28px',
          borderRadius: 12,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div
          style={{
            fontFamily:
              '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
            fontSize: EN_FONT_SIZE,
            fontWeight: 600,
            lineHeight: 1.28,
            letterSpacing: '0.015em',
            color: '#FDE047',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
          }}
        >
          {activeCue.en}
        </div>
        <div
          style={{
            fontFamily:
              '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
            fontSize: VI_FONT_SIZE,
            fontWeight: 400,
            lineHeight: 1.28,
            letterSpacing: '0.01em',
            color: '#CBD5E1',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
          }}
        >
          {activeCue.vi}
        </div>
      </div>
    </div>
  );
};
