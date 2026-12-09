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

export const CHEST_THUMP_SPEC = {
  id: 'chest_thump',
  durationSec: 0.25,
  seed: 7106,
} as const;

export function generateChestThump(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(CHEST_THUMP_SPEC.seed);
  const buf = createBuffer(CHEST_THUMP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const hz = 75 + 65 * expDecay(t, 0.035);
    phase += (2 * Math.PI * hz) / sampleRate;
    const sig = (sine(phase) * 0.85 + whiteNoise(rng) * expDecay(t, 0.02) * 0.25) * expDecay(t, 0.075);
    addPannedSample(buf, i, sig * 0.8, -0.2);
  }
  applyBiquad(buf, 'lowpass', 650, 0.8);
  return softLimit(buf);
}
