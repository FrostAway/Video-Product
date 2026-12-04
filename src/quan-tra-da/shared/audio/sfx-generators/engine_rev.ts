import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  saw,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const ENGINE_REV_SPEC = {
  id: 'engine_rev',
  durationSec: 1.1,
  seed: 3101,
} as const;

/**
 * Synthesizes a 1.1s small-scooter engine rev (idle putter -> two quick throttle blips -> idle),
 * panned slightly to SCREEN-RIGHT where the parked bike is.
 */
export function generateEngineRev(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(ENGINE_REV_SPEC.seed);
  const buf = createBuffer(ENGINE_REV_SPEC.durationSec, sampleRate);
  const len = buf.left.length;
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    // RPM curve: idle 28 Hz firing, blips at 0.15s and 0.5s
    const blip = (c: number, w: number, h: number) => h * Math.exp(-Math.pow((t - c) / w, 2));
    const fire = 28 + blip(0.22, 0.09, 52) + blip(0.56, 0.12, 74);
    ph += (2 * Math.PI * fire) / sampleRate;
    const pulse = Math.pow(Math.max(0, Math.sin(ph)), 6);
    const tone = saw(ph * 2) * 0.35 + sine(ph) * 0.4 + pulse * 0.9;
    const noise = whiteNoise(rng) * (0.18 + pulse * 0.25);
    const env = Math.min(1, t / 0.04) * Math.min(1, (ENGINE_REV_SPEC.durationSec - t) / 0.25);
    addPannedSample(buf, i, (tone + noise) * env * 0.5, 0.45);
  }
  applyBiquad(buf, 'lowpass', 1400, 0.8);
  applyBiquad(buf, 'highpass', 45, 0.7);
  softLimit(buf, 0.85);
  return buf;
}
