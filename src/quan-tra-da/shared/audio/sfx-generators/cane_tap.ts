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

export const CANE_TAP_SPEC = {
  id: 'cane_tap',
  durationSec: 0.35,
  seed: 2008,
} as const;

/**
 * Synthesizes a crisp bamboo/wooden cane knock on pavement tiles for S14.
 */
export function generateCaneTap(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(CANE_TAP_SPEC.seed);
  const buf = createBuffer(CANE_TAP_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const click = whiteNoise(rng) * expDecay(t, 0.006) * 0.55;
    const wood =
      (sine(2 * Math.PI * 390 * t) * 0.6 +
        sine(2 * Math.PI * 760 * t) * 0.3 +
        sine(2 * Math.PI * 1180 * t) * 0.15) *
      expDecay(t, 0.032);
    addPannedSample(buf, i, (click + wood) * 0.85, -0.2);
  }
  applyBiquad(buf, 'bandpass', 720, 0.7);
  softLimit(buf, 0.88);
  return buf;
}
