import { createCastComponent, type CharacterDefinition } from '../../../characters/base';
import { liverpoolCoachingOutfit, neutralCoachingOutfit } from '../../outfits/coaching';

export const andoniIraolaDefinition: CharacterDefinition = {
  id: 'andoni_iraola',
  displayName: 'Andoni Iraola',
  nickname: 'Andoni',
  role: 'Huấn luyện viên',
  signature: {
    color: '#292522',
    elements: ['Mặt trái xoan', 'Tóc nâu sẫm rẽ ngôi'],
    preservedOutfitParts: [],
  },
  baseAppearance: {
    strokeColor: '#1E1A18',
    strokeWidth: 4,
    colors: {
      ...neutralCoachingOutfit.colors,
      skin: '#D9B092',
      skinShadow: '#BE9378',
      hair: '#292522',
      hairShadow: '#1D1917',
      hairHighlight: '#49403A',
      beard: '#9D826D',
      eyeColor: '#4E3A2B',
    },
    proportions: {
      headRadius: 56,
      torsoHeight: 136,
      shoulderWidth: 85,
      armLength: 133,
      legLength: 162,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'side_part',
      beardStyle: 'none',
      ageLines: 0.12,
    },
    accessories: {},
  },
  defaultOutfit: liverpoolCoachingOutfit,
  defaultEmotion: 'neutral',
  defaultPose: 'idle',
};

export const AndoniIraola = createCastComponent(andoniIraolaDefinition, {
  default: liverpoolCoachingOutfit,
  neutral: neutralCoachingOutfit,
});
