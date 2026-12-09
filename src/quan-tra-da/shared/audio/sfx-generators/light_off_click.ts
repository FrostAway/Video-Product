import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  createRng,
  whiteNoise,
  expDecay,
  applyBiquad,
  type StereoBuffer,
} from '../dsp';

export const LIGHT_OFF_CLICK_SPEC = {
  id: 'light_off_click',
  durationSec: 0.22,
  seed: 8805,
} as const;

export function generateLightOffClick(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(LIGHT_OFF_CLICK_SPEC.durationSec, sampleRate);
  const rng = createRng(LIGHT_OFF_CLICK_SPEC.seed);
  // Switch click with a short low power-down thunk.
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const click = whiteNoise(rng) * expDecay(t, 0.004) * 0.7;
    const thunk = sine(2 * Math.PI * (150 - t * 320) * t) * expDecay(t, 0.05) * 0.6;
    addPannedSample(buf, i, click + thunk, 0);
  }
  return softLimit(buf);
}
