import type { EmotionType, MouthShape } from '@pinla/character-kit/types';
import type { CharacterId } from '../../characters';

export interface MappedExpression {
  emotion: EmotionType;
  eyeLookX?: number;
  eyeLookY?: number;
  blinkOverride?: number;
  mouthOverride?: MouthShape;
  blushIntensity?: number;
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
    excited: { emotion: 'excited_emotional' },
    deflated: { emotion: 'wistful_sad' },
    lecturing: { emotion: 'smug' },
    'hyped fast': { emotion: 'excited_emotional' },
    proud: { emotion: 'happy_bright' },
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
    'flat bored': { emotion: 'tired_monday', blinkOverride: 0.38 },
  },
  minh: {
    proud_chanting: { emotion: 'radiant_happy', blushIntensity: 0.65 },
    'proud chanting': { emotion: 'radiant_happy', blushIntensity: 0.65 },
    amused: {
      emotion: 'happy_bright',
      blinkOverride: 0.45,
      mouthOverride: 'talk_a',
      blushIntensity: 0,
    },
    curious: { emotion: 'surprised' },
    neutral: { emotion: 'neutral' },
  },
  khai: {
    businesslike_approving: { emotion: 'smug' },
    'businesslike approving': { emotion: 'smug' },
    smug_neutral: { emotion: 'smug' },
    amused: { emotion: 'happy' },
  },
  // Same mood vocabulary as Khải in ep08.
  manh: {
    smug: { emotion: 'smug' },
    ecstatic: { emotion: 'happy' },
    triumphant: { emotion: 'happy' },
    forced_confident: { emotion: 'forced_confident' },
    caught: { emotion: 'caught' },
    forced_laugh: { emotion: 'forced_laugh' },
    embarrassed: { emotion: 'embarrassed' },
    panicked: { emotion: 'panicked' },
    angry: { emotion: 'angry' },
    defiant_desperate: { emotion: 'defiant_desperate' },
    speechless: { emotion: 'speechless' },
  },
  ong_sau: {
    grumpy: { emotion: 'angry' },
    'grumpy old man': { emotion: 'angry' },
    listening: { emotion: 'relaxed_closed' },
    disapproving: { emotion: 'tired_monday', blinkOverride: 1 },
    neutral: { emotion: 'cold_pro' },
  },
  bac_tai: {
    neutral_grumpy: { emotion: 'suspicious' },
    curious_hopeful: { emotion: 'happy' },
    'curious hopeful': { emotion: 'happy' },
    squint: { emotion: 'suspicious' },
    deadpan: { emotion: 'speechless' },
    'far fading': { emotion: 'suspicious' },
  },
  cuong: {
    mocking: { emotion: 'mocking' },
    cheeky: { emotion: 'cheeky' },
    'cheeky shout': { emotion: 'cheeky' },
    neutral_proud: { emotion: 'neutral_proud' },
  },
  phong: {
    dismissive: { emotion: 'dismissive' },
    ecstatic: { emotion: 'ecstatic' },
    provoking: { emotion: 'provoking' },
    smug_neutral: { emotion: 'smug_neutral' },
    'cheeky shout': { emotion: 'cheeky' },
  },
};

const FALLBACK_EXPRESSION: Record<CharacterId, MappedExpression> = {
  hung: { emotion: 'smug' },
  tuan: { emotion: 'angry' },
  luc: { emotion: 'sleepy_heavy' },
  chu_bay: { emotion: 'cold_pro' },
  minh: { emotion: 'neutral' },
  khai: { emotion: 'smug' },
  ong_sau: { emotion: 'cold_pro' },
  bac_tai: { emotion: 'suspicious' },
  cuong: { emotion: 'neutral_proud' },
  phong: { emotion: 'smug_neutral' },
  manh: { emotion: 'smug' },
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
