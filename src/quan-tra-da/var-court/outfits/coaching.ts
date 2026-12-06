import type { OutfitSpec } from '../../shared/types';

export const chelseaCoachingOutfit: OutfitSpec = {
  top: 'windbreaker',
  bottom: 'pants',
  footwear: 'shoes',
  colors: {
    coatColor: '#202938',
    shirt: '#292E38',
    pants: '#20252F',
    shoes: '#E5E5E5',
  },
  windbreaker: { fadedColor: '#2459D3', zip: 0.88 },
};

export const liverpoolCoachingOutfit: OutfitSpec = {
  top: 'windbreaker',
  bottom: 'pants',
  footwear: 'shoes',
  colors: {
    coatColor: '#26272B',
    shirt: '#343438',
    pants: '#242428',
    shoes: '#36383D',
  },
  windbreaker: { fadedColor: '#C8102E', zip: 0.88 },
};

export const neutralCoachingOutfit = {
  top: 'tshirt',
  bottom: 'pants',
  footwear: 'shoes',
  colors: {
    shirt: '#72787D',
    pants: '#3B4044',
    shoes: '#4E5459',
  },
} satisfies OutfitSpec;
