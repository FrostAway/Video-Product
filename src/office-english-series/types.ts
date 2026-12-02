import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type {
  CharacterAppearance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';

export type OfficeSfxType =
  | 'alarm_pulse'
  | 'slack_ping'
  | 'record_scratch'
  | 'boom_impact'
  | 'keyboard_smash'
  | 'sparkle_ding'
  | 'victory_fanfare'
  | 'crickets_loop'
  | 'whoosh_transition'
  | 'coffee_hiss'
  | 'coffee_machine_brew'
  | 'zombie_footsteps'
  | 'button_click'
  | 'pop_ding'
  | 'heavy_footsteps'
  | 'radar_alert'
  | 'switch_click'
  | 'coffee_sip'
  | 'crickets_short'
  | 'card_flip'
  | 'email_ping'
  | 'whoosh_send'
  | 'boss_email_gong'
  | 'clock_tick_slow'
  | 'radar_beep'
  | 'power_up_charge'
  | 'cartoon_sprint_whoosh'
  | 'skid_stop'
  | 'slurp_drink'
  | 'power_down_fail'
  | 'clock_fast_tick'
  | 'rewind_whoosh'
  | 'pen_scribble'
  | 'laptop_slam_close'
  | 'desk_thud';

export interface CharacterAppearanceOverrides {
  strokeWidth?: number;
  strokeColor?: string;
  colors?: Partial<CharacterAppearance['colors']>;
  proportions?: Partial<CharacterAppearance['proportions']>;
  styles?: Partial<CharacterAppearance['styles']>;
  accessories?: Partial<CharacterAppearance['accessories']>;
}

/**
 * Strongly typed Character Kit configuration for an episode cast member.
 * Supports referencing a built-in preset (`presetId`), providing a full
 * `appearance`, and/or applying partial `appearanceOverrides`.
 */
export interface EpisodeCharacterKitProps {
  /** Optional built-in Character Kit preset id (e.g. 'preset-01-minh'). */
  presetId?: string;
  /** Optional full CharacterAppearance definition. */
  appearance?: CharacterAppearance;
  /** Optional partial overrides applied on top of preset/default appearance. */
  appearanceOverrides?: CharacterAppearanceOverrides;
  /** Default 6-view orientation (never uses scaleX(-1)). */
  defaultView?: CharacterView;
  /** Default pose preset from Character Kit. */
  defaultPose?: PosePresetName;
  /** Default facial emotion preset. */
  defaultEmotion?: EmotionType;
  /** Default canvas X position on 1080x1920 stage. */
  x?: number;
  /** Default canvas Y position on 1080x1920 stage. */
  y?: number;
  /** Default character scale multiplier. */
  scale?: number;
  /** Optional static performance nudges. */
  eyeLookX?: number;
  eyeLookY?: number;
  blushIntensity?: number;
  tearLevel?: number;
  headTiltOffset?: number;
  bodyLeanOffset?: number;
}

/**
 * Dynamic cast member definition. Characters are declared per episode,
 * never hardcoded across the series.
 */
export interface EpisodeCharacterConfig {
  id: string;
  displayName: string;
  kitProps: EpisodeCharacterKitProps;
}

/**
 * Single master voiceover track configuration per episode.
 */
export interface MasterAudioConfig {
  /** Path relative to `public/` for `staticFile()`, e.g. 'office-english/audio/ep01_master.mp3'. */
  src: string;
  /** When false, previewing works safely without requiring the MP3 file on disk. */
  useAudio: boolean;
  /** Optional explicit master audio duration in seconds for dynamic frame calculation. */
  durationSec?: number;
  /** Optional audio playback volume (0..1, default 1). */
  volume?: number;
}

/**
 * Optional short rhythmic caption chunk inside a DialogueBeat's [startSec, endSec] window.
 */
export interface SubtitleChunk {
  startSec: number;
  endSec: number;
  en: string;
  vi: string;
  highlight?: string | string[];
}

/**
 * Single dialogue or narration beat in an episode timeline.
 * Activates lip-sync ONLY for `speakerId` during `[startSec, endSec]`.
 */
export interface DialogueBeat {
  id: string;
  speakerId: string | 'narrator';
  startSec: number;
  endSec: number;
  textEn: string;
  highlightEn?: string[];
  textVn: string;
  subtitleChunks?: SubtitleChunk[];
  mood?: EmotionType | (string & {});
  pose?: PosePresetName;
  view?: CharacterView;
  /** Optional silence gap (in seconds) after this beat when generating master voiceover. */
  pauseAfterSec?: number;
}

/**
 * Programmatic SFX cue placed on the episode timeline.
 */
export interface SfxCue {
  id: string;
  type: OfficeSfxType | (string & {});
  startSec: number;
  volume?: number;
}

/**
 * Complete episode definition with dynamic cast, single master audio,
 * dialogue beats, and SFX cues.
 */
export interface EpisodeSchema {
  id: string;
  episodeNumber: number;
  title: string;
  subtitle?: string;
  fps?: number;
  outroPaddingSec?: number;
  cast: Record<string, EpisodeCharacterConfig>;
  masterAudio: MasterAudioConfig;
  beats: DialogueBeat[];
  sfxCues: SfxCue[];
}
