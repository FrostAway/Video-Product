import { NEUTRAL_MOUTH } from '@pinla/character-kit/lipsync';
import type { CastComponentProps } from '../../characters/base';

type Expression = Pick<
  CastComponentProps,
  | 'emotion'
  | 'headPitchOffset'
  | 'headTiltOffset'
  | 'eyeLookX'
  | 'eyeLookY'
  | 'browAsymmetry'
  | 'mouthParams'
  | 'mouthOverride'
  | 'showSweatDrop'
  | 'blinkOverride'
>;

/**
 * Scene 1 expression vocabulary for Episode 06 — "Tình bạn".
 * Built strictly on `@pinla/character-kit` approved EmotionType presets.
 */
export const ep06Expressions = {
  tuan: {
    running_joy: {
      emotion: 'radiant_happy',
      headPitchOffset: -4,
      eyeLookX: -0.45,
      eyeLookY: 0.05,
    },
    overwhelmed_arrival: {
      emotion: 'overwhelmed_joy',
      headPitchOffset: -3,
      eyeLookX: -0.5,
      eyeLookY: 0.08,
    },
    breathless_weight: {
      emotion: 'choked_up',
      headPitchOffset: 5,
      eyeLookX: -0.35,
      eyeLookY: 0.12,
    },
    building_joy: {
      emotion: 'excited_emotional',
      headPitchOffset: -2,
      eyeLookX: -0.25,
      eyeLookY: -0.08,
    },
    championship_triumph: {
      emotion: 'laugh_through_tears',
      headPitchOffset: -11,
      eyeLookX: 0,
      eyeLookY: -0.35,
    },
    cheerful_order: {
      emotion: 'happy_bright',
      headPitchOffset: -4,
      eyeLookX: 0.35,
      eyeLookY: -0.28,
    },
    reflective_sad: {
      emotion: 'wistful_sad',
      headPitchOffset: 5,
      eyeLookX: -0.32,
      eyeLookY: 0.14,
    },
    match1_hopeful: {
      emotion: 'happy_bright',
      headPitchOffset: -3,
      eyeLookX: -0.62,
      eyeLookY: -0.04,
    },
    match1_brief_dip: {
      emotion: 'worried_soft',
      headPitchOffset: 4,
      eyeLookX: -0.58,
      eyeLookY: 0.08,
    },
    match5_exhausted: {
      emotion: 'tired_monday',
      headPitchOffset: 7,
      eyeLookX: -0.55,
      eyeLookY: 0.18,
      blinkOverride: 0.28,
    },
    match5_stressed: {
      emotion: 'stressed',
      headPitchOffset: 9,
      eyeLookX: -0.5,
      eyeLookY: 0.22,
      showSweatDrop: true,
    },
    match11_hollow: {
      emotion: 'speechless',
      headPitchOffset: 11,
      eyeLookX: -0.52,
      eyeLookY: 0.08,
      blinkOverride: 0.36,
    },
    horn_setup_worn: {
      emotion: 'tired_monday',
      headPitchOffset: 4,
      eyeLookX: -0.45,
      eyeLookY: 0.1,
    },
    horn_shock: {
      emotion: 'panicked',
      headPitchOffset: -8,
      eyeLookX: -0.2,
      eyeLookY: -0.15,
      showSweatDrop: true,
    },
    awkward_freeze: {
      emotion: 'awkward_sweat',
      headPitchOffset: 2,
      eyeLookX: -0.42,
      eyeLookY: 0.08,
      showSweatDrop: true,
      mouthParams: NEUTRAL_MOUTH,
    },
    vulnerable_recovering: {
      emotion: 'wistful_sad',
      headPitchOffset: 6,
      eyeLookX: -0.35,
      eyeLookY: 0.16,
      mouthParams: NEUTRAL_MOUTH,
    },
    moved_surprise: {
      emotion: 'worried_soft',
      headPitchOffset: 1,
      eyeLookX: -0.45,
      eyeLookY: 0.02,
      mouthParams: NEUTRAL_MOUTH,
    },
    deeply_choked_up: {
      emotion: 'choked_up',
      headPitchOffset: 3,
      eyeLookX: -0.42,
      eyeLookY: 0.04,
    },
    grateful_tears: {
      emotion: 'laugh_through_tears',
      headPitchOffset: -2,
      eyeLookX: -0.4,
      eyeLookY: -0.02,
    },
    happy_farewell: {
      emotion: 'radiant_happy',
      headPitchOffset: -3,
      eyeLookX: -0.3,
      eyeLookY: -0.04,
      mouthParams: NEUTRAL_MOUTH,
    },
  },
  minh: {
    chill_idle: {
      emotion: 'smug',
      eyeLookX: 0.25,
      eyeLookY: 0.05,
      mouthParams: NEUTRAL_MOUTH,
    },
    startled_arrival: {
      emotion: 'surprised',
      headPitchOffset: -4,
      eyeLookX: 0.65,
      eyeLookY: -0.05,
      mouthParams: NEUTRAL_MOUTH,
    },
    amused_watching: {
      emotion: 'soft_smile',
      eyeLookX: 0.55,
      eyeLookY: -0.1,
      mouthParams: NEUTRAL_MOUTH,
    },
    inviting_warm: {
      emotion: 'soft_smile',
      headPitchOffset: -2,
      eyeLookX: 0.55,
      eyeLookY: -0.05,
    },
    attentive_listening: {
      emotion: 'gentle_patient',
      headPitchOffset: 2,
      eyeLookX: 0.58,
      eyeLookY: 0.04,
      mouthParams: NEUTRAL_MOUTH,
    },
    concerned_startled: {
      emotion: 'surprised',
      headPitchOffset: -4,
      eyeLookX: 0.62,
      eyeLookY: 0,
      mouthParams: NEUTRAL_MOUTH,
    },
    concerned_sympathetic: {
      emotion: 'worried_soft',
      headPitchOffset: 3,
      eyeLookX: 0.58,
      eyeLookY: 0.06,
      mouthParams: NEUTRAL_MOUTH,
    },
    sincere_comfort: {
      emotion: 'gentle_patient',
      headPitchOffset: 2,
      eyeLookX: 0.58,
      eyeLookY: 0.02,
    },
    sincere_conviction: {
      emotion: 'soft_smile',
      headPitchOffset: -2,
      eyeLookX: 0.6,
      eyeLookY: -0.02,
    },
    warm_farewell: {
      emotion: 'happy_bright',
      headPitchOffset: -2,
      eyeLookX: 0.62,
      eyeLookY: -0.04,
      mouthParams: NEUTRAL_MOUTH,
    },
    relief_sigh: {
      emotion: 'relieved_exhale',
      headPitchOffset: -8,
      eyeLookX: 0.15,
      eyeLookY: -0.25,
      mouthParams: { ...NEUTRAL_MOUTH, open: 0.32, round: 0.52 },
    },
    deadpan_serious: {
      emotion: 'cold_pro',
      headPitchOffset: 1,
      eyeLookX: 0.45,
      eyeLookY: 0.02,
    },
    satisfied_shopper: {
      emotion: 'soft_smile',
      headPitchOffset: -2,
      eyeLookX: 0.25,
      eyeLookY: 0,
      mouthParams: NEUTRAL_MOUTH,
    },
  },
  luc: {
    sleepy_idle: {
      emotion: 'sleepy_heavy',
      eyeLookX: 0.15,
      eyeLookY: 0.1,
      mouthParams: NEUTRAL_MOUTH,
    },
    startled_arrival: {
      emotion: 'surprised',
      headPitchOffset: -3,
      eyeLookX: 0.55,
      eyeLookY: 0,
      mouthParams: NEUTRAL_MOUTH,
    },
    curious_watching: {
      emotion: 'gentle_patient',
      eyeLookX: 0.48,
      eyeLookY: -0.08,
      mouthParams: NEUTRAL_MOUTH,
    },
    attentive_listening: {
      emotion: 'gentle_patient',
      headPitchOffset: 2,
      eyeLookX: 0.46,
      eyeLookY: 0.06,
      mouthParams: NEUTRAL_MOUTH,
    },
    concerned_startled: {
      emotion: 'surprised',
      headPitchOffset: -3,
      eyeLookX: 0.5,
      eyeLookY: 0.18,
      mouthParams: NEUTRAL_MOUTH,
    },
    concerned_sympathetic: {
      emotion: 'worried_soft',
      headPitchOffset: 3,
      eyeLookX: 0.48,
      eyeLookY: 0.08,
      mouthParams: NEUTRAL_MOUTH,
    },
    warm_encouraging: {
      emotion: 'soft_smile',
      headPitchOffset: 1,
      eyeLookX: 0.5,
      eyeLookY: 0.04,
    },
    warm_farewell: {
      emotion: 'happy_bright',
      headPitchOffset: -2,
      eyeLookX: 0.54,
      eyeLookY: -0.02,
      mouthParams: NEUTRAL_MOUTH,
    },
    relief_sigh: {
      emotion: 'relieved_exhale',
      headPitchOffset: -7,
      eyeLookX: 0,
      eyeLookY: -0.22,
      mouthParams: { ...NEUTRAL_MOUTH, open: 0.3, round: 0.5 },
    },
    praying_concerned: {
      emotion: 'worried_soft',
      headPitchOffset: -6,
      eyeLookX: 0.05,
      eyeLookY: -0.38,
    },
    satisfied_shopper: {
      emotion: 'happy_bright',
      headPitchOffset: -1,
      eyeLookX: -0.15,
      eyeLookY: 0,
      mouthParams: NEUTRAL_MOUTH,
    },
  },
  chu_bay: {
    deadpan_idle: {
      emotion: 'cold_pro',
      mouthParams: NEUTRAL_MOUTH,
    },
    acknowledge_order: {
      emotion: 'neutral',
      headPitchOffset: 7,
      eyeLookX: 0.1,
      eyeLookY: 0.25,
      mouthParams: NEUTRAL_MOUTH,
    },
  },
} as const satisfies Record<string, Record<string, Expression>>;
