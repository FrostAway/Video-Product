import React from 'react';
import { NEUTRAL_MOUTH } from '@pinla/character-kit/lipsync';
import type { CastComponentProps } from '../../characters/base';
import type { OutfitSpec } from '../../shared/types';

const blue = '#234D9B';
const red = '#C52D3D';
const cream = '#F0E5CA';

/** Original side-facing lion silhouette for the episode shirt. */
export const LionPrint: React.FC = () => (
  <g fill={cream}>
    <path d="M -21 12 Q -26 3 -20 -5 Q -29 -5 -34 -12 Q -41 -20 -32 -26 Q -24 -30 -22 -21
      Q -30 -24 -30 -17 Q -27 -10 -17 -11 Q -6 -17 3 -9 L 9 -14 L 5 -21 L 10 -28 L 17 -28
      L 21 -24 L 29 -24 L 30 -19 L 36 -16 L 29 -10 L 23 -11 L 26 -7 L 20 -3 L 15 -5
      L 12 3 L 19 10 L 32 5 L 36 10 L 21 18 L 14 16 L 6 10 L 0 14 L 7 24 L 5 32
      L -8 32 L -9 27 L -1 26 L -11 17 L -17 18 L -17 27 L -25 32 L -35 30 L -33 25
      L -25 23 Z" />
    <path d="M 14 -18 Q 18 -20 20 -17 L 17 -15 Z M 11 -11 L 15 -8 L 13 -5 L 9 -9 Z" fill={blue} />
  </g>
);

export const luc_ep05_outfit: OutfitSpec = {
  top: 'layered_tee',
  layeredTeeColors: ['#F2C94C', red, blue],
  colors: { shirt: blue },
  tshirtPrint: { component: <LionPrint />, scale: 0.83, wear: 0.04 },
};

type Expression = Pick<CastComponentProps, 'emotion' | 'headPitchOffset' | 'headTiltOffset' |
  'eyeLookX' | 'eyeLookY' | 'browAsymmetry' | 'mouthParams' | 'mouthOverride' | 'showSweatDrop'>;

export const expressions = {
  hung: {
    pretend_concerned: { emotion: 'worried_soft', browAsymmetry: 3 },
    deadpan: { emotion: 'cold_pro', mouthParams: NEUTRAL_MOUTH },
    smug: { emotion: 'smug' },
    professional_helpful: { emotion: 'soft_smile', headPitchOffset: 2 },
    idea_realization: { emotion: 'surprised', headPitchOffset: -4 },
  },
  minh: {
    dejected: { emotion: 'sad', eyeLookY: 0.38 },
    confused: { emotion: 'worried_soft', browAsymmetry: 6 },
    defensive: { emotion: 'suspicious', headPitchOffset: -3 },
    angry: { emotion: 'angry', mouthOverride: 'talk_a' },
    restrained_frustration: { emotion: 'gritted_defiant', mouthParams: NEUTRAL_MOUTH },
    speechless: { emotion: 'surprised', mouthParams: NEUTRAL_MOUTH },
    cay: { emotion: 'cay', mouthParams: NEUTRAL_MOUTH },
    flustered: { emotion: 'awkward_sweat', showSweatDrop: true },
  },
  tuan: {
    holding_back_laughter: { emotion: 'smug', mouthParams: { ...NEUTRAL_MOUTH, press: 0.7 } },
    mocking_confusion: { emotion: 'surprised', browAsymmetry: 7, headTiltOffset: -6 },
    curious: { emotion: 'gentle_patient', headTiltOffset: 4 },
    laughing: { emotion: 'laugh' },
  },
  luc: {
    sleepy: { emotion: 'sleepy_heavy' },
    innocent_helpful: { emotion: 'soft_smile', headPitchOffset: 2 },
    curious: { emotion: 'gentle_patient', headTiltOffset: 4 },
    sudden_realization: { emotion: 'surprised', headPitchOffset: -4 },
    startled: { emotion: 'surprised', headPitchOffset: -5 },
  },
  chu_bay: {
    neutral: { emotion: 'neutral' },
    deadpan: { emotion: 'cold_pro', mouthParams: NEUTRAL_MOUTH },
    calling_out: { emotion: 'angry', mouthOverride: 'talk_a' },
    look_over_glasses: { emotion: 'suspicious', headPitchOffset: 8, eyeLookY: -0.45 },
  },
} as const satisfies Record<string, Record<string, Expression>>;
