import {
  addPannedSample,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const KETTLE_WHISTLE_SPEC = {
  id: 'kettle_whistle',
  durationSec: 0.85,
  seed: 3001,
} as const;

/**
 * Synthesizes a rising tea-kettle steam whistle for CayFx Phase 1 (0..0.8s).
 */
export function generateKettleWhistle(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const buf = createBuffer(KETTLE_WHISTLE_SPEC.durationSec, sampleRate);
  const rng = createRng(KETTLE_WHISTLE_SPEC.seed);
  const len = buf.left.length;
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const p = Math.min(1, t / KETTLE_WHISTLE_SPEC.durationSec);
    const freq = 980 + 1320 * (p * p);
    phase += (2 * Math.PI * freq) / sampleRate;
    const env =
      Math.min(1, t / 0.12) * (t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.13) : 1);
    const tone = sine(phase) * 0.52 + sine(phase * 2.01) * 0.14;
    const steam = whiteNoise(rng) * 0.12 * p;
    addPannedSample(buf, i, (tone + steam) * env * 0.65, 0);
  }
  softLimit(buf, 0.88);
  return buf;
}
