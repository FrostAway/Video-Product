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

export const WALLET_SLAP_SPEC = {
  id: 'wallet_slap',
  durationSec: 0.35,
  seed: 9201,
} as const;

export function generateWalletSlap(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(WALLET_SLAP_SPEC.seed);
  const buf = createBuffer(WALLET_SLAP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Leather wallet slapped open on a tabletop: sharp crack, flap rustle, low thud.
    phase += (2 * Math.PI * (190 - 100 * Math.min(1, t / 0.09))) / sampleRate;
    const crack = whiteNoise(rng) * expDecay(t, 0.006) * 0.8;
    const flap = whiteNoise(rng) * expDecay(Math.max(0, t - 0.04), 0.03) * (t > 0.04 ? 0.3 : 0);
    const thud = sine(phase) * expDecay(t, 0.06) * 0.7;
    addPannedSample(buf, i, crack + flap + thud, 0);
  }
  return softLimit(buf, 0.85);
}
