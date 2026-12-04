export type AudioAssetKind = 'sfx' | 'ambience' | 'music';
export type AudioAssetSource = 'synth' | 'elevenlabs';

export interface AudioAssetEntry {
  id: string;
  kind: AudioAssetKind;
  source: AudioAssetSource;
  durationSec: number;
  loop: boolean;
  /** Repo-relative path to the generated audio asset. */
  file: string;
  gainDb: number;
}

export const MUSIC_ASSETS_SPEC = {
  mafia_sting: {
    id: 'mafia_sting',
    requestedLengthMs: 10_000,
    targetDurationSec: 5.0,
    fadeOutSec: 0.3,
    gainDb: -10,
    prompt:
      'Original comedic "mob boss" sting, instrumental only: plucked mandolin motif over low pizzicato strings and a soft bass hit at the end, mysterious and tongue-in-cheek, slow tempo; must not resemble any existing film theme or song.',
  },
} as const;

/**
 * Canonical audio manifest for "Quán Trà Đá" (Episode 1 SFX, ambience, music, and phone-filtered voice).
 */
export const AUDIO_ASSETS: Record<string, AudioAssetEntry> = {
  dun_dun_dunnn: {
    id: 'dun_dun_dunnn',
    kind: 'sfx',
    source: 'synth',
    durationSec: 2.5,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/dun_dun_dunnn.wav',
    gainDb: -6,
  },
  pour_spill: {
    id: 'pour_spill',
    kind: 'sfx',
    source: 'synth',
    durationSec: 2.5,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/pour_spill.wav',
    gainDb: -9,
  },
  table_slap: {
    id: 'table_slap',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.0,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/table_slap.wav',
    gainDb: -6,
  },
  glass_shatter: {
    id: 'glass_shatter',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.5,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/glass_shatter.wav',
    gainDb: -8,
  },
  power_off: {
    id: 'power_off',
    kind: 'sfx',
    source: 'synth',
    durationSec: 2.5,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/power_off.wav',
    gainDb: -8,
  },
  crickets: {
    id: 'crickets',
    kind: 'sfx',
    source: 'synth',
    durationSec: 3.0,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/crickets.wav',
    gainDb: -12,
  },
  street_ambience: {
    id: 'street_ambience',
    kind: 'ambience',
    source: 'synth',
    durationSec: 30.0,
    loop: true,
    file: 'src/quan-tra-da/assets/sfx/street_ambience.wav',
    gainDb: -24,
  },
  night_insects: {
    id: 'night_insects',
    kind: 'ambience',
    source: 'synth',
    durationSec: 15.0,
    loop: true,
    file: 'src/quan-tra-da/assets/sfx/night_insects.wav',
    gainDb: -22,
  },
  mafia_sting: {
    id: 'mafia_sting',
    kind: 'music',
    source: 'elevenlabs',
    durationSec: 5.0,
    loop: false,
    file: 'src/quan-tra-da/assets/music/mafia_sting.wav',
    gainDb: -10,
  },
  ep01_b29_phone: {
    id: 'ep01_b29_phone',
    kind: 'sfx',
    source: 'synth',
    durationSec: 2.93,
    loop: false,
    file: 'public/quan-tra-da/audio/ep01-mua-tai_beats/ep01_b29_phone.wav',
    gainDb: 0,
  },
  running_steps: {
    id: 'running_steps',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.35,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/running_steps.wav',
    gainDb: -8,
  },
  crow_caw: {
    id: 'crow_caw',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.15,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/crow_caw.wav',
    gainDb: -7,
  },
  marker_squeak: {
    id: 'marker_squeak',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.65,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/marker_squeak.wav',
    gainDb: -10,
  },
  whoosh_rise: {
    id: 'whoosh_rise',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.2,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/whoosh_rise.wav',
    gainDb: -9,
  },
  ding: {
    id: 'ding',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.75,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/ding.wav',
    gainDb: -7,
  },
  bling: {
    id: 'bling',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.45,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/bling.wav',
    gainDb: -8,
  },
  radio_static: {
    id: 'radio_static',
    kind: 'sfx',
    source: 'synth',
    durationSec: 5.1,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/radio_static.wav',
    gainDb: -22,
  },
  cane_tap: {
    id: 'cane_tap',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.35,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/cane_tap.wav',
    gainDb: -7,
  },
  swoosh: {
    id: 'swoosh',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.28,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/swoosh.wav',
    gainDb: -9,
  },
  book_slam: {
    id: 'book_slam',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.45,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/book_slam.wav',
    gainDb: -6,
  },
  comedic_sting: {
    id: 'comedic_sting',
    kind: 'sfx',
    source: 'synth',
    durationSec: 1.2,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/comedic_sting.wav',
    gainDb: -8,
  },
  pen_scratch: {
    id: 'pen_scratch',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.38,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/pen_scratch.wav',
    gainDb: -10,
  },
  kettle_whistle: {
    id: 'kettle_whistle',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.85,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/kettle_whistle.wav',
    gainDb: -9,
  },
  pop: {
    id: 'pop',
    kind: 'sfx',
    source: 'synth',
    durationSec: 0.18,
    loop: false,
    file: 'src/quan-tra-da/assets/sfx/pop.wav',
    gainDb: -6,
  },
};

export type AudioAssetId = keyof typeof AUDIO_ASSETS;
