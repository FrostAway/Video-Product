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

export const TINY_TICK_SPEC = {
  id: 'tiny_tick',
  durationSec: 0.08,
  seed: 7105,
} as const;

export function generateTinyTick(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(TINY_TICK_SPEC.seed);
  const buf = createBuffer(TINY_TICK_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const env = expDecay(t, 0.008);
    const sig = (sine(2 * Math.PI * 2200 * t) * 0.65 + whiteNoise(rng) * 0.35) * env;
    addPannedSample(buf, i, sig * 0.55, -0.15);
  }
  applyBiquad(buf, 'highpass', 1100, 0.8);
  return softLimit(buf);
}
