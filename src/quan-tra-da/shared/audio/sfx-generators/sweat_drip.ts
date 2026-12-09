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

export const SWEAT_DRIP_SPEC = {
  id: 'sweat_drip',
  durationSec: 0.3,
  seed: 9205,
} as const;

export function generateSweatDrip(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SWEAT_DRIP_SPEC.seed);
  const buf = createBuffer(SWEAT_DRIP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // A single drop: short rising blip.
    phase += (2 * Math.PI * (500 + 1600 * Math.min(1, t / 0.05))) / sampleRate;
    addPannedSample(buf, i, sine(phase) * expDecay(t, 0.03) * 0.6, 0);
  }
  return softLimit(buf, 0.85);
}
