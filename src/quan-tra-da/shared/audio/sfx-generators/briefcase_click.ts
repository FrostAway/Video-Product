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

export const BRIEFCASE_CLICK_SPEC = {
  id: 'briefcase_click',
  durationSec: 0.3,
  seed: 9105,
} as const;

export function generateBriefcaseClick(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(BRIEFCASE_CLICK_SPEC.seed);
  const buf = createBuffer(BRIEFCASE_CLICK_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Two latch clicks: a tick of noise plus a short metallic ring each.
    let v = 0;
    for (const [at, g] of [[0, 1], [0.1, 0.75]] as const) {
      const u = t - at;
      if (u < 0) continue;
      v += (whiteNoise(rng) * expDecay(u, 0.002) * 0.5 + sine(2 * Math.PI * 2350 * u) * expDecay(u, 0.012) * 0.4) * g;
    }
    addPannedSample(buf, i, v, 0);
  }
  return softLimit(buf, 0.85);
}
