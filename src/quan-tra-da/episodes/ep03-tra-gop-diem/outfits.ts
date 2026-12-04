import React from 'react';
import { hungOutfits } from '../../characters/hung';
import { lucOutfits } from '../../characters/luc';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import type { OutfitSpec } from '../../shared/types';

/**
 * Typed keyframeable disguise state for Hùng in Episode 3 ("Trả góp điểm").
 */
export interface HungEp03State {
  maskPosition: 'on' | 'chin';
  glassesPosition: 'normal' | 'low' | 'askew';
  /** 0..1 facial soot intensity (used in S43–S44). */
  soot: number;
  /** 0..1 spiky frazzled hair tufts (used in S43–S44). */
  hairFrazzled: number;
  /** Optional CayFx face flush (0..1). */
  faceFlush?: number;
  faceFlushColor?: string;
}

export const HUNG_EP03_DEFAULT_STATE: HungEp03State = {
  maskPosition: 'on',
  glassesPosition: 'normal',
  soot: 0,
  hairFrazzled: 0,
};

/**
 * Builds Hùng's Episode 3 disguise `OutfitSpec`:
 * - Inside-out red/cream raglan tee (`insideOut: true`)
 * - Light-blue pleated surgical mask (`#A9D4E8`, `on` | `chin`)
 * - Dark tinted sunglasses (`#2B2B2B` / `#1A1A1A`, `normal` | `low` | `askew` with CHAR-LEFT arm slipped off)
 * - Backwards red cap, khaki trousers, honeycomb sandals unchanged.
 */
export function buildHungEp03Outfit(state: HungEp03State): OutfitSpec {
  return {
    ...hungOutfits.default,
    insideOut: true,
    tshirtPrint: {
      component: React.createElement(CannonPrint, { flipX: true }),
      wear: 0.3,
      scale: 0.9,
      offsetY: -8,
      offsetX: 3,
    },
    faceMask: {
      position: state.maskPosition,
      color: '#A9D4E8',
    },
    glasses: 'sunglasses',
    glassesPosition: state.glassesPosition,
    glassesAskewSide: 'left',
    accessories: {
      ...hungOutfits.default.accessories,
      glassesLens: 'tinted',
      glassesFrameColor: '#1A1A1A',
    },
    soot: state.soot,
    hairFrazzled: state.hairFrazzled,
    faceFlush: state.faceFlush,
    faceFlushColor: state.faceFlushColor,
  };
}

export type LucEp03OuterState = 'on' | 'off' | 'half';

/**
 * Builds Lực's Episode 3 `layered_tee` outfit:
 * - Inner: yellow `#F2C94C` (collar line)
 * - Middle: sky blue `#92CDEE` (plain)
 * - Outer: plain red `#D23B32` with white raglan sleeves `#F5F2EA`
 * - `outerState`: `'on' | 'off' | 'half'` (half side `'right'` = CHAR-RIGHT arm stays in sleeve)
 */
export function buildLucEp03Outfit(
  outerState: LucEp03OuterState = 'on',
  poofProgress?: number
): OutfitSpec {
  return {
    ...lucOutfits.default,
    top: 'layered_tee',
    raglanSeam: true,
    layeredTeeColors: ['#F2C94C', '#92CDEE', '#D23B32'],
    layeredTeeOuterState: outerState,
    layeredTeeHalfSide: 'right',
    layeredTeePoofProgress: poofProgress,
    colors: {
      ...lucOutfits.default.colors,
      shirt: '#D23B32',
      sleeve: '#F5F2EA',
      trim: '#F2C94C',
    },
  };
}
