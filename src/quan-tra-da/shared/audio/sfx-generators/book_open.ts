import {
  addPannedSample,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const BOOK_OPEN_SPEC = {
  id: 'book_open',
  durationSec: 0.5,
  seed: 9102,
} as const;

export function generateBookOpen(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(BOOK_OPEN_SPEC.seed);
  const buf = createBuffer(BOOK_OPEN_SPEC.durationSec, sampleRate);
  let thump = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Cover lands on the counter, then the pages riffle open.
    thump += (2 * Math.PI * (95 + 60 * expDecay(t, 0.02))) / sampleRate;
    const cover = sine(thump) * expDecay(t, 0.05) * 0.6 + whiteNoise(rng) * expDecay(t, 0.006) * 0.4;
    const riffle = t > 0.09 ? whiteNoise(rng) * expDecay(t - 0.09, 0.09) * (0.4 + 0.6 * Math.abs(Math.sin(t * 90))) * 0.22 : 0;
    addPannedSample(buf, i, cover + riffle, 0);
  }
  return softLimit(buf, 0.85);
}
