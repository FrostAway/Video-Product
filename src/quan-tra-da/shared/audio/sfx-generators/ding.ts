import {
  addPannedSample,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const DING_SPEC = {
  id: 'ding',
  durationSec: 0.75,
  seed: 2005,
} as const;

/**
 * Synthesizes a bright celebratory bell ding for S12 "VÔ ĐỊCH".
 */
export function generateDing(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(DING_SPEC.durationSec, sampleRate);
  const len = buf.left.length;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / 0.004) * expDecay(t, 0.22);
    const tone =
      sine(2 * Math.PI * 1318.5 * t) * 0.55 +
      sine(2 * Math.PI * 2637 * t) * 0.25 +
      sine(2 * Math.PI * 3951 * t) * 0.1;
    addPannedSample(buf, i, tone * env * 0.75, 0);
  }
  softLimit(buf, 0.88);
  return buf;
}
