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

export const FOOTSTEPS_SOFT_SPEC = {
  id: 'footsteps_soft',
  durationSec: 0.6,
  seed: 9213,
} as const;

/** Four light, quick steps of rubber sandals on a tiled sidewalk. */
export function generateFootstepsSoft(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(FOOTSTEPS_SOFT_SPEC.seed);
  const buf = createBuffer(FOOTSTEPS_SOFT_SPEC.durationSec, sampleRate);
  let phase = 0;
  const steps = [0.02, 0.17, 0.32, 0.47];
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    phase += (2 * Math.PI * 140) / sampleRate;
    let s = 0;
    steps.forEach((at, k) => {
      const d = t - at;
      if (d > 0) s += (whiteNoise(rng) * expDecay(d, 0.012) * 0.3 + sine(phase) * expDecay(d, 0.03) * 0.35) * (0.8 + 0.1 * (k % 2));
    });
    addPannedSample(buf, i, s, 0);
  }
  return softLimit(buf, 0.85);
}
