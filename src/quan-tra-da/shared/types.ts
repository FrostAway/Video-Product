import type { ReactNode } from 'react';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type {
  CharacterAppearance,
  DressShirtTieConfig,
  EmotionType,
  FaceMaskConfig,
  FootwearConfig,
  HairStyle,
  HalfHelmetConfig,
  HatBadgeConfig,
  HeldProp,
  MustacheConfig,
  PoloShirtConfig,
  PriceTagConfig,
  ScarfCheckeredConfig,
  ScarfStripesConfig,
  ShortsConfig,
  ShoulderTowelConfig,
  TrackPantsConfig,
  TshirtPrintConfig,
  VerticalStripesConfig,
  WindbreakerConfig,
} from '@pinla/character-kit/types';
import type { CharacterId } from '../characters';

/**
 * Offscreen / voice-only speakers (not rendered on the stall set).
 */
export type OffscreenSpeakerId = 'tong_dai';

/**
 * Extensible speaker ID union covering all on-screen characters + offscreen speakers.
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
  /** K21: Polo shirt params when `top === 'polo_shirt'`. */
  poloShirt?: PoloShirtConfig;
  /** K24: Track pants params when `bottom === 'track_pants'`. */
  trackPants?: TrackPantsConfig;
  /** K25: Vertical stripes pattern for T-shirts. */
  tshirtStripes?: VerticalStripesConfig | null;
  /** K25: Per-layer vertical stripes for layered_tee. */
  layeredTeeStripes?: Array<VerticalStripesConfig | null>;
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
  /** K33: wear tshirt / oversized_tee inside-out. */
  insideOut?: boolean;
  /** K36: independent mustache parameters. */
  mustache?: MustacheConfig | null;
  /** K39: windbreaker jacket parameters when top === 'windbreaker'. */
  windbreaker?: WindbreakerConfig;
  /** K43: outer layer state on layered_tee ('on' | 'off' | 'half'). */
  layeredTeeOuterState?: 'on' | 'off' | 'half';
  /** K43: character-relative arm remaining inside outer sleeve when 'half'. */
  layeredTeeHalfSide?: 'left' | 'right';
  /** K43: cartoon dust "poof" transition progress (0..1). */
  layeredTeePoofProgress?: number;
  /** K44: facial soot intensity (0..1). */
  soot?: number;
  /** K44: spiky frazzled hair tufts intensity (0..1). */
  hairFrazzled?: number;
  /** K45: red face flush level (0..1). */
  faceFlush?: number;
  /** K45: flush tint color. */
  faceFlushColor?: string;
  /** K46: outermost layer type for layered_tee ('tee' | 'dress_shirt_tie'). */
  layeredTeeOuterType?: 'tee' | 'dress_shirt_tie';
  /** K46: dress shirt + tie config when layeredTeeOuterType === 'dress_shirt_tie'. */
  dressShirt?: DressShirtTieConfig;
  /** K47: per-layer collar rim colors for layered_tee. */
  layeredTeeCollarColors?: Array<string | undefined>;
  /** K49: pockets turned out progress (0..1.2). */
  pocketsOut?: number;
  /** K49: pocket lining color. */
  liningColor?: string;
  /** K51: optional per-episode hair style override (e.g. Phong changes hair every issue). */
  hairStyle?: HairStyle;
  /** K51: darker hairline root band color for spiky_up. */
  rootColor?: string;
  /** K52: buck teeth toggle. */
  buckTeeth?: boolean;
  /** K50: hanging price tag accessory. */
  priceTag?: PriceTagConfig | null;
  /** Headwear (set to `null` to remove default hat). */
  headwear?: CharacterAppearance['accessories']['hat'];
  /** K37: half-face helmet options when headwear === 'half_helmet'. */
  halfHelmet?: HalfHelmetConfig;
  /** K5: wear cap backwards. */
  capBackwards?: boolean;
  /** K6: hat dome color override. */
  hatColor?: string;
  /** K6: hat tilt in degrees (e.g. tilted pith_helmet). */
  hatTilt?: number;
  /** K6 / K31: optional badge ReactNode or HatBadgeConfig on pith_helmet. */
  hatBadge?: ReactNode | HatBadgeConfig | null;
  /** Eyewear (set to `null` to remove default glasses). */
  glasses?: CharacterAppearance['accessories']['glasses'];
  /** K9 / K35 / K58: glasses sitting position ('normal' | 'low' | 'askew' | 'forehead'). */
  glassesPosition?: 'normal' | 'low' | 'askew' | 'forehead';
  /** K58: continuous 0..1 progress from normal eye position (0) to pushed onto forehead (1). */
  glassesForeheadProgress?: number;
  /** K35: character-relative ear side that the temple arm slipped off when 'askew'. */
  glassesAskewSide?: 'left' | 'right';
  /** K34: face mask accessory ('on' | 'chin'). */
  faceMask?: FaceMaskConfig | null;
  /** Neck scarf (set to `null` to remove default scarf). */
  scarf?: CharacterAppearance['accessories']['scarf'];
  /** K38: scarf wrap style ('two_tails' | 'single_tail'). */
  scarfWrap?: 'two_tails' | 'single_tail';
  /** K38: character-relative side for hanging tail when 'single_tail'. */
  scarfTailSide?: 'left' | 'right';
  /** K7: two-color stripe config for scarf_knit. */
  scarfStripes?: ScarfStripesConfig | null;
  /** K38: checkered pattern config for scarf_knit. */
  scarfCheckered?: ScarfCheckeredConfig | null;
  /** K8: small towel draped over one shoulder. */
  shoulderTowel?: ShoulderTowelConfig | null;
  /** Additional accessories (necklace, wrist, rings, glasses lens/frame, scarf mode/fringe, backpack, etc.). */
  accessories?: Partial<
    Pick<
      CharacterAppearance['accessories'],
      | 'earring'
      | 'earbud'
      | 'necklace'
      | 'goldChainThickness'
      | 'backpack'
      | 'leftWrist'
      | 'rightWrist'
      | 'leftRing'
      | 'rightRing'
      | 'glassesLens'
      | 'glassesFrameColor'
      | 'glassesForeheadProgress'
      | 'scarfMode'
      | 'scarfPeek'
      | 'scarfOverFaceProgress'
      | 'scarfOneHandSide'
      | 'scarfArc'
      | 'scarfFringeColor'
    >
  >;
  /** Held props in left/right/both hands. */
  props?: {
    leftHand?: HeldProp | null;
    rightHand?: HeldProp | null;
    twoHand?: CharacterAppearance['accessories']['twoHandProp'];
  };
  /** Garment, hair, and prop color overrides. */
  colors?: Partial<
    Pick<
      CharacterAppearance['colors'],
      | 'hair'
      | 'hairHighlight'
      | 'hairShadow'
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
  /** Exact Vietnamese text for timeline, word cues, name tags, and subtitles. */
  textVn: string;
  /** Optional text sent to ElevenLabs TTS (e.g. with English Audio Tags in `[...]`); never stripped before sending and never shown in subtitles. */
  ttsText?: string;
  /** Optional English subtitle text (used when rendering/exporting EN subtitles). */
  textEn?: string;
  /** True for inner monologue beats (reverb + slight low-pass, NO lip-sync). */
  inner?: boolean;
  /** Playback of an existing beat from another episode (not a TTS beat). */
  playbackOf?: {
    episode: string;
    beatId: string;
    trimStartSec?: number;
    trimDurationSec?: number;
  };
  /** Pause in seconds after this beat finishes. */
  pauseAfterSec: number;
  /** Optional extra transition gap (e.g. 0.8s fade-to-night) added after `pauseAfterSec`. */
  extraGapAfterSec?: number;
  /** Optional: start at the same time as another beat ID (mixed simultaneously in master audio). */
  simultaneousWith?: string;
  /** Optional voice FX applied post-TTS ('phone' band-pass, 'inner' reverb+lowpass, 'far_fade' large reverb+fade-out, 'radio' old radio band-pass + static). */
  voiceFx?: 'phone' | 'inner' | 'far_fade' | 'radio';
  /** Optional chorus speakers: generates one TTS file per speaker and mixes them as a single beat with 0–80ms offsets. */
  chorusSpeakers?: readonly SpeakerId[];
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
  /** Optional opening duration (in seconds) before beat 1 starts. */
  openingDurationSec?: number;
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

/** Per-speaker timing info for a chorus beat (used for per-speaker lip-sync). */
export interface GeneratedChorusMemberTiming {
  speakerId: SpeakerId;
  audioFile: string;
  offsetSec: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  words: WordTimestamp[];
}

/** Generated timeline entry written by `scripts/generate-quan-tra-da-voice.ts`. */
export interface GeneratedBeatTiming {
  id: string;
  speakerId: SpeakerId;
  mood: string;
  textVn: string;
  hash: string;
  simultaneousWith?: string;
  chorusMembers?: GeneratedChorusMemberTiming[];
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
