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

export const SHOPPING_CART_ROLL_SPEC = {
  id: 'shopping_cart_roll',
  durationSec: 2.4,
  seed: 1046,
} as const;

/**
 * Shopping-cart caster wheels rolling across warehouse concrete + light basket rattle (~2.4 s).
 */
export function generateShoppingCartRoll(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(SHOPPING_CART_ROLL_SPEC.seed);
  const buf = createBuffer(SHOPPING_CART_ROLL_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / 0.12) * Math.min(1, (SHOPPING_CART_ROLL_SPEC.durationSec - t) / 0.25);
    const wheelCycle = 0.65 + 0.35 * Math.sin(2 * Math.PI * 11.5 * t);
    const roll = whiteNoise(rng) * wheelCycle * 0.36;
    const squeak = sine(2 * Math.PI * (1480 + 90 * Math.sin(2 * Math.PI * 5.8 * t)) * t) * 0.07 * wheelCycle;
    const basket = sine(2 * Math.PI * 920 * t) * 0.06 * Math.abs(Math.sin(2 * Math.PI * 17 * t));
    addPannedSample(buf, i, (roll + squeak + basket) * env, 0.15 * Math.sin(t * 2));
  }

  applyBiquad(buf, 'bandpass', 1250, 0.85);
  return softLimit(buf);
}
