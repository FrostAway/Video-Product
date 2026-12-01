import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { PoseConfig, PosePresetName } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { VisemeTrack } from '@pinla/character-kit/lipsync';
import { CharacterAppearance, CharacterPerformance, MouthShape } from '@pinla/character-kit/types';
import { LipSyncMode } from '../timeline';
import { useMVLipSync } from '../lipsync/useMVLipSync';
import {
  applyThemeToAppearance,
  MVAngle,
  MVArmAction,
  MVExpression,
  MVLightingTheme,
  MVLocomotionMode,
  resolveMVActionPose,
  resolveMVExpression,
  resolveMVView,
} from './mvCharacterUtils';

export const MV_CHARACTER_A_APPEARANCE: CharacterAppearance = {
  id: 'mv-char-a',
  strokeWidth: 3,
  strokeColor: '#1B263B',
  colors: {
    skin: '#F2C6A5',
    hair: '#231F2C',
    shirt: '#1B263B',
    accent: '#E8ECEF',
    pants: '#171E2E',
    shoes: '#3B2820',
  },
  proportions: {
    headRadius: 54,
    torsoHeight: 132,
    shoulderWidth: 88,
    armLength: 132,
    legLength: 160,
  },
  styles: {
    headShape: 'oval',
    hairStyle: 'middle_part',
    beardStyle: 'none',
    outfitStyle: 'open_jacket',
  },
  accessories: {
    hat: null,
    glasses: null,
    necklace: null,
    leftWrist: 'watch',
    rightWrist: null,
  },
};

export interface MVCharacterAProps {
  angle?: MVAngle;
  facing?: 'left' | 'right';
  pose?: PosePresetName;
  /** Built-in procedural locomotion cycle ('idle' | 'walk' | 'run') */
  locomotion?: MVLocomotionMode;
  /** Optional blend factor (0..1) for smooth deceleration/acceleration into locomotion */
  locomotionBlend?: number;
  /** Optional character-space distance traveled (Math.abs(x - startX) / scale) to lock stride phase 1:1 */
  distanceTraveled?: number;
  /** Built-in upper-body arm/hand action */
  armAction?: MVArmAction;
  /** Optional blend factor (0..1) for smooth armAction lifting & lowering */
  armActionProgress?: number;
  /** Optional direct pose override */
  customPose?: Partial<PoseConfig>;
  /** True = open_jacket (#1B263B over #E8ECEF tee); False = plain #E8ECEF crew-neck tee */
  wearJacket?: boolean;
  lipSyncMode?: LipSyncMode;
  /** Global MV start frame of the active shot for SRT-synced useParametricLipSync() */
  shotFrom?: number;
  /** Optional pre-built VisemeTrack */
  track?: VisemeTrack;
  /** Optional Rhubarb Lip Sync JSON */
  rhubarbJson?: unknown;
  mouthOverride?: MouthShape;
  expression?: MVExpression;
  lightingTheme?: MVLightingTheme;
  glowingLineartOnly?: boolean;
  breathPhase?: number;
  /** Optional wind intensity multiplier (0 = calm, 1.5+ = stormy rain) */
  windStrength?: number;
  x?: number;
  y?: number;
  scale?: number;
  idSuffix?: string;
}

export const MVCharacterA: React.FC<MVCharacterAProps> = ({
  angle = '3/4',
  facing = 'right',
  pose = 'idle',
  locomotion = 'idle',
  locomotionBlend = 1,
  distanceTraveled,
  armAction = 'none',
  armActionProgress = 1,
  customPose,
  wearJacket = true,
  lipSyncMode = 'NONE',
  shotFrom,
  track,
  rhubarbJson,
  mouthOverride,
  expression = 'neutral',
  lightingTheme = 'rainyNight',
  glowingLineartOnly = false,
  breathPhase,
  windStrength = 0,
  x = 0,
  y = 0,
  scale = 1,
  idSuffix,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breath = breathPhase ?? Math.sin(frame * 0.08);

  const appearance = useMemo(() => {
    const wardrobeBase: CharacterAppearance = {
      ...MV_CHARACTER_A_APPEARANCE,
      colors: {
        ...MV_CHARACTER_A_APPEARANCE.colors,
        shirt: wearJacket ? '#1B263B' : '#E8ECEF',
      },
      styles: {
        ...MV_CHARACTER_A_APPEARANCE.styles,
        outfitStyle: wearJacket ? 'open_jacket' : 'tshirt',
      },
    };
    return applyThemeToAppearance(
      wardrobeBase,
      lightingTheme,
      glowingLineartOnly,
      idSuffix
    );
  }, [wearJacket, lightingTheme, glowingLineartOnly, idSuffix]);

  const view = resolveMVView(angle, facing);
  const { turnX, isBack } = resolveViewParameters(view);
  const { poseConfig: resolvedPose, bounceY } = useMemo(
    () =>
      resolveMVActionPose({
        pose,
        locomotion,
        locomotionBlend,
        distanceTraveled,
        armAction,
        armActionProgress,
        customPose,
        frame,
        fps,
        turnX,
        isBack,
        proportions: appearance.proportions,
        accessories: appearance.accessories,
      }),
    [
      pose,
      locomotion,
      locomotionBlend,
      distanceTraveled,
      armAction,
      armActionProgress,
      customPose,
      frame,
      fps,
      turnX,
      isBack,
      appearance.proportions,
      appearance.accessories,
    ]
  );

  const { mouthParams, speechCoupling } = useMVLipSync({
    speaker: 'A',
    lipSyncMode,
    shotFrom,
    track,
    rhubarbJson,
  });
  const expr = resolveMVExpression(expression);
  const resolvedMouthParams =
    !mouthOverride && !mouthParams && expression === 'panting' && expr.mouthParams
      ? {
          ...expr.mouthParams,
          open: 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(frame * 0.34)),
        }
      : (mouthParams ?? expr.mouthParams);

  const performance: CharacterPerformance = useMemo(
    () => ({
      view,
      emotion: expr.emotion,
      mouthOverride: mouthOverride ?? expr.defaultMouth,
      mouthParams: mouthOverride ? undefined : resolvedMouthParams,
      mouthCurveOverride: expr.mouthCurveOverride,
      browAngleOffset: expr.browAngleOffset,
      pupilOffsetY: expr.pupilOffsetY,
      speechCoupling,
      blinkOverride: expr.blinkOverride,
      bodyLean:
        resolvedPose.bodyLean +
        breath * 0.6 +
        Math.sin(frame * 0.14) * windStrength * 0.6,
      squashY:
        resolvedPose.squashY +
        breath * 0.01 +
        Math.sin(frame * 0.25) * windStrength * 0.004,
      headTilt:
        resolvedPose.headTilt +
        breath * 0.8 +
        Math.sin(frame * 0.19) * windStrength * 0.9 +
        (speechCoupling?.headNodDeg ?? 0),
      leftArmTarget: resolvedPose.leftArmTarget,
      rightArmTarget: resolvedPose.rightArmTarget,
      leftLegTarget: resolvedPose.leftLegTarget,
      rightLegTarget: resolvedPose.rightLegTarget,
      leftHand: resolvedPose.leftHand,
      rightHand: resolvedPose.rightHand,
    }),
    [
      view,
      expr.emotion,
      expr.defaultMouth,
      expr.mouthParams,
      expr.mouthCurveOverride,
      expr.browAngleOffset,
      expr.pupilOffsetY,
      expr.blinkOverride,
      mouthOverride,
      resolvedMouthParams,
      speechCoupling,
      breath,
      frame,
      windStrength,
      resolvedPose,
    ]
  );

  return (
    <g
      transform={`translate(${x}, ${y + bounceY * scale}) scale(${scale})`}
      style={
        glowingLineartOnly
          ? { filter: 'drop-shadow(0 0 6px rgba(253, 224, 71, 0.78))' }
          : undefined
      }
    >
      {/* Character Kit SVG Rig */}
      <Character appearance={appearance} performance={performance} />
    </g>
  );
};
