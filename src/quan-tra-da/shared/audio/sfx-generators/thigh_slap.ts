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

export const THIGH_SLAP_SPEC = {
  id: 'thigh_slap',
  durationSec: 0.3,
  seed: 9104,
} as const;

export function generateThighSlap(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(THIGH_SLAP_SPEC.seed);
  const buf = createBuffer(THIGH_SLAP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Palm on a thigh: a short slap burst over a muffled thump.
    phase += (2 * Math.PI * (150 - 70 * Math.min(1, t / 0.08))) / sampleRate;
    const slap = whiteNoise(rng) * expDecay(t, 0.007) * 0.6;
    const thump = sine(phase) * expDecay(t, 0.05) * 0.7;
    addPannedSample(buf, i, slap + thump, 0);
  }
  return softLimit(buf, 0.85);
}
