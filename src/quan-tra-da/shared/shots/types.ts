import type React from 'react';
import type {
  CharacterEyeGaze,
  CharacterPerformance,
  CharacterView,
  HandGesture,
  HandGripMode,
} from '@pinla/character-kit/types';
import type { CharacterId } from '../../characters';
import type { StallCamera, StallLighting } from '../../sets/TraDaStall';
import type { AudioAssetId } from '../audio/audioAssets';
import type { SeriesEmotion, SeriesGesture } from '../types';

/**
 * Beat-relative timeline anchor.
 * Shots resolve to frames from `script.ts` beat timings so audio re-generation
 * re-times every shot automatically without manual frame edits.
 */
export interface Anchor {
  /** Beat ID in `script.ts` (e.g. `'ep01_b01'`). */
  beat: string;
  /** Reference edge on the beat: start of speech, end of speech, or end of post-beat pause. */
  at: 'start' | 'end' | 'pauseEnd';
  /** Optional relative offset in seconds (can be positive or negative). */
  offsetSec?: number;
}

export type FramingPreset =
  | 'WS'
  | 'MS'
  | 'MCU'
  | 'CU'
  | 'TWO_SHOT'
  | 'INSERT';

export interface ShotRenderContext {
  /** Global episode frame (0-based). */
  frame: number;
  /** Global episode time in seconds. */
  timeSec: number;
  /** Frame index local to the current shot (0 at shot start). */
  shotFrame: number;
  /** Time in seconds elapsed since the start of the current shot. */
  shotTimeSec: number;
  /** Shot total duration in seconds. */
  shotDurationSec: number;
  /** Normalized progress 0..1 across the current shot. */
  shotProgress: number;
  /** Video FPS (30). */
  fps: number;
  /** Helper returning the global time in seconds of a keyword inside a beat. */
  atKeyword: (beatId: string, keyword: string) => number;
}

export type ShotFraming =
  | {
      preset: 'WS';
      pushIn?: boolean | number;
      quickZoom?: boolean;
    }
  | {
      preset: 'MS' | 'MCU' | 'CU';
      target: CharacterId;
      pushIn?: boolean | number;
      quickZoom?: boolean;
    }
  | {
      preset: 'TWO_SHOT';
      targets: [CharacterId, CharacterId];
      pushIn?: boolean | number;
      quickZoom?: boolean;
    }
  | {
      preset: 'INSERT';
      /** Renders full-frame insert content in 1080x1920 SVG/React coordinates. */
      render: (ctx: ShotRenderContext) => React.ReactNode;
    };

export interface ShotCameraOptions {
  /** Optional additive pan offset in px. */
  x?: number;
  /** Optional additive pan offset in px. */
  y?: number;
  /** Optional zoom multiplier override. */
  zoom?: number;
  /** Slow zoom push-in across the shot (`true` = 1.0 -> 1.08, or pass custom end factor e.g. 1.05). */
  pushIn?: boolean | number;
  /** 0.15s snap zoom at shot start. */
  quickZoom?: boolean;
  /** Override Far-layer Gaussian blur in px (MCU/CU default to 4–6 px). */
  farBlur?: number;
}

/**
 * Per-character performance state for a shot.
 * Off-screen characters carry forward their last state across cuts for continuity.
 */
export interface CharacterPerformanceState {
  /** Mood string mapped via `expressionMap.ts` to kit EmotionType + gaze/blink hints. */
  mood?: string;
  /** Explicit series emotion override (takes precedence over `mood`). */
  emotion?: SeriesEmotion;
  /** Pose / gesture preset. */
  gesture?: SeriesGesture;
  /** Optional per-shot view override (e.g. Hung switching to `front` in Tag, or Tuấn in S29). */
  view?: CharacterView;
  /** Additive body lean in degrees (negative = screen-left in front/3-4). */
  bodyLeanOffset?: number;
  /** Head pitch offset in degrees (+ = chin down, - = chin up). */
  headPitchOffset?: number;
  /** Additive head tilt in degrees. */
  headTiltOffset?: number;
  /** Additive hat tilt in degrees (e.g. pith helmet wobble on bump). */
  hatTiltOffset?: number;
  /** High-level gaze preset. */
  eyeGaze?: CharacterEyeGaze;
  /** Fine pupil horizontal offset (-1..1; negative = screen-left, positive = screen-right). */
  eyeLookX?: number;
  /** Fine pupil vertical offset (-1..1; negative = up, positive = down). */
  eyeLookY?: number;
  /** Explicit blink level (0 = open, 0.3..0.4 = half-lidded, 1 = closed). */
  blinkOverride?: number;
  /** Vertical brow asymmetry in px (e.g. one eyebrow raised). */
  browAsymmetry?: number;
  /** Character's own right hand gesture. */
  handGesture?: HandGesture;
  /** Character's own left hand gesture. */
  leftHandGesture?: HandGesture;
  /** Optional grip layering override for character's left hand ('auto' | 'grip_back' | 'grip_palm'). */
  leftHandGripMode?: HandGripMode;
  /** Optional grip layering override for character's right hand ('auto' | 'grip_back' | 'grip_palm'). */
  rightHandGripMode?: HandGripMode;
  /** IK/FK target override for character's own left arm. */
  leftArmTarget?: CharacterPerformance['leftArmTarget'];
  /** IK/FK target override for character's own right arm. */
  rightArmTarget?: CharacterPerformance['rightArmTarget'];
  /** Optional leg IK overrides (e.g. uncrossed seated legs). */
  leftLegTarget?: CharacterPerformance['leftLegTarget'];
  rightLegTarget?: CharacterPerformance['rightLegTarget'];
  /** Turned views: set false to keep far arm strictly behind far leg, torso, and near leg. */
  farArmOverFarLeg?: boolean;
  /** Optional explicit seatDrop override (px in character space) to keep pelvis anchored to stool across pose transitions. */
  seatDropOverride?: number;
  /** Additive vertical squash/stretch multiplier delta around 1.0 (e.g. ±0.03 ≈ ±5.5 px shoulder pulse; pelvis stays locked). */
  squashYOffset?: number;
  /** Sweat drop overlay on face. */
  showSweatDrop?: boolean;
  /** Freezes idle breathing/blinking when true (e.g. speechless freeze beat). */
  freezePose?: boolean;
  /** Tuấn's phone visibility/orientation in character's left hand, or Hùng's phone in right hand in Tag. */
  phoneSide?: 'screen' | 'back' | 'side' | 'hidden';
  /** Optional phone tilt rotation in degrees when held in hand (e.g. lowering phone from ear in S35). */
  phoneRotationDeg?: number;
  /** Soft #CFE8FF screen glow over Hùng's face & right hand in S34–S35. */
  phoneGlow?: boolean;
  /** When true, Tuấn's phone rests face-down on his edge of the tabletop (from S24 onward until table cleared in Tag). */
  phoneOnTable?: boolean;
  /** Whether Hùng holds sunflower seeds in his right hand (true in S01–S12, false from S13 onward). */
  holdingSeeds?: boolean;
  /** Hùng's installment notebook state ('pocket' default, 'held' in right hand, 'hidden' during insert/transition). */
  notebookState?: 'pocket' | 'held' | 'hidden';
  /** Tuấn's scarf mode: 'front' (default) or 'back' (ends swept back over shoulders, chest clear in S25). */
  scarfMode?: 'front' | 'back';
  /** Hung cracking/brushing sunflower seeds (spawns falling `seed_shells`). */
  crackSeeds?: boolean;
  /** Global timeSec when seed cracking starts (drives shell fall cycle). */
  seedCrackStartSec?: number;
  /** Chú Bảy holding the set's teapot in character's right hand (screen-left) to pour. */
  holdingTeapot?: boolean;
  /** Pour stream & puddle progress 0..1 when `holdingTeapot` is true. */
  pourProgress?: number;
  /** Chú Bảy holding `hand_fan` in character's right hand (screen-left). */
  holdingFan?: boolean;
  /** When true, `hand_fan` rests flat on the counter (e.g. S10b pour and S30+ after lowering). */
  fanOnCounter?: boolean;
  /** Chú Bảy hand fan wrist rotation in character's right hand (screen-left). */
  fanRotationDeg?: number;
  /** Tuấn's devil-face T-shirt print distortion 0..1. */
  devilDistort?: number;
}

export type CharacterPerformanceSpec =
  | CharacterPerformanceState
  | ((ctx: ShotRenderContext) => CharacterPerformanceState);

export interface ShotCue {
  /** Audio asset ID from `AUDIO_ASSETS`. */
  id: AudioAssetId;
  /** Anchor where this cue starts playing. */
  at: Anchor;
  /** Optional dB offset added to the manifest's `gainDb`. */
  gainOffsetDb?: number;
}

export type ShotOverlay = (ctx: ShotRenderContext) => React.ReactNode;

export interface Shot {
  id: string;
  scene?: string;
  start: Anchor;
  end: Anchor;
  framing: ShotFraming;
  camera?: ShotCameraOptions | ((ctx: ShotRenderContext) => ShotCameraOptions);
  /** Vertical jump offset (px) for the 4 tea glasses on the low table (e.g. table-slap impact). */
  tableGlassJump?: number | ((ctx: ShotRenderContext) => number);
  /** Optional lighting override for this shot (defaults to `'day'`). */
  lighting?: StallLighting | ((ctx: ShotRenderContext) => StallLighting);
  /** Optional fan spinning override (defaults to `lighting === 'day'`). */
  fanSpinning?: boolean | ((ctx: ShotRenderContext) => boolean);
  /** Frame when fan stops spinning (used to hold fan blade angle on power cut). */
  fanStopFrame?: number | ((ctx: ShotRenderContext) => number | undefined);
  /** Force CRT TV screen off (black) regardless of lighting. */
  tvOff?: boolean | ((ctx: ShotRenderContext) => boolean);
  /** Per-character performances; unspecified characters carry forward their previous state. */
  performances?: Partial<Record<CharacterId, CharacterPerformanceSpec>>;
  /** SFX or music cues triggered during this shot. */
  cues?: readonly ShotCue[];
  /** Optional SVG/React overlays rendered above the scene. */
  overlays?: readonly ShotOverlay[];
}

export interface ResolvedShot {
  shot: Shot;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

export interface ComputedCameraState {
  camera: StallCamera;
  farBlur: number;
}
