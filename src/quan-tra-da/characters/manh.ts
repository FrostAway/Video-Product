import React from 'react';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  resolvePoseForView,
  type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import type { CharacterView } from '@pinla/character-kit/types';
import type { CharacterSignature, OutfitSpec } from '../shared/types';
import {
  type CastComponentProps,
  type CharacterDefinition,
  createCastComponent,
  outlineWidth,
} from './base';

/**
 * Mạnh "Chét Tơ" — Khải's younger brother (~22), slim, long legs, cocky show-off.
 * Proportions vs kit standard (head 56 / torso 130 / shoulders 84 / arms 130 / legs 156):
 * height 100%, shoulders 90%, legs 108%, belly 0, head 104%.
 *
 * Kit gaps (approximated, kit untouched):
 * - hair: `middle_part_curtain` + a one-strand overlay in the `head` slot for the sky-blue lock (front / 3/4 views);
 * - sunglasses lenses: the kit's tinted lens is dark (blue-violet tint not available), frame is white;
 * - ripped knees, the sky-blue sneaker heel panel, the sky-blue watch strap and the cheek blush are not drawn.
 */
const SKY = '#6CB4E4';
const NAVY = '#1C3F7A';
const INK = '#1E1A18';

const signature: CharacterSignature = {
  color: SKY,
  elements: [
    'Oversized sky-blue tee (#6CB4E4) with white trim and a big "114" jersey print',
    'Curtain bangs with one sky-blue strand on the CHAR-RIGHT side',
    'White-frame sunglasses pushed onto the forehead',
    'Thin gold chain, white earbud (CHAR-LEFT ear), smartwatch (CHAR-LEFT wrist)',
    'Slim black ripped jeans, chunky white sneakers',
  ],
  preservedOutfitParts: ['colors', 'top', 'glasses', 'accessories'],
};

/** Chest print: "114", ~45% of the torso width. */
const ChestPrint: React.FC = () =>
  React.createElement(
    'text',
    {
      x: 0,
      y: 0,
      textAnchor: 'middle',
      dominantBaseline: 'central',
      fontFamily: "'Impact', 'Arial Narrow', 'Roboto Condensed', sans-serif",
      fontWeight: 900,
      fontSize: 25,
      textLength: 34,
      lengthAdjust: 'spacingAndGlyphs',
      fill: '#FFFFFF',
      stroke: NAVY,
      strokeWidth: 3.4,
      strokeLinejoin: 'round',
      paintOrder: 'stroke fill',
    },
    '114'
  );

/** Small back print "ÔNG ANH". */
const BackPrint: React.FC = () =>
  React.createElement(
    'text',
    {
      x: 0,
      y: 0,
      textAnchor: 'middle',
      dominantBaseline: 'central',
      fontFamily: "'Impact', 'Arial Narrow', 'Roboto Condensed', sans-serif",
      fontWeight: 800,
      fontSize: 9,
      fill: '#FFFFFF',
    },
    'ÔNG ANH'
  );

export const defaultOutfit: OutfitSpec = {
  top: 'oversized_tee',
  bottom: 'straight_jeans',
  footwear: 'shoes',
  headwear: null,
  glasses: 'sunglasses',
  glassesPosition: 'forehead',
  scarf: null,
  tshirtPrint: { component: React.createElement(ChestPrint), offsetY: 4 },
  tshirtBackPrint: { component: React.createElement(BackPrint), offsetY: 4 },
  accessories: {
    glassesLens: 'tinted',
    glassesFrameColor: '#F4F4F4',
    necklace: 'gold_chain',
    goldChainThickness: 2.2,
    earbud: 'left',
    leftWrist: 'watch',
  },
  colors: {
    shirt: SKY,
    sleeve: SKY,
    trim: '#FFFFFF',
    pants: '#23252B',
    shoes: '#F6F6F6',
    accent: SKY,
  },
};

export const manhOutfits = {
  default: defaultOutfit,
  /** Sunglasses on the eyes instead of the forehead. */
  glassesOn: { ...defaultOutfit, glassesPosition: 'normal' },
} as const satisfies Record<string, OutfitSpec>;

export type ManhOutfitVariant = keyof typeof manhOutfits;

export const manhDefinition: CharacterDefinition = {
  id: 'manh',
  displayName: 'Mạnh "Chét Tơ"',
  nickname: 'Chét Tơ',
  role: 'Em trai Khải — trẻ, mảnh, khoe mẽ',
  signature,
  baseAppearance: {
    strokeWidth: outlineWidth,
    strokeColor: INK,
    colors: {
      skin: '#F1C9A3',
      hair: '#2B1F1A',
      hairHighlight: '#5A4438',
      shirt: SKY,
      sleeve: SKY,
      trim: '#FFFFFF',
      pants: '#23252B',
      shoes: '#F6F6F6',
      accent: SKY,
    },
    proportions: {
      headRadius: 58, // 104% of 56
      torsoHeight: 116,
      shoulderWidth: 76, // 90% of 84
      armLength: 128,
      legLength: 168, // 108% of 156
      belly: 0,
    },
    styles: {
      headShape: 'round',
      hairStyle: 'middle_part_curtain',
      beardStyle: 'none',
      outfitStyle: 'oversized_tee',
      bottomStyle: 'straight_jeans',
      footwearStyle: 'shoes',
      doubleChin: 0,
    },
    accessories: {
      hat: null,
      glasses: 'sunglasses',
      glassesLens: 'tinted',
      glassesFrameColor: '#F4F4F4',
      glassesPosition: 'forehead',
      necklace: 'gold_chain',
      goldChainThickness: 2.2,
      earbud: 'left',
      leftWrist: 'watch',
    },
  },
  defaultOutfit,
  defaultEmotion: 'smug',
  defaultPose: 'sit_low_stool',
};

/** Plain blue backrest plastic chair, no cushion (the yellow cushion stays Khải's). */
export const MANH_CHAIR = { chairColor: '#2F6FD1', showCushion: false } as const;

/** Name tag text for `SPEAKER_NAME_TAGS`. */
export const MANH_NAME_TAG = {
  label: 'Mạnh "Chét Tơ"',
  bg: SKY,
  border: '#1A1A1A',
  text: '#1A1A1A',
} as const;

/** Phone with a glossy gold case and small "ÔNG ANH" text, for `customSlots.leftHand` (grip anchor). */
export const ManhPhone: React.FC<{ scale?: number; rotationDeg?: number }> = ({ scale = 1, rotationDeg = 0 }) =>
  React.createElement(
    'g',
    { transform: `rotate(${rotationDeg}) scale(${scale}) translate(0, -14)`, 'data-prop': 'manh-phone' },
    React.createElement('rect', { x: -15, y: -28, width: 30, height: 50, rx: 6, fill: 'none', stroke: INK, strokeWidth: 5.2 }),
    React.createElement('rect', { x: -15, y: -28, width: 30, height: 50, rx: 6, fill: '#E3B341' }),
    React.createElement('rect', { x: -12, y: -25, width: 30 - 7 - 11, height: 10, rx: 3, fill: '#C99A22', stroke: INK, strokeWidth: 1.4 }),
    React.createElement('circle', { cx: -8.5, cy: -20, r: 2, fill: INK }),
    React.createElement('rect', { x: -15, y: -28, width: 12, height: 50, rx: 6, fill: '#FFF3C4', opacity: 0.35 }),
    React.createElement(
      'text',
      {
        x: 0,
        y: 10,
        textAnchor: 'middle',
        fill: '#3B2A00',
        fontFamily: "'Impact', 'Arial Narrow', sans-serif",
        fontWeight: 800,
        fontSize: 6.2,
      },
      'ÔNG ANH'
    )
  );

/**
 * "show_off_brother": chin up, eyes half-closed, the CHAR-RIGHT thumb pointing at his own chest.
 * Built for the front view (the kit has no equivalent); in turned views it falls back to the same
 * shoulder-relative targets. Pair it with `emotion: 'smug'` (use `MANH_SHOW_OFF_PROPS`).
 */
export const manhShowOffPose = (view: CharacterView = 'front'): PoseConfig => {
  const { proportions, accessories } = manhDefinition.baseAppearance;
  const { turnX, isBack } = resolveViewParameters(view);
  const A = proportions.armLength;
  const base = resolvePoseForView('idle', turnX, proportions, isBack, accessories);
  return {
    ...base,
    bodyLean: -2,
    rightArmTarget: {
      x: A * 0.234,
      y: A * 0.31,
      elbowBend: 0.7,
      elbowPoint: { x: -A * 0.25, y: A * 0.43 },
    },
    rightHand: 'thumbs_up',
    rightWristRotationOverride: 40,
  };
};

/** Props that complete the show-off look on top of `manhShowOffPose()`. */
export const MANH_SHOW_OFF_PROPS = {
  emotion: 'smug',
  headPitchOffset: -9,
  eyeLookY: -0.2,
} as const;

const ManhBase = createCastComponent<ManhOutfitVariant>(manhDefinition, manhOutfits);

/**
 * Series-wide Mạnh component: adds the single sky-blue fringe strand (CHAR-RIGHT side) through
 * `customSlots.head` (origin = top of the head), in front and three-quarter views.
 */
export const Manh: React.FC<CastComponentProps<ManhOutfitVariant>> = (props) => {
  const view = props.view ?? 'front';
  const { turnX, isBack } = resolveViewParameters(view);
  const absTurn = Math.abs(turnX);

  let strand: React.ReactNode = null;
  if (!isBack && absTurn < 0.85) {
    const yaw = Math.asin(Math.max(-1, Math.min(1, turnX)));
    // CHAR-RIGHT = SCREEN-LEFT (−x) in front view; the strand follows the face when it turns.
    const x = -14 * Math.cos(yaw) + turnX * 26;
    const d = `M ${x} 6 C ${x - 3} 16, ${x + 2} 26, ${x - 1} 38`;
    strand = React.createElement(
      'g',
      { 'data-part': 'manh-blue-strand' },
      React.createElement('path', { d, fill: 'none', stroke: INK, strokeWidth: 7.4, strokeLinecap: 'round' }),
      React.createElement('path', { d, fill: 'none', stroke: SKY, strokeWidth: 4.2, strokeLinecap: 'round' })
    );
  }

  const head = props.customSlots?.head
    ? React.createElement(React.Fragment, null, strand, props.customSlots.head)
    : strand;

  return React.createElement(ManhBase, {
    ...props,
    customSlots: { ...props.customSlots, head },
  });
};
