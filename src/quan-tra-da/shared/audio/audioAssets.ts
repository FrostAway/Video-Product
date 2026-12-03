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
};

export type AudioAssetId = keyof typeof AUDIO_ASSETS;
