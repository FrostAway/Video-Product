/**
 * Output format for "A Little Less Far". These are the ONLY format constants;
 * never hard-code sizes or fps anywhere else. All timing lives in timeline/timeline.ts.
 */
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FPS = 30;
/** 3:00.000 at 30 fps. The audio is 180.04 s; the last sliver is silence. */
export const TOTAL_FRAMES = 5400;

/** Path inside public/, used with staticFile(). */
export const AUDIO_SRC = 'a-little-less-far/audio-music.mp3';
