import { BacTai, bacTaiDefinition, bacTaiOutfits } from './bacTai';
import { ChuBay, chuBayDefinition, chuBayOutfits } from './chuBay';
import { Cuong, cuongDefinition, cuongOutfits } from '../shared/characters/cuong';
import { Hung, hungDefinition, hungOutfits } from './hung';
import { Khai, khaiDefinition, khaiOutfits } from './khai';
import { Luc, lucDefinition, lucOutfits } from './luc';
import { Manh, manhDefinition, manhOutfits } from './manh';
import { Minh, minhDefinition, minhOutfits } from './minh';
import { OngSau, ongSauDefinition, ongSauOutfits } from './ongSau';
import { Phong, phongDefinition, phongOutfits } from '../shared/characters/phong';
import { Tuan, tuanDefinition, tuanOutfits } from './tuan';

/**
 * Extensible character registry for "Quán Trà Đá".
 *
 * Adding a new character:
 * 1. Create `src/quan-tra-da/characters/<id>.ts` exporting `<id>Definition`, `<id>Outfits`, and `<Name>`.
 * 2. Add one entry to `CHARACTER_REGISTRY` below (lowercase snake_case key).
 * 3. Add one matching voice entry in `src/quan-tra-da/voiceConfig.ts`.
 * `CharacterId` and `SpeakerId` update automatically everywhere.
 */
export const CHARACTER_REGISTRY = {
  hung: {
    definition: hungDefinition,
    outfits: hungOutfits,
    Component: Hung,
  },
  tuan: {
    definition: tuanDefinition,
    outfits: tuanOutfits,
    Component: Tuan,
  },
  luc: {
    definition: lucDefinition,
    outfits: lucOutfits,
    Component: Luc,
  },
  chu_bay: {
    definition: chuBayDefinition,
    outfits: chuBayOutfits,
    Component: ChuBay,
  },
  minh: {
    definition: minhDefinition,
    outfits: minhOutfits,
    Component: Minh,
  },
  khai: {
    definition: khaiDefinition,
    outfits: khaiOutfits,
    Component: Khai,
  },
  ong_sau: {
    definition: ongSauDefinition,
    outfits: ongSauOutfits,
    Component: OngSau,
  },
  bac_tai: {
    definition: bacTaiDefinition,
    outfits: bacTaiOutfits,
    Component: BacTai,
  },
  cuong: {
    definition: cuongDefinition,
    outfits: cuongOutfits,
    Component: Cuong,
  },
  phong: {
    definition: phongDefinition,
    outfits: phongOutfits,
    Component: Phong,
  },
  manh: {
    definition: manhDefinition,
    outfits: manhOutfits,
    Component: Manh,
  },
} as const;

export type CharacterId = keyof typeof CHARACTER_REGISTRY;

export const EP01_CAST_IDS: readonly CharacterId[] = [
  'hung',
  'tuan',
  'luc',
  'chu_bay',
];

export const EP02_CAST_IDS: readonly CharacterId[] = [
  'hung',
  'tuan',
  'luc',
  'chu_bay',
  'minh',
  'khai',
  'ong_sau',
];

export {
  buildCastState,
  buildCharacterAppearance,
  createCastComponent,
  resolveSeriesEmotion,
  resolveSeriesGesture,
  type CastComponentProps,
  type CharacterDefinition,
} from './base';
export {
  BacTai,
  BAC_TAI_EXPRESSIONS,
  bacTaiDefinition,
  bacTaiOutfits,
  type BacTaiExpressionId,
} from './bacTai';
export { ChuBay, chuBayDefinition, chuBayOutfits } from './chuBay';
export { Hung, hungDefinition, hungOutfits } from './hung';
export {
  Manh,
  manhDefinition,
  manhOutfits,
  ManhPhone,
  MANH_CHAIR,
  MANH_NAME_TAG,
  MANH_SHOW_OFF_PROPS,
  manhShowOffPose,
} from './manh';
export { Khai, khaiDefinition, khaiOutfits } from './khai';
export { Luc, lucDefinition, lucOutfits } from './luc';
export { Minh, minhDefinition, minhOutfits } from './minh';
export { OngSau, ongSauDefinition, ongSauOutfits } from './ongSau';
export { Tuan, tuanDefinition, tuanOutfits, TuanLegacy, tuanLegacyDefinition, tuanLegacyOutfits } from './tuan';
export { Cuong, cuongDefinition, cuongOutfits } from '../shared/characters/cuong';
export { Phong, phongDefinition, phongOutfits } from '../shared/characters/phong';
