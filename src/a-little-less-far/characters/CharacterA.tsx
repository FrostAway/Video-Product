import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  computeLocomotionPose,
  PoseConfig,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';

export type CharacterView6 =
  | 'front'
  | 'back'
  | 'side-left'
  | 'side-right'
  | '3/4-left'
  | '3/4-right';

export type CharacterAOutfit =
  | 'work_commute'
  | 'work_office'
  | 'casual_travel';

export type CharacterAExpression =
  | 'happy_bright'
  | 'relaxed_closed'
  | 'stressed'
  | 'exhausted'
  | 'gentle_patient'
  | 'excited_emotional';

export type CharacterAPose =
  | 'standing_idle'
  | 'walk_cycle'
  | 'train_hold_rail'
  | 'sitting_work'
  | 'sitting_lean_wall'
  | 'facepalm'
  | 'hug_reunion';

export interface CharacterActingOverrides {
  /** Additive body lean offset in degrees */
  bodyLeanOffset?: number;
  /** Additive head tilt offset in degrees */
  headTiltOffset?: number;
  /** Additive vertical squash/breath offset */
  squashYOffset?: number;
  /** Override left arm IK/FK target (relative to shoulder) */
  leftArmTarget?: CharacterPerformance['leftArmTarget'];
  /** Override right arm IK/FK target (relative to shoulder) */
  rightArmTarget?: CharacterPerformance['rightArmTarget'];
  /** Override left hand gesture */
  leftHand?: CharacterPerformance['leftHand'];
  /** Override right hand gesture */
  rightHand?: CharacterPerformance['rightHand'];
  /** Override left held prop */
  leftHandProp?: CharacterAppearance['accessories']['leftHandProp'];
  /** Override right held prop */
  rightHandProp?: CharacterAppearance['accessories']['rightHandProp'];
  /** Render a small crisp earbud anchored directly to the specified wrist */
  holdingEarbud?: 'left' | 'right' | null;
}

export interface CharacterAProps {
  view?: CharacterView6;
  outfit?: CharacterAOutfit;
  expression?: CharacterAExpression;
  pose?: CharacterAPose;
  hasEarbud?: boolean;
  acting?: CharacterActingOverrides;
  x?: number;
  y?: number;
  scale?: number;
  idSuffix?: string;
  freezePose?: boolean;
}

const VIEW_MAP: Record<CharacterView6, CharacterView> = {
  front: 'front',
  back: 'back',
  'side-left': 'side_left',
  'side-right': 'side_right',
  '3/4-left': 'three_quarter_left',
  '3/4-right': 'three_quarter_right',
};

const EXPRESSION_MAP: Record<CharacterAExpression, EmotionType> = {
  happy_bright: 'happy_bright',
  relaxed_closed: 'relaxed_closed',
  stressed: 'stressed',
  exhausted: 'tired_monday',
  gentle_patient: 'gentle_patient',
  excited_emotional: 'excited_emotional',
};

const POSE_MAP: Record<Exclude<CharacterAPose, 'walk_cycle'>, PosePresetName> = {
  standing_idle: 'idle',
  train_hold_rail: 'train_hold_rail',
  sitting_work: 'sit_typing',
  sitting_lean_wall: 'sitting_lean_wall',
  facepalm: 'facepalm',
  hug_reunion: 'hug_reunion',
};

export const CHARACTER_A_BASE_PROPORTIONS: CharacterAppearance['proportions'] = {
  headRadius: 40,
  torsoHeight: 174,
  shoulderWidth: 94,
  armLength: 170,
  legLength: 240,
};

function getOutfitConfig(outfit: CharacterAOutfit): {
  outfitStyle: CharacterAppearance['styles']['outfitStyle'];
  shirt: string;
  coatColor?: string;
  coatShadow?: string;
  accent?: string;
  pants: string;
  shoes: string;
} {
  switch (outfit) {
    case 'work_commute':
      return {
        outfitStyle: 'trench_over_oxford',
        shirt: '#DCE4E8',
        coatColor: '#C8B398',
        coatShadow: '#9E8970',
        accent: '#DCE4E8',
        pants: '#343A46',
        shoes: '#2E2836',
      };
    case 'work_office':
      return {
        outfitStyle: 'collared_shirt',
        shirt: '#DCE4E8',
        accent: '#EEF2F5',
        pants: '#343A46',
        shoes: '#2E2836',
      };
    case 'casual_travel':
      return {
        outfitStyle: 'open_jacket',
        shirt: '#233044',
        accent: '#EFE9E1',
        pants: '#343A46',
        shoes: '#2E2836',
      };
  }
}

export const CharacterA: React.FC<CharacterAProps> = ({
  view = 'front',
  outfit = 'work_commute',
  expression = 'gentle_patient',
  pose = 'standing_idle',
  hasEarbud = false,
  acting,
  x = 0,
  y = 0,
  scale = 1,
  idSuffix = 'default',
  freezePose = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kitView = VIEW_MAP[view];
  const { turnX, isBack } = resolveViewParameters(kitView);

  const appearance = useMemo<CharacterAppearance>(() => {
    const outfitCfg = getOutfitConfig(outfit);
    return {
      id: `allf-char-a-${idSuffix}`,
      strokeWidth: 2.5,
      strokeColor: '#2E2836',
      colors: {
        skin: '#F4D7C4',
        skinShadow: '#D9AD98',
        hair: '#2B262D',
        hairShadow: '#1A171C',
        hairHighlight: '#5A5161',
        eyeColor: '#3B2E2A',
        shirt: outfitCfg.shirt,
        coatColor: outfitCfg.coatColor,
        coatShadow: outfitCfg.coatShadow,
        accent: outfitCfg.accent,
        pants: outfitCfg.pants,
        shoes: outfitCfg.shoes,
      },
      proportions: CHARACTER_A_BASE_PROPORTIONS,
      styles: {
        headShape: 'oval',
        hairStyle: 'layered_mens',
        beardStyle: 'none',
        outfitStyle: outfitCfg.outfitStyle,
        footwearStyle: 'shoes',
      },
      accessories: {
        hat: null,
        glasses: null,
        earring: null,
        earbud: hasEarbud ? 'right' : null,
        necklace: null,
        backpack: null,
        leftWrist: null,
        rightWrist: null,
        leftHandProp: acting?.leftHandProp ?? null,
        rightHandProp: acting?.rightHandProp ?? null,
      },
    };
  }, [outfit, hasEarbud, idSuffix, acting?.leftHandProp, acting?.rightHandProp]);

  const { resolvedPose, bounceY } = useMemo<{
    resolvedPose: PoseConfig;
    bounceY: number;
  }>(() => {
    if (pose === 'walk_cycle') {
      const loco = computeLocomotionPose(
        'walk',
        freezePose ? 8 : frame,
        fps,
        turnX,
        isBack,
        appearance.proportions,
        appearance.accessories
      );
      return { resolvedPose: loco.pose, bounceY: loco.bounceY };
    }
    return {
      resolvedPose: resolvePoseForView(
        POSE_MAP[pose],
        turnX,
        appearance.proportions,
        isBack,
        appearance.accessories
      ),
      bounceY: 0,
    };
  }, [pose, freezePose, frame, fps, turnX, isBack, appearance]);

  const breath = freezePose ? 0 : Math.sin((frame / fps) * Math.PI * 2 * 0.45);

  const performance = useMemo<CharacterPerformance>(
    () => ({
      view: kitView,
      emotion: EXPRESSION_MAP[expression],
      bodyLean: resolvedPose.bodyLean + breath * 0.4 + (acting?.bodyLeanOffset ?? 0),
      squashY: resolvedPose.squashY + breath * 0.008 + (acting?.squashYOffset ?? 0),
      headTilt: resolvedPose.headTilt + breath * 0.5 + (acting?.headTiltOffset ?? 0),
      leftArmTarget: acting?.leftArmTarget ?? resolvedPose.leftArmTarget,
      rightArmTarget: acting?.rightArmTarget ?? resolvedPose.rightArmTarget,
      leftLegTarget: resolvedPose.leftLegTarget,
      rightLegTarget: resolvedPose.rightLegTarget,
      leftHand: acting?.leftHand ?? resolvedPose.leftHand,
      rightHand: acting?.rightHand ?? resolvedPose.rightHand,
    }),
    [kitView, expression, resolvedPose, breath, acting]
  );

  return (
    <Character
      appearance={appearance}
      performance={performance}
      x={x}
      y={y + bounceY * scale}
      scale={scale}
      freezePose={freezePose}
    />
  );
};
