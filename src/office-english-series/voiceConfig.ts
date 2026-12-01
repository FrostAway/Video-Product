import type { EmotionType } from '@pinla/character-kit/types';

export const ELEVENLABS_MODEL_ID =
  process.env.ELEVENLABS_MODEL_ID || 'eleven_v4';

export interface VoiceCastProfile {
  speakerId: string;
  voiceId: string;
  voiceName: string;
  stability: number;
  similarityBoost: number;
  style: number;
  useSpeakerBoost: boolean;
  notes?: string;
}

/**
 * Locked ElevenLabs voice cast for Office English Series (Episode 4+).
 * Uses model `eleven_v4` by default.
 */
export const OFFICE_ENGLISH_VOICE_CAST: Record<string, VoiceCastProfile> = {
  leo: {
    speakerId: 'leo',
    voiceId: 'Dslrhjl3ZpzrctukrQSN',
    voiceName: 'Hey Its Brad',
    stability: 0.45,
    similarityBoost: 0.78,
    style: 0.35,
    useSpeakerBoost: true,
    notes: 'Confident, casual, expressive young-to-mid American male.',
  },
  brad: {
    speakerId: 'brad',
    voiceId: 'TX3LPaxmHKxFdv7VOQHJ',
    voiceName: 'Liam',
    stability: 0.48,
    similarityBoost: 0.78,
    style: 0.3,
    useSpeakerBoost: true,
    notes: 'Energetic, punchy American male suited for Shorts.',
  },
  kevin: {
    speakerId: 'kevin',
    voiceId: 'bIHbv24MWmeRgasZH58o',
    voiceName: 'Will',
    stability: 0.44,
    similarityBoost: 0.78,
    style: 0.35,
    useSpeakerBoost: true,
    notes: 'Young American male, relaxed/groggy designer vibe with strong comedic panic range.',
  },
  victoria: {
    speakerId: 'victoria',
    voiceId: 'EXAVITQu4vr4xnSDxMaL',
    voiceName: 'Sarah',
    stability: 0.58,
    similarityBoost: 0.8,
    style: 0.25,
    useSpeakerBoost: true,
    notes: 'Mature, confident, authoritative female executive.',
  },
  maya: {
    speakerId: 'maya',
    voiceId: 'zGjIP4SZlMnY9m93k97r',
    voiceName: 'Hope',
    stability: 0.45,
    similarityBoost: 0.78,
    style: 0.35,
    useSpeakerBoost: true,
    notes: 'Clear, relatable, expressive young American female.',
  },
  richard: {
    speakerId: 'richard',
    voiceId: 'DMyrgzQFny3JI1Y1paM5',
    voiceName: 'Donovan',
    stability: 0.6,
    similarityBoost: 0.82,
    style: 0.2,
    useSpeakerBoost: true,
    notes: 'Articulate, strong, deep male executive authority.',
  },
  narrator: {
    speakerId: 'narrator',
    voiceId: 'JBFqnCBsd6RMkjVDRZzb',
    voiceName: 'George',
    stability: 0.55,
    similarityBoost: 0.8,
    style: 0.25,
    useSpeakerBoost: true,
    notes: 'Warm, captivating British storyteller contrasting US cast.',
  },
};

export interface ElevenLabsVoiceSettings {
  stability: number;
  similarity_boost: number;
  style: number;
  use_speaker_boost: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Adjusts ElevenLabs voice settings dynamically based on DialogueBeat mood
 * so emotional beats (panicked, angry, smug, deadpan) sound natural.
 */
export function getVoiceSettingsForMood(
  profile: VoiceCastProfile,
  mood?: EmotionType
): ElevenLabsVoiceSettings {
  let stabilityDelta = 0;
  let styleDelta = 0;

  switch (mood) {
    case 'panicked':
    case 'angry':
    case 'surprised':
      stabilityDelta = -0.12;
      styleDelta = 0.22;
      break;
    case 'happy':
    case 'smug':
      stabilityDelta = -0.05;
      styleDelta = 0.12;
      break;
    case 'cold_pro':
    case 'suspicious':
      stabilityDelta = 0.1;
      styleDelta = -0.1;
      break;
    default:
      break;
  }

  return {
    stability: clamp01(profile.stability + stabilityDelta),
    similarity_boost: clamp01(profile.similarityBoost),
    style: clamp01(profile.style + styleDelta),
    use_speaker_boost: profile.useSpeakerBoost,
  };
}
