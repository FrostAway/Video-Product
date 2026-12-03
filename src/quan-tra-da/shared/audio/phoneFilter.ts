import {
  applyBiquad,
  createRng,
  dbToGain,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from './dsp';

export const PHONE_FILTER_SPEC = {
  highpassHz: 300,
  lowpassHz: 3400,
  compThreshold: 0.25,
  compRatio: 3.0,
  lineNoiseDb: -40,
  seed: 2029,
} as const;

/**
 * Applies a classic telecom phone-line voice filter in-place (returns buffer):
 * - Band-pass ~300–3400 Hz (cascaded HP + LP biquads)
 * - Light soft-knee compression + makeup gain
 * - Faint line noise (-40 dB)
 * - Soft limiter at -1 dBTP (timing and duration unchanged)
 */
export function applyPhoneFilter(buf: StereoBuffer): StereoBuffer {
  // 1. 300–3400 Hz telecom band-pass (two passes for steeper roll-off)
  applyBiquad(buf, 'highpass', PHONE_FILTER_SPEC.highpassHz, 0.75);
  applyBiquad(buf, 'highpass', PHONE_FILTER_SPEC.highpassHz, 0.75);
  applyBiquad(buf, 'lowpass', PHONE_FILTER_SPEC.lowpassHz, 0.85);
  applyBiquad(buf, 'lowpass', PHONE_FILTER_SPEC.lowpassHz, 0.85);

  // 2. Light compression + subtle midrange presence
  const thresh = PHONE_FILTER_SPEC.compThreshold;
  const ratio = PHONE_FILTER_SPEC.compRatio;
  const noiseGain = dbToGain(PHONE_FILTER_SPEC.lineNoiseDb);
  const rng = createRng(PHONE_FILTER_SPEC.seed);

  const compress = (x: number): number => {
    const ax = Math.abs(x);
    if (ax <= thresh) return x * 1.25;
    const out = thresh + (ax - thresh) / ratio;
    return Math.sign(x) * out * 1.25;
  };

  for (let i = 0; i < buf.left.length; i++) {
    const hiss = whiteNoise(rng) * noiseGain;
    buf.left[i] = compress(buf.left[i]) + hiss;
    buf.right[i] = compress(buf.right[i]) + hiss;
  }

  return softLimit(buf, dbToGain(-1));
}
