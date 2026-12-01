import type { CharacterAppearance } from '@pinla/character-kit/types';

export const MAIN_CHAR_ID = 'preset-02-lan';

/**
 * Small, silent comforting companion character rendered via CharacterAdapter
 * (lip-sync always OFF).
 */
export const TINY_COMPANION_APPEARANCE: CharacterAppearance = {
  id: 'cozy-tiny-companion',
  strokeWidth: 2.8,
  strokeColor: '#3B312B',
  colors: {
    skin: '#FFF3E2',
    hair: '#E6A96B',
    shirt: '#D88C5A',
    accent: '#F4A261',
    pants: '#8C6D5A',
    shoes: '#5C4438',
  },
  proportions: {
    headRadius: 42,
    torsoHeight: 46,
    shoulderWidth: 46,
    armLength: 40,
    legLength: 36,
  },
  styles: {
    headShape: 'round',
    hairStyle: 'bun',
    beardStyle: 'none',
    outfitStyle: 'hoodie',
  },
  accessories: {
    hat: null,
    glasses: null,
    earring: null,
    necklace: null,
    backpack: null,
    leftWrist: null,
    rightWrist: null,
    leftHandProp: null,
    rightHandProp: null,
    twoHandProp: null,
  },
};
