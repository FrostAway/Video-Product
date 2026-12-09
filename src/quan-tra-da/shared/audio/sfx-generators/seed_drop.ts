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

export const SEED_DROP_SPEC = {
  id: 'seed_drop',
  durationSec: 0.22,
  seed: 7101,
} as const;

export function generateSeedDrop(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SEED_DROP_SPEC.seed);
  const buf = createBuffer(SEED_DROP_SPEC.durationSec, sampleRate);
  const hits = [
    { t0: 0.0, amp: 0.7 },
    { t0: 0.11, amp: 0.32 },
  ];
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    let sig = 0;
    for (const h of hits) {
      if (t >= h.t0) {
        const dt = t - h.t0;
        const env = expDecay(dt, 0.012);
        sig += (sine(2 * Math.PI * 1950 * dt) * 0.6 + whiteNoise(rng) * 0.4) * env * h.amp;
      }
    }
    addPannedSample(buf, i, sig * 0.6, -0.15);
  }
  applyBiquad(buf, 'highpass', 900, 0.8);
  return softLimit(buf);
}
