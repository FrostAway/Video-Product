import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const WHOOSH_RISE_SPEC = {
  id: 'whoosh_rise',
  durationSec: 1.2,
  seed: 2004,
} as const;

/**
 * Synthesizes a 1.2s upward whoosh for the rising dashed graph line in S12.
 */
export function generateWhooshRise(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(WHOOSH_RISE_SPEC.seed);
  const buf = createBuffer(WHOOSH_RISE_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let sweepPh = 0;
  for (let i = 0; i < len; i++) {
    const frac = i / len;
    const env = Math.pow(Math.sin(frac * Math.PI), 1.1) * 0.45;
    const hz = 220 + 680 * frac * frac;
    sweepPh += (2 * Math.PI * hz) / sampleRate;
    const sample = whiteNoise(rng) * 0.6 + sine(sweepPh) * 0.25;
    addPannedSample(buf, i, sample * env, -0.15 + 0.3 * frac);
  }
  applyBiquad(buf, 'bandpass', 950, 1.1);
  softLimit(buf, 0.85);
  return buf;
}
