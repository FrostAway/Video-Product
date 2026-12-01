import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  computeLocomotionPose,
  PoseConfig,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
  HairStyle,
} from '@pinla/character-kit/types';
import type { CharacterActingOverrides, CharacterView6 } from './CharacterA';

export type CharacterBOutfit =
  | 'home_lounge'
  | 'home_oversized_sweater'
  | 'street_night';

export type CharacterBHair = 'home_bun' | 'street_down';

export type CharacterBExpression =
  | 'soft_smile'
  | 'wistful_sad'
  | 'peaceful_sleep'
  | 'hurt_pouty'
  | 'crying_teary'
  | 'radiant_happy'
  | 'overwhelmed_joy';

export type CharacterBPose =
  | 'standing_idle'
  | 'walk_cycle'
  | 'sitting_chin_rest'
  | 'put_on_earbud'
  | 'wrap_sweater'
  | 'lying_sleep'
  | 'sitting_curled_sofa'
  | 'sitting_floor_hug_knees'
  | 'reach_door_handle'
  | 'hug_reunion';

export interface CharacterBProps {
  view?: CharacterView6;
  outfit?: CharacterBOutfit;
  hair?: CharacterBHair;
  expression?: CharacterBExpression;
  pose?: CharacterBPose;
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

const HAIR_MAP: Record<CharacterBHair, HairStyle> = {
  home_bun: 'low_bun',
  street_down: 'long_natural',
};

const EXPRESSION_MAP: Record<CharacterBExpression, EmotionType> = {
  soft_smile: 'soft_smile',
  wistful_sad: 'wistful_sad',
  peaceful_sleep: 'peaceful_sleep',
  hurt_pouty: 'hurt_pouty',
  crying_teary: 'crying_teary',
  radiant_happy: 'radiant_happy',
  overwhelmed_joy: 'overwhelmed_joy',
};

const POSE_MAP: Record<Exclude<CharacterBPose, 'walk_cycle'>, PosePresetName> = {
  standing_idle: 'idle',
  sitting_chin_rest: 'sitting_chin_rest',
  put_on_earbud: 'put_on_earbud',
  wrap_sweater: 'wrap_sweater',
  lying_sleep: 'lying_sleep',
  sitting_curled_sofa: 'sitting_curled_sofa',
  sitting_floor_hug_knees: 'sitting_floor_hug_knees',
  reach_door_handle: 'reach_door_handle',
  hug_reunion: 'hug_reunion',
};

export const CHARACTER_B_BASE_PROPORTIONS: CharacterAppearance['proportions'] = {
  headRadius: 40,
  torsoHeight: 146,
  shoulderWidth: 74,
  armLength: 144,
  legLength: 204,
};

function getOutfitConfig(outfit: CharacterBOutfit): {
  outfitStyle: CharacterAppearance['styles']['outfitStyle'];
  footwearStyle: CharacterAppearance['styles']['footwearStyle'];
  shirt: string;
  coatColor?: string;
  coatShadow?: string;
  accent?: string;
  pants: string;
  shoes: string;
  backpack: CharacterAppearance['accessories']['backpack'];
} {
  switch (outfit) {
    case 'home_lounge':
      return {
        outfitStyle: 'lounge_set',
        footwearStyle: 'knit_socks',
        shirt: '#EFE9E1',
        accent: '#E2D8CA',
        pants: '#DFD5C7',
        shoes: '#EFE9E1',
        backpack: null,
      };
    case 'home_oversized_sweater':
      return {
        outfitStyle: 'oversized_cardigan',
        footwearStyle: 'knit_socks',
        shirt: '#EFE9E1',
        coatColor: '#5D6E64',
        coatShadow: '#3D4A43',
        accent: '#5D6E64',
        pants: '#DFD5C7',
        shoes: '#EFE9E1',
        backpack: null,
      };
    case 'street_night':
      return {
        outfitStyle: 'wool_coat_turtleneck',
        footwearStyle: 'shoes',
        shirt: '#EFE9E1',
        coatColor: '#A67553',
        coatShadow: '#7A5238',
        accent: '#A67553',
        pants: '#2C313C',
        shoes: '#4A3224',
        backpack: 'crossbody',
      };
  }
}

export const CharacterB: React.FC<CharacterBProps> = ({
  view = 'front',
  outfit = 'home_oversized_sweater',
  hair = 'home_bun',
  expression = 'soft_smile',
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
      id: `allf-char-b-${idSuffix}`,
      strokeWidth: 2.4,
      strokeColor: '#2E2836',
      colors: {
        skin: '#F9DFD2',
        skinShadow: '#DFB6A6',
        hair: '#4A3731',
        hairShadow: '#2E211D',
        hairHighlight: '#8C6A58',
        eyeColor: '#4E3932',
        shirt: outfitCfg.shirt,
        coatColor: outfitCfg.coatColor,
        coatShadow: outfitCfg.coatShadow,
        accent: outfitCfg.accent,
        pants: outfitCfg.pants,
        shoes: outfitCfg.shoes,
      },
      proportions: CHARACTER_B_BASE_PROPORTIONS,
      styles: {
        headShape: 'round',
        hairStyle: HAIR_MAP[hair],
        beardStyle: 'none',
        outfitStyle: outfitCfg.outfitStyle,
        footwearStyle: outfitCfg.footwearStyle,
      },
      accessories: {
        hat: null,
        glasses: null,
        earring: null,
        earbud: hasEarbud ? 'left' : null,
        necklace: null,
        backpack: outfitCfg.backpack,
        leftWrist: null,
        rightWrist: null,
        leftHandProp: acting?.leftHandProp ?? null,
        rightHandProp: acting?.rightHandProp ?? null,
      },
    };
  }, [outfit, hair, hasEarbud, idSuffix, acting?.leftHandProp, acting?.rightHandProp]);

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

  const breath = freezePose ? 0 : Math.sin((frame / fps) * Math.PI * 2 * 0.45 + 1.1);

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

  // Compute exact wrist socket only when holding a tiny hand-attached earbud
  const heldEarbudSocket = useMemo(() => {
    if (!acting?.holdingEarbud) return null;
    const rig = computeCharacterRig(appearance, performance);
    return acting.holdingEarbud === 'left'
      ? rig.sockets.leftWrist
      : rig.sockets.rightWrist;
  }, [acting?.holdingEarbud, appearance, performance]);

  if (pose === 'lying_sleep') {
    return (
      <g transform={`translate(${x}, ${y}) rotate(-90)`}>
        <Character
          appearance={appearance}
          performance={performance}
          x={0}
          y={0}
          scale={scale}
          freezePose={freezePose}
        />
      </g>
    );
  }

  return (
    <>
      <Character
        appearance={appearance}
        performance={performance}
        x={x}
        y={y + bounceY * scale}
        scale={scale}
        freezePose={freezePose}
      />
      {heldEarbudSocket && (
        <g
          transform={`translate(${(x + heldEarbudSocket.x * scale).toFixed(2)}, ${(y + (bounceY + heldEarbudSocket.y) * scale).toFixed(2)}) scale(${scale})`}
        >
          {/* Tiny wireless earbud held cleanly in fingertips */}
          <rect
            x="-2.2"
            y="-4"
            width="4.4"
            height="10.5"
            rx="2.2"
            fill="#F2F2EE"
            stroke="#2E2836"
            strokeWidth="1.4"
          />
          <ellipse
            cx="-2.5"
            cy="-3.5"
            rx="4.2"
            ry="3.4"
            fill="#FFFFFF"
            stroke="#2E2836"
            strokeWidth="1.4"
          />
          <circle cx="-0.4" cy="3.8" r="1.1" fill="#A8E4FF" />
        </g>
      )}
    </>
  );
};
