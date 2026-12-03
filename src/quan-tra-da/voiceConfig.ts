import type { SpeakerId } from './shared/types';

/**
 * ElevenLabs model for "Quán Trà Đá": `eleven_v4` (multilingual, Vietnamese Northern accent).
 * Override via `ELEVENLABS_MODEL_ID` env var if needed.
 */
export const ELEVENLABS_MODEL_ID =
  process.env.ELEVENLABS_MODEL_ID || 'eleven_v4';

export interface ElevenLabsVoiceSettings {
  stability: number;
  similarity_boost: number;
  style: number;
  use_speaker_boost: boolean;
}

export interface QuanTraDaVoiceProfile {
  speakerId: SpeakerId;
  /** ElevenLabs voice ID (Northern Vietnamese voices from ElevenLabs library). */
  voiceId: string;
  /** ElevenLabs voice display name. */
  voiceName: string;
  /** Vietnamese display name for subtitles & logs. */
  voiceLabel: string;
  /** Model override per speaker if needed; defaults to `ELEVENLABS_MODEL_ID`. */
  modelId?: string;
  stability: number;
  similarityBoost: number;
  style: number;
  useSpeakerBoost: boolean;
  /** Voice-direction note in English. */
  directionNote: string;
}

/**
 * Voice cast for "Quán Trà Đá" (Northern Vietnamese accent for all speakers).
 * Keyed by `SpeakerId` so adding a new character/offscreen speaker requires a voice entry here.
 */
export const QUAN_TRA_DA_VOICES: Record<SpeakerId, QuanTraDaVoiceProfile> = {
  hung: {
    speakerId: 'hung',
    voiceId: 'wPgxFwKcmada0fdCo6vh',
    voiceName: 'Tra Bo - Chill',
    voiceLabel: 'Hùng "Pháo"',
    stability: 0.52,
    similarityBoost: 0.78,
    style: 0.3,
    useSpeakerBoost: true,
    directionNote:
      'Male, mid-30s, Northern Vietnamese, confident, lazy and smug delivery.',
  },
  tuan: {
    speakerId: 'tuan',
    voiceId: 'WYdz7LBdwIso2xqRNUCr',
    voiceName: 'Hiep - Warm Storyteller',
    voiceLabel: 'Tuấn "Xỉa"',
    stability: 0.36,
    similarityBoost: 0.78,
    style: 0.48,
    useSpeakerBoost: true,
    directionNote:
      'Male, late 20s, Northern Vietnamese, fast, sarcastic, pitch rises when worked up.',
  },
  luc: {
    speakerId: 'luc',
    voiceId: '1hnuv14srL5mY1wpKVVZ',
    voiceName: 'Trung Hieu - Honest & friendly',
    voiceLabel: 'Lực "Lọ Mọ"',
    stability: 0.7,
    similarityBoost: 0.76,
    style: 0.14,
    useSpeakerBoost: true,
    directionNote:
      'Male, late 20s, Northern Vietnamese, slow, sleepy, flat "yes-man" tone.',
  },
  chu_bay: {
    speakerId: 'chu_bay',
    voiceId: 'JIw0J1t1tVtpqNoepZ8C',
    voiceName: 'Vu NgocHa - Deep Northern',
    voiceLabel: 'Chú Bảy',
    stability: 0.74,
    similarityBoost: 0.8,
    style: 0.12,
    useSpeakerBoost: true,
    directionNote:
      'Male, ~60, Northern Vietnamese, tired, dry, deadpan.',
  },
  tong_dai: {
    speakerId: 'tong_dai',
    voiceId: 'zwB61aWIjhEvaXX7RPAC',
    voiceName: 'Vy - Modern News & Tech Host',
    voiceLabel: 'Tổng đài',
    stability: 0.86,
    similarityBoost: 0.82,
    style: 0.05,
    useSpeakerBoost: true,
    directionNote:
      'Female, Northern Vietnamese, polite, clear, slightly robotic telecom operator voice (phone-line filter applied later in mix).',
  },
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * Adjusts ElevenLabs voice settings subtly from the English `mood` hint on each DialogueBeat.
 */
export function getVoiceSettingsForMood(
  profile: QuanTraDaVoiceProfile,
  mood?: string
): ElevenLabsVoiceSettings {
  const m = (mood ?? '').toLowerCase();
  let stabilityDelta = 0;
  let styleDelta = 0;

  if (/(angry|outraged|dramatic|loud|triumphant|provoking|eager)/.test(m)) {
    stabilityDelta = -0.12;
    styleDelta = 0.2;
  } else if (/(smug|mocking|philosophical|curious|proud)/.test(m)) {
    stabilityDelta = -0.04;
    styleDelta = 0.1;
  } else if (/(whisper|secretive|nervous|hesitant|confused)/.test(m)) {
    stabilityDelta = -0.06;
    styleDelta = 0.06;
  } else if (/(deadpan|tired|flat|robotic|cold|weary|speechless)/.test(m)) {
    stabilityDelta = 0.08;
    styleDelta = -0.08;
  }

  return {
    stability: clamp01(profile.stability + stabilityDelta),
    similarity_boost: clamp01(profile.similarityBoost),
    style: clamp01(profile.style + styleDelta),
    use_speaker_boost: profile.useSpeakerBoost,
  };
}
