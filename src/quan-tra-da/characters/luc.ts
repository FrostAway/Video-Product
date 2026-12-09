import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  createCastComponent,
  type CharacterDefinition,
  outlineWidth,
} from './base';

/**
 * Lực "Lọ Mọ" — Bandwagon fan, Tuấn's sidekick.
 * Round, gentle face, sleepy eyes, always nodding.
 *
 * Tier 1 kit items applied:
 * - `layered_tee` layers `[#F2C94C, #3B7DD8, #D94B3D]` (outermost last)
 * - `pith_helmet` `#6B7A3C`, `hatTilt: 8`
 * - Shorts/bottom `#5C6B73`, brown slippers `#8A5A3B`
 */
export const signature: CharacterSignature = {
  color: '#3B7DD8',
  elements: [
    'Layered 3-color tees (#F2C94C, #3B7DD8, #D94B3D)',
    'Tilted olive pith helmet (#6B7A3C, 8°)',
  ],
  preservedOutfitParts: ['top', 'layeredTeeColors', 'headwear', 'hatColor', 'hatTilt'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'layered_tee',
  layeredTeeColors: ['#F2C94C', '#3B7DD8', '#D94B3D'],
  bottom: 'shorts',
  shorts: {
    style: 'athletic',
    length: 'knee',
    color: '#5C6B73',
  },
  footwear: 'slides',
  footwearConfig: {
    color: '#8A5A3B',
  },
  headwear: 'pith_helmet',
  hatColor: '#6B7A3C',
  hatTilt: 8,
  glasses: null,
  scarf: null,
  colors: {
    shirt: '#D94B3D',
    trim: '#F2C94C',
    accent: '#6B7A3C',
    pants: '#5C6B73',
    shoes: '#8A5A3B',
  },
};

export const lucOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type LucOutfitVariant = keyof typeof lucOutfits;

export const lucDefinition: CharacterDefinition = {
  id: 'luc',
  displayName: 'Lực "Lọ Mọ"',
  nickname: 'Lọ Mọ',
  role: 'Fan phong trào — đàn em Tuấn, mắt lim dim, gật đầu là chính',
  signature,
  defaultOutfit,
  defaultEmotion: 'sleepy',
  defaultPose: 'idle',
  baseAppearance: {
    strokeWidth: outlineWidth,
    strokeColor: '#23201E',
    colors: {
      skin: '#E8C3A4',
      skinShadow: '#CFA684',
      hair: '#25211E',
      hairHighlight: '#463F3A',
      eyeColor: '#2A221D',
      shirt: '#D94B3D',
      trim: '#F2C94C',
      accent: '#6B7A3C',
      pants: '#5C6B73',
      shoes: '#8A5A3B',
    },
    proportions: {
      headRadius: 58,
      torsoHeight: 126,
      shoulderWidth: 92,
      armLength: 122,
      legLength: 148,
    },
    styles: {
      headShape: 'round',
      hairStyle: 'messy_bedhead',
      beardStyle: 'none',
      outfitStyle: 'layered_tee',
      layeredTeeColors: ['#F2C94C', '#3B7DD8', '#D94B3D'],
      bottomStyle: 'shorts',
      shorts: {
        style: 'athletic',
        length: 'knee',
        color: '#5C6B73',
      },
      footwearStyle: 'slides',
      footwear: {
        color: '#8A5A3B',
      },
    },
    accessories: {
      hat: 'pith_helmet',
      hatColor: '#6B7A3C',
      hatTilt: 8,
    },
  },
};

export const Luc = createCastComponent<LucOutfitVariant>(
  lucDefinition,
  lucOutfits
);
