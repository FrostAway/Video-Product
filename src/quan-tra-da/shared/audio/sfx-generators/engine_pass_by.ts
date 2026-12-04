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

export const ENGINE_PASS_BY_SPEC = {
  id: 'engine_pass_by',
  durationSec: 1.8,
  /** Moment the bike is closest to camera (center of the frame). */
  passSec: 0.45,
  seed: 3102,
} as const;

/**
 * Synthesizes a 1.8s scooter pass-by: throttle-up from standstill, Doppler pitch drop at the
 * closest point (~0.45s), loudness peak there, and a pan sweep SCREEN-RIGHT -> SCREEN-LEFT.
 */
export function generateEnginePassBy(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const S = ENGINE_PASS_BY_SPEC;
  const rng = createRng(S.seed);
  const buf = createBuffer(S.durationSec, sampleRate);
  const len = buf.left.length;
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const d = (t - S.passSec) / 0.22;
    // Doppler: approaching -> higher, receding -> lower (smooth tanh crossover)
    const doppler = 1 + 0.16 * -Math.tanh(d);
    const throttle = 40 + 55 * Math.min(1, t / 0.35);
    const fire = throttle * doppler;
    ph += (2 * Math.PI * fire) / sampleRate;
    const pulse = Math.pow(Math.max(0, Math.sin(ph)), 5);
    const tone = saw(ph * 2) * 0.4 + sine(ph) * 0.35 + pulse * 0.8;
    const noise = whiteNoise(rng) * 0.22;
    const proximity = 1 / (1 + d * d * 0.6);
    const env = Math.min(1, t / 0.03) * (0.25 + 0.75 * proximity) * Math.min(1, (S.durationSec - t) / 0.5);
    const pan = Math.max(-1, Math.min(1, -Math.tanh(d * 0.9)));
    addPannedSample(buf, i, (tone + noise) * env * 0.55, pan);
  }
  applyBiquad(buf, 'lowpass', 1800, 0.8);
  applyBiquad(buf, 'highpass', 50, 0.7);
  softLimit(buf, 0.85);
  return buf;
}
