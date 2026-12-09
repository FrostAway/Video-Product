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

export const SEED_CRACK_SPEC = {
  id: 'seed_crack',
  durationSec: 0.14,
  seed: 7202,
} as const;

export function generateSeedCrack(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SEED_CRACK_SPEC.seed);
  const buf = createBuffer(SEED_CRACK_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const snap = (whiteNoise(rng) * 0.7 + sine(2 * Math.PI * 2800 * t) * 0.3) * expDecay(t, 0.012);
    addPannedSample(buf, i, snap * 0.75, -0.2);
  }
  applyBiquad(buf, 'highpass', 1200, 0.8);
  return softLimit(buf);
}
