import type { EpisodeSchema } from './types';

/**
 * Default YouTube Shorts canvas dimensions & frame rate
 * for the Office English Series.
 */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

export const OFFICE_ENGLISH_VIDEO_CONFIG = {
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
} as const;

/**
 * Safe-zone margins (in px on a 1080x1920 canvas) to avoid overlap
 * with YouTube Shorts native UI (top search/live bar, bottom title/nav,
 * and right-side like/comment/share action stack).
 */
export const SHORTS_SAFE_ZONE = {
  top: 110,
  bottom: 320,
  left: 56,
  right: 156,
} as const;

/**
 * Converts a timestamp or duration in seconds to an integer frame count.
 */
export function secondsToFrames(seconds: number, fps: number = FPS): number {
  return Math.max(0, Math.round(seconds * fps));
}

/**
 * Dynamically computes an episode's total duration in frames from its
 * master audio length and/or script timeline (beats & SFX cues).
 * No hardcoded 60s cap — episodes scale to their exact script length.
 */
export function computeEpisodeDurationInFrames(
  episode: Pick<EpisodeSchema, 'masterAudio' | 'beats' | 'sfxCues' | 'fps' | 'outroPaddingSec'>
): number {
  const fps = episode.fps ?? FPS;
  const paddingSec = episode.outroPaddingSec ?? 0.5;

  const maxBeatEnd = episode.beats.reduce(
    (max, beat) => Math.max(max, beat.endSec),
    0
  );
  const maxSfxEnd = episode.sfxCues.reduce(
    (max, cue) => Math.max(max, cue.startSec + 0.5),
    0
  );
  const timelineEndSec = Math.max(maxBeatEnd, maxSfxEnd) + paddingSec;

  const masterDurationSec = episode.masterAudio.durationSec ?? 0;
  const totalSec = Math.max(1, masterDurationSec, timelineEndSec);

  return Math.max(1, Math.ceil(totalSec * fps));
}

/**
 * Returns the active DialogueBeat at the given playback time in seconds,
 * or null if no beat covers `timeSec`.
 */
export function getActiveDialogueBeat<
  TBeat extends { startSec: number; endSec: number }
>(beats: readonly TBeat[], timeSec: number): TBeat | null {
  for (const beat of beats) {
    if (timeSec >= beat.startSec && timeSec <= beat.endSec) {
      return beat;
    }
  }
  return null;
}
