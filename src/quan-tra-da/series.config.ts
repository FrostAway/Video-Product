/**
 * Series configuration for "Quán Trà Đá" (Vietnamese football comedy Shorts series).
 * Single source of truth for canvas dimensions, frame rate, safe zones, and paths.
 *
 * Direction convention:
 * - "character's left/right" = character's own body side.
 * - "screen-left/screen-right" = viewer's side.
 * - Front view: character's left = screen-right, character's right = screen-left.
 * - Back view: character's left = screen-left.
 */

export const SERIES_ID = 'quan-tra-da';
export const SERIES_TITLE = 'Peace Bóng Đá';

/** Main and only format: 9:16 vertical YouTube Shorts (1080x1920 @ 30fps). */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

/** Target episode length range in seconds (40–120s). */
export const TARGET_DURATION_SEC = {
  min: 40,
  max: 120,
} as const;

export const QUAN_TRA_DA_VIDEO_CONFIG = {
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
} as const;

/**
 * YouTube Shorts safe-zone margins (px on 1080x1920) so subtitles and key visuals
 * avoid top search bar, bottom title/nav, and right-side like/comment/share stack.
 */
export const SHORTS_SAFE_ZONE = {
  top: 120,
  bottom: 320,
  left: 56,
  right: 156,
} as const;

/** Default font family with full Vietnamese diacritics support (Be Vietnam Pro). */
export const DEFAULT_FONT_FAMILY = 'Be Vietnam Pro';

/** Base public directory for generated voice audio, lip-sync timelines, and SFX. */
export const AUDIO_PUBLIC_DIR = 'quan-tra-da/audio';

export function secondsToFrames(seconds: number, fps: number = FPS): number {
  return Math.max(0, Math.round(seconds * fps));
}
