import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  createCastComponent,
  outlineWidth,
  type CharacterDefinition,
} from './base';

/**
 * Hùng "Pháo" — Arsenal fan.
 * Stocky build, leans back, smug, unbothered.
 *
 * Tier 1 kit items applied:
 * - Red raglan T-shirt body `#C8453B`, sleeves `#F3EFE6`, `raglanSeam: true`
 * - Cap `#B8322A` worn backwards (`capBackwards: true`)
 * - Khaki long trousers `#B9A27A`
 * - White honeycomb sandals `#F2F2F2` with blue straps (`#4A78B5`)
 *
 * Episode-injected items (passed from the episode, never imported here):
 * - `tshirtPrint`: `{ component: <CannonPrint />, wear: 0.3 }`
 * - `backPocketSlot`: `<InstallmentNotebook state="pocket" />` (character's right back pocket)
 */
export const signature: CharacterSignature = {
  color: '#C8453B',
  elements: [
    'Red raglan tee (#C8453B / #F3EFE6) + cannon_print (wear 0.3)',
    'Red cap (#B8322A) worn backwards',
    'Installment notebook in character right back_pocket',
  ],
  preservedOutfitParts: ['colors', 'raglanSeam', 'headwear', 'capBackwards', 'hatColor'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'tshirt',
  raglanSeam: true,
  bottom: 'pants',
  footwear: 'honeycomb_sandals',
  footwearConfig: {
    color: '#F2F2F2',
    strapColor: '#4A78B5',
  },
  headwear: 'cap',
  capBackwards: true,
  hatColor: '#B8322A',
  glasses: null,
  scarf: null,
  colors: {
    shirt: '#C8453B',
    sleeve: '#F3EFE6',
    accent: '#4A78B5', // blue sandal straps
    trim: '#F3EFE6',
    pants: '#B9A27A', // khaki
    shoes: '#F2F2F2', // white honeycomb sandals
  },
};

export const hungOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type HungOutfitVariant = keyof typeof hungOutfits;

export const hungDefinition: CharacterDefinition = {
  id: 'hung',
  displayName: 'Hùng "Pháo"',
  nickname: 'Pháo',
  role: 'Fan Arsenal — tự tin, gác chân, hay khịa',
  signature,
  defaultOutfit,
  defaultEmotion: 'smug',
  defaultPose: 'idle',
  baseAppearance: {
    strokeWidth: outlineWidth,
    strokeColor: '#1E1A18',
    colors: {
      skin: '#E0B58F',
      skinShadow: '#C79670',
      hair: '#1E1B18',
      hairHighlight: '#3B3530',
      eyeColor: '#2B211B',
      beard: '#2A2420',
      shirt: '#C8453B',
      sleeve: '#F3EFE6',
      accent: '#4A78B5',
      pants: '#B9A27A',
      shoes: '#F2F2F2',
    },
    proportions: {
      headRadius: 56,
      torsoHeight: 132,
      shoulderWidth: 96,
      armLength: 126,
      legLength: 152,
    },
    styles: {
      headShape: 'square_jaw',
      hairStyle: 'short_spiky',
      beardStyle: 'none',
      outfitStyle: 'tshirt',
      raglanSeam: true,
      bottomStyle: 'pants',
      footwearStyle: 'honeycomb_sandals',
      footwear: {
        color: '#F2F2F2',
        strapColor: '#4A78B5',
      },
    },
    accessories: {
      hat: 'cap',
      capBackwards: true,
      hatColor: '#B8322A',
    },
  },
};

export const Hung = createCastComponent<HungOutfitVariant>(
  hungDefinition,
  hungOutfits
);
