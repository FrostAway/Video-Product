import type { MouthParams } from '@pinla/character-kit/lipsync/visemes';
import {
  blendPoses,
  computeLocomotionPose,
  PoseConfig,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import {
  CharacterAppearance,
  CharacterView,
  EmotionType,
  MouthShape,
} from '@pinla/character-kit/types';
import { LipSyncMode } from '../timeline';

export type MVAngle = '0deg' | '3/4' | '90deg';

export type MVLocomotionMode = 'idle' | 'walk' | 'slow_walk' | 'run';

export type MVArmAction =
  | 'none'
  | 'reach_door'
  | 'grab_jacket'
  | 'pull_on_jacket'
  | 'catching_breath'
  | 'catching_breath_relaxed'
  | 'arms_crossed'
  | 'hesitant_reach'
  | 'sprint_ready'
  | 'handrail_steady'
  | 'comfort_shoulder';

export interface MVActionPoseInput {
  pose: PosePresetName;
  locomotion: MVLocomotionMode;
  locomotionBlend?: number;
  /** Optional character-space distance traveled (Math.abs(x - startX) / scale) to lock stride phase 1:1 */
  distanceTraveled?: number;
  armAction: MVArmAction;
  armActionProgress?: number;
  customPose?: Partial<PoseConfig>;
  frame: number;
  fps: number;
  turnX: number;
  isBack: boolean;
  proportions: CharacterAppearance['proportions'];
  accessories: CharacterAppearance['accessories'];
}

/**
 * Resolves the active Character Kit PoseConfig + vertical locomotion bounce
 * from `pose`, `locomotion`, `locomotionBlend`, and `armAction`.
 */
export function resolveMVActionPose({
  pose,
  locomotion,
  locomotionBlend = 1,
  distanceTraveled,
  armAction,
  armActionProgress = 1,
  customPose,
  frame,
  fps,
  turnX,
  isBack,
  proportions,
  accessories,
}: MVActionPoseInput): { poseConfig: PoseConfig; bounceY: number } {
  const basePose = resolvePoseForView(
    pose,
    turnX,
    proportions,
    isBack,
    accessories
  );
  let poseConfig = basePose;
  let bounceY = 0;

  if (locomotion !== 'idle' && locomotionBlend > 0.01) {
    const isSlow = locomotion === 'slow_walk';
    const effectiveGait = isSlow ? 'walk' : locomotion;
    const effectiveFrame = isSlow ? frame * 0.65 : frame;
    const loco = computeLocomotionPose(
      effectiveGait,
      effectiveFrame,
      fps,
      turnX,
      isBack,
      proportions,
      accessories,
      0,
      distanceTraveled
    );
    const blendT = Math.max(0, Math.min(1, locomotionBlend)) * (isSlow ? 0.72 : 1);
    poseConfig = blendPoses(basePose, loco.pose, blendT);
    bounceY = loco.bounceY * blendT;
    if (effectiveGait === 'run') {
      // Compensate for run stride leg-lift (~9% shorter reach + knee/ankle flex) so planted/trailing foot touches FLOOR_Y
      bounceY += blendT * proportions.legLength * 0.11;
    }
  }

  const dir = turnX < -0.15 ? -1 : 1;
  const { armLength, torsoHeight, shoulderWidth } = proportions;
  const actionT = Math.max(0, Math.min(1, armActionProgress));

  if (armAction === 'reach_door') {
    const reachTarget = {
      x: dir * armLength * 0.72,
      y: torsoHeight * 0.32,
      elbowBend: dir * 0.45,
    };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        bodyLean: poseConfig.bodyLean + dir * 3,
        ...(dir >= 0
          ? { rightArmTarget: reachTarget, rightHand: 'open' as const }
          : { leftArmTarget: reachTarget, leftHand: 'open' as const }),
      },
      actionT
    );
  } else if (armAction === 'grab_jacket') {
    const grabTarget = {
      x: dir * armLength * 0.68,
      y: torsoHeight * 0.48,
      elbowBend: dir * 0.52,
    };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        bodyLean: poseConfig.bodyLean + dir * 4,
        ...(dir >= 0
          ? { rightArmTarget: grabTarget, rightHand: 'hold' as const }
          : { leftArmTarget: grabTarget, leftHand: 'hold' as const }),
      },
      actionT
    );
  } else if (armAction === 'pull_on_jacket') {
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        leftArmTarget: {
          x: armLength * 0.38,
          y: torsoHeight * 0.22,
          elbowBend: -0.78,
        },
        rightArmTarget: {
          x: -armLength * 0.38,
          y: torsoHeight * 0.22,
          elbowBend: 0.78,
        },
        leftHand: 'fist',
        rightHand: 'fist',
      },
      actionT
    );
  } else if (armAction === 'handrail_steady') {
    const railTarget = {
      x: dir * armLength * 0.56,
      y: torsoHeight * 0.14,
      elbowBend: dir * 0.58,
    };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        ...(dir >= 0
          ? { rightArmTarget: railTarget, rightHand: 'open' as const }
          : { leftArmTarget: railTarget, leftHand: 'open' as const }),
      },
      actionT
    );
  } else if (armAction === 'comfort_shoulder') {
    const comfortTarget = {
      x: dir * armLength * 0.98,
      y: torsoHeight * 0.14,
      elbowBend: dir * 0.32,
    };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        bodyLean: poseConfig.bodyLean + dir * 2,
        ...(dir >= 0
          ? { rightArmTarget: comfortTarget, rightHand: 'reach' as const }
          : { leftArmTarget: comfortTarget, leftHand: 'reach' as const }),
      },
      actionT
    );
  } else if (armAction === 'catching_breath') {
    const { legLength } = proportions;
    // Upright catching-breath pose: standing straight, both hands low on hips near thighs,
    // legs spread moderately apart.
    const isTurned = !isBack && Math.abs(turnX) > 0.15;
    const nearHipTarget = isTurned
      ? {
          x: -dir * shoulderWidth * 0.04,
          y: torsoHeight * 0.78,
          elbowBend: dir * 0.78,
        }
      : {
          x: (isBack ? -1 : 1) * armLength * 0.05,
          y: armLength * 0.80,
          elbowBend: (isBack ? -1 : 1) * 0.82,
        };
    const farHipTarget = isTurned
      ? {
          x: -dir * shoulderWidth * 0.04,
          y: torsoHeight * 0.78,
          elbowBend: dir * 0.65,
        }
      : {
          x: (isBack ? 1 : -1) * armLength * 0.05,
          y: armLength * 0.80,
          elbowBend: (isBack ? 1 : -1) * 0.82,
        };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        ...(dir >= 0
          ? {
              rightArmTarget: nearHipTarget,
              rightHand: 'fist' as const,
              leftArmTarget: farHipTarget,
              leftHand: 'fist' as const,
            }
          : {
              leftArmTarget: nearHipTarget,
              leftHand: 'fist' as const,
              rightArmTarget: farHipTarget,
              rightHand: 'fist' as const,
            }),
        leftLegTarget: {
          x: (isBack ? -1 : 1) * legLength * 0.14,
          y: legLength * 0.96,
          kneeBend: dir * 0.18,
        },
        rightLegTarget: {
          x: (isBack ? 1 : -1) * legLength * 0.14,
          y: legLength * 0.96,
          kneeBend: dir * 0.18,
        },
      },
      actionT
    );
    bounceY += actionT * legLength * 0.015;
  } else if (armAction === 'catching_breath_relaxed') {
    const { legLength } = proportions;
    // Variant of catching_breath: standing upright breathing with both arms naturally relaxed at sides,
    // while keeping legs spread moderately apart.
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        leftLegTarget: {
          x: (isBack ? -1 : 1) * legLength * 0.14,
          y: legLength * 0.96,
          kneeBend: dir * 0.18,
        },
        rightLegTarget: {
          x: (isBack ? 1 : -1) * legLength * 0.14,
          y: legLength * 0.96,
          kneeBend: dir * 0.18,
        },
      },
      actionT
    );
    bounceY += actionT * legLength * 0.015;
  } else if (armAction === 'arms_crossed') {
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        leftArmTarget: {
          x: -shoulderWidth * 0.22,
          y: torsoHeight * 0.54,
          elbowBend: -0.58,
        },
        rightArmTarget: {
          x: shoulderWidth * 0.22,
          y: torsoHeight * 0.56,
          elbowBend: 0.58,
        },
        leftHand: 'idle',
        rightHand: 'idle',
      },
      actionT
    );
  } else if (armAction === 'hesitant_reach') {
    // Far-arm hesitant plea reach:
    // Keep the near arm (right arm when facing right) relaxed at his side;
    // lift the far arm (left arm when facing right) forward & slightly upward,
    // keeping the hand lightly curled ('idle') past halfway, then opening into 'plea_open' (actionT >= 0.6).
    const useLeftArm = dir >= 0;
    const liftT = 1 - (1 - actionT) * (1 - actionT);
    const extendT = actionT * actionT * (3 - 2 * actionT);
    const elbowT = Math.min(1, actionT * 1.35);
    const baseArm = useLeftArm ? poseConfig.leftArmTarget : poseConfig.rightArmTarget;
    const baseHand = useLeftArm ? poseConfig.leftHand : poseConfig.rightHand;
    const activeHand = actionT >= 0.6 ? ('plea_open' as const) : baseHand;
    const reachArm = {
      x: baseArm.x + (dir * armLength * 0.78 - baseArm.x) * extendT,
      y: baseArm.y + (-torsoHeight * 0.04 - baseArm.y) * liftT,
      elbowBend: baseArm.elbowBend + (dir * 0.42 - baseArm.elbowBend) * elbowT,
    };
    poseConfig = {
      ...poseConfig,
      bodyLean: poseConfig.bodyLean + dir * 2.5 * actionT,
      ...(useLeftArm
        ? { leftArmTarget: reachArm, leftHand: activeHand }
        : { rightArmTarget: reachArm, rightHand: activeHand }),
    };
  } else if (armAction === 'sprint_ready') {
    const { legLength } = proportions;
    const backSprintArm = {
      x: -dir * armLength * 0.28,
      y: torsoHeight * 0.42,
      elbowBend: dir * 0.65,
    };
    const frontSprintArm = {
      x: dir * armLength * 0.44,
      y: torsoHeight * 0.24,
      elbowBend: dir * 0.78,
    };
    poseConfig = blendPoses(
      poseConfig,
      {
        ...poseConfig,
        bodyLean: poseConfig.bodyLean + dir * 7,
        ...(dir >= 0
          ? { leftArmTarget: backSprintArm, rightArmTarget: frontSprintArm }
          : { leftArmTarget: frontSprintArm, rightArmTarget: backSprintArm }),
        leftLegTarget: {
          x: -dir * legLength * 0.14,
          y: legLength * 0.91,
          kneeBend: dir * 0.35,
        },
        rightLegTarget: {
          x: dir * legLength * 0.16,
          y: legLength * 0.93,
          kneeBend: dir * 0.25,
        },
        leftHand: 'fist',
        rightHand: 'fist',
      },
      actionT
    );
  }

  if (customPose) {
    poseConfig = blendPoses(poseConfig, { ...poseConfig, ...customPose }, 1);
  }

  return { poseConfig, bounceY };
}

export type MVExpression =
  | 'neutral'
  | 'melancholic'
  | 'crescentSmile'
  | 'softSmile'
  | 'peacefulRest'
  | 'panting'
  | 'emotionalBrows'
  | 'eyesClosed';

export type MVLightingTheme =
  | 'rainyNight'
  | 'moonlightOcean'
  | 'sundayMorning'
  | 'neonNoir'
  | 'goldenSunset';

export interface LightingThemeConfig {
  id: MVLightingTheme;
  label: string;
  bg: string;
  lineart: string;
  rimColor: string;
  secondaryRimColor?: string;
  tintColor: string;
  tintBlendMode: 'multiply' | 'screen' | 'overlay' | 'soft-light';
  tintOpacity: number;
}

export const MV_LIGHTING_THEMES: Record<MVLightingTheme, LightingThemeConfig> = {
  rainyNight: {
    id: 'rainyNight',
    label: '1. Rainy Night (Indigo + Amber)',
    bg: '#0D1B2A',
    lineart: '#1B263B',
    rimColor: '#E09F3E',
    tintColor: '#1E3A5F',
    tintBlendMode: 'multiply',
    tintOpacity: 0.24,
  },
  moonlightOcean: {
    id: 'moonlightOcean',
    label: '2. Moonlight Ocean (Navy + Silver)',
    bg: '#09152B',
    lineart: '#0F2547',
    rimColor: '#E2E8F0',
    tintColor: '#1D4ED8',
    tintBlendMode: 'soft-light',
    tintOpacity: 0.22,
  },
  sundayMorning: {
    id: 'sundayMorning',
    label: '3. Sunday Morning (Honey + Brown Lineart)',
    bg: '#FFF3E0',
    lineart: '#5C3A21',
    rimColor: '#F59E0B',
    tintColor: '#FDBA74',
    tintBlendMode: 'screen',
    tintOpacity: 0.18,
  },
  neonNoir: {
    id: 'neonNoir',
    label: '4. 2 AM Neon Noir (TV Blue + Streetlight Orange)',
    bg: '#0A0A0F',
    lineart: '#14141F',
    rimColor: '#FF6B35',
    secondaryRimColor: '#38BDF8',
    tintColor: '#0EA5E9',
    tintBlendMode: 'overlay',
    tintOpacity: 0.2,
  },
  goldenSunset: {
    id: 'goldenSunset',
    label: '5. Golden Ocean Sunset (Blazing Gold)',
    bg: '#2B1118',
    lineart: '#4A1C24',
    rimColor: '#FB923C',
    tintColor: '#F97316',
    tintBlendMode: 'soft-light',
    tintOpacity: 0.26,
  },
};

export function resolveMVView(
  angle: MVAngle,
  facing: 'left' | 'right' = 'right'
): CharacterView {
  if (angle === '0deg') return 'front';
  if (angle === '3/4') {
    return facing === 'left' ? 'three_quarter_left' : 'three_quarter_right';
  }
  return facing === 'left' ? 'side_left' : 'side_right';
}

const RESTING_SAD_MOUTH: MouthParams = {
  open: 0,
  width: 0.16,
  round: 0,
  teeth: 0,
  tongue: 0,
  press: 0.15,
  tuck: 0,
};

const RESTING_NEUTRAL_MOUTH: MouthParams = {
  open: 0,
  width: 0.24,
  round: 0,
  teeth: 0,
  tongue: 0,
  press: 0.1,
  tuck: 0,
};

export function resolveMVExpression(expression: MVExpression): {
  emotion: EmotionType;
  defaultMouth: MouthShape;
  mouthParams?: MouthParams;
  mouthCurveOverride?: number;
  browAngleOffset?: number;
  pupilOffsetY?: number;
  blinkOverride?: number;
} {
  switch (expression) {
    case 'melancholic':
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: RESTING_SAD_MOUTH,
        mouthCurveOverride: -0.14,
        browAngleOffset: 7,
        pupilOffsetY: 1.5,
      };
    case 'crescentSmile':
      return { emotion: 'happy', defaultMouth: 'smile' };
    case 'softSmile':
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: {
          open: 0,
          width: 0.22,
          round: 0,
          teeth: 0,
          tongue: 0,
          press: 0.08,
          tuck: 0,
        },
        mouthCurveOverride: 0.26,
        browAngleOffset: 2,
      };
    case 'peacefulRest':
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: {
          open: 0,
          width: 0.22,
          round: 0,
          teeth: 0,
          tongue: 0,
          press: 0.08,
          tuck: 0,
        },
        mouthCurveOverride: 0.24,
        browAngleOffset: 1,
        blinkOverride: 1,
      };
    case 'panting':
      return {
        emotion: 'neutral',
        defaultMouth: 'talk_o',
        mouthParams: {
          open: 0.34,
          width: 0.26,
          round: 0.36,
          teeth: 0,
          tongue: 0,
          press: 0,
          tuck: 0,
        },
        browAngleOffset: 8,
        pupilOffsetY: 1.8,
      };
    case 'emotionalBrows':
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: RESTING_SAD_MOUTH,
        mouthCurveOverride: -0.18,
        browAngleOffset: 9,
        pupilOffsetY: 0.6,
      };
    case 'eyesClosed':
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: RESTING_SAD_MOUTH,
        mouthCurveOverride: -0.1,
        blinkOverride: 1,
      };
    case 'neutral':
    default:
      return {
        emotion: 'neutral',
        defaultMouth: 'neutral',
        mouthParams: RESTING_NEUTRAL_MOUTH,
        mouthCurveOverride: 0,
      };
  }
}

export interface MVLipSyncState {
  mouthShape: MouthShape | undefined;
  jawOffsetPx: number;
}

const VISEME_SEQUENCES: Record<Exclude<LipSyncMode, 'NONE'>, MouthShape[]> = {
  DIALOGUE: ['neutral', 'talk_e', 'talk_o', 'talk_e', 'neutral'],
  A_SOFT: ['talk_e', 'neutral', 'talk_o', 'talk_e', 'smile'],
  A_NORMAL: ['talk_a', 'talk_e', 'talk_o', 'talk_a', 'neutral'],
  A_STRONG: ['laugh', 'talk_a', 'surprised_o', 'talk_a', 'talk_o'],
  A_RAP: ['talk_e', 'talk_a', 'talk_o', 'smirk', 'talk_a', 'talk_e'],
  B_SOFT: ['talk_e', 'smile', 'talk_o', 'talk_e', 'neutral'],
};

const STEP_DURATION_SEC: Record<Exclude<LipSyncMode, 'NONE'>, number> = {
  DIALOGUE: 0.16,
  A_RAP: 0.1,
  A_STRONG: 0.133,
  A_NORMAL: 0.167,
  A_SOFT: 0.233,
  B_SOFT: 0.233,
};

/**
 * Stateless, FPS-independent MV lip-sync & jaw-drop evaluator for previewing
 * Character Kit mouth shapes across all 5 MV vocal intensities.
 */
export function computeMVLipSyncState(
  mode: LipSyncMode,
  frame: number,
  fps = 30
): MVLipSyncState {
  if (mode === 'NONE') {
    return { mouthShape: undefined, jawOffsetPx: 0 };
  }

  const seq = VISEME_SEQUENCES[mode];
  const timeSec = Math.max(0, frame) / Math.max(1, fps);
  const idx = Math.floor(timeSec / STEP_DURATION_SEC[mode]) % seq.length;
  const mouthShape = seq[idx];

  let jawOffsetPx = 0;
  if (mode === 'A_STRONG') {
    jawOffsetPx =
      mouthShape === 'laugh' || mouthShape === 'talk_a'
        ? 4.2
        : mouthShape === 'surprised_o'
          ? 3.4
          : 1.8;
  } else if (mode === 'A_RAP') {
    jawOffsetPx = mouthShape === 'talk_a' ? 2.4 : 1.0;
  } else if (mode === 'A_NORMAL') {
    jawOffsetPx = mouthShape === 'talk_a' ? 1.8 : 0.6;
  }

  return { mouthShape, jawOffsetPx };
}

export function applyThemeToAppearance(
  base: CharacterAppearance,
  theme: MVLightingTheme,
  glowingLineartOnly?: boolean,
  idSuffix?: string
): CharacterAppearance {
  const cfg = MV_LIGHTING_THEMES[theme];
  const uniqueId = idSuffix ? `${base.id}-${idSuffix}` : base.id;

  if (glowingLineartOnly) {
    return {
      ...base,
      id: uniqueId,
      strokeColor: '#FEF08A',
      strokeWidth: base.strokeWidth * 0.95,
      colors: {
        skin: '#000000',
        hair: '#000000',
        beard: '#000000',
        shirt: '#000000',
        accent: '#000000',
        pants: '#000000',
        shoes: '#000000',
      },
    };
  }

  return {
    ...base,
    id: uniqueId,
    strokeColor: cfg.lineart,
  };
}
