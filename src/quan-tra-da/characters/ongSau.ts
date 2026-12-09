import type { CharacterSignature, OutfitSpec } from '../shared/types';
import { createCastComponent, type CharacterDefinition, outlineWidth } from './base';

/**
 * Ông Sáu — Sông Lam Nghệ An fan, elderly gruff regular.
 * Proportions vs kit standard: height 88%, shoulders 84%, legs 95%, belly 0, ageLines 0.7.
 */
const signature: CharacterSignature = {
  color: '#E8C547',
  elements: [
    'Dark green pith helmet (#5E6B3A) with red star badge',
    'White short pointed goatee (#E6E6E6, no mustache) & age lines (0.7)',
    'Yellow short-sleeve shirt (#E8C547) under faded pale-yellow open windbreaker (#E6D38A)',
    'Bamboo cane in CHAR-LEFT hand, old radio on thighs, điếu cày beside stool',
  ],
  preservedOutfitParts: ['colors', 'headwear', 'hatColor', 'hatBadge'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'open_jacket',
  openInnerTop: 'tshirt',
  bottom: 'pants',
  footwear: 'honeycomb_sandals',
  footwearConfig: {
    color: '#7A5230',
    strapColor: '#5A3A1E',
  },
  headwear: 'pith_helmet',
  hatColor: '#5E6B3A',
  hatTilt: 0,
  hatBadge: {
    bgColor: '#C0392B',
    star: true,
    starColor: '#F2C94C',
  },
  glasses: null,
  scarf: null,
  colors: {
    shirt: '#E6D38A',
    sleeve: '#E6D38A',
    trim: '#E8C547',
    pants: '#6A6A6A',
    shoes: '#7A5230',
    accent: '#4A5530',
  },
};

export const ongSauOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type OngSauOutfitVariant = keyof typeof ongSauOutfits;

export const ongSauDefinition: CharacterDefinition = {
  id: 'ong_sau',
  displayName: 'Ông Sáu',
  nickname: 'Ông Sáu',
  role: 'Sông Lam Nghệ An fan — gruff elderly regular',
  signature,
  baseAppearance: {
    strokeWidth: outlineWidth,
    colors: {
      skin: '#C68A5C',
      hair: '#D9D9D9',
      shirt: '#E6D38A',
      sleeve: '#E6D38A',
      trim: '#E8C547',
      pants: '#6A6A6A',
      shoes: '#7A5230',
      accent: '#4A5530',
    },
    proportions: {
      headRadius: 49,
      torsoHeight: 122,
      shoulderWidth: 59,
      armLength: 124,
      legLength: 138,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'short_spiky',
      beardStyle: 'goatee',
      goateeLength: 0.8,
      goateeMustache: false,
      ageLines: 0.7,
      outfitStyle: 'open_jacket',
      openInnerTop: 'tshirt',
      bottomStyle: 'pants',
      footwearStyle: 'honeycomb_sandals',
    },
    accessories: {
      hat: 'pith_helmet',
      hatColor: '#5E6B3A',
      hatTilt: 0,
      hatBadge: {
        bgColor: '#C0392B',
        star: true,
        starColor: '#F2C94C',
      },
      glasses: null,
      scarf: null,
    },
    strokeColor: '#1E1A18'
  },
  defaultOutfit,
  defaultEmotion: 'cold_pro',
  defaultPose: 'sit_low_stool',
};

export const OngSau = createCastComponent<OngSauOutfitVariant>(
  ongSauDefinition,
  ongSauOutfits
);
