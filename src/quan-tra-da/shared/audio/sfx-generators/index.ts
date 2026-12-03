import type { StereoBuffer } from '../dsp';
import { CRICKETS_SPEC, generateCrickets } from './crickets';
import { DUN_DUN_DUNNN_SPEC, generateDunDunDunnn } from './dun_dun_dunnn';
import { generateGlassShatter, GLASS_SHATTER_SPEC } from './glass_shatter';
import { generateNightInsects, NIGHT_INSECTS_SPEC } from './night_insects';
import { generatePourSpill, POUR_SPILL_SPEC } from './pour_spill';
import { generatePowerOff, POWER_OFF_SPEC } from './power_off';
import {
  generateStreetAmbience,
  STREET_AMBIENCE_SPEC,
} from './street_ambience';
import { generateTableSlap, TABLE_SLAP_SPEC } from './table_slap';

export interface SfxGeneratorEntry {
  id: string;
  kind: 'sfx' | 'ambience';
  durationSec: number;
  loop: boolean;
  gainDb: number;
  spec: Record<string, unknown>;
  generate: (sampleRate?: number) => StereoBuffer;
}

export const SFX_GENERATORS: Record<string, SfxGeneratorEntry> = {
  dun_dun_dunnn: {
    id: 'dun_dun_dunnn',
    kind: 'sfx',
    durationSec: DUN_DUN_DUNNN_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...DUN_DUN_DUNNN_SPEC },
    generate: generateDunDunDunnn,
  },
  pour_spill: {
    id: 'pour_spill',
    kind: 'sfx',
    durationSec: POUR_SPILL_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...POUR_SPILL_SPEC },
    generate: generatePourSpill,
  },
  table_slap: {
    id: 'table_slap',
    kind: 'sfx',
    durationSec: TABLE_SLAP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...TABLE_SLAP_SPEC },
    generate: generateTableSlap,
  },
  glass_shatter: {
    id: 'glass_shatter',
    kind: 'sfx',
    durationSec: GLASS_SHATTER_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...GLASS_SHATTER_SPEC },
    generate: generateGlassShatter,
  },
  power_off: {
    id: 'power_off',
    kind: 'sfx',
    durationSec: POWER_OFF_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...POWER_OFF_SPEC },
    generate: generatePowerOff,
  },
  crickets: {
    id: 'crickets',
    kind: 'sfx',
    durationSec: CRICKETS_SPEC.durationSec,
    loop: false,
    gainDb: -12,
    spec: { ...CRICKETS_SPEC },
    generate: generateCrickets,
  },
  street_ambience: {
    id: 'street_ambience',
    kind: 'ambience',
    durationSec: STREET_AMBIENCE_SPEC.durationSec,
    loop: true,
    gainDb: -24,
    spec: { ...STREET_AMBIENCE_SPEC },
    generate: generateStreetAmbience,
  },
  night_insects: {
    id: 'night_insects',
    kind: 'ambience',
    durationSec: NIGHT_INSECTS_SPEC.durationSec,
    loop: true,
    gainDb: -22,
    spec: { ...NIGHT_INSECTS_SPEC },
    generate: generateNightInsects,
  },
};

export type SfxAssetId = keyof typeof SFX_GENERATORS;
