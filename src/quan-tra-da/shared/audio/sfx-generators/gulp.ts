import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const GULP_SPEC = {
  id: 'gulp',
  durationSec: 0.3,
  seed: 8806,
} as const;

export function generateGulp(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(GULP_SPEC.durationSec, sampleRate);
  // Throat swallow: a pitch dip then a quick rise.
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const hz = t < 0.12 ? 320 - t * 1500 : 140 + (t - 0.12) * 2100;
    phase += (2 * Math.PI * hz) / sampleRate;
    const env = Math.sin(Math.PI * Math.min(1, t / 0.26)) ** 2;
    addPannedSample(buf, i, (sine(phase) * 0.8 + sine(2 * phase) * 0.2) * env * 0.7, 0);
  }
  return softLimit(buf);
}
