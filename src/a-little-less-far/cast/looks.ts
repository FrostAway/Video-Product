/**
 * Canonical looks for Huy and Mai (PLAN.md §2b, KIT_REQUESTS KR-03..09).
 * Every on-screen instance must get a unique appearance.id (see makeAppearance in CastMember).
 */
import type { CharacterAppearance } from '@pinla/character-kit/types';

export type HuyOutfit = 'home' | 'outside' | 'airport';
export type MaiOutfit = 'indoor' | 'outdoor' | 'airport';

/** Single outline colour per character (PLAN D2). */
export const STROKE = { huy: '#1B2238', mai: '#4A2A1E' } as const;

/** Character palettes (golden rule: Huy cool / frame-left, Mai warm / frame-right). */
export const PALETTE = {
  huy: { nightNavy: '#1E2A4A', paleBlue: '#6C8EBF' },
  mai: { sunnyYellow: '#F4B942', burntOrange: '#D9734E' },
  reunion: { a: '#F2A07B', b: '#F4B942' },
  sweater: { knit: '#F4B942', cable: '#D99A2B' },
} as const;

const EYES = '#3A2A22';

// Huy: 27, slim and slightly taller (~455 px crown-to-sole at scale 1).
const HUY_PROPORTIONS: CharacterAppearance['proportions'] = {
  headRadius: 54,
  torsoHeight: 134,
  shoulderWidth: 80,
  armLength: 134,
  legLength: 168,
};

// Mai: ~92% of Huy's height (~421 px).
const MAI_PROPORTIONS: CharacterAppearance['proportions'] = {
  headRadius: 51,
  torsoHeight: 124,
  shoulderWidth: 72,
  armLength: 123,
  legLength: 152,
};

const huyBase: Omit<CharacterAppearance, 'id'> = {
  strokeWidth: 3.5,
  strokeColor: STROKE.huy,
  colors: {
    skin: '#E7C3A0',
    hair: '#1C1F2B',
    hairHighlight: '#3A4258',
    eyeColor: EYES,
    shirt: '#8A94A6', // heather grey oversized tee
    pants: '#3A4256', // dark-grey sweatpants
    shoes: '#C9CDD4',
    accent: '#C9CDD4',
  },
  proportions: HUY_PROPORTIONS,
  styles: {
    headShape: 'oval',
    hairStyle: 'messy_fringe_short',
    outfitStyle: 'oversized_tee',
    bottomStyle: 'sweatpants_jogger',
    footwearStyle: 'knit_socks',
  },
  accessories: { glasses: 'round_wire_thin' },
};

const maiBase: Omit<CharacterAppearance, 'id'> = {
  strokeWidth: 3.5,
  strokeColor: STROKE.mai,
  colors: {
    skin: '#F0CDB2',
    hair: '#3B2620',
    hairHighlight: '#6B4637',
    eyeColor: EYES,
    shirt: '#F3E6CF', // cream knit top
    pants: '#4A5A78', // straight jeans
    shoes: '#5A3A2A',
    accent: '#E9D3B0',
    scarf: '#B5332E',
    scarfShadow: '#8E2522',
  },
  proportions: MAI_PROPORTIONS,
  styles: {
    headShape: 'round',
    hairStyle: 'half_up_bun_shoulder',
    outfitStyle: 'knit_top_cream',
    bottomStyle: 'straight_jeans',
    footwearStyle: 'knit_socks',
    // Small mole under Mai's OWN right eye. The kit names eyes anatomically, so this is
    // 'under_eye_right', and in front view it shows on FRAME-LEFT (kit FaceFeatures rightEyeX < 0).
    beautyMark: 'under_eye_right',
  },
  accessories: {},
};

export const HUY_LOOKS: Record<HuyOutfit, Omit<CharacterAppearance, 'id'>> = {
  home: huyBase,
  outside: {
    ...huyBase,
    colors: { ...huyBase.colors, pants: '#2E3442', shoes: '#E8E4DC' },
    styles: { ...huyBase.styles, bottomStyle: 'straight_jeans', footwearStyle: 'shoes' },
  },
  airport: {
    ...huyBase,
    colors: {
      ...huyBase.colors,
      coatColor: '#4F5B3A', // moss-green bomber
      coatShadow: '#3A4429',
      trim: '#2F3722',
      pants: '#2E3442',
      shoes: '#E8E4DC',
    },
    styles: { ...huyBase.styles, outfitStyle: 'bomber_jacket', bottomStyle: 'straight_jeans', footwearStyle: 'shoes' },
  },
};

export const MAI_LOOKS: Record<MaiOutfit, Omit<CharacterAppearance, 'id'>> = {
  indoor: maiBase,
  outdoor: {
    ...maiBase,
    colors: { ...maiBase.colors, coatColor: '#D8C3A0', coatShadow: '#B9A27E', trim: '#6B5640' },
    styles: { ...maiBase.styles, outfitStyle: 'trench_coat_belted', footwearStyle: 'shoes' },
    accessories: { scarf: 'scarf_knit', earbud: 'both' },
  },
  airport: {
    ...maiBase,
    colors: { ...maiBase.colors, coatColor: '#D8C3A0', coatShadow: '#B9A27E', trim: '#6B5640' },
    styles: { ...maiBase.styles, outfitStyle: 'trench_coat_belted', coatOpen: true, footwearStyle: 'shoes' },
    accessories: { scarf: 'scarf_knit' },
  },
};

/** Mai's resting blush (light blush is part of her design). */
export const MAI_BASE_BLUSH = 0.25;
