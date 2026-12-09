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

export const STOP_CLICK_SPEC = {
  id: 'stop_click',
  durationSec: 0.14,
  seed: 7104,
} as const;

export function generateStopClick(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(STOP_CLICK_SPEC.seed);
  const buf = createBuffer(STOP_CLICK_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const env = expDecay(t, 0.015);
    const sig = (sine(2 * Math.PI * 1450 * t) * 0.5 + sine(2 * Math.PI * 2600 * t) * 0.3 + whiteNoise(rng) * 0.35) * env;
    addPannedSample(buf, i, sig * 0.65, -0.1);
  }
  applyBiquad(buf, 'bandpass', 1600, 1.2);
  return softLimit(buf);
}
