import type { ReactNode } from 'react';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type {
  CharacterAppearance,
  EmotionType,
  FootwearConfig,
  HeldProp,
  ScarfStripesConfig,
  ShortsConfig,
  ShoulderTowelConfig,
  TshirtPrintConfig,
} from '@pinla/character-kit/types';
import type { CharacterId } from '../characters';

/**
 * Offscreen / voice-only speakers (not rendered on the stall set).
 * Extend this union as new offscreen speakers appear.
 */
export type OffscreenSpeakerId = 'tong_dai';

/**
 * Extensible speaker ID union covering all on-screen characters + offscreen speakers.
 * Currently: `"hung" | "tuan" | "luc" | "chu_bay" | "tong_dai"`.
 */
export type SpeakerId = CharacterId | OffscreenSpeakerId;

/**
 * Series-level emotion vocabulary mapped onto `@pinla/character-kit` EmotionType.
 */
export type SeriesEmotion =
  | 'neutral'
  | 'smug'
  | 'shocked'
  | 'angry'
  | 'laughing'
  | 'speechless'
  | 'sleepy'
  | EmotionType;

/**
 * Series-level gesture/pose vocabulary mapped onto `@pinla/character-kit` PosePresetName.
 */
export type SeriesGesture =
  | 'idle'
  | 'seated'
  | 'pointing'
  | 'nodding'
  | 'table_slap'
  | 'squatting'
  | PosePresetName;

/**
 * Typed partial override for swapping a character's outfit per episode or scene
 * while preserving their body proportions, face, hairstyle, and voice.
 */
export interface OutfitSpec {
  /** Top garment style (shirt, jacket, layered_tee, tank_top, etc.). */
  top?: CharacterAppearance['styles']['outfitStyle'];
  /** Bottom garment style (pants, jeans, joggers, shorts). */
  bottom?: CharacterAppearance['styles']['bottomStyle'];
  /** K18: Shorts garment params when `bottom === 'shorts'`. */
  shorts?: ShortsConfig;
  /** Footwear style (shoes, knit_socks, honeycomb_sandals, slides, flip_flops). */
  footwear?: CharacterAppearance['styles']['footwearStyle'];
  /** K19: Optional color params for Vietnamese sandals. */
  footwearConfig?: FootwearConfig;
  /** Whether outer coat/jacket is worn open. */
  coatOpen?: boolean;
  /** K1: optional front T-shirt print slot (injected from episode). */
  tshirtPrint?: TshirtPrintConfig | null;
  /** K1: optional back T-shirt print slot (injected from episode). */
  tshirtBackPrint?: TshirtPrintConfig | null;
  /** K2: draw diagonal raglan shoulder seams on T-shirt tops. */
  raglanSeam?: boolean;
  /** K3: 2-4 colors for layered_tee (outermost last). */
  layeredTeeColors?: string[];
  /** K4: yellowed stain intensity (0..1) on tank_top. */
  tankStain?: number;
  /** K4: pattern for open_jacket / overshirt ('solid' | 'plaid'). */
  overshirtPattern?: 'solid' | 'plaid';
  /** K4: 3 plaid colors [base, primaryStripe, accentStripe]. */
  plaidColors?: [string, string, string];
  /** K4: roll open_jacket / overshirt sleeves to the elbows. */
  rolledSleeves?: boolean;
  /** K4: inner top visible in open_jacket front gap ('tshirt' | 'tank_top'). */
  openInnerTop?: 'tshirt' | 'tank_top';
  /** Headwear (set to `null` to remove default hat). */
  headwear?: CharacterAppearance['accessories']['hat'];
  /** K5: wear cap backwards. */
  capBackwards?: boolean;
  /** K6: hat dome color override. */
  hatColor?: string;
  /** K6: hat tilt in degrees (e.g. tilted pith_helmet). */
  hatTilt?: number;
  /** K6: optional badge ReactNode on pith_helmet. */
  hatBadge?: ReactNode;
  /** Eyewear (set to `null` to remove default glasses). */
  glasses?: CharacterAppearance['accessories']['glasses'];
  /** K9: glasses sitting position ('normal' | 'low'). */
  glassesPosition?: 'normal' | 'low';
  /** Neck scarf (set to `null` to remove default scarf). */
  scarf?: CharacterAppearance['accessories']['scarf'];
  /** K7: two-color stripe config for scarf_knit. */
  scarfStripes?: ScarfStripesConfig | null;
  /** K8: small towel draped over one shoulder. */
  shoulderTowel?: ShoulderTowelConfig | null;
  /** Additional accessories (necklace, wrist, backpack, etc.). */
  accessories?: Partial<
    Pick<
      CharacterAppearance['accessories'],
      'earring' | 'earbud' | 'necklace' | 'backpack' | 'leftWrist' | 'rightWrist'
    >
  >;
  /** Held props in left/right/both hands. */
  props?: {
    leftHand?: HeldProp | null;
    rightHand?: HeldProp | null;
    twoHand?: CharacterAppearance['accessories']['twoHandProp'];
  };
  /** Garment and prop color overrides. */
  colors?: Partial<
    Pick<
      CharacterAppearance['colors'],
      | 'shirt'
      | 'sleeve'
      | 'coatColor'
      | 'coatShadow'
      | 'accent'
      | 'trim'
      | 'pants'
      | 'shoes'
      | 'scarf'
      | 'scarfShadow'
      | 'propColor'
      | 'propAccent'
    >
  >;
}

/**
 * Signature visual traits for a character that should survive most outfit swaps.
 */
export interface CharacterSignature {
  /** Primary brand/club-inspired color hex. */
  color: string;
  /** Human-readable list of signature visual motifs & props. */
  elements: readonly string[];
  /** Default outfit keys that carry the signature elements. */
  preservedOutfitParts: readonly (keyof OutfitSpec)[];
}

/**
 * Series-standard dialogue beat driving ElevenLabs voice generation,
 * subtitles, and lip-sync timing.
 */
export type DialogueBeat = {
  /** Stable unique beat ID (e.g. "ep01_b01"). */
  id: string;
  /** Speaker ID from the extensible speaker registry. */
  speakerId: SpeakerId;
  /** English mood hint used for voice delivery and default expression hint. */
  mood: string;
  /** Exact Vietnamese text to speak (TTS & `atKeyword` timing). */
  textVn: string;
  /** English subtitle text displayed on screen. */
  textEn: string;
  /** Pause in seconds after this beat finishes. */
  pauseAfterSec: number;
  /** Optional extra transition gap (e.g. 0.8s fade-to-night) added after `pauseAfterSec`. */
  extraGapAfterSec?: number;
  /** Optional: start at the same time as another beat ID (mixed simultaneously in master audio). */
  simultaneousWith?: string;
  /** Optional voice FX applied post-TTS (e.g. 'phone' band-pass 300–3400 Hz + faint line noise). */
  voiceFx?: 'phone';
  /** Filled from the generated timeline JSON. */
  startSec?: number;
  /** Filled from the generated timeline JSON. */
  endSec?: number;
};

export interface EpisodeScript {
  /** Episode slug matching its folder name (e.g. "ep01-mua-tai"). */
  id: string;
  /** Episode number. */
  number: number;
  /** Episode title in Vietnamese. */
  title: string;
  /** Optional logline in Vietnamese. */
  logline?: string;
  /** Ordered list of dialogue beats. */
  beats: readonly DialogueBeat[];
}

/**
 * Standard Remotion composition props shared across all Quán Trà Đá episodes.
 * Allows toggling subtitles in Remotion Studio and via `--props='{"showSubtitles":false}'` on render.
 */
export interface SeriesEpisodeProps {
  /** Whether to render on-screen subtitles (defaults to `true`). */
  showSubtitles?: boolean;
}

/** Word-level timestamp produced by ElevenLabs `/with-timestamps` and consumed by kit lip-sync. */
export interface WordTimestamp {
  word: string;
  startSec: number;
  endSec: number;
}

/** Generated timeline entry written by `scripts/generate-quan-tra-da-voice.ts`. */
export interface GeneratedBeatTiming {
  id: string;
  speakerId: SpeakerId;
  mood: string;
  textVn: string;
  hash: string;
  simultaneousWith?: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  words: WordTimestamp[];
}

export interface GeneratedEpisodeTimeline {
  episode: string;
  modelId: string;
  totalDurationSec: number;
  beats: GeneratedBeatTiming[];
}
