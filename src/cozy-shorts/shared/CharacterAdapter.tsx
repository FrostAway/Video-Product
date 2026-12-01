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
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import type { SpeechCouplingSample } from '@pinla/character-kit/lipsync/sampler';
import type { MouthParams } from '@pinla/character-kit/lipsync/visemes';
import {
  TEN_CHARACTER_PRESETS,
  TEN_CHARACTER_PRESETS_BATCH_2,
  TEN_CHARACTER_PRESETS_BATCH_3,
  CharacterPresetEntry,
} from '@pinla/character-kit/presets/characters';
import {
  DEFAULT_CHARACTER,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
  MouthShape,
} from '@pinla/character-kit/types';
import { VIDEO_CONFIG } from './theme';

const ALL_CHARACTER_PRESETS: CharacterPresetEntry[] = [
  ...TEN_CHARACTER_PRESETS,
  ...TEN_CHARACTER_PRESETS_BATCH_2,
  ...TEN_CHARACTER_PRESETS_BATCH_3,
];

const FLIPPED_VIEW_MAP: Record<CharacterView, CharacterView> = {
  front: 'front',
  back: 'back',
  three_quarter_left: 'three_quarter_right',
  three_quarter_right: 'three_quarter_left',
  side_left: 'side_right',
  side_right: 'side_left',
};

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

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
    const handle = delayRender(`Loading master VO audio data: ${audioSrc}`);

    getAudioData(audioSrc)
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
  frame: number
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

  // Map vocal RMS energy to natural 7-parameter MouthParams
  const open = clamp((rms - 0.015) * 4.2, 0, 0.9);
  const syllableWave = Math.sin(frame * 0.55);
  const roundWave = Math.max(0, Math.cos(frame * 0.37));

  return {
    open,
    width: clamp(0.5 + syllableWave * 0.14, 0.25, 0.85),
    round: open > 0.12 ? clamp(roundWave * 0.45, 0, 0.7) : 0,
    teeth: open > 0.14 && open < 0.65 ? 0.35 : 0,
    tongue: open > 0.45 ? 0.2 : 0,
    press: open < 0.04 ? 0.35 : 0,
    tuck: 0,
  };
}

function computeFallbackMouthParams(frame: number): MouthParams {
  // Smooth deterministic talking cadence for studio preview without MP3
  const primary = Math.sin(frame * 0.68) * 0.5 + 0.5;
  const secondary = Math.sin(frame * 1.13 + 0.8) * 0.5 + 0.5;
  const pauseGate = Math.sin(frame * 0.19) > -0.65 ? 1 : 0.08;
  const open = clamp(
    (primary * 0.65 + secondary * 0.35) * 0.72 * pauseGate,
    0.02,
    0.85
  );
  const round = clamp(
    (Math.cos(frame * 0.41) * 0.5 + 0.5) * 0.45 * pauseGate,
    0,
    0.65
  );

  return {
    open,
    width: clamp(0.48 + Math.sin(frame * 0.52) * 0.16, 0.28, 0.78),
    round,
    teeth: open > 0.15 && open < 0.6 ? 0.3 : 0,
    tongue: open > 0.5 ? 0.18 : 0,
    press: open < 0.06 ? 0.4 : 0,
    tuck: 0,
  };
}

export interface CharacterLipSyncConfig {
  /** Strictly gates whether mouth animates on this frame. */
  active: boolean;
  /** Resolved staticFile() URL for master VO MP3. */
  audioSrc?: string;
  /** When true, analyzes real audio via getAudioData + visualizeAudio; when false, uses deterministic fallback. */
  useAudio?: boolean;
}

export interface CharacterAdapterProps {
  /** Preset `appearance.id` (e.g. `'preset-01-minh'`); falls back to DEFAULT_CHARACTER. */
  characterId?: string;
  /** Optional full appearance override. */
  appearance?: CharacterAppearance;
  pose?: PosePresetName;
  emotion?: EmotionType;
  view?: CharacterView;
  /**
   * Mirrors facing direction using the Character Kit's canonical 6-view system
   * (never CSS/SVG `scaleX(-1)`).
   */
  flipX?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  mouthOverride?: MouthShape;
  mouthParams?: MouthParams;
  speechCoupling?: SpeechCouplingSample;
  /** Optional master-audio or deterministic lip-sync driver gated by active windows. */
  lipSync?: CharacterLipSyncConfig;
  blinkOverride?: number;
  eyeLookX?: number;
  eyeLookY?: number;
  blushIntensity?: number;
  headTiltOffset?: number;
  bodyLeanOffset?: number;
}

export const CharacterAdapter: React.FC<CharacterAdapterProps> = ({
  characterId,
  appearance: appearanceOverride,
  pose = 'idle',
  emotion = 'neutral',
  view = 'front',
  flipX = false,
  x = VIDEO_CONFIG.width / 2,
  y = 1140,
  scale = 2.05,
  mouthOverride,
  mouthParams: explicitMouthParams,
  speechCoupling,
  lipSync,
  blinkOverride,
  eyeLookX,
  eyeLookY,
  blushIntensity,
  headTiltOffset = 0,
  bodyLeanOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioData = useOptionalMasterAudioData(
    lipSync?.audioSrc,
    Boolean(lipSync?.useAudio && lipSync?.audioSrc)
  );

  const resolvedMouthParams = useMemo<MouthParams | undefined>(() => {
    if (explicitMouthParams) return explicitMouthParams;
    if (!lipSync?.active) return undefined;

    if (lipSync.useAudio && audioData) {
      return computeAudioMouthParams(audioData, fps, frame);
    }
    return computeFallbackMouthParams(frame);
  }, [explicitMouthParams, lipSync, audioData, fps, frame]);

  const appearance = useMemo<CharacterAppearance>(() => {
    if (appearanceOverride) return appearanceOverride;
    if (characterId) {
      const found = ALL_CHARACTER_PRESETS.find(
        (entry) => entry.appearance.id === characterId
      );
      if (found) return found.appearance;
    }
    return DEFAULT_CHARACTER;
  }, [appearanceOverride, characterId]);

  const resolvedView: CharacterView = flipX ? FLIPPED_VIEW_MAP[view] : view;

  const performance = useMemo<CharacterPerformance>(() => {
    const { turnX, isBack } = resolveViewParameters(resolvedView);
    const resolvedPose = resolvePoseForView(
      pose,
      turnX,
      appearance.proportions,
      isBack,
      appearance.accessories
    );

    return {
      view: resolvedView,
      emotion,
      mouthOverride,
      mouthParams: resolvedMouthParams,
      speechCoupling,
      blinkOverride,
      eyeLookX,
      eyeLookY,
      blushIntensity,
      bodyLean: resolvedPose.bodyLean + bodyLeanOffset,
      squashY: resolvedPose.squashY,
      headTilt: resolvedPose.headTilt + headTiltOffset,
      leftArmTarget: resolvedPose.leftArmTarget,
      rightArmTarget: resolvedPose.rightArmTarget,
      leftLegTarget: resolvedPose.leftLegTarget,
      rightLegTarget: resolvedPose.rightLegTarget,
      leftHand: resolvedPose.leftHand,
      rightHand: resolvedPose.rightHand,
    };
  }, [
    resolvedView,
    pose,
    appearance.proportions,
    appearance.accessories,
    emotion,
    mouthOverride,
    resolvedMouthParams,
    speechCoupling,
    blinkOverride,
    eyeLookX,
    eyeLookY,
    blushIntensity,
    bodyLeanOffset,
    headTiltOffset,
  ]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        viewBox={`0 0 ${VIDEO_CONFIG.width} ${VIDEO_CONFIG.height}`}
      >
        <Character
          appearance={appearance}
          performance={performance}
          x={x}
          y={y}
          scale={scale}
        />
      </svg>
    </AbsoluteFill>
  );
};
