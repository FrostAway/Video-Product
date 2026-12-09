import React from 'react';
import { Character } from '@pinla/character-kit/Character';
import { getCharacterWorldSockets } from '@pinla/character-kit/interaction';
import type { MouthParams, SpeechCouplingSample } from '@pinla/character-kit/lipsync';
import { EMOTION_PRESETS } from '@pinla/character-kit/presets/emotions';
import {
  recommendedSeatDrop,
  resolvePoseForView,
  type PoseConfig,
  type PosePresetName,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type {
  CharacterAppearance,
  CharacterCustomSlots,
  CharacterEyeGaze,
  CharacterPerformance,
  CharacterRenderLayer,
  CharacterView,
  CountFingersConfig,
  EmotionType,
  HandGesture,
  HandGripMode,
  MouthShape,
  SecondaryMotion,
  TshirtPrintConfig,
} from '@pinla/character-kit/types';
import type {
  CharacterSignature,
  OutfitSpec,
  SeriesEmotion,
  SeriesGesture,
} from '../shared/types';

export const outlineWidth = 3;

/**
 * Character definition stored in each character file and registered in `characters/index.ts`.
 * Body, face, hairstyle, and proportions stay fixed; outfits are swappable via `OutfitSpec`.
 */
export interface CharacterDefinition {
  id: string;
  displayName: string;
  nickname: string;
  role: string;
  /** Signature color & visual elements that should survive most outfit swaps. */
  signature: CharacterSignature;
  /** Fixed body, face, hair, and stroke settings (independent of outfit). */
  baseAppearance: Omit<CharacterAppearance, 'id'>;
  /** Default outfit applied when no override is passed. */
  defaultOutfit: OutfitSpec;
  /** Default resting emotion for this character. */
  defaultEmotion: SeriesEmotion;
  /** Default resting pose/gesture for this character. */
  defaultPose: SeriesGesture;
}

export interface CastComponentProps<TVariant extends string = 'default'> {
  /** Unique instance key when the same character appears multiple times on screen. */
  instanceId?: string;
  /** Named outfit variant (e.g. 'default') or a custom partial/full OutfitSpec override. */
  outfit?: TVariant | OutfitSpec;
  /** Episode-injected T-shirt front print (keeps `characters/` free of `episodes/` imports). */
  tshirtPrint?: TshirtPrintConfig | null;
  /** Episode-injected T-shirt back print. */
  tshirtBackPrint?: TshirtPrintConfig | null;
  /** Episode-injected prop anchored to the kit's `back_pocket` socket (visible in side/3-4/back). */
  backPocketSlot?: React.ReactNode;
  emotion?: SeriesEmotion;
  gesture?: SeriesGesture;
  /** Optional anatomical arm side ('left' | 'right') for single-arm K27/K27b poses. */
  poseSide?: 'left' | 'right';
  view?: CharacterView;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  handGesture?: HandGesture;
  leftHandGesture?: HandGesture;
  leftHandCountFingers?: CountFingersConfig;
  rightHandCountFingers?: CountFingersConfig;
  /** Optional per-hand grip layering override ('auto' | 'grip_back' | 'grip_palm'). */
  leftHandGripMode?: HandGripMode;
  rightHandGripMode?: HandGripMode;
  leftWristRotationOverride?: number;
  rightWristRotationOverride?: number;
  armLayerOrder?: CharacterPerformance['armLayerOrder'];
  eyeGaze?: CharacterEyeGaze;
  eyeLookX?: number;
  eyeLookY?: number;
  headTiltOffset?: number;
  headPitchOffset?: number;
  bodyLeanOffset?: number;
  /** Optional vertical brow asymmetry in px (e.g. one raised eyebrow). */
  browAsymmetry?: number;
  /** Optional additive hat tilt in degrees (e.g. pith helmet wobble on bump). */
  hatTiltOffset?: number;
  /** Optional IK/FK override for the character's own left arm. */
  leftArmTarget?: CharacterPerformance['leftArmTarget'];
  /** Optional IK/FK override for the character's own right arm. */
  rightArmTarget?: CharacterPerformance['rightArmTarget'];
  /** Optional IK override for the character's own left/right leg. */
  leftLegTarget?: CharacterPerformance['leftLegTarget'];
  rightLegTarget?: CharacterPerformance['rightLegTarget'];
  /** Turned views: set false to keep far arm strictly behind far leg, torso, and near leg. */
  farArmOverFarLeg?: boolean;
  /** Optional explicit seatDrop override (px in character space); pass 0 to lock pelvis to `y` across pose switches. */
  seatDropOverride?: number;
  /** Additive vertical squash/stretch multiplier delta around 1.0 (e.g. ±0.03 ≈ ±5.5 px shoulder pulse; pelvis stays locked). */
  squashYOffset?: number;
  /** Optional cheek blush intensity (0..1, e.g. Minh in proud_chanting). */
  blushIntensity?: number;
  showSweatDrop?: boolean;
  secondary?: SecondaryMotion;
  mouthOverride?: MouthShape;
  mouthParams?: MouthParams;
  speechCoupling?: SpeechCouplingSample;
  blinkOverride?: number;
  renderLayer?: CharacterRenderLayer;
  freezePose?: boolean;
  /** K53: tablet anchor mode ('both' | 'left' | 'right'). */
  tabletAnchorSide?: CharacterPerformance['tabletAnchorSide'];
  /** K62: character-local target point for `arm_over_shoulder`. */
  targetPoint?: { x: number; y: number };
  /** K62: 0..1 pat lift for `arm_over_shoulder`. */
  pat?: number;
  /** K59: transform applied to `customSlots.trailing` (from `computeWalkPullObjectPose`). */
  trailingTransform?: CharacterPerformance['trailingTransform'];
  customSlots?: CharacterCustomSlots;
  /**
   * Pre-resolved pose (e.g. from `computeSlamTable` / `computeThighSlap` or `resolvePoseForView` with
   * extra options). Replaces `gesture`; explicit arm/leg/hand props still win over it.
   */
  poseOverride?: PoseConfig;
  /** Extra kit performance fields (sweat, shoulderRaise, penTipSide, …), applied last. */
  performanceOverride?: Partial<CharacterPerformance>;
}

const SEATED_POSES: ReadonlySet<PosePresetName> = new Set([
  'sit_chair',
  'sit_typing',
  'slump_desk',
  'sit_floor',
  'sitting_lean_wall',
  'sitting_chin_rest',
  'sitting_curled_sofa',
  'sitting_floor_hug_knees',
  'sit_stairs',
  'sit_low_stool',
  'lean_back_feet_up',
  'squat',
  'table_slap_raise',
  'table_slap_down',
  'hunched',
  'sit_sideways_crossed',
  'ride_straddle',
  'hold_tablet_two_hands',
  'tap_tablet',
]);

/** Maps series-level emotion aliases onto native `@pinla/character-kit` EmotionType values. */
export function resolveSeriesEmotion(
  emotion: SeriesEmotion | undefined,
  fallback: EmotionType = 'neutral'
): EmotionType {
  if (!emotion) return fallback;
  switch (emotion) {
    case 'shocked':
      return 'surprised';
    case 'laughing':
      return 'laugh';
    case 'speechless':
      return 'speechless';
    case 'sleepy':
      return 'sleepy_heavy';
    default:
      return emotion in EMOTION_PRESETS ? (emotion as EmotionType) : fallback;
  }
}

/** Maps series-level gesture/pose aliases onto native `@pinla/character-kit` PosePresetName values. */
export function resolveSeriesGesture(
  gesture: SeriesGesture | undefined,
  fallback: PosePresetName = 'idle'
): PosePresetName {
  if (!gesture) return fallback;
  switch (gesture) {
    case 'seated':
      return 'sit_low_stool';
    case 'pointing':
      return 'point_forward';
    case 'nodding':
      return 'idle';
    case 'table_slap':
      return 'table_slap_down';
    case 'squatting':
      return 'squat';
    default:
      return gesture as PosePresetName;
  }
}

/**
 * Merges a character's fixed `baseAppearance` with its `defaultOutfit` and an optional
 * per-episode or per-scene `OutfitSpec` override.
 */
export function buildCharacterAppearance(
  def: CharacterDefinition,
  outfitOverride?: OutfitSpec,
  instanceId: string = 'main',
  injectedPrints?: {
    tshirtPrint?: TshirtPrintConfig | null;
    tshirtBackPrint?: TshirtPrintConfig | null;
  }
): CharacterAppearance {
  const mergedOutfit: OutfitSpec = outfitOverride
    ? {
        ...def.defaultOutfit,
        ...outfitOverride,
        accessories: {
          ...def.defaultOutfit.accessories,
          ...outfitOverride.accessories,
        },
        props: {
          ...def.defaultOutfit.props,
          ...outfitOverride.props,
        },
        colors: {
          ...def.defaultOutfit.colors,
          ...outfitOverride.colors,
        },
      }
    : def.defaultOutfit;

  const base = def.baseAppearance;

  const resolvedPrint =
    injectedPrints?.tshirtPrint !== undefined
      ? injectedPrints.tshirtPrint
      : mergedOutfit.tshirtPrint !== undefined
        ? mergedOutfit.tshirtPrint
        : base.styles.tshirtPrint;

  const resolvedBackPrint =
    injectedPrints?.tshirtBackPrint !== undefined
      ? injectedPrints.tshirtBackPrint
      : mergedOutfit.tshirtBackPrint !== undefined
        ? mergedOutfit.tshirtBackPrint
        : base.styles.tshirtBackPrint;

  return {
    ...base,
    id: `qtd-${def.id}-${instanceId}`,
    colors: {
      ...base.colors,
      ...mergedOutfit.colors,
    },
    styles: {
      ...base.styles,
      outfitStyle: mergedOutfit.top ?? base.styles.outfitStyle,
      bottomStyle: mergedOutfit.bottom ?? base.styles.bottomStyle,
      shorts: mergedOutfit.shorts ?? base.styles.shorts,
      poloShirt: mergedOutfit.poloShirt ?? base.styles.poloShirt,
      trackPants: mergedOutfit.trackPants ?? base.styles.trackPants,
      tshirtStripes:
        mergedOutfit.tshirtStripes !== undefined
          ? mergedOutfit.tshirtStripes
          : base.styles.tshirtStripes,
      layeredTeeStripes:
        mergedOutfit.layeredTeeStripes ?? base.styles.layeredTeeStripes,
      footwearStyle: mergedOutfit.footwear ?? base.styles.footwearStyle,
      footwear: mergedOutfit.footwearConfig ?? base.styles.footwear,
      coatOpen: mergedOutfit.coatOpen ?? base.styles.coatOpen,
      tshirtPrint: resolvedPrint,
      tshirtBackPrint: resolvedBackPrint,
      raglanSeam: mergedOutfit.raglanSeam ?? base.styles.raglanSeam,
      layeredTeeColors:
        mergedOutfit.layeredTeeColors ?? base.styles.layeredTeeColors,
      tankStain: mergedOutfit.tankStain ?? base.styles.tankStain,
      overshirtPattern:
        mergedOutfit.overshirtPattern ?? base.styles.overshirtPattern,
      plaidColors: mergedOutfit.plaidColors ?? base.styles.plaidColors,
      rolledSleeves: mergedOutfit.rolledSleeves ?? base.styles.rolledSleeves,
      openInnerTop: mergedOutfit.openInnerTop ?? base.styles.openInnerTop,
      insideOut: mergedOutfit.insideOut ?? base.styles.insideOut,
      mustache:
        mergedOutfit.mustache !== undefined
          ? mergedOutfit.mustache
          : base.styles.mustache,
      windbreaker: mergedOutfit.windbreaker ?? base.styles.windbreaker,
      layeredTeeOuterState:
        mergedOutfit.layeredTeeOuterState ?? base.styles.layeredTeeOuterState,
      layeredTeeHalfSide:
        mergedOutfit.layeredTeeHalfSide ?? base.styles.layeredTeeHalfSide,
      layeredTeePoofProgress:
        mergedOutfit.layeredTeePoofProgress ?? base.styles.layeredTeePoofProgress,
      soot: mergedOutfit.soot ?? base.styles.soot,
      hairFrazzled: mergedOutfit.hairFrazzled ?? base.styles.hairFrazzled,
      faceFlush: mergedOutfit.faceFlush ?? base.styles.faceFlush,
      faceFlushColor:
        mergedOutfit.faceFlushColor ?? base.styles.faceFlushColor,
      layeredTeeOuterType:
        mergedOutfit.layeredTeeOuterType ?? base.styles.layeredTeeOuterType,
      dressShirt: mergedOutfit.dressShirt ?? base.styles.dressShirt,
      layeredTeeCollarColors:
        mergedOutfit.layeredTeeCollarColors ?? base.styles.layeredTeeCollarColors,
      pocketsOut: mergedOutfit.pocketsOut ?? base.styles.pocketsOut,
      liningColor: mergedOutfit.liningColor ?? base.styles.liningColor,
      hairStyle: mergedOutfit.hairStyle ?? base.styles.hairStyle,
      rootColor: mergedOutfit.rootColor ?? base.styles.rootColor,
      buckTeeth: mergedOutfit.buckTeeth ?? base.styles.buckTeeth,
    },
    accessories: {
      ...base.accessories,
      ...mergedOutfit.accessories,
      priceTag:
        mergedOutfit.priceTag !== undefined
          ? mergedOutfit.priceTag
          : base.accessories.priceTag,
      hat:
        mergedOutfit.headwear !== undefined
          ? mergedOutfit.headwear
          : base.accessories.hat,
      halfHelmet: mergedOutfit.halfHelmet ?? base.accessories.halfHelmet,
      capBackwards: mergedOutfit.capBackwards ?? base.accessories.capBackwards,
      hatColor: mergedOutfit.hatColor ?? base.accessories.hatColor,
      hatTilt: mergedOutfit.hatTilt ?? base.accessories.hatTilt,
      hatBadge:
        mergedOutfit.hatBadge !== undefined
          ? mergedOutfit.hatBadge
          : base.accessories.hatBadge,
      glasses:
        mergedOutfit.glasses !== undefined
          ? mergedOutfit.glasses
          : base.accessories.glasses,
      glassesPosition:
        mergedOutfit.glassesPosition ?? base.accessories.glassesPosition,
      glassesForeheadProgress:
        mergedOutfit.glassesForeheadProgress ??
        mergedOutfit.accessories?.glassesForeheadProgress ??
        base.accessories.glassesForeheadProgress,
      glassesAskewSide:
        mergedOutfit.glassesAskewSide ?? base.accessories.glassesAskewSide,
      faceMask:
        mergedOutfit.faceMask !== undefined
          ? mergedOutfit.faceMask
          : base.accessories.faceMask,
      scarf:
        mergedOutfit.scarf !== undefined
          ? mergedOutfit.scarf
          : base.accessories.scarf,
      scarfMode:
        mergedOutfit.accessories?.scarfMode ?? base.accessories.scarfMode,
      scarfPeek:
        mergedOutfit.accessories?.scarfPeek ?? base.accessories.scarfPeek,
      scarfOverFaceProgress:
        mergedOutfit.accessories?.scarfOverFaceProgress ??
        base.accessories.scarfOverFaceProgress,
      scarfOneHandSide:
        mergedOutfit.accessories?.scarfOneHandSide ??
        base.accessories.scarfOneHandSide,
      scarfArc:
        mergedOutfit.accessories?.scarfArc ?? base.accessories.scarfArc,
      scarfWrap: mergedOutfit.scarfWrap ?? base.accessories.scarfWrap,
      scarfTailSide:
        mergedOutfit.scarfTailSide ?? base.accessories.scarfTailSide,
      scarfStripes:
        mergedOutfit.scarfStripes !== undefined
          ? mergedOutfit.scarfStripes
          : base.accessories.scarfStripes,
      scarfCheckered:
        mergedOutfit.scarfCheckered !== undefined
          ? mergedOutfit.scarfCheckered
          : base.accessories.scarfCheckered,
      shoulderTowel:
        mergedOutfit.shoulderTowel !== undefined
          ? mergedOutfit.shoulderTowel
          : base.accessories.shoulderTowel,
      leftHandProp:
        mergedOutfit.props?.leftHand !== undefined
          ? mergedOutfit.props.leftHand
          : base.accessories.leftHandProp,
      rightHandProp:
        mergedOutfit.props?.rightHand !== undefined
          ? mergedOutfit.props.rightHand
          : base.accessories.rightHandProp,
      twoHandProp:
        mergedOutfit.props?.twoHand !== undefined
          ? mergedOutfit.props.twoHand
          : base.accessories.twoHandProp,
    },
  };
}

/**
 * Resolves `appearance`, `performance`, and `worldSockets` identically to `<CastComponent />`.
 * Useful for aligning scene props (e.g. teapot spout -> `TeaStream`, `SeatDrop` -> stool top).
 */
export function buildCastState<TVariant extends string>(
  def: CharacterDefinition,
  outfits: Record<TVariant, OutfitSpec>,
  props: CastComponentProps<TVariant>
) {
  const {
    instanceId = 'main',
    outfit,
    tshirtPrint,
    tshirtBackPrint,
    emotion,
    gesture,
    view = 'front',
    x = 0,
    y = 0,
    scale = 1,
    rotation,
    handGesture,
    leftHandGesture,
    leftHandCountFingers,
    rightHandCountFingers,
    leftHandGripMode,
    rightHandGripMode,
    leftWristRotationOverride,
    rightWristRotationOverride,
    armLayerOrder,
    eyeLookX,
    eyeLookY,
    headTiltOffset = 0,
    headPitchOffset,
    bodyLeanOffset = 0,
    browAsymmetry,
    hatTiltOffset = 0,
    leftArmTarget,
    rightArmTarget,
    leftLegTarget,
    rightLegTarget,
    farArmOverFarLeg,
    seatDropOverride,
    squashYOffset = 0,
    poseSide,
    blushIntensity,
    showSweatDrop,
    secondary,
    mouthOverride,
    mouthParams,
    speechCoupling,
    blinkOverride,
    tabletAnchorSide,
    targetPoint,
    pat,
    trailingTransform,
    poseOverride,
    performanceOverride,
  } = props;

  const resolvedOutfit: OutfitSpec | undefined =
    typeof outfit === 'string' ? outfits[outfit] : outfit;

  const baseAppearanceBuilt = buildCharacterAppearance(
    def,
    resolvedOutfit,
    instanceId,
    {
      tshirtPrint,
      tshirtBackPrint,
    }
  );
  const appearance: CharacterAppearance =
    hatTiltOffset !== 0
      ? {
          ...baseAppearanceBuilt,
          accessories: {
            ...baseAppearanceBuilt.accessories,
            hatTilt: (baseAppearanceBuilt.accessories.hatTilt ?? 0) + hatTiltOffset,
          },
        }
      : baseAppearanceBuilt;
  const resolvedEmotion = resolveSeriesEmotion(
    emotion ?? def.defaultEmotion,
    'neutral'
  );
  const resolvedPoseName = resolveSeriesGesture(
    gesture ?? def.defaultPose,
    'idle'
  );

  const { turnX, isBack } = resolveViewParameters(view);
  const poseOptions =
    poseSide || targetPoint || pat !== undefined
      ? { side: poseSide, targetPoint, pat }
      : undefined;
  const pose = poseOverride ?? resolvePoseForView(
    resolvedPoseName,
    turnX,
    appearance.proportions,
    isBack,
    appearance.accessories,
    poseOptions
  );

  const seatDrop =
    seatDropOverride !== undefined
      ? seatDropOverride
      : (pose.seatDrop ??
        (!poseOverride && SEATED_POSES.has(resolvedPoseName)
          ? recommendedSeatDrop(resolvedPoseName, appearance.proportions)
          : undefined));

  const performance: CharacterPerformance = {
    ...pose,
    view,
    emotion: resolvedEmotion,
    mouthOverride,
    mouthParams,
    speechCoupling,
    blinkOverride,
    eyeLookX,
    eyeLookY,
    blushIntensity,
    bodyLean: pose.bodyLean + bodyLeanOffset,
    headTilt: pose.headTilt + headTiltOffset,
    headPitchOffset: headPitchOffset ?? (poseOverride ? pose.headPitchOffset : undefined),
    browAsymmetry,
    showSweatDrop,
    secondary,
    leftHand: leftHandGesture ?? pose.leftHand,
    rightHand: handGesture ?? pose.rightHand,
    leftHandCountFingers,
    rightHandCountFingers,
    leftHandGripMode,
    rightHandGripMode,
    leftWristRotationOverride: leftWristRotationOverride ?? pose.leftWristRotationOverride,
    rightWristRotationOverride: rightWristRotationOverride ?? pose.rightWristRotationOverride,
    armLayerOrder: armLayerOrder ?? pose.armLayerOrder,
    leftArmTarget: leftArmTarget ?? pose.leftArmTarget,
    rightArmTarget: rightArmTarget ?? pose.rightArmTarget,
    leftLegTarget: leftLegTarget ?? pose.leftLegTarget,
    rightLegTarget: rightLegTarget ?? pose.rightLegTarget,
    farArmOverFarLeg:
      farArmOverFarLeg !== undefined ? farArmOverFarLeg : pose.farArmOverFarLeg,
    seatDrop,
    squashY: (pose.squashY ?? 0) + squashYOffset,
    trailingTransform,
    tabletAnchorSide: tabletAnchorSide ?? pose.tabletAnchorSide,
    ...performanceOverride,
  };

  const worldSockets = getCharacterWorldSockets(appearance, performance, {
    x,
    y,
    scale,
    rotationDeg: rotation,
  });

  return { appearance, performance, worldSockets };
}

/**
 * Factory that creates a typed React component for a Quán Trà Đá cast member.
 * Supports named outfit variants, inline `OutfitSpec` overrides, injected prints,
 * `customSlots`, and `backPocketSlot` (anchored to `worldSockets.back_pocket`).
 */
export function createCastComponent<TVariant extends string>(
  def: CharacterDefinition,
  outfits: Record<TVariant, OutfitSpec>
): React.FC<CastComponentProps<TVariant>> {
  const CastComponent: React.FC<CastComponentProps<TVariant>> = (props) => {
    const {
      x = 0,
      y = 0,
      scale = 1,
      rotation,
      eyeGaze = 'center',
      renderLayer = 'all',
      freezePose = false,
      customSlots,
      backPocketSlot,
    } = props;

    const { appearance, performance, worldSockets } = buildCastState(
      def,
      outfits,
      props
    );
    const bp = worldSockets.back_pocket;

    return (
      <g>
        <Character
          appearance={appearance}
          performance={performance}
          x={x}
          y={y}
          scale={scale}
          rotation={rotation}
          renderLayer={renderLayer}
          eyeGaze={eyeGaze}
          freezePose={freezePose}
          customSlots={customSlots}
        />
        {backPocketSlot && bp.visible && (
          <g
            data-slot="back_pocket"
            transform={`translate(${bp.x}, ${bp.y}) rotate(${bp.rotation}) scale(${bp.scaleX}, ${scale})`}
          >
            {backPocketSlot}
          </g>
        )}
      </g>
    );
  };

  CastComponent.displayName = `QuanTraDa(${def.displayName})`;
  return CastComponent;
}
