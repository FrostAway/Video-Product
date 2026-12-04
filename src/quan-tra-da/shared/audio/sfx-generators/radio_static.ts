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

export const RADIO_STATIC_SPEC = {
  id: 'radio_static',
  durationSec: 5.1,
  seed: 2007,
} as const;

/**
 * Synthesizes low-level AM radio static/hiss with subtle tuning crackle for S14.
 */
export function generateRadioStatic(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(RADIO_STATIC_SPEC.seed);
  const buf = createBuffer(RADIO_STATIC_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.15);
    const fadeOut = Math.min(1, (RADIO_STATIC_SPEC.durationSec - t) / 0.25);
    const crackle = rng() < 0.003 ? (rng() - 0.5) * 0.9 : 0;
    const hum = sine(2 * Math.PI * 100 * t) * 0.06;
    const hiss = whiteNoise(rng) * 0.26 + crackle + hum;
    addPannedSample(buf, i, hiss * fadeIn * fadeOut, -0.2);
  }
  applyBiquad(buf, 'bandpass', 1800, 0.9);
  softLimit(buf, 0.8);
  return buf;
}
