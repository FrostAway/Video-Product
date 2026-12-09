import type { CharacterSignature, OutfitSpec } from '../shared/types';
import { createCastComponent, type CharacterDefinition, outlineWidth } from './base';

/**
 * Minh — Liverpool fan, tall lean energetic football chanter.
 * Proportions vs kit standard: height 108%, shoulders 88%, legs 114%, belly 0.
 */
const signature: CharacterSignature = {
  color: '#E0202E',
  elements: [
    'Bright red tee (#E0202E) with long-neck bird print',
    'Plain red knit scarf (#D11F2B) with white fringe',
    'Red track pants (#B51C27) with single white outer stripe',
    'White sneakers (#F4F4F4)',
  ],
  preservedOutfitParts: ['colors', 'scarf', 'trackPants'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'tshirt',
  bottom: 'track_pants',
  trackPants: {
    color: '#B51C27',
    stripeColor: '#FFFFFF',
    stripeCount: 1,
  },
  footwear: 'shoes',
  headwear: null,
  glasses: null,
  scarf: 'scarf_knit',
  scarfStripes: null,
  accessories: {
    scarfMode: 'neck',
    scarfFringeColor: '#FFFFFF',
  },
  colors: {
    shirt: '#E0202E',
    sleeve: '#E0202E',
    scarf: '#D11F2B',
    scarfShadow: '#9B141E',
    pants: '#B51C27',
    shoes: '#F4F4F4',
    accent: '#FFFFFF',
    trim: '#F7E9C8',
  },
};

export const minhOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type MinhOutfitVariant = keyof typeof minhOutfits;

export const minhDefinition: CharacterDefinition = {
  id: 'minh',
  displayName: 'Minh',
  nickname: 'Minh',
  role: 'Liverpool fan — energetic football chanter',
  signature,
  baseAppearance: {
    strokeWidth: outlineWidth,
    colors: {
      skin: '#EDBF97',
      hair: '#2B211C',
      shirt: '#E0202E',
      sleeve: '#E0202E',
      pants: '#B51C27',
      shoes: '#F4F4F4',
      accent: '#FFFFFF',
      trim: '#F7E9C8',
      scarf: '#D11F2B',
      scarfShadow: '#9B141E',
    },
    proportions: {
      headRadius: 51,
      torsoHeight: 146,
      shoulderWidth: 62,
      armLength: 148,
      legLength: 166,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'pompadour',
      beardStyle: 'none',
      outfitStyle: 'tshirt',
      bottomStyle: 'track_pants',
      footwearStyle: 'shoes',
    },
    accessories: {
      hat: null,
      glasses: null,
      scarf: 'scarf_knit',
      scarfMode: 'neck',
      scarfStripes: null,
      scarfFringeColor: '#FFFFFF',
    },
    strokeColor: '#1E1A18'
  },
  defaultOutfit,
  defaultEmotion: 'neutral',
  defaultPose: 'sit_low_stool',
};

export const Minh = createCastComponent<MinhOutfitVariant>(
  minhDefinition,
  minhOutfits
);
