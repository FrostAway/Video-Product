import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const SHOE_SKID_SPEC = {
  id: 'shoe_skid',
  durationSec: 0.48,
  seed: 1026,
} as const;

/**
 * Short sneaker-on-pavement deceleration skid (~0.48 s):
 * - Filtered grit scrape (bandpass noise sweeping downward as speed drops)
 * - Subtle rubber squeak formant around 1350 -> 980 Hz
 */
export function generateShoeSkid(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SHOE_SKID_SPEC.seed);
  const buf = createBuffer(SHOE_SKID_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let squeakPhase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const u = t / SHOE_SKID_SPEC.durationSec;
    const env = Math.min(1, t / 0.03) * Math.pow(Math.max(0, 1 - u), 1.45);

    const grit = whiteNoise(rng) * env * 0.62;
    const hz = 1380 - 420 * u;
    squeakPhase += (2 * Math.PI * hz) / sampleRate;
    const squeak =
      (sine(squeakPhase) * 0.22 + sine(squeakPhase * 2.02) * 0.08) *
      env *
      expDecay(t, 0.14);

    addPannedSample(buf, i, grit + squeak, 0.18);
  }

  applyBiquad(buf, 'bandpass', 1650, 1.1);
  return softLimit(buf);
}
