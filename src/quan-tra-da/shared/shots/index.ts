export {
  capsuleIntersectsCapsule,
  capsuleIntersectsCircle,
  getArmSideMeta,
  solveCollisionSafeArmIk,
  type Capsule2D,
  type Circle2D,
  type CollisionCheckContext,
} from './armCollision';
export {
  clamp01,
  easeInOutCubic,
  evalHandArc,
  evalHandToTargetGesture,
  MIN_TOUCH_HOLD_SEC,
  solveArmIkTarget,
  type ArmIkOptions,
  type ArmTarget,
  type HandToTargetGestureSpec,
  type Vec2,
} from './armIk';
export { AudioCues, type AudioCuesProps } from './AudioCues';
export {
  CHARACTER_EXPRESSION_MAP,
  resolveCharacterMood,
  type MappedExpression,
} from './expressionMap';
export {
  clampCameraToLayerBounds,
  computeShotCamera,
  getLayerVisibleRect,
  validateShotFramings,
  type CharacterStageAnchor,
  type FramingValidationWarning,
} from './framing';
export {
  computeAmbienceCrossfade,
  computeDuckedAmbienceVolume,
  getAudioAsset,
  MIX_RULES,
  resolveShotSfxCues,
  type ResolvedSfxCue,
  type SfxCue,
} from './sfx';
export {
  validateSeatedContacts,
  type SeatedContactSpec,
  type SeatedContactViolation,
} from './seatedValidation';
export { SubtitleTrack, type SubtitleTrackProps } from './SubtitleTrack';
export {
  atKeyword,
  createAtKeyword,
  resolveAnchorSec,
  resolveAndValidateShots,
} from './timing';
export type {
  Anchor,
  CharacterPerformanceSpec,
  CharacterPerformanceState,
  ComputedCameraState,
  FramingPreset,
  ResolvedShot,
  Shot,
  ShotCameraOptions,
  ShotCue,
  ShotFraming,
  ShotOverlay,
  ShotRenderContext,
} from './types';
