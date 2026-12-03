import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  createCastComponent,
  type CharacterDefinition,
} from './base';

/**
 * Tuấn "Xỉa" — Man United fan, dedicated Arsenal hater.
 * Skinny, quick, leans forward and points.
 *
 * Tier 1 kit items applied:
 * - Black tee `#1F1F23` (`print` slot ready for `devil_face_print`, wear 0.5)
 * - Striped scarf `#B3202A` / `#151515`
 * - Jeans `#3E5A80` (`bottom: 'straight_jeans'`)
 * - White sneakers `#E8E8E8` (`footwear: 'shoes'`)
 */
export const signature: CharacterSignature = {
  color: '#B3202A',
  elements: [
    'Black tee (#1F1F23) + cracked devil_face_print (wear 0.5)',
    'Red-black striped scarf (#B3202A / #151515)',
    'Phone with phone_case_13 in character left hand',
  ],
  preservedOutfitParts: ['scarf', 'scarfStripes', 'colors'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'tshirt',
  bottom: 'straight_jeans',
  footwear: 'shoes',
  headwear: null,
  glasses: null,
  scarf: 'scarf_knit',
  scarfStripes: {
    colorA: '#B3202A',
    colorB: '#151515',
    width: 8,
  },
  props: {
    leftHand: null,
    rightHand: null,
  },
  colors: {
    shirt: '#1F1F23',
    scarf: '#B3202A',
    scarfShadow: '#151515',
    accent: '#B3202A',
    pants: '#3E5A80',
    shoes: '#E8E8E8',
    propColor: '#7A1E24',
    propAccent: '#151515',
  },
};

export const tuanOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type TuanOutfitVariant = keyof typeof tuanOutfits;

export const tuanDefinition: CharacterDefinition = {
  id: 'tuan',
  displayName: 'Tuấn "Xỉa"',
  nickname: 'Xỉa',
  role: 'Fan Man United — anti Arsenal cứng, mồm nhanh hơn não',
  signature,
  defaultOutfit,
  defaultEmotion: 'angry',
  defaultPose: 'pointing',
  baseAppearance: {
    strokeWidth: 3.5,
    strokeColor: '#18181C',
    colors: {
      skin: '#E6BF9C',
      skinShadow: '#CCA07D',
      hair: '#1A1A20',
      hairHighlight: '#363844',
      eyeColor: '#241E1A',
      shirt: '#1F1F23',
      scarf: '#B3202A',
      scarfShadow: '#151515',
      accent: '#B3202A',
      pants: '#3E5A80',
      shoes: '#E8E8E8',
    },
    proportions: {
      headRadius: 51,
      torsoHeight: 138,
      shoulderWidth: 70,
      armLength: 136,
      legLength: 168,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'messy_fringe_short',
      beardStyle: 'none',
      outfitStyle: 'tshirt',
      bottomStyle: 'straight_jeans',
      footwearStyle: 'shoes',
    },
    accessories: {
      scarf: 'scarf_knit',
      scarfStripes: {
        colorA: '#B3202A',
        colorB: '#151515',
        width: 8,
      },
    },
  },
};

export const Tuan = createCastComponent<TuanOutfitVariant>(
  tuanDefinition,
  tuanOutfits
);
