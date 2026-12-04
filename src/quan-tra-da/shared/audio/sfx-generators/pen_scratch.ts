import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const PEN_SCRATCH_SPEC = {
  id: 'pen_scratch',
  durationSec: 0.38,
  seed: 2021,
} as const;

/**
 * Synthesizes a 0.38s crisp ballpoint-pen-on-paper scratch for S21 notebook underlines/circle.
 */
export function generatePenScratch(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(PEN_SCRATCH_SPEC.seed);
  const buf = createBuffer(PEN_SCRATCH_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  for (let i = 0; i < len; i++) {
    const frac = i / len;
    const env =
      Math.min(1, frac / 0.08) *
      Math.exp(-Math.max(0, frac - 0.1) * 2.8) *
      0.55;
    const flutter = 0.75 + 0.25 * Math.sin(frac * Math.PI * 14);
    const sample = whiteNoise(rng) * env * flutter;
    addPannedSample(buf, i, sample, -0.1 + 0.2 * frac);
  }
  applyBiquad(buf, 'bandpass', 2600, 1.3);
  softLimit(buf, 0.85);
  return buf;
}
