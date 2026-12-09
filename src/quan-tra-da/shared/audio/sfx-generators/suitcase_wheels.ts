import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const SUITCASE_WHEELS_SPEC = {
  id: 'suitcase_wheels',
  durationSec: 1.2,
  seed: 7103,
} as const;

export function generateSuitcaseWheels(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SUITCASE_WHEELS_SPEC.seed);
  const buf = createBuffer(SUITCASE_WHEELS_SPEC.durationSec, sampleRate);
  const len = buf.left.length;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    // Tile-seam clatter at ~6.5 Hz + continuous caster rumble
    const seam = Math.pow(Math.max(0, Math.sin(2 * Math.PI * 6.5 * t)), 8);
    const rumble = (sine(2 * Math.PI * 95 * t) * 0.35 + whiteNoise(rng) * 0.45) * (0.35 + 0.65 * seam);
    addPannedSample(buf, i, rumble * 0.55, -0.2);
  }
  applyBiquad(buf, 'bandpass', 360, 0.9);
  return softLimit(buf);
}
