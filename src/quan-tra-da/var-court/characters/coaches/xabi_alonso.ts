import { createCastComponent, type CharacterDefinition } from '../../../characters/base';
import { chelseaCoachingOutfit, neutralCoachingOutfit } from '../../outfits/coaching';

export const xabiAlonsoDefinition: CharacterDefinition = {
  id: 'xabi_alonso',
  displayName: 'Xabi Alonso',
  nickname: 'Xabi',
  role: 'Huấn luyện viên',
  signature: {
    color: '#493A30',
    elements: ['Hàm vuông', 'Tóc nâu chải gọn', 'Râu lún phún nâu'],
    preservedOutfitParts: [],
  },
  baseAppearance: {
    strokeColor: '#1E1A18',
    strokeWidth: 4,
    colors: {
      ...neutralCoachingOutfit.colors,
      skin: '#D5AA8C',
      skinShadow: '#B98B70',
      hair: '#493A30',
      hairShadow: '#342922',
      hairHighlight: '#615044',
      beard: '#8A6A55',
      eyeColor: '#594535',
    },
    proportions: {
      headRadius: 56,
      torsoHeight: 140,
      shoulderWidth: 87,
      armLength: 134,
      legLength: 164,
      belly: 0,
    },
    styles: {
      headShape: 'square_jaw',
      hairStyle: 'slick_back_executive',
      beardStyle: 'stubble',
      ageLines: 0.27,
    },
    accessories: {},
  },
  defaultOutfit: chelseaCoachingOutfit,
  defaultEmotion: 'neutral',
  defaultPose: 'idle',
};

export const XabiAlonso = createCastComponent(xabiAlonsoDefinition, {
  default: chelseaCoachingOutfit,
  neutral: neutralCoachingOutfit,
});
