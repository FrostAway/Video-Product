import { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  NEUTRAL_MOUTH,
  useParametricLipSync,
  type MouthParams,
  type SamplerOptions,
  type SpeechCouplingSample,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import { LipSyncMode, MV_CONFIG, SCENES } from '../timeline';

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

const frameToSrtTime = (frame: number, fps: number): string => {
  const totalMs = Math.round((frame / fps) * 1000);
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
};

/**
 * Master SRT generated from all vocal shots in timeline.ts so Character Kit's
 * stateless, FPS-independent useParametricLipSync() drives continuous 7-parameter
 * MouthParams and SpeechCouplingSample for every lyric line.
 */
export const MV_LYRICS_SRT: string = (() => {
  const blocks: string[] = [];
  let cueIndex = 1;

  for (const scene of SCENES) {
    for (const shot of scene.shots) {
      if (shot.lipSync === 'NONE' || shot.lipSync === 'DIALOGUE') continue;
      const speaker = shot.lipSync === 'B_SOFT' ? 'B' : 'A';
      const vocalFrames = shot.vocalDurationInFrames ?? shot.durationInFrames;
      const start = frameToSrtTime(shot.from, MV_CONFIG.fps);
      const end = frameToSrtTime(shot.from + vocalFrames, MV_CONFIG.fps);
      const cleanLyric = shot.lyric.replace(/\s*\/\s*/g, ' ');
      blocks.push(`${cueIndex}\n${start} --> ${end}\n[${speaker}]: ${cleanLyric}`);
      cueIndex += 1;
    }
  }

  return blocks.join('\n\n');
})();

const SAMPLER_BY_MODE: Record<
  Exclude<LipSyncMode, 'NONE' | 'DIALOGUE'>,
  Partial<SamplerOptions>
> = {
  A_SOFT: { halfWidth: 0.085, lead: 0.04 },
  A_NORMAL: { halfWidth: 0.075, lead: 0.04 },
  A_STRONG: { halfWidth: 0.065, lead: 0.045 },
  A_RAP: { halfWidth: 0.048, lead: 0.035 },
  B_SOFT: { halfWidth: 0.085, lead: 0.04 },
};

const PREVIEW_SAMPLE_TEXT: Record<
  Exclude<LipSyncMode, 'NONE' | 'DIALOGUE'>,
  string
> = {
  A_SOFT: 'Rain on the window, the city is asleep',
  A_NORMAL: 'But you waited soft and patient and my heart just knew',
  A_STRONG: 'Stay close to me like a tide to the shore',
  A_RAP: 'Yeah we used to sleep with the TV on to drown out the quiet',
  B_SOFT: 'Radio low, you are singing every word out',
};

export interface UseMVLipSyncOptions {
  speaker: 'A' | 'B';
  lipSyncMode: LipSyncMode;
  /** Global MV start frame of the active shot (shot.from at 30fps). Omit in CharacterPreview. */
  shotFrom?: number;
  /** Optional pre-built VisemeTrack (highest priority) */
  track?: VisemeTrack;
  /** Optional Rhubarb Lip Sync JSON */
  rhubarbJson?: unknown;
}

export interface MVLipSyncResult {
  mouthParams?: MouthParams;
  speechCoupling?: SpeechCouplingSample;
}

/**
 * Stateless, FPS-independent MV lip-sync hook built directly on Character Kit's
 * parametric engine (useParametricLipSync).
 */
export function useMVLipSync({
  speaker,
  lipSyncMode,
  shotFrom,
  track,
  rhubarbJson,
}: UseMVLipSyncOptions): MVLipSyncResult {
  const frame = useCurrentFrame();
  const isDisabled = lipSyncMode === 'NONE';
  const isDialogue = lipSyncMode === 'DIALOGUE';
  const isPreviewMode = shotFrom === undefined;
  const modeKey: Exclude<LipSyncMode, 'NONE' | 'DIALOGUE'> =
    isDisabled || isDialogue ? 'A_NORMAL' : lipSyncMode;

  // Exact time offset in seconds so t = frame / fps - audioOffsetSec is 100% FPS-independent
  const audioOffsetSec = shotFrom !== undefined ? -(shotFrom / MV_CONFIG.fps) : 0;

  const { mouthParams, speechCoupling } = useParametricLipSync({
    track,
    rhubarbJson,
    srtContent: isPreviewMode ? undefined : MV_LYRICS_SRT,
    speaker: isPreviewMode ? undefined : speaker,
    text: isPreviewMode ? PREVIEW_SAMPLE_TEXT[modeKey] : undefined,
    startSec: 0,
    durationSec: isPreviewMode ? 3.0 : 0,
    audioOffsetSec,
    samplerOptions: SAMPLER_BY_MODE[modeKey],
    disabled: isDisabled || isDialogue,
  });

  return useMemo(() => {
    if (isDisabled) {
      return { mouthParams: undefined, speechCoupling: undefined };
    }

    if (isDialogue) {
      // Deterministic spoken-dialogue syllable & word-pause cycle (never exaggerated wide cartoon)
      const syllable = 0.5 + 0.5 * Math.sin(frame * 0.58) * Math.cos(frame * 0.21);
      const wordPause = Math.sin(frame * 0.17) > -0.62 ? 1 : 0;
      const openAmt = wordPause * Math.max(0, syllable * 0.42);
      const roundAmt = Math.max(0, Math.sin(frame * 0.31)) * 0.26 * wordPause;
      const isSpeaking = openAmt > 0.04;
      return {
        mouthParams: {
          open: openAmt,
          width: 0.2 + openAmt * 0.24,
          round: roundAmt,
          teeth: openAmt > 0.24 ? 0.16 : 0,
          tongue: 0,
          press: openAmt < 0.04 ? 0.12 : 0,
          tuck: 0,
        },
        speechCoupling: {
          headNodDeg: Math.sin(frame * 0.24) * 0.65 * wordPause,
          browRaise: isSpeaking ? 0.08 : 0,
          breathBoost: 0,
          phraseEndBlink: 0,
          isSpeaking,
        },
      };
    }

    if (!speechCoupling.isSpeaking) {
      return {
        mouthParams: NEUTRAL_MOUTH,
        speechCoupling,
      };
    }

    // Scale mouth opening/teeth subtly by vocal intensity while preserving all 7 continuous params
    let tunedMouth = mouthParams;
    if (lipSyncMode === 'A_SOFT') {
      tunedMouth = { ...mouthParams, open: mouthParams.open * 0.62 };
    } else if (lipSyncMode === 'B_SOFT') {
      tunedMouth = { ...mouthParams, open: mouthParams.open * 0.72 };
    } else if (lipSyncMode === 'A_STRONG') {
      tunedMouth = {
        ...mouthParams,
        open: Math.min(1, mouthParams.open * 1.25),
        teeth: Math.min(1, mouthParams.teeth * 1.15),
      };
    }

    return {
      mouthParams: tunedMouth,
      speechCoupling,
    };
  }, [isDisabled, isDialogue, frame, lipSyncMode, mouthParams, speechCoupling]);
}
