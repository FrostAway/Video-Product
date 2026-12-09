import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  softLimit,
  createRng,
  whiteNoise,
  expDecay,
  applyBiquad,
  type StereoBuffer,
} from '../dsp';

export const PAGE_FLIP_FAST_SPEC = {
  id: 'page_flip_fast',
  durationSec: 0.75,
  seed: 8803,
} as const;

export function generatePageFlipFast(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(PAGE_FLIP_FAST_SPEC.durationSec, sampleRate);
  const rng = createRng(PAGE_FLIP_FAST_SPEC.seed);
  // Four quick papery swishes, about six pages a second.
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const p = (t % 0.167) / 0.167;
    const env = Math.sin(Math.PI * Math.min(1, p / 0.55)) ** 2 * (p < 0.55 ? 1 : 0);
    addPannedSample(buf, i, whiteNoise(rng) * env * 0.5, -0.15);
  }
  applyBiquad(buf, 'bandpass', 2600, 0.9);
  return softLimit(buf);
}
