import React, { useEffect, useMemo, useState } from 'react';
import {
  AudioData,
  getAudioData,
  visualizeAudio,
} from '@remotion/media-utils';
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  fromTextAndDuration,
  sampleMouth,
  sampleSpeechCoupling,
  type MouthParams,
  type SpeechCouplingSample,
} from '@pinla/character-kit/lipsync';
import {
  TEN_CHARACTER_PRESETS,
  TEN_CHARACTER_PRESETS_BATCH_2,
  TEN_CHARACTER_PRESETS_BATCH_3,
  type CharacterPresetEntry,
} from '@pinla/character-kit/presets/characters';
import { EMOTION_PRESETS } from '@pinla/character-kit/presets/emotions';
import {
  blendPoses,
  computeLocomotionPose,
  DEFAULT_CHARACTER,
  resolvePoseForView,
  type LocomotionGait,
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
  EmotionType,
  HandGesture,
  HeldProp,
} from '@pinla/character-kit/types';
import { HEIGHT, WIDTH } from '../config';
import type {
  CharacterAppearanceOverrides,
  DialogueBeat,
  EpisodeCharacterConfig,
  MasterAudioConfig,
} from '../types';

const ALL_CHARACTER_PRESETS: CharacterPresetEntry[] = [
  ...TEN_CHARACTER_PRESETS,
  ...TEN_CHARACTER_PRESETS_BATCH_2,
  ...TEN_CHARACTER_PRESETS_BATCH_3,
];

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveEmotion(mood?: string, fallback: EmotionType = 'neutral'): EmotionType {
  if (mood && mood in EMOTION_PRESETS) {
    return mood as EmotionType;
  }
  return fallback;
}

function mergeAppearance(
  base: CharacterAppearance,
  overrides: CharacterAppearanceOverrides | undefined,
  uniqueId: string
): CharacterAppearance {
  if (!overrides) {
    return {
      ...base,
      id: uniqueId,
    };
  }
  return {
    ...base,
    id: uniqueId,
    strokeWidth: overrides.strokeWidth ?? base.strokeWidth,
    strokeColor: overrides.strokeColor ?? base.strokeColor,
    colors: {
      ...base.colors,
      ...overrides.colors,
    },
    proportions: {
      ...base.proportions,
      ...overrides.proportions,
    },
    styles: {
      ...base.styles,
      ...overrides.styles,
    },
    accessories: {
      ...base.accessories,
      ...overrides.accessories,
    },
  };
}

function useOptionalMasterAudioData(
  audioSrc: string | undefined,
  enabled: boolean
): AudioData | null {
  const [audioData, setAudioData] = useState<AudioData | null>(null);

  useEffect(() => {
    if (!enabled || !audioSrc) {
      setAudioData(null);
      return;
    }

    let cancelled = false;
    const resolvedSrc =
      audioSrc.startsWith('http://') ||
      audioSrc.startsWith('https://') ||
      audioSrc.startsWith('/')
        ? audioSrc
        : staticFile(audioSrc);

    const handle = delayRender(`Loading master VO audio data: ${resolvedSrc}`);

    getAudioData(resolvedSrc)
      .then((data) => {
        if (!cancelled) {
          setAudioData(data);
        }
        continueRender(handle);
      })
      .catch((err) => {
        continueRender(handle);
        cancelRender(err);
      });

    return () => {
      cancelled = true;
    };
  }, [audioSrc, enabled]);

  return audioData;
}

function computeAudioMouthParams(
  audioData: AudioData,
  fps: number,
  frame: number,
  visemeMouth: MouthParams
): MouthParams {
  const samples = visualizeAudio({
    fps,
    frame: Math.max(0, frame),
    audioData,
    numberOfSamples: 16,
  });

  const vocalBins = samples.slice(1, 11);
  const sumSq = vocalBins.reduce((acc, v) => acc + v * v, 0);
  const rms = vocalBins.length > 0 ? Math.sqrt(sumSq / vocalBins.length) : 0;

  // Non-linear loudness compression so normal MP3 speech RMS (0.04–0.11) reaches expressive 0.55–0.98 openings
  const normalizedRms = clamp((rms - 0.012) / 0.095, 0, 1);
  const audioEnergy = Math.pow(normalizedRms, 0.65);

  if (audioEnergy < 0.04) {
    return {
      ...visemeMouth,
      open: audioEnergy * 0.5,
      teeth: 0,
      tongue: 0,
      press: Math.max(0.2, visemeMouth.press),
    };
  }

  const open = clamp(
    Math.max(
      audioEnergy * 0.72,
      visemeMouth.open * (0.45 + audioEnergy * 0.6)
    ),
    0,
    0.98
  );

  return {
    open,
    width: visemeMouth.width,
    round: visemeMouth.round,
    teeth: open > 0.12 ? visemeMouth.teeth : 0,
    tongue: open > 0.25 ? visemeMouth.tongue : 0,
    press: visemeMouth.press * (1 - audioEnergy * 0.6),
    tuck: visemeMouth.tuck,
  };
}

function computeIdleBlink(timeSec: number, seedOffsetSec: number): number {
  const period = 3.6;
  const phase = (timeSec + seedOffsetSec) % period;
  if (phase < 0.14) {
    // Smooth 0 -> 1 -> 0 blink curve over 140ms
    return Math.sin((phase / 0.14) * Math.PI);
  }
  return 0;
}

export interface CharacterBridgeProps {
  /** Dynamic cast member config from the episode's `cast` dictionary. */
  character: EpisodeCharacterConfig;
  /** Current mood (usually from activeBeat.mood or scene state). */
  mood?: DialogueBeat['mood'];
  /** Optional pose override (defaults to activeBeat.pose or character.kitProps.defaultPose or 'idle'). */
  pose?: PosePresetName;
  /** Optional 6-view override (defaults to activeBeat.view or character.kitProps.defaultView or 'front'). */
  view?: CharacterView;
  /** Currently active DialogueBeat; lip-sync activates ONLY when activeBeat.speakerId === character.id. */
  activeBeat?: DialogueBeat | null;
  /** Single master voiceover config for the episode. */
  masterAudio?: MasterAudioConfig;
  /** Canvas X position override (defaults to character.kitProps.x or center). */
  x?: number;
  /** Canvas Y position override (defaults to character.kitProps.y or 1160). */
  y?: number;
  /** Scale override (defaults to character.kitProps.scale or 2.05). */
  scale?: number;
  /** Optional facial/performance overrides. */
  eyeLookX?: number;
  eyeLookY?: number;
  blushIntensity?: number;
  tearLevel?: number;
  blinkOverride?: number;
  headTiltOffset?: number;
  bodyLeanOffset?: number;
  /** Optional runtime override for accessories.glasses (e.g., swapping to 'sunglasses'). */
  glassesOverride?: CharacterAppearance['accessories']['glasses'];
  /** Optional runtime overrides for held hand props. */
  leftHandPropOverride?: HeldProp | null;
  rightHandPropOverride?: HeldProp | null;
  /** Optional split-layer rendering for 6-layer desk compositing (default: 'all'). */
  renderLayer?: CharacterRenderLayer;
  /** Optional pupil gaze direction within sclera bounds (default: 'center'). */
  eyeGaze?: CharacterEyeGaze;
  /** When true, freezes procedural sit_typing hand oscillation so hands stay still (default: false). */
  freezePose?: boolean;
  /** Optional native Character Kit walk/run locomotion cycle. */
  locomotion?: LocomotionGait;
  /** Blend factor 0..1 between stationary `pose` (0) and `locomotion` (1, default: 1). */
  locomotionBlend?: number;
  /** Optional character-space distance traveled (`worldDist / scale`) to lock stride 1:1 with ground movement. */
  locomotionDistanceTraveled?: number;
  /** Optional normalized stride phase offset (0..1). */
  locomotionPhaseOffset?: number;
  /** Optional cadence multiplier when `locomotionDistanceTraveled` is omitted (default: 1). */
  locomotionSpeed?: number;
  /**
   * When true (default), wraps `<Character />` in an `<AbsoluteFill><svg ...>` layer.
   * Set to false when composing multiple characters inside a single parent `<svg>`.
   */
  standaloneSvg?: boolean;
  /** Optional Tier 2 custom slots (e.g. leftHand, rightHand) forwarded to `<Character />`. */
  customSlots?: CharacterCustomSlots;
  /** Optional Tier 2 arm/hand overrides (e.g. from solveWorldArmTarget). */
  armOverride?: {
    leftArmTarget?: CharacterPerformance['leftArmTarget'];
    rightArmTarget?: CharacterPerformance['rightArmTarget'];
    leftHand?: HandGesture;
    rightHand?: HandGesture;
  };
}

/**
 * Generic adapter connecting an episode's dynamic `EpisodeCharacterConfig`
 * and `DialogueBeat` + `MasterAudioConfig` to the core Character Kit.
 */
export const CharacterBridge: React.FC<CharacterBridgeProps> = ({
  character,
  mood,
  pose,
  view,
  activeBeat,
  masterAudio,
  x,
  y,
  scale,
  eyeLookX,
  eyeLookY,
  blushIntensity,
  tearLevel,
  blinkOverride,
  headTiltOffset,
  bodyLeanOffset,
  glassesOverride,
  leftHandPropOverride,
  rightHandPropOverride,
  renderLayer = 'all',
  eyeGaze = 'center',
  freezePose = false,
  locomotion,
  locomotionBlend = 1,
  locomotionDistanceTraveled,
  locomotionPhaseOffset = 0,
  locomotionSpeed = 1,
  standaloneSvg = true,
  customSlots,
  armOverride,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { kitProps } = character;

  const audioData = useOptionalMasterAudioData(
    masterAudio?.src,
    Boolean(masterAudio?.useAudio && masterAudio?.src)
  );

  const appearance = useMemo<CharacterAppearance>(() => {
    let base: CharacterAppearance = DEFAULT_CHARACTER;
    if (kitProps.appearance) {
      base = kitProps.appearance;
    } else if (kitProps.presetId) {
      const found = ALL_CHARACTER_PRESETS.find(
        (entry) => entry.appearance.id === kitProps.presetId
      );
      if (found) base = found.appearance;
    }

    // Ensure unique clipPath id per episode character instance
    const uniqueId = `office-${character.id}-${base.id}`;
    const merged = mergeAppearance(base, kitProps.appearanceOverrides, uniqueId);
    if (
      glassesOverride !== undefined ||
      leftHandPropOverride !== undefined ||
      rightHandPropOverride !== undefined
    ) {
      return {
        ...merged,
        accessories: {
          ...merged.accessories,
          ...(glassesOverride !== undefined ? { glasses: glassesOverride } : {}),
          ...(leftHandPropOverride !== undefined
            ? { leftHandProp: leftHandPropOverride }
            : {}),
          ...(rightHandPropOverride !== undefined
            ? { rightHandProp: rightHandPropOverride }
            : {}),
        },
      };
    }
    return merged;
  }, [
    character.id,
    kitProps,
    glassesOverride,
    leftHandPropOverride,
    rightHandPropOverride,
  ]);

  const isSpeaking = Boolean(
    activeBeat &&
      activeBeat.speakerId === character.id &&
      timeSec >= activeBeat.startSec &&
      timeSec <= activeBeat.endSec
  );

  const visemeTrack = useMemo(() => {
    if (!isSpeaking || !activeBeat) return null;
    const duration = Math.max(0.05, activeBeat.endSec - activeBeat.startSec);
    return fromTextAndDuration(activeBeat.textEn, activeBeat.startSec, duration);
  }, [isSpeaking, activeBeat]);

  const { mouthParams, speechCoupling } = useMemo<{
    mouthParams: MouthParams | undefined;
    speechCoupling: SpeechCouplingSample | undefined;
  }>(() => {
    if (!isSpeaking || !visemeTrack) {
      return { mouthParams: undefined, speechCoupling: undefined };
    }

    const coupling = sampleSpeechCoupling(visemeTrack, timeSec);
    const visemeMouth = sampleMouth(visemeTrack, timeSec);

    if (masterAudio?.useAudio && audioData) {
      return {
        mouthParams: computeAudioMouthParams(audioData, fps, frame, visemeMouth),
        speechCoupling: coupling,
      };
    }

    return {
      mouthParams: visemeMouth,
      speechCoupling: coupling,
    };
  }, [isSpeaking, visemeTrack, masterAudio?.useAudio, audioData, fps, frame, timeSec]);

  const resolvedView: CharacterView =
    view ??
    (isSpeaking ? activeBeat?.view : undefined) ??
    kitProps.defaultView ??
    'front';

  const resolvedPoseName: PosePresetName =
    pose ??
    (isSpeaking ? activeBeat?.pose : undefined) ??
    kitProps.defaultPose ??
    'idle';

  const resolvedEmotion: EmotionType = resolveEmotion(
    mood ?? (isSpeaking ? activeBeat?.mood : undefined),
    kitProps.defaultEmotion ?? 'neutral'
  );

  const seedOffsetSec = useMemo(
    () => (hashString(character.id) % 300) / 100,
    [character.id]
  );

  const { performance, locomotionBounceY } = useMemo<{
    performance: CharacterPerformance;
    locomotionBounceY: number;
  }>(() => {
    const { turnX, isBack } = resolveViewParameters(resolvedView);
    const stationaryPose = resolvePoseForView(
      resolvedPoseName,
      turnX,
      appearance.proportions,
      isBack,
      appearance.accessories
    );

    const activeLocomotionBlend = locomotion
      ? clamp(locomotionBlend, 0, 1)
      : 0;
    const locoResult =
      locomotion && activeLocomotionBlend > 0.001
        ? computeLocomotionPose(
            locomotion,
            frame * locomotionSpeed,
            fps,
            turnX,
            isBack,
            appearance.proportions,
            appearance.accessories,
            locomotionPhaseOffset,
            locomotionDistanceTraveled
          )
        : null;

    const resolvedPose = locoResult
      ? activeLocomotionBlend >= 0.999
        ? locoResult.pose
        : blendPoses(stationaryPose, locoResult.pose, activeLocomotionBlend)
      : stationaryPose;
    const bounceOffset = locoResult
      ? locoResult.bounceY * activeLocomotionBlend
      : 0;

    const computedBlink =
      blinkOverride ?? computeIdleBlink(timeSec, seedOffsetSec);

    const typingBounceL =
      resolvedPoseName === 'sit_typing' && !freezePose
        ? Math.sin(frame * 1.6) * 3.5 - 2
        : 0;
    const typingBounceR =
      resolvedPoseName === 'sit_typing' && !freezePose
        ? Math.sin(frame * 1.6 + Math.PI) * 3.5 - 2
        : 0;
    const phoneShakeX =
      resolvedPoseName === 'shake_phone' && !freezePose
        ? Math.sin(frame * 2.4) * 5.5
        : 0;
    const phoneShakeY =
      resolvedPoseName === 'shake_phone' && !freezePose
        ? Math.cos(frame * 2.8) * 3.5
        : 0;

    return {
      locomotionBounceY: bounceOffset,
      performance: {
        view: resolvedView,
        emotion: resolvedEmotion,
        mouthParams,
        speechCoupling,
        blinkOverride: computedBlink,
        eyeLookX: eyeLookX ?? kitProps.eyeLookX,
        eyeLookY: eyeLookY ?? kitProps.eyeLookY,
        blushIntensity: blushIntensity ?? kitProps.blushIntensity,
        tearLevel: tearLevel ?? kitProps.tearLevel,
        bodyLean:
          resolvedPose.bodyLean +
          (bodyLeanOffset ?? kitProps.bodyLeanOffset ?? 0),
        squashY: resolvedPose.squashY,
        headTilt:
          resolvedPose.headTilt +
          (headTiltOffset ?? kitProps.headTiltOffset ?? 0),
        leftArmTarget: armOverride?.leftArmTarget ?? {
          ...resolvedPose.leftArmTarget,
          x: resolvedPose.leftArmTarget.x + phoneShakeX,
          y: resolvedPose.leftArmTarget.y + typingBounceL + phoneShakeY,
        },
        rightArmTarget: armOverride?.rightArmTarget ?? {
          ...resolvedPose.rightArmTarget,
          y: resolvedPose.rightArmTarget.y + typingBounceR,
        },
        leftLegTarget: resolvedPose.leftLegTarget,
        rightLegTarget: resolvedPose.rightLegTarget,
        leftHand: armOverride?.leftHand ?? resolvedPose.leftHand,
        rightHand: armOverride?.rightHand ?? resolvedPose.rightHand,
        leftWristRotationOverride: resolvedPose.leftWristRotationOverride,
        rightWristRotationOverride: resolvedPose.rightWristRotationOverride,
      },
    };
  }, [
    resolvedView,
    resolvedPoseName,
    resolvedEmotion,
    appearance.proportions,
    appearance.accessories,
    mouthParams,
    speechCoupling,
    blinkOverride,
    timeSec,
    seedOffsetSec,
    eyeLookX,
    eyeLookY,
    blushIntensity,
    tearLevel,
    bodyLeanOffset,
    headTiltOffset,
    kitProps,
    freezePose,
    locomotion,
    locomotionBlend,
    locomotionDistanceTraveled,
    locomotionPhaseOffset,
    locomotionSpeed,
    armOverride,
    frame,
    fps,
  ]);

  const charX = x ?? kitProps.x ?? WIDTH / 2;
  const charScale = scale ?? kitProps.scale ?? 2.05;
  const charY = (y ?? kitProps.y ?? 1160) + locomotionBounceY * charScale;

  const node = (
    <Character
      appearance={appearance}
      performance={performance}
      x={charX}
      y={charY}
      scale={charScale}
      renderLayer={renderLayer}
      eyeGaze={eyeGaze}
      freezePose={freezePose}
      customSlots={customSlots}
    />
  );

  if (!standaloneSvg) {
    return node;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {node}
      </svg>
    </AbsoluteFill>
  );
};
