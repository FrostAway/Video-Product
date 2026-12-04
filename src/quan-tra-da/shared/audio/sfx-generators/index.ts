import type { StereoBuffer } from '../dsp';
import { BLING_SPEC, generateBling } from './bling';
import { BOOK_SLAM_SPEC, generateBookSlam } from './book_slam';
import { CANE_TAP_SPEC, generateCaneTap } from './cane_tap';
import { COMEDIC_STING_SPEC, generateComedicSting } from './comedic_sting';
import { CRICKETS_SPEC, generateCrickets } from './crickets';
import { CROW_CAW_SPEC, generateCrowCaw } from './crow_caw';
import { DING_SPEC, generateDing } from './ding';
import { DUN_DUN_DUNNN_SPEC, generateDunDunDunnn } from './dun_dun_dunnn';
import { ENGINE_PASS_BY_SPEC, generateEnginePassBy } from './engine_pass_by';
import { ENGINE_REV_SPEC, generateEngineRev } from './engine_rev';
import { generateGlassShatter, GLASS_SHATTER_SPEC } from './glass_shatter';
import { generateKettleWhistle, KETTLE_WHISTLE_SPEC } from './kettle_whistle';
import { generateMarkerSqueak, MARKER_SQUEAK_SPEC } from './marker_squeak';
import { generateNightInsects, NIGHT_INSECTS_SPEC } from './night_insects';
import { generatePenScratch, PEN_SCRATCH_SPEC } from './pen_scratch';
import { generatePop, POP_SPEC } from './pop';
import { generatePourSpill, POUR_SPILL_SPEC } from './pour_spill';
import { generatePowerOff, POWER_OFF_SPEC } from './power_off';
import { generateRadioStatic, RADIO_STATIC_SPEC } from './radio_static';
import { generateRunningSteps, RUNNING_STEPS_SPEC } from './running_steps';
import { generateStreetAmbience, STREET_AMBIENCE_SPEC } from './street_ambience';
import { generateSwoosh, SWOOSH_SPEC } from './swoosh';
import { generateTableSlap, TABLE_SLAP_SPEC } from './table_slap';
import { generateWhooshRise, WHOOSH_RISE_SPEC } from './whoosh_rise';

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
  running_steps: {
    id: 'running_steps',
    kind: 'sfx',
    durationSec: RUNNING_STEPS_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...RUNNING_STEPS_SPEC },
    generate: generateRunningSteps,
  },
  crow_caw: {
    id: 'crow_caw',
    kind: 'sfx',
    durationSec: CROW_CAW_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...CROW_CAW_SPEC },
    generate: generateCrowCaw,
  },
  marker_squeak: {
    id: 'marker_squeak',
    kind: 'sfx',
    durationSec: MARKER_SQUEAK_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...MARKER_SQUEAK_SPEC },
    generate: generateMarkerSqueak,
  },
  whoosh_rise: {
    id: 'whoosh_rise',
    kind: 'sfx',
    durationSec: WHOOSH_RISE_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...WHOOSH_RISE_SPEC },
    generate: generateWhooshRise,
  },
  ding: {
    id: 'ding',
    kind: 'sfx',
    durationSec: DING_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...DING_SPEC },
    generate: generateDing,
  },
  bling: {
    id: 'bling',
    kind: 'sfx',
    durationSec: BLING_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...BLING_SPEC },
    generate: generateBling,
  },
  radio_static: {
    id: 'radio_static',
    kind: 'sfx',
    durationSec: RADIO_STATIC_SPEC.durationSec,
    loop: false,
    gainDb: -22,
    spec: { ...RADIO_STATIC_SPEC },
    generate: generateRadioStatic,
  },
  cane_tap: {
    id: 'cane_tap',
    kind: 'sfx',
    durationSec: CANE_TAP_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...CANE_TAP_SPEC },
    generate: generateCaneTap,
  },
  swoosh: {
    id: 'swoosh',
    kind: 'sfx',
    durationSec: SWOOSH_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...SWOOSH_SPEC },
    generate: generateSwoosh,
  },
  book_slam: {
    id: 'book_slam',
    kind: 'sfx',
    durationSec: BOOK_SLAM_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...BOOK_SLAM_SPEC },
    generate: generateBookSlam,
  },
  comedic_sting: {
    id: 'comedic_sting',
    kind: 'sfx',
    durationSec: COMEDIC_STING_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...COMEDIC_STING_SPEC },
    generate: generateComedicSting,
  },
  pen_scratch: {
    id: 'pen_scratch',
    kind: 'sfx',
    durationSec: PEN_SCRATCH_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...PEN_SCRATCH_SPEC },
    generate: generatePenScratch,
  },
  kettle_whistle: {
    id: 'kettle_whistle',
    kind: 'sfx',
    durationSec: KETTLE_WHISTLE_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...KETTLE_WHISTLE_SPEC },
    generate: generateKettleWhistle,
  },
  pop: {
    id: 'pop',
    kind: 'sfx',
    durationSec: POP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...POP_SPEC },
    generate: generatePop,
  },
  engine_rev: {
    id: 'engine_rev',
    kind: 'sfx',
    durationSec: ENGINE_REV_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...ENGINE_REV_SPEC },
    generate: generateEngineRev,
  },
  engine_pass_by: {
    id: 'engine_pass_by',
    kind: 'sfx',
    durationSec: ENGINE_PASS_BY_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...ENGINE_PASS_BY_SPEC },
    generate: generateEnginePassBy,
  },
};

export type SfxAssetId = keyof typeof SFX_GENERATORS;
