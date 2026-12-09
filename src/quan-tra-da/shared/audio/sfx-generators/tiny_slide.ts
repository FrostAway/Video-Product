import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const TINY_SLIDE_SPEC = {
  id: 'tiny_slide',
  durationSec: 0.28,
  seed: 7204,
} as const;

export function generateTinySlide(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(TINY_SLIDE_SPEC.seed);
  const buf = createBuffer(TINY_SLIDE_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const env = Math.sin(Math.min(1, t / TINY_SLIDE_SPEC.durationSec) * Math.PI) * expDecay(t, 0.14);
    addPannedSample(buf, i, whiteNoise(rng) * env * 0.45, 0.25);
  }
  applyBiquad(buf, 'bandpass', 2400, 1.4);
  return softLimit(buf);
}
