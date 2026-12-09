import React from 'react';
import {
  getFrontBackWidthScale,
  resolveViewParameters,
} from '@pinla/character-kit/rigMath';
import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  type CastComponentProps,
  type CharacterDefinition,
  createCastComponent,
  outlineWidth,
} from './base';

/**
 * Khải — Man City fan, middle-aged self-satisfied rich boss.
 * Proportions vs kit standard: height 96%, shoulders 112%, legs 90%, belly 0.6, doubleChin 0.4.
 */
const signature: CharacterSignature = {
  color: '#7EC8F0',
  elements: [
    'Sky-blue popped-collar polo shirt (#7EC8F0, 1 button fastened)',
    'Tinted sunglasses with gold frame (#C9A227)',
    'Thick gold chain (#E3B341), CHAR-RIGHT ring, CHAR-LEFT gold wristwatch',
    'Leather briefcase tucked under CHAR-LEFT arm',
  ],
  preservedOutfitParts: ['colors', 'poloShirt', 'glasses', 'accessories'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'polo_shirt',
  poloShirt: {
    collar: 'popped',
    buttonedCount: 1,
    trimColor: '#5AAEDB',
  },
  bottom: 'pants',
  footwear: 'shoes',
  headwear: null,
  glasses: 'sunglasses',
  scarf: null,
  accessories: {
    glassesLens: 'tinted',
    glassesFrameColor: '#C9A227',
    necklace: 'gold_chain',
    goldChainThickness: 6.5,
    rightRing: { color: '#E3B341', gemColor: '#FFE08A' },
    leftWrist: 'watch',
  },
  colors: {
    shirt: '#7EC8F0',
    sleeve: '#7EC8F0',
    trim: '#5AAEDB',
    pants: '#3A3F4A',
    shoes: '#3B2416',
    accent: '#E3B341',
  },
};

export const khaiOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type KhaiOutfitVariant = keyof typeof khaiOutfits;

export const khaiDefinition: CharacterDefinition = {
  id: 'khai',
  displayName: 'Khải',
  nickname: 'Khải',
  role: 'Man City fan — self-satisfied rich boss',
  signature,
  baseAppearance: {
    strokeWidth: outlineWidth,
    colors: {
      skin: '#EDBE95',
      hair: '#1A1A1A',
      shirt: '#7EC8F0',
      sleeve: '#7EC8F0',
      trim: '#5AAEDB',
      pants: '#3A3F4A',
      shoes: '#3B2416',
      accent: '#E3B341',
    },
    proportions: {
      headRadius: 52,
      torsoHeight: 138,
      shoulderWidth: 78,
      armLength: 132,
      legLength: 132,
      belly: 0.6,
    },
    styles: {
      headShape: 'round',
      hairStyle: 'slick_back_executive',
      beardStyle: 'none',
      outfitStyle: 'polo_shirt',
      bottomStyle: 'pants',
      footwearStyle: 'shoes',
      doubleChin: 0.4,
    },
    accessories: {
      hat: null,
      glasses: 'sunglasses',
      glassesLens: 'tinted',
      glassesFrameColor: '#C9A227',
      necklace: 'gold_chain',
      goldChainThickness: 6.5,
      rightRing: { color: '#E3B341', gemColor: '#FFE08A' },
      leftWrist: 'watch',
    },
    strokeColor: '#1E1A18'
  },
  defaultOutfit,
  defaultEmotion: 'smug',
  defaultPose: 'sit_low_stool',
};

const KhaiBase = createCastComponent<KhaiOutfitVariant>(
  khaiDefinition,
  khaiOutfits
);

/**
 * Series-wide Khải component: attaches jersey-style "115" on the front of his
 * sky-blue polo shirt via `customSlots.torsoFront` so it sits above shirt fill,
 * foreshortens with view/belly, and is occluded by foreground arms & briefcase.
 */
export const Khai: React.FC<CastComponentProps<KhaiOutfitVariant>> = (
  props
) => {
  const view = props.view ?? 'front';
  const { turnX, isBack } = resolveViewParameters(view);
  const absTurn = Math.abs(turnX);
  const isProfile = absTurn >= 0.85;
  const isThreeQuarter = absTurn > 0.15 && absTurn < 0.85;
  const dir = turnX < 0 ? -1 : 1;

  let poloNumberNode: React.ReactNode = null;
  if (!isBack && !isProfile) {
    const propsSpec = khaiDefinition.baseAppearance.proportions;
    const belly = propsSpec.belly ?? 0.6;
    const widthScale = getFrontBackWidthScale(turnX);
    const halfTopW = Math.max(18, propsSpec.shoulderWidth * 0.52 * widthScale);
    const tqFarWeight = isThreeQuarter
      ? Math.min(1, Math.max(0, (absTurn - 0.15) / 0.35))
      : 0;
    const tqNeckShiftX = isThreeQuarter
      ? dir * (halfTopW * 0.16 * tqFarWeight)
      : 0;
    const frontShift = turnX * 8;
    const px = isThreeQuarter
      ? tqNeckShiftX + dir * (halfTopW * 0.14 + belly * 7)
      : frontShift;
    // Placket ends at y=42 from rig.chest; torsoHeight=138 -> ~30px tall text centered at y=73 sits cleanly below placket & chain over belly
    const py = 73;
    const yawRad = Math.asin(Math.max(-1, Math.min(1, turnX)));
    const turnScaleX = isThreeQuarter ? Math.max(0.58, Math.cos(yawRad)) : 1;
    const bellyScaleX = turnScaleX * (1 + belly * 0.06);
    const bellyScaleY = 1 + belly * 0.04;

    poloNumberNode = React.createElement(
      'g',
      {
        'data-part': 'khai-polo-115',
        transform: `translate(${px.toFixed(2)}, ${py}) scale(${bellyScaleX.toFixed(3)}, ${bellyScaleY.toFixed(3)})`,
      },
      React.createElement(
        'text',
        {
          x: 0,
          y: 0,
          textAnchor: 'middle',
          dominantBaseline: 'central',
          fontFamily: "'Impact', 'Arial Narrow', 'Roboto Condensed', sans-serif",
          fontWeight: 900,
          fontSize: 31,
          letterSpacing: -1.5,
          fill: '#FFFFFF',
          stroke: '#1C2C5B',
          strokeWidth: 3.2,
          strokeLinejoin: 'round',
          paintOrder: 'stroke fill',
        },
        '115'
      )
    );
  }

  const mergedTorsoFront = props.customSlots?.torsoFront
    ? React.createElement(
        React.Fragment,
        null,
        poloNumberNode,
        props.customSlots.torsoFront
      )
    : poloNumberNode;

  return React.createElement(KhaiBase, {
    ...props,
    customSlots: {
      ...props.customSlots,
      torsoFront: mergedTorsoFront,
    },
  });
};
