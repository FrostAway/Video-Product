import React from 'react';
import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  buildCastState,
  createCastComponent,
  type CastComponentProps,
  type CharacterDefinition,
  outlineWidth,
} from './base';
import { TUAN_POLO_COLORS, TuanPoloFront, TuanScarfEnds } from './tuanPolo';

/**
 * Tuấn "Xỉa" — Man United fan, dedicated Arsenal hater.
 * Skinny, quick, leans forward and points.
 *
 * Default look (from ep08): retro 90s red polo with a white popped collar, black cuffs, a big black devil
 * print (yellow eyes + trident), striped supporter scarf with both ends behind the shoulders, jeans and
 * white sneakers.
 *
 * `tuan_black_tee_legacy` is the ep01–ep07 / bt01 look (black tee, red devil, red-black scarf). Those
 * episodes import `TuanLegacy`, `tuanLegacyDefinition` and `tuanLegacyOutfits`.
 */
export const signature: CharacterSignature = {
  color: '#B3202A',
  elements: [
    'Retro red polo (#A8111C), white popped collar, black cuffs, black devil print',
    'Red / white / black striped scarf, ends behind the shoulders',
    'Phone with phone_case_13 in character left hand',
  ],
  preservedOutfitParts: ['poloShirt', 'colors'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'polo_shirt',
  poloShirt: {
    collar: 'popped',
    buttonedCount: 2,
    trimColor: TUAN_POLO_COLORS.trim,
  },
  bottom: 'straight_jeans',
  footwear: 'shoes',
  headwear: null,
  glasses: null,
  // The scarf is series art (see tuanPolo.tsx): the kit's neck scarf hangs down the chest.
  scarf: null,
  scarfStripes: null,
  props: {
    leftHand: null,
    rightHand: null,
  },
  colors: {
    shirt: TUAN_POLO_COLORS.shirt,
    accent: '#B3202A',
    pants: '#3E5A80',
    shoes: '#E8E8E8',
    propColor: '#7A1E24',
    propAccent: '#151515',
  },
};

const legacySignature: CharacterSignature = {
  color: '#B3202A',
  elements: [
    'Black tee (#1F1F23) + cracked devil_face_print (wear 0.5)',
    'Red-black striped scarf (#B3202A / #151515)',
    'Phone with phone_case_13 in character left hand',
  ],
  preservedOutfitParts: ['scarf', 'scarfStripes', 'colors'],
};

export const blackTeeLegacyOutfit: OutfitSpec = {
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
  tuan_black_tee_legacy: blackTeeLegacyOutfit,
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
    strokeWidth: outlineWidth,
    strokeColor: '#18181C',
    colors: {
      skin: '#E6BF9C',
      skinShadow: '#CCA07D',
      hair: '#1A1A20',
      hairHighlight: '#363844',
      eyeColor: '#241E1A',
      shirt: TUAN_POLO_COLORS.shirt,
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
      outfitStyle: 'polo_shirt',
      bottomStyle: 'straight_jeans',
      footwearStyle: 'shoes',
    },
    accessories: {},
  },
};

export const tuanLegacyDefinition: CharacterDefinition = {
  id: 'tuan',
  displayName: 'Tuấn "Xỉa"',
  nickname: 'Xỉa',
  role: 'Fan Man United — anti Arsenal cứng, mồm nhanh hơn não',
  signature: legacySignature,
  defaultOutfit: blackTeeLegacyOutfit,
  defaultEmotion: 'angry',
  defaultPose: 'pointing',
  baseAppearance: {
    strokeWidth: outlineWidth,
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

/** Pinned look for ep01–ep07 and bt01: `default` is the legacy black tee, so those renders are unchanged. */
export const tuanLegacyOutfits = {
  default: blackTeeLegacyOutfit,
} as const satisfies Record<string, OutfitSpec>;

export const TuanLegacy = createCastComponent<'default'>(
  tuanLegacyDefinition,
  tuanLegacyOutfits
);

const TuanBase = createCastComponent<TuanOutfitVariant>(tuanDefinition, tuanOutfits);

/**
 * Tuấn in the current look. `tshirtPrint` still drives the chest print (e.g. `<DevilFacePrint distort/>`
 * for the freeze gag); the polo art is skipped for non-polo outfit variants.
 */
export const Tuan: React.FC<CastComponentProps<TuanOutfitVariant>> = (props) => {
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, props);
  if (appearance.styles.outfitStyle !== 'polo_shirt') {
    return React.createElement(TuanBase, props);
  }
  return React.createElement(TuanBase, {
    ...props,
    customSlots: {
      ...props.customSlots,
      behindBody: React.createElement(
        React.Fragment,
        null,
        props.customSlots?.behindBody,
        React.createElement(TuanScarfEnds, { appearance, performance })
      ),
      torsoFront: React.createElement(
        React.Fragment,
        null,
        React.createElement(TuanPoloFront, { appearance, performance, print: props.tshirtPrint }),
        props.customSlots?.torsoFront
      ),
    },
  });
};
