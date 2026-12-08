import React from 'react';
import {
  createCastComponent,
  type CharacterDefinition,
} from '../../characters/base';
import { RoosterBallPrint } from '../prints/RoosterBallPrint';
import type { CharacterSignature, OutfitSpec } from '../types';

/**
 * Cường — Recurring character (Spurs fan).
 * Thin, chest out, chin slightly up, buck teeth, middle-part curtain hair,
 * white tee with navy rooster-on-football print, navy shorts with pocket lining for `pocketsOut`.
 */
export const signature: CharacterSignature = {
  color: '#1B2A4A',
  elements: [
    'Middle-part curtain dark brown hair (#24201C)',
    'Buck teeth (K52)',
    'White tee (#F7F6F0) with navy rooster-on-ball print',
    'Navy shorts (#1B2A4A) + grey/navy slingback sandals',
  ],
  preservedOutfitParts: ['top', 'bottom', 'footwear', 'buckTeeth'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'tshirt',
  bottom: 'shorts',
  shorts: {
    style: 'plain',
    length: 'knee',
    color: '#1B2A4A',
  },
  liningColor: '#F2F2F2',
  buckTeeth: true,
  tshirtPrint: {
    component: React.createElement(RoosterBallPrint),
    scale: 1.0,
    offsetY: -4,
    wear: 0.1,
  },
  footwear: 'honeycomb_sandals',
  footwearConfig: {
    color: '#6E6E6E',
    strapColor: '#1B2A4A',
    soleColor: '#525252',
  },
  headwear: null,
  glasses: null,
  scarf: null,
  colors: {
    shirt: '#F7F6F0',
    sleeve: '#F7F6F0',
    trim: '#1B2A4A',
    pants: '#1B2A4A',
    shoes: '#6E6E6E',
    accent: '#EDEDED',
  },
};

export const cuongOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type CuongOutfitVariant = keyof typeof cuongOutfits;

export const cuongDefinition: CharacterDefinition = {
  id: 'cuong',
  displayName: 'Cường',
  nickname: 'Cường',
  role: 'Fan Spurs — gầy, nhanh miệng, hay cà khịa',
  signature,
  defaultOutfit,
  defaultEmotion: 'neutral_proud',
  defaultPose: 'idle',
  baseAppearance: {
    strokeWidth: 3.5,
    strokeColor: '#23201E',
    colors: {
      skin: '#E8B48A',
      skinShadow: '#CF9A70',
      hair: '#24201C',
      hairHighlight: '#423B35',
      eyeColor: '#24201C',
      shirt: '#F7F6F0',
      sleeve: '#F7F6F0',
      trim: '#1B2A4A',
      pants: '#1B2A4A',
      shoes: '#6E6E6E',
      accent: '#EDEDED',
    },
    // Proportions vs kit standard: height 98%, shoulders 84%, legs 106%, belly 0
    proportions: {
      headRadius: 55,
      torsoHeight: 124,
      shoulderWidth: 81,
      armLength: 125,
      legLength: 165,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'middle_part_curtain',
      beardStyle: 'none',
      outfitStyle: 'tshirt',
      bottomStyle: 'shorts',
      shorts: {
        style: 'plain',
        length: 'knee',
        color: '#1B2A4A',
      },
      liningColor: '#F2F2F2',
      buckTeeth: true,
      footwearStyle: 'honeycomb_sandals',
      footwear: {
        color: '#6E6E6E',
        strapColor: '#1B2A4A',
        soleColor: '#525252',
      },
    },
    accessories: {},
  },
};

export const Cuong = createCastComponent<CuongOutfitVariant>(
  cuongDefinition,
  cuongOutfits
);
