import React from 'react';
import type { EmotionType, MouthShape } from '@pinla/character-kit/types';
import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  type CastComponentProps,
  type CharacterDefinition,
  outlineWidth,
  createCastComponent,
} from './base';

/**
 * Bác Tài — street motorbike-taxi driver, late 50s, supports no club.
 * Proportions vs kit standard: height 97%, shoulders 90%, legs 102%, belly 0, ageLines 0.5.
 */
const signature: CharacterSignature = {
  color: '#5F6B45',
  elements: [
    'Half-face helmet (#E6DCC3, rim #2A2A2A) with unbuckled swinging straps',
    'Checkered knit scarf (#1F1F1F / #EDEDE3), single tail on CHAR-RIGHT',
    'Olive windbreaker (#5F6B45, faded #7D8763, zip 0.5, left chest pocket)',
    'Worn khaki trousers (#8A6E4B) + key bunch with red tag (#C0392B) on CHAR-RIGHT pocket',
  ],
  preservedOutfitParts: ['headwear', 'halfHelmet', 'scarf', 'windbreaker', 'colors'],
};

export const defaultOutfit: OutfitSpec = {
  top: 'windbreaker',
  windbreaker: {
    mainColor: '#5F6B45',
    fadedColor: '#7D8763',
    zip: 0.5,
    pocketSide: 'left',
    innerTopColor: '#7A5A3E',
  },
  bottom: 'pants',
  footwear: 'shoes',
  headwear: 'half_helmet',
  halfHelmet: {
    strap: 'unbuckled',
    shellColor: '#E6DCC3',
    rimColor: '#2A2A2A',
  },
  glasses: null,
  scarf: 'scarf_knit',
  scarfWrap: 'single_tail',
  scarfTailSide: 'right',
  scarfCheckered: {
    colorA: '#1F1F1F',
    colorB: '#EDEDE3',
    cellSize: 5,
  },
  mustache: {
    color: '#5A5754',
    thickness: 1.0,
    length: 0.9,
  },
  colors: {
    shirt: '#7A5A3E',
    sleeve: '#5F6B45',
    coatColor: '#5F6B45',
    coatShadow: '#4A5435',
    pants: '#8A6E4B',
    shoes: '#2E2E2E',
    accent: '#BFC4C8',
    scarf: '#1F1F1F',
    scarfShadow: '#3A3A3A',
  },
};

export const bacTaiOutfits = {
  default: defaultOutfit,
} as const satisfies Record<string, OutfitSpec>;

export type BacTaiOutfitVariant = keyof typeof bacTaiOutfits;

/**
 * Bác Tài's 4 canonical expression IDs mapped onto `@pinla/character-kit` emotions + overrides.
 */
export type BacTaiExpressionId =
  | 'neutral_grumpy'
  | 'curious_hopeful'
  | 'squint'
  | 'deadpan';

export const BAC_TAI_EXPRESSIONS: Record<
  BacTaiExpressionId,
  {
    emotion: EmotionType;
    mouthOverride?: MouthShape;
    browAsymmetry?: number;
    showGoldTooth?: boolean;
  }
> = {
  neutral_grumpy: {
    emotion: 'suspicious',
    mouthOverride: 'neutral',
    browAsymmetry: 0,
    showGoldTooth: false,
  },
  curious_hopeful: {
    emotion: 'happy',
    mouthOverride: 'smile',
    browAsymmetry: 0,
    showGoldTooth: true,
  },
  squint: {
    emotion: 'suspicious',
    mouthOverride: 'pout',
    browAsymmetry: -2.5,
    showGoldTooth: false,
  },
  deadpan: {
    emotion: 'speechless',
    mouthOverride: 'neutral',
    browAsymmetry: 0,
    showGoldTooth: false,
  },
};

export const bacTaiDefinition: CharacterDefinition = {
  id: 'bac_tai',
  displayName: 'Bác Tài',
  nickname: 'Bác Tài',
  role: 'Motorbike-taxi driver (xe ôm) — late 50s, supports no club',
  signature,
  baseAppearance: {
    strokeWidth: outlineWidth,
    colors: {
      skin: '#B97A4E',
      hair: '#6E6A66',
      beard: '#5A5754',
      shirt: '#7A5A3E',
      sleeve: '#5F6B45',
      coatColor: '#5F6B45',
      coatShadow: '#4A5435',
      pants: '#8A6E4B',
      shoes: '#2E2E2E',
      accent: '#BFC4C8',
      scarf: '#1F1F1F',
      scarfShadow: '#3A3A3A',
    },
    proportions: {
      headRadius: 51,
      torsoHeight: 136,
      shoulderWidth: 63,
      armLength: 136,
      legLength: 150,
      belly: 0,
    },
    styles: {
      headShape: 'oval',
      hairStyle: 'short_spiky',
      beardStyle: 'mustache',
      mustache: {
        color: '#5A5754',
        thickness: 1.0,
        length: 0.9,
      },
      ageLines: 0.5,
      outfitStyle: 'windbreaker',
      windbreaker: {
        mainColor: '#5F6B45',
        fadedColor: '#7D8763',
        zip: 0.5,
        pocketSide: 'left',
        innerTopColor: '#7A5A3E',
      },
      bottomStyle: 'pants',
      footwearStyle: 'shoes',
    },
    accessories: {
      hat: 'half_helmet',
      halfHelmet: {
        strap: 'unbuckled',
        shellColor: '#E6DCC3',
        rimColor: '#2A2A2A',
      },
      glasses: null,
      scarf: 'scarf_knit',
      scarfWrap: 'single_tail',
      scarfTailSide: 'right',
      scarfCheckered: {
        colorA: '#1F1F1F',
        colorB: '#EDEDE3',
        cellSize: 5,
      },
    },
    strokeColor: '#1E1A18'
  },
  defaultOutfit,
  defaultEmotion: 'suspicious',
  defaultPose: 'sit_sideways_crossed',
};

const BacTaiBase = createCastComponent<BacTaiOutfitVariant>(
  bacTaiDefinition,
  bacTaiOutfits
);

export interface BacTaiProps extends CastComponentProps<BacTaiOutfitVariant> {
  /** Named Bác Tài expression preset (`neutral_grumpy`, `curious_hopeful`, `squint`, `deadpan`). */
  expressionId?: BacTaiExpressionId;
  /** Optional rider key bunch with red plastic tag at CHAR-RIGHT pocket (hidden in peek-in). */
  showKeyBunch?: boolean;
}

/**
 * Small key bunch prop (metallic key + red plastic tag `#C0392B`) hanging at CHAR-RIGHT trouser pocket.
 */
export const BacTaiKeyBunch: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) =>
  React.createElement(
    'g',
    {
      'data-prop': 'bac_tai_key_bunch',
      transform: `translate(${x}, ${y}) scale(${scale})`,
    },
    React.createElement('circle', {
      cx: 0,
      cy: 0,
      r: 4.5,
      fill: 'none',
      stroke: '#BFC4C8',
      strokeWidth: 2.2,
    }),
    React.createElement('rect', {
      x: -5,
      y: 4,
      width: 10,
      height: 15,
      rx: 2.5,
      fill: '#C0392B',
      stroke: '#1E1A18',
      strokeWidth: 1.8,
    }),
    React.createElement('path', {
      d: 'M 2 4 L 6 18 L 9 18 L 9 15 L 7 15',
      fill: 'none',
      stroke: '#BFC4C8',
      strokeWidth: 2.2,
      strokeLinecap: 'round',
    })
  );

export const BacTai: React.FC<BacTaiProps> = ({
  expressionId,
  emotion,
  mouthOverride,
  browAsymmetry,
  showKeyBunch = true,
  x = 0,
  y = 0,
  scale = 1,
  view = 'front',
  ...rest
}) => {
  const expr = expressionId ? BAC_TAI_EXPRESSIONS[expressionId] : undefined;
  const resolvedEmotion = emotion ?? expr?.emotion ?? 'suspicious';
  const resolvedMouth = mouthOverride ?? expr?.mouthOverride;
  const resolvedBrow = browAsymmetry ?? expr?.browAsymmetry;
  const keyOffsetX = view === 'back' ? 18 : -18;

  return React.createElement(
    'g',
    { 'data-cast': 'bac_tai' },
    React.createElement(BacTaiBase, {
      ...rest,
      x,
      y,
      scale,
      view,
      emotion: resolvedEmotion,
      mouthOverride: resolvedMouth,
      browAsymmetry: resolvedBrow,
    }),
    showKeyBunch &&
      view !== 'three_quarter_left' &&
      view !== 'side_left' &&
      React.createElement(BacTaiKeyBunch, {
        x: x + keyOffsetX * scale,
        y: y + 8 * scale,
        scale,
      })
  );
};
