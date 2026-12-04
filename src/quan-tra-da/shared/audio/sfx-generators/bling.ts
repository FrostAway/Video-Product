import {
  addPannedSample,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const BLING_SPEC = {
  id: 'bling',
  durationSec: 0.45,
  seed: 2006,
} as const;

/**
 * Synthesizes a short high metallic sparkle chime for Khải's gold-chain glint in S13.
 */
export function generateBling(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(BLING_SPEC.durationSec, sampleRate);
  const len = buf.left.length;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / 0.003) * expDecay(t, 0.11);
    const sparkle =
      sine(2 * Math.PI * 2093 * t) * 0.45 +
      sine(2 * Math.PI * 3136 * t) * 0.32 +
      sine(2 * Math.PI * 4186 * t) * 0.2;
    addPannedSample(buf, i, sparkle * env * 0.7, 0.25);
  }
  softLimit(buf, 0.85);
  return buf;
}
