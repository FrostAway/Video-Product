import React from 'react';
import {
  createCastComponent,
  type CastComponentProps,
  type CharacterDefinition,
} from '../../characters/base';
import { LionStaffPrint } from '../prints/LionStaffPrint';
import type { CharacterSignature, OutfitSpec } from '../types';

/**
 * Phong — Recurring character (Chelsea fan).
 * Vain and trendy, hip shifted, chin up; deep-blue K39 windbreaker with lion-staff print,
 * K50 price tag ("MỚI"), charcoal joggers with thin side stripe, small silver hoop on CHAR-LEFT ear.
 * Hair is shared series-wide (see `PHONG_HAIR` below) — do NOT override it per episode.
 * Sneakers remain issue-specific (overridden in each episode's staging).
 */

/**
 * Phong's canonical hair (all episodes): `spiky_up` (6 spikes), platinum mass with a thin
 * dark root band, light platinum shine (never a dark highlight). Matches the bt01 design.
 */
export const PHONG_HAIR = {
  style: 'spiky_up',
  color: '#EFE6C4',
  rootColor: '#2A2522',
  highlight: '#F8F2DC',
  shadow: '#D6CAA2',
} as const;
export const signature: CharacterSignature = {
  color: '#173A8C',
  elements: [
    'Deep-blue windbreaker (#173A8C) with lion-holding-staff print',
    'Hanging "MỚI" price tag (K50)',
    'Small silver ring earring on CHAR-LEFT ear',
    'Charcoal joggers (#2C2F36) with thin side stripe',
  ],
  preservedOutfitParts: ['top', 'windbreaker', 'priceTag', 'bottom', 'trackPants'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'windbreaker',
  windbreaker: {
    mainColor: '#173A8C',
    fadedColor: '#2A50A8', // shoulder highlight (new jacket, not faded)
    zip: 0.6,
    pocketSide: 'left',
    innerTopColor: '#FFFFFF',
  },
  tshirtPrint: {
    component: React.createElement(LionStaffPrint),
    scale: 0.52,
    offsetX: 16, // CHAR-LEFT chest in front view
    offsetY: -10,
    wear: 0,
  },
  // K50: kit currently accepts one `priceTag` per character (sleeve_left).
  priceTag: {
    anchor: 'sleeve_left',
    text: 'MỚI',
    color: '#FFFFFF',
  },
  bottom: 'track_pants',
  trackPants: {
    color: '#2C2F36',
    stripeColor: '#4A4F5A',
    stripeCount: 1,
  },
  footwear: 'shoes',
  headwear: null,
  glasses: null,
  scarf: null,
  accessories: {
    earring: 'hoop_left',
  },
  colors: {
    coatColor: '#173A8C',
    coatShadow: '#102A68',
    shirt: '#FFFFFF',
    trim: '#FFFFFF',
    pants: '#2C2F36',
    shoes: '#FAFAFA',
    accent: '#D9D9D9', // silver earring #D9D9D9
  },
};

export const phongOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type PhongOutfitVariant = keyof typeof phongOutfits;

export const phongDefinition: CharacterDefinition = {
  id: 'phong',
  displayName: 'Phong',
  nickname: 'Phong',
  role: 'Fan Chelsea — điệu, thích khoe đồ mới',
  signature,
  defaultOutfit,
  defaultEmotion: 'smug_neutral',
  defaultPose: 'idle',
  baseAppearance: {
    strokeWidth: 3.5,
    strokeColor: '#23201E',
    colors: {
      skin: '#F0C6A0',
      skinShadow: '#D6AA84',
      hair: PHONG_HAIR.color,
      hairHighlight: PHONG_HAIR.highlight,
      hairShadow: PHONG_HAIR.shadow,
      eyeColor: '#2A221D',
      coatColor: '#173A8C',
      coatShadow: '#102A68',
      shirt: '#FFFFFF',
      trim: '#FFFFFF',
      pants: '#2C2F36',
      shoes: '#FAFAFA',
      accent: '#D9D9D9',
    },
    // Proportions vs kit standard: height 102%, shoulders 95%, legs 108%
    proportions: {
      headRadius: 56,
      torsoHeight: 132,
      shoulderWidth: 91,
      armLength: 130,
      legLength: 168,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: PHONG_HAIR.style,
      rootColor: PHONG_HAIR.rootColor,
      beardStyle: 'none',
      outfitStyle: 'windbreaker',
      windbreaker: {
        mainColor: '#173A8C',
        fadedColor: '#2A50A8',
        zip: 0.6,
        pocketSide: 'left',
        innerTopColor: '#FFFFFF',
      },
      bottomStyle: 'track_pants',
      trackPants: {
        color: '#2C2F36',
        stripeColor: '#4A4F5A',
        stripeCount: 1,
      },
      footwearStyle: 'shoes',
    },
    accessories: {
      earring: 'hoop_left',
      priceTag: {
        anchor: 'sleeve_left',
        text: 'MỚI',
        color: '#FFFFFF',
      },
    },
  },
};

const PhongBase = createCastComponent<PhongOutfitVariant>(
  phongDefinition,
  phongOutfits
);

/**
 * Renders Phong with the cream `#E8E2D0` lion-holding-a-staff chest emblem on the CHAR-LEFT
 * side of his windbreaker (above/next to the pocket flap so the flap never hides it).
 */
export const Phong: React.FC<CastComponentProps<PhongOutfitVariant>> = (props) => {
  const view = props.view ?? 'front';
  const isFlared =
    typeof props.outfit === 'object' &&
    Boolean(props.outfit?.windbreaker?.flaredOpen || (props.outfit?.windbreaker?.openFlare ?? 0) > 0.25);

  // Position relative to `rig.chest` (chest pocket flap is at ~x=+20, y=+44 in front view)
  const chestX =
    view === 'front'
      ? 20
      : view === 'three_quarter_left'
        ? 11
        : view === 'three_quarter_right'
          ? 24
          : view === 'side_left'
            ? 8
            : -8;
  const scaleX =
    view === 'front'
      ? 0.68
      : view === 'side_left' || view === 'side_right'
        ? 0.34
        : 0.54;

  const chestPrintNode =
    view !== 'back' && !isFlared
      ? React.createElement(
          'g',
          { transform: `translate(${chestX}, 22) scale(${scaleX}, 0.68)` },
          React.createElement(LionStaffPrint)
        )
      : undefined;

  return React.createElement(PhongBase, {
    ...props,
    customSlots: {
      torsoFront: chestPrintNode,
      ...props.customSlots,
    },
  });
};
