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

export const CHAIR_SCRAPE_SHORT_SPEC = {
  id: 'chair_scrape_short',
  durationSec: 0.35,
  seed: 9203,
} as const;

export function generateChairScrapeShort(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(CHAIR_SCRAPE_SHORT_SPEC.seed);
  const buf = createBuffer(CHAIR_SCRAPE_SHORT_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Plastic chair legs dragged over concrete: rough noise with a falling squeal.
    const env = Math.min(1, t / 0.03) * expDecay(Math.max(0, t - 0.1), 0.08);
    phase += (2 * Math.PI * (310 - 120 * (t / 0.35))) / sampleRate;
    const rough = whiteNoise(rng) * (0.35 + 0.25 * sine(t * 90));
    addPannedSample(buf, i, (rough * 0.6 + sine(phase) * 0.15) * env, 0);
  }
  return softLimit(buf, 0.85);
}
