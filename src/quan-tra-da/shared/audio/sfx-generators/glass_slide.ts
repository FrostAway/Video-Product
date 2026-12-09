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

export const GLASS_SLIDE_SPEC = {
  id: 'glass_slide',
  durationSec: 0.5,
  seed: 7108,
} as const;

export function generateGlassSlide(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(GLASS_SLIDE_SPEC.seed);
  const buf = createBuffer(GLASS_SLIDE_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / 0.04) * expDecay(t, 0.28);
    const scrape = (whiteNoise(rng) * 0.55 + sine(2 * Math.PI * 520 * t) * 0.2) * env;
    addPannedSample(buf, i, scrape * 0.5, -0.1);
  }
  applyBiquad(buf, 'bandpass', 1200, 1.3);
  return softLimit(buf);
}
