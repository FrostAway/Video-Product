import { ChuBay, chuBayDefinition, chuBayOutfits } from './chuBay';
import { Hung, hungDefinition, hungOutfits } from './hung';
import { Luc, lucDefinition, lucOutfits } from './luc';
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
} as const;

export type CharacterId = keyof typeof CHARACTER_REGISTRY;

export const EP01_CAST_IDS: readonly CharacterId[] = [
  'hung',
  'tuan',
  'luc',
  'chu_bay',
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
export { ChuBay, chuBayDefinition, chuBayOutfits } from './chuBay';
export { Hung, hungDefinition, hungOutfits } from './hung';
export { Luc, lucDefinition, lucOutfits } from './luc';
export { Tuan, tuanDefinition, tuanOutfits } from './tuan';
