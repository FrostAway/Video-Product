/**
 * Musical clock for "A Little Less Far".
 *
 * Measured from public/a-little-less-far/audio-music.mp3 (2026-12-01, onset analysis):
 * - Tempo is 100 BPM (exactly 18 frames per beat at 30 fps). The brief said 98 BPM,
 *   but 98 drifts by about 2% (≈ 108 frames over the film) and loses lock within a section;
 *   100 BPM holds the same phase from the first drum hit to the end.
 * - BEAT_OFFSET: the first beat of the grid sits 0.6 frames (20 ms) after frame 0.
 *   Beat 20 lands at 360.6 → frame 361 (N1, drums in) and beat 260 at 4680.6 → frame 4681 (peakB, the hug).
 *
 * Verify or re-tune in Studio with the ALLF-BeatCalibrator composition.
 */
import { FPS } from '../constants';
import { ENERGY_B64, ENERGY_FRAMES } from './energy';

export const BPM = 100;
/** Frame position of beat 0 (fractional frames allowed). */
export const BEAT_OFFSET = 0.6;
export const BEATS_PER_BAR = 4;
export const FRAMES_PER_BEAT = (FPS * 60) / BPM;
export const FRAMES_PER_BAR = FRAMES_PER_BEAT * BEATS_PER_BAR;

/** Continuous beat position: 0 at BEAT_OFFSET, 1 one beat later, … (negative before the grid). */
export const beatPosition = (frame: number): number => (frame - BEAT_OFFSET) / FRAMES_PER_BEAT;

/** Index of the beat that has most recently started at `frame`. */
export const beatIndex = (frame: number): number => Math.floor(beatPosition(frame));

/** Progress through the current beat, 0 (on the beat) → 1 (just before the next). */
export const beatPhase = (frame: number): number => {
  const p = beatPosition(frame);
  return p - Math.floor(p);
};

/** Frame of beat `index` (fractional). */
export const beatFrame = (index: number): number => BEAT_OFFSET + index * FRAMES_PER_BEAT;

/** Nearest beat frame, rounded to a whole frame. Use it to snap cuts and accents. */
export const nearestBeatFrame = (frame: number): number => Math.round(beatFrame(Math.round(beatPosition(frame))));

/** Bar index (grid-relative; bar 0 starts at beat 0). */
export const barIndex = (frame: number): number => Math.floor(beatIndex(frame) / BEATS_PER_BAR);

/** Beat number inside the bar, 0..3. */
export const beatInBar = (frame: number): number => {
  const b = beatIndex(frame) % BEATS_PER_BAR;
  return b < 0 ? b + BEATS_PER_BAR : b;
};

/**
 * Decaying pulse: 1 exactly on each beat, falling exponentially to ~0 before the next.
 * `decay` is the fraction of a beat it takes to fall to ~5% (default 0.5 beat).
 */
export const pulse = (frame: number, decay = 0.5): number => {
  if (frame < BEAT_OFFSET) return 0;
  return Math.exp((-3 * beatPhase(frame)) / decay);
};

// ---------------------------------------------------------------------------------------------
// Audio energy (precomputed by `npm run allf:energy`, see timeline/energy.ts for smoothing/normalization)

export type EnergyBand = 'low' | 'mid' | 'high';

const decodeBand = (b64: string): Uint8Array => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const BANDS: Record<EnergyBand, Uint8Array> = {
  low: decodeBand(ENERGY_B64.low),
  mid: decodeBand(ENERGY_B64.mid),
  high: decodeBand(ENERGY_B64.high),
};

/** Smoothed, normalized audio energy 0..1 at a GLOBAL frame (linear between frames for fractional input). */
export const energy = (frame: number, band: EnergyBand = 'mid'): number => {
  const a = BANDS[band];
  const f = Math.max(0, Math.min(ENERGY_FRAMES - 1, frame));
  const i = Math.floor(f);
  const t = f - i;
  const v0 = a[i] ?? 0;
  const v1 = a[Math.min(ENERGY_FRAMES - 1, i + 1)] ?? v0;
  return (v0 + (v1 - v0) * t) / 255;
};
