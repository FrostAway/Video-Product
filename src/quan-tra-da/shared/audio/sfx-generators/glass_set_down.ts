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

export const GLASS_SET_DOWN_SPEC = {
  id: 'glass_set_down',
  durationSec: 0.28,
  seed: 7107,
} as const;

export function generateGlassSetDown(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(GLASS_SET_DOWN_SPEC.seed);
  const buf = createBuffer(GLASS_SET_DOWN_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const thud = (sine(2 * Math.PI * 165 * t) * 0.7 + whiteNoise(rng) * 0.25) * expDecay(t, 0.035);
    const clink = (sine(2 * Math.PI * 2450 * t) * 0.4 + sine(2 * Math.PI * 3680 * t) * 0.22) * expDecay(t, 0.055);
    addPannedSample(buf, i, (thud + clink) * 0.65, -0.05);
  }
  applyBiquad(buf, 'bandpass', 950, 0.7);
  return softLimit(buf);
}
