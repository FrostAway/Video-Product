import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const PAPER_MONEY_SLAP_SPEC = {
  id: 'paper_money_slap',
  durationSec: 0.24,
  seed: 7305,
} as const;

export function generatePaperMoneySlap(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(PAPER_MONEY_SLAP_SPEC.seed);
  const buf = createBuffer(PAPER_MONEY_SLAP_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Crisp paper flutter + soft aluminum tabletop thud
    const crispEnv = expDecay(t, 0.045);
    const thudEnv = expDecay(t, 0.032);
    const crisp = whiteNoise(rng) * crispEnv * 0.65;
    const thud = Math.sin(2 * Math.PI * 220 * Math.exp(-t * 14) * t) * thudEnv * 0.45;
    addPannedSample(buf, i, crisp + thud, -0.1);
  }
  applyBiquad(buf, 'bandpass', 1800, 1.1);
  return softLimit(buf);
}
