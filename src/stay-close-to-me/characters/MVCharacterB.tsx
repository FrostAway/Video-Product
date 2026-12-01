import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { PoseConfig, PosePresetName } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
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

export const MV_CHARACTER_B_APPEARANCE: CharacterAppearance = {
  id: 'mv-char-b',
  strokeWidth: 3,
  strokeColor: '#1B263B',
  colors: {
    skin: '#F9DFCE',
    hair: '#4A252C',
    shirt: '#A85C68',
    accent: '#FBBF24',
    pants: '#232946',
    shoes: '#5C3A21',
  },
  proportions: {
    headRadius: 52,
    torsoHeight: 124,
    shoulderWidth: 78,
    armLength: 124,
    legLength: 156,
  },
  styles: {
    headShape: 'oval',
    hairStyle: 'long_wavy',
    beardStyle: 'none',
    outfitStyle: 'hoodie',
  },
  accessories: {
    hat: 'beanie',
    glasses: null,
    necklace: 'pendant',
    leftWrist: 'bracelet',
    rightWrist: null,
  },
};

export interface MVCharacterBProps {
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
  /** Toggle signature beanie (false for indoor bedroom & kitchen scenes) */
  wearBeanie?: boolean;
  /** Custom hoodie base color (default '#A85C68'; '#1B263B' in Scene 5 Verse 2) */
  hoodieColor?: string;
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
  /** 0..1 progress for signature golden Kintsugi porcelain cheek cracks */
  kintsugiProgress?: number;
  /** 0..1 progress for subtle glowing golden tear */
  tearProgress?: number;
  glowingLineartOnly?: boolean;
  breathPhase?: number;
  /** Optional wind intensity multiplier (0 = calm, 1.5+ = stormy rain) */
  windStrength?: number;
  x?: number;
  y?: number;
  scale?: number;
  idSuffix?: string;
}

export const MVCharacterB: React.FC<MVCharacterBProps> = ({
  angle = '3/4',
  facing = 'left',
  pose = 'idle',
  locomotion = 'idle',
  locomotionBlend = 1,
  distanceTraveled,
  armAction = 'none',
  armActionProgress = 1,
  customPose,
  wearBeanie = true,
  hoodieColor = '#A85C68',
  lipSyncMode = 'NONE',
  shotFrom,
  track,
  rhubarbJson,
  mouthOverride,
  expression = 'neutral',
  lightingTheme = 'rainyNight',
  kintsugiProgress = 0,
  tearProgress = 0,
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
  const breath = breathPhase ?? Math.sin(frame * 0.08 + 1.1);

  const appearance = useMemo(() => {
    const wardrobeBase: CharacterAppearance = {
      ...MV_CHARACTER_B_APPEARANCE,
      colors: {
        ...MV_CHARACTER_B_APPEARANCE.colors,
        shirt: hoodieColor,
      },
      accessories: {
        ...MV_CHARACTER_B_APPEARANCE.accessories,
        hat: wearBeanie ? 'beanie' : null,
      },
    };
    return applyThemeToAppearance(
      wardrobeBase,
      lightingTheme,
      glowingLineartOnly,
      idSuffix
    );
  }, [wearBeanie, hoodieColor, lightingTheme, glowingLineartOnly, idSuffix]);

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
    speaker: 'B',
    lipSyncMode,
    shotFrom,
    track,
    rhubarbJson,
  });
  const expr = resolveMVExpression(expression);

  const performance: CharacterPerformance = useMemo(
    () => ({
      view,
      emotion: expr.emotion,
      mouthOverride: mouthOverride ?? expr.defaultMouth,
      mouthParams: mouthOverride ? undefined : (mouthParams ?? expr.mouthParams),
      mouthCurveOverride: expr.mouthCurveOverride,
      browAngleOffset: expr.browAngleOffset,
      pupilOffsetY: expr.pupilOffsetY,
      speechCoupling,
      blinkOverride: expr.blinkOverride,
      bodyLean:
        resolvedPose.bodyLean +
        breath * 0.55 +
        Math.sin(frame * 0.14 + 0.7) * windStrength * 0.55,
      squashY:
        resolvedPose.squashY +
        breath * 0.01 +
        Math.sin(frame * 0.25 + 0.7) * windStrength * 0.004,
      headTilt:
        resolvedPose.headTilt +
        breath * 0.9 +
        Math.sin(frame * 0.19 + 0.7) * windStrength * 0.85 +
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
      mouthParams,
      speechCoupling,
      breath,
      resolvedPose,
    ]
  );

  const rig = useMemo(
    () => computeCharacterRig(appearance, performance),
    [appearance, performance]
  );

  const headR = appearance.proportions.headRadius;
  const dir = rig.turnX < -0.15 ? -1 : 1;
  const clampedKintsugi = Math.max(0, Math.min(1, kintsugiProgress));
  const clampedTear = Math.max(0, Math.min(1, tearProgress));

  const kintsugiGlowId = `mv-b-kintsugi-${appearance.id}`;

  // Cheek anchor for Kintsugi porcelain cracks
  const cheekX = rig.headCenter.x + dir * headR * 0.34;
  const cheekY = rig.headCenter.y + headR * 0.16;
  const kintsugiMainLen = 52;
  const kintsugiBranchLen = 28;

  // Eye anchor for glowing golden tear: forms below eye, rolls down cheek past chin, and fades out
  const eyeX = rig.headCenter.x + dir * headR * 0.28;
  const eyeY = rig.headCenter.y - headR * 0.02;
  const tearY = eyeY + clampedTear * headR * 1.15;
  const tearOpacity =
    clampedTear <= 0.01 || clampedTear >= 0.99
      ? 0
      : Math.min(1, clampedTear * 4) *
        Math.max(0, Math.min(1, (1 - clampedTear) / 0.32));

  return (
    <g
      transform={`translate(${x}, ${y + bounceY * scale}) scale(${scale})`}
      style={
        glowingLineartOnly
          ? { filter: 'drop-shadow(0 0 6px rgba(253, 224, 71, 0.78))' }
          : undefined
      }
    >
      <defs>
        <filter id={kintsugiGlowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.8" result="goldBlur" />
          <feMerge>
            <feMergeNode in="goldBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Character Kit SVG Rig */}
      <Character appearance={appearance} performance={performance} />

      {/* Signature Kintsugi Porcelain Cheek Cracks (SVG stroke-dashoffset) */}
      {clampedKintsugi > 0.01 && (
        <g filter={`url(#${kintsugiGlowId})`}>
          <path
            d={`M ${cheekX - dir * 10} ${cheekY - 12} L ${cheekX + dir * 2} ${cheekY - 2} L ${cheekX - dir * 3} ${cheekY + 11} L ${cheekX + dir * 9} ${cheekY + 24}`}
            fill="none"
            stroke="#FBBF24"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={kintsugiMainLen}
            strokeDashoffset={kintsugiMainLen * (1 - clampedKintsugi)}
          />
          <path
            d={`M ${cheekX + dir * 2} ${cheekY - 2} L ${cheekX + dir * 16} ${cheekY + 4} L ${cheekX + dir * 21} ${cheekY + 12}`}
            fill="none"
            stroke="#FDE047"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={kintsugiBranchLen}
            strokeDashoffset={
              kintsugiBranchLen *
              (1 - Math.max(0, (clampedKintsugi - 0.25) / 0.75))
            }
          />
        </g>
      )}

      {/* Subtle Glowing Golden Tear (rolls down and fades out completely) */}
      {tearOpacity > 0.01 && (
        <g
          filter={`url(#${kintsugiGlowId})`}
          opacity={tearOpacity}
        >
          <path
            d={`M ${eyeX} ${tearY - 7} C ${eyeX + 4.5} ${tearY - 1}, ${eyeX + 4.5} ${tearY + 5}, ${eyeX} ${tearY + 5} C ${eyeX - 4.5} ${tearY + 5}, ${eyeX - 4.5} ${tearY - 1}, ${eyeX} ${tearY - 7} Z`}
            fill="#FDE047"
            stroke="#F59E0B"
            strokeWidth={1.2}
          />
        </g>
      )}
    </g>
  );
};
