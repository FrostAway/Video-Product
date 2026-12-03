import {
  AUDIO_ASSETS,
  type AudioAssetEntry,
  type AudioAssetId,
} from '../audio/audioAssets';
import { dbToGain } from '../audio/dsp/core';
import type { DialogueBeat } from '../types';

export interface SfxCue {
  /** Audio asset ID from `AUDIO_ASSETS`. */
  id: AudioAssetId;
  /** Cue start time in seconds on the episode timeline. */
  startSec: number;
  /** Optional dB offset added on top of the manifest's `gainDb`. */
  gainOffsetDb?: number;
}

export interface ResolvedSfxCue extends SfxCue {
  asset: AudioAssetEntry;
  /** Linear gain (0..1) ready for Remotion `<Audio volume={...} />`. */
  volume: number;
}

/** Mix constants enforced across episodes. */
export const MIX_RULES = {
  /** Extra ambience ducking when any dialogue beat is active (dB). */
  ambienceDuckDb: -6,
  /** Ducking fade-in / fade-out time in seconds (150 ms). */
  duckFadeSec: 0.15,
  /** Crossfade duration between day `street_ambience` and tag `night_insects` (s). */
  ambienceCrossfadeSec: 0.8,
  /** Master limiter ceiling in dBTP. */
  masterLimiterDbTp: -1,
} as const;

export function getAudioAsset(id: AudioAssetId): AudioAssetEntry {
  return AUDIO_ASSETS[id];
}

/** Resolves a list of shot SFX/music cues against `AUDIO_ASSETS`. */
export function resolveShotSfxCues(cues: readonly SfxCue[]): ResolvedSfxCue[] {
  return cues.map((cue) => {
    const asset = AUDIO_ASSETS[cue.id];
    const totalDb = asset.gainDb + (cue.gainOffsetDb ?? 0);
    return {
      ...cue,
      asset,
      volume: Math.min(dbToGain(MIX_RULES.masterLimiterDbTp), dbToGain(totalDb)),
    };
  });
}

/**
 * Computes linear ambience volume at `timeSec`, ducking an extra -6 dB with 150 ms
 * smooth fades whenever any DialogueBeat is playing.
 */
export function computeDuckedAmbienceVolume(
  timeSec: number,
  beats: readonly Pick<DialogueBeat, 'startSec' | 'endSec'>[],
  baseGainDb: number
): number {
  const fade = MIX_RULES.duckFadeSec;
  let duckAmount = 0;

  for (const b of beats) {
    if (b.startSec === undefined || b.endSec === undefined) continue;
    if (timeSec >= b.startSec && timeSec <= b.endSec) {
      duckAmount = 1;
      break;
    }
    if (timeSec >= b.startSec - fade && timeSec < b.startSec) {
      duckAmount = Math.max(duckAmount, (timeSec - (b.startSec - fade)) / fade);
    } else if (timeSec > b.endSec && timeSec <= b.endSec + fade) {
      duckAmount = Math.max(duckAmount, 1 - (timeSec - b.endSec) / fade);
    }
  }

  const effectiveDb = baseGainDb + MIX_RULES.ambienceDuckDb * duckAmount;
  return dbToGain(effectiveDb);
}

/**
 * Computes equal-power crossfade weights (0..1) between `street_ambience` (Scenes 1–4)
 * and `night_insects` (Tag) over `MIX_RULES.ambienceCrossfadeSec` (0.8 s).
 */
export function computeAmbienceCrossfade(
  timeSec: number,
  tagStartSec: number,
  crossfadeSec: number = MIX_RULES.ambienceCrossfadeSec
): { streetWeight: number; nightWeight: number } {
  if (timeSec <= tagStartSec) {
    return { streetWeight: 1, nightWeight: 0 };
  }
  if (timeSec >= tagStartSec + crossfadeSec) {
    return { streetWeight: 0, nightWeight: 1 };
  }
  const t = (timeSec - tagStartSec) / Math.max(0.001, crossfadeSec);
  return {
    streetWeight: Math.cos(t * Math.PI * 0.5),
    nightWeight: Math.sin(t * Math.PI * 0.5),
  };
}
