import type React from 'react';
import type { MouthParams } from '@pinla/character-kit/lipsync';
import type {
  CharacterPerformance,
  CharacterView,
  CountFingersConfig,
  HandGesture,
  MouthShape,
  SecondaryMotion,
} from '@pinla/character-kit/types';
import type { Anchor } from '../shared/shots';
import type { DialogueBeat, OutfitSpec, SeriesEmotion, SeriesGesture } from '../shared/types';
import type { NewsPanelContent, NewsPanelMode, NewsPanelTheme } from './NewsPanel';
import type { CameraViewport } from './camera';

export type BanTinFramingCode =
  | 'WS'
  | 'MS'
  | 'MCU'
  | 'CU'
  | 'TWO_SHOT'
  | 'INSERT'
  | 'CARD';

export interface SceneShotDef {
  id: string;
  beatAnchor: string;
  framing: BanTinFramingCode;
  note: string;
  start: Anchor;
  end: Anchor;
}

export interface ScenePanelCue {
  id: string;
  startShot: string;
  theme?: NewsPanelTheme;
  mode?: NewsPanelMode;
  content?: NewsPanelContent;
  fastFlip?: boolean;
  tickerText?: string;
}

export interface SceneRentStep {
  startShot: string;
  amountVnd: number;
  /** Optional shake amplitude in degrees when jumping to this value (default ±2°). */
  shakeDeg?: number;
  /** Incremental tally marks added when this step triggers (used for continuity). */
  tallyAdd?: number;
  /** Optional smooth ramp duration (s) for tally marks. */
  tallyRampSec?: number;
}

export interface SceneLucLayerChange {
  startShot: string;
  middleLayer?: 'default' | 'mu' | 'barca' | 'chelsea';
  outerState?: 'worn' | 'held_off';
  poof?: boolean;
}

export interface SceneSfxCue {
  key: string;
  shotId: string;
  /** Offset in seconds from `shotStart` (or negative from `shotEnd` when `fromEnd` is true). */
  offsetSec?: number;
  fromEnd?: boolean;
  /** Optional explicit end anchor (overrides `durationInFrames` when set). */
  endAt?: Anchor;
  src: string;
  durationInFrames: number;
  volume: number | ((elapsedFrames: number) => number);
  loop?: boolean;
}

/** Shared generic per-frame character override bag used across all cast members. */
export interface CharacterOverrides {
  x?: number;
  y?: number;
  scale?: number;
  view?: CharacterView;
  emotion?: SeriesEmotion;
  gesture?: SeriesGesture;
  handGesture?: HandGesture;
  leftHandGesture?: HandGesture;
  leftHandCountFingers?: CountFingersConfig;
  rightHandCountFingers?: CountFingersConfig;
  leftArmTarget?: CharacterPerformance['leftArmTarget'];
  rightArmTarget?: CharacterPerformance['rightArmTarget'];
  leftLegTarget?: CharacterPerformance['leftLegTarget'];
  rightLegTarget?: CharacterPerformance['rightLegTarget'];
  leftHandSlot?: React.ReactNode;
  rightHandSlot?: React.ReactNode;
  torsoFrontSlot?: React.ReactNode;
  showSweatDrop?: boolean;
  blinkOverride?: number;
  headPitchOffset?: number;
  headTiltOffset?: number;
  bodyLeanOffset?: number;
  eyeLookX?: number;
  eyeLookY?: number;
  squashYOffset?: number;
  outfitOverride?: OutfitSpec;
  secondary?: SecondaryMotion;
  mouthOverride?: MouthShape;
  hideHelmet?: boolean;
  tieOffsetDeg?: number;
  isOneHandTablet?: boolean;
  tabletTilt?: number;
  tabletOffsetX?: number;
  tabletOffsetY?: number;
  tabletAnchorSide?: CharacterPerformance['tabletAnchorSide'];
  tabletExtraNode?: React.ReactNode;
}

export interface SceneEvalContext {
  frame: number;
  fps: number;
  timeSec: number;
  shotId: string;
  framing: BanTinFramingCode;
  shotStartSec: number;
  shotEndSec: number;
  shotElapsedSec: number;
  shotDurSec: number;
  activeBeat: DialogueBeat | null;
  mouthFor: (speakerId: string) => MouthParams | undefined;
  shotStartById: ReadonlyMap<string, number>;
  shotEndById: ReadonlyMap<string, number>;
  fanMaskId: string;
  isTappingTablet: boolean;
  tallyCount: number;
}

export interface SceneFrameOutput {
  camera?: CameraViewport;
  ambienceVolume?: number;
  fullScreenReplace?: React.ReactNode;
  behindCounterNodes?: React.ReactNode;
  behindChuBayNodes?: React.ReactNode;
  stageNodes?: React.ReactNode;
  overlayNodes?: React.ReactNode;
  /** Who currently holds/displays the tablet prop (default `'luc'`). */
  tabletHolder?: 'luc' | 'chu_bay' | 'counter';
  /** Optional overrides for the anchor host (`luc`) and table regular (`chu_bay`). */
  lucOverrides?: CharacterOverrides;
  chuBayOverrides?: CharacterOverrides;
}

export interface SceneDef {
  id: string;
  title: string;
  shots: readonly SceneShotDef[];
  panelCues?: readonly ScenePanelCue[];
  rentSteps?: readonly SceneRentStep[];
  lucLayerChanges?: readonly SceneLucLayerChange[];
  sfxCues?: readonly SceneSfxCue[];
  /** Evaluate this scene's active shot (or cross-scene spill-over). */
  evaluate?: (ctx: SceneEvalContext) => SceneFrameOutput | null;
}
