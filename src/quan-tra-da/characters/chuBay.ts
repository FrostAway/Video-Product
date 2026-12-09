import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  createCastComponent,
  type CharacterDefinition,
  outlineWidth,
} from './base';

/**
 * Chú Bảy — Sidewalk iced-tea stall owner, doesn't care about football.
 * Slightly hunched, squats behind counter, dry & deadpan.
 *
 * Tier 1 kit items applied:
 * - `tank_top` `#EFE6C8` (`tankStain: 0.4`) + open plaid overshirt (`base #8B6A4A`, lines `#C9B08A` / `#4E3B2A`, `rolledSleeves: true`)
 * - Trousers `#5A5048`, flip-flops `#3C3C3C`
 * - `shoulderTowel` on the **character's right shoulder** (`#FAFAFA`, border `#3A6EA5`) — screen-left in front view
 * - Glasses `low`, frame `#6B4A2B`
 */
export const signature: CharacterSignature = {
  color: '#8B6A4A',
  elements: [
    'White shoulder towel (#FAFAFA, border #3A6EA5) on character right shoulder',
    'Reading glasses perched low (#6B4A2B)',
    'Stained tank top (#EFE6C8) under open plaid overshirt (#8B6A4A)',
  ],
  preservedOutfitParts: ['shoulderTowel', 'glasses', 'glassesPosition'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'open_jacket',
  openInnerTop: 'tank_top',
  tankStain: 0.4,
  overshirtPattern: 'plaid',
  plaidColors: ['#8B6A4A', '#C9B08A', '#4E3B2A'],
  rolledSleeves: true,
  bottom: 'pants',
  footwear: 'flip_flops',
  footwearConfig: {
    soleColor: '#3C3C3C',
    strapColor: '#3C3C3C',
  },
  headwear: null,
  glasses: 'round_wire_thin',
  glassesPosition: 'low',
  scarf: null,
  // Character's right shoulder (front view: screen-left)
  shoulderTowel: {
    side: 'right',
    color: '#FAFAFA',
    borderColor: '#3A6EA5',
  },
  props: {
    leftHand: null,
    rightHand: null,
  },
  colors: {
    shirt: '#EFE6C8',
    coatColor: '#8B6A4A',
    coatShadow: '#4E3B2A',
    trim: '#6B4A2B',
    pants: '#5A5048',
    shoes: '#3C3C3C',
    propColor: '#3F6E8C',
    propAccent: '#EFE6C8',
  },
};

export const chuBayOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type ChuBayOutfitVariant = keyof typeof chuBayOutfits;

export const chuBayDefinition: CharacterDefinition = {
  id: 'chu_bay',
  displayName: 'Chú Bảy',
  nickname: 'Chú Bảy',
  role: 'Chủ quán trà đá — không quan tâm bóng đá, chỉ quan tâm sổ nợ',
  signature,
  defaultOutfit,
  defaultEmotion: 'cold_pro',
  defaultPose: 'idle',
  baseAppearance: {
    strokeWidth: outlineWidth,
    strokeColor: '#24201C',
    colors: {
      skin: '#D6AA82',
      skinShadow: '#BA8C65',
      hair: '#6E737B',
      hairHighlight: '#A3A8B0',
      eyeColor: '#2B241F',
      beard: '#6E737B',
      shirt: '#EFE6C8',
      coatColor: '#8B6A4A',
      coatShadow: '#4E3B2A',
      trim: '#6B4A2B',
      pants: '#5A5048',
      shoes: '#3C3C3C',
    },
    proportions: {
      headRadius: 53,
      torsoHeight: 122,
      shoulderWidth: 82,
      armLength: 124,
      legLength: 146,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'slick_back_executive',
      beardStyle: 'mustache',
      outfitStyle: 'open_jacket',
      openInnerTop: 'tank_top',
      tankStain: 0.4,
      overshirtPattern: 'plaid',
      plaidColors: ['#8B6A4A', '#C9B08A', '#4E3B2A'],
      rolledSleeves: true,
      bottomStyle: 'pants',
      footwearStyle: 'flip_flops',
      footwear: {
        soleColor: '#3C3C3C',
        strapColor: '#3C3C3C',
      },
    },
    accessories: {
      glasses: 'round_wire_thin',
      glassesPosition: 'low',
      shoulderTowel: {
        side: 'right',
        color: '#FAFAFA',
        borderColor: '#3A6EA5',
      },
    },
  },
};

export const ChuBay = createCastComponent<ChuBayOutfitVariant>(
  chuBayDefinition,
  chuBayOutfits
);
