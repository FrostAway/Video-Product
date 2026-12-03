import type { EmotionType } from '@pinla/character-kit/types';
import type { CharacterId } from '../../characters';

export interface MappedExpression {
  emotion: EmotionType;
  eyeLookX?: number;
  eyeLookY?: number;
  blinkOverride?: number;
  showSweatDrop?: boolean;
}

/**
 * Per-character mood -> `@pinla/character-kit` `EmotionType` (+ gaze/blink params) map.
 * Covers all Episode 1 Scene 1 moods plus the full Episode 1 script vocabulary.
 */
export const CHARACTER_EXPRESSION_MAP: Record<
  CharacterId,
  Record<string, MappedExpression>
> = {
  tuan: {
    angry: { emotion: 'angry' },
    'outraged mocking': { emotion: 'angry' },
    dramatic: { emotion: 'excited_emotional' },
    'mocking triumphant': { emotion: 'smug' },
    mocking: { emotion: 'laugh' },
    confused: { emotion: 'surprised' },
    hesitant: { emotion: 'awkward_sweat', showSweatDrop: true },
    provoking: { emotion: 'wink_smug' },
    'speechless then mocking': { emotion: 'speechless' },
    curious: { emotion: 'surprised' },
    surprised: { emotion: 'surprised' },
    startled: { emotion: 'surprised' },
    glare: { emotion: 'suspicious', eyeLookX: -0.75, eyeLookY: -0.22 },
    speechless: { emotion: 'speechless', showSweatDrop: true },
  },
  luc: {
    'sleepy agreeing': { emotion: 'sleepy_heavy', blinkOverride: 0.28 },
    'flat agreeing': { emotion: 'sleepy_heavy', blinkOverride: 0.25 },
    earnest: { emotion: 'happy_bright' },
    innocent: { emotion: 'gentle_patient' },
    eager: { emotion: 'excited_gossip' },
    surprised: { emotion: 'surprised' },
    startled: { emotion: 'surprised' },
    nervous: { emotion: 'awkward_sweat', showSweatDrop: true },
    whisper: { emotion: 'suspicious' },
    'innocent awed': { emotion: 'surprised' },
    speechless: { emotion: 'speechless', showSweatDrop: true },
  },
  chu_bay: {
    'deadpan tired': { emotion: 'tired_monday', eyeLookY: 0.45 },
    deadpan: { emotion: 'cold_pro' },
    'proud deadpan': { emotion: 'smug' },
    speechless: { emotion: 'speechless', showSweatDrop: true },
  },
  hung: {
    smug: { emotion: 'smug' },
    'smug calm': { emotion: 'smug', blinkOverride: 0.32 },
    'philosophical calm': { emotion: 'cold_pro' },
    'matter-of-fact': { emotion: 'smug' },
    'loud triumphant': { emotion: 'laugh' },
    'weary self-important': { emotion: 'tired_monday' },
    'awkward annoyed': { emotion: 'suspicious', blinkOverride: 0.12 },
    'cold counterattack': { emotion: 'cold_pro' },
    curious: { emotion: 'suspicious' },
    surprised: { emotion: 'surprised' },
    'secretive whisper': { emotion: 'suspicious' },
    speechless: { emotion: 'speechless', showSweatDrop: true },
  },
};

const FALLBACK_EXPRESSION: Record<CharacterId, MappedExpression> = {
  hung: { emotion: 'smug' },
  tuan: { emotion: 'angry' },
  luc: { emotion: 'sleepy_heavy' },
  chu_bay: { emotion: 'cold_pro' },
};

/**
 * Resolves a character's mood string to the nearest kit `EmotionType` and optional
 * eye-gaze / blink / sweat-drop parameters.
 */
export function resolveCharacterMood(
  characterId: CharacterId,
  mood: string | undefined
): MappedExpression {
  if (!mood) return FALLBACK_EXPRESSION[characterId];
  const key = mood.trim().toLowerCase();
  const table = CHARACTER_EXPRESSION_MAP[characterId];
  if (key in table) {
    return table[key];
  }
  return FALLBACK_EXPRESSION[characterId];
}
