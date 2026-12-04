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

export const SWOOSH_SPEC = {
  id: 'swoosh',
  durationSec: 0.28,
  seed: 2015,
} as const;

/**
 * Synthesizes a 0.28s quick whip-pan swoosh for S15.
 */
export function generateSwoosh(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(SWOOSH_SPEC.seed);
  const buf = createBuffer(SWOOSH_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let ph = 0;
  for (let i = 0; i < len; i++) {
    const frac = i / len;
    const env = Math.sin(frac * Math.PI) * Math.exp(-frac * 1.4) * 0.6;
    const hz = 520 - 280 * frac;
    ph += (2 * Math.PI * hz) / sampleRate;
    const sample = whiteNoise(rng) * 0.72 + sine(ph) * 0.22;
    addPannedSample(buf, i, sample * env, 0.35 - 0.7 * frac);
  }
  applyBiquad(buf, 'bandpass', 1100, 0.9);
  softLimit(buf, 0.85);
  return buf;
}
