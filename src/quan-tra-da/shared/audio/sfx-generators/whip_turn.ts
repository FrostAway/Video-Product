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

export const WHIP_TURN_SPEC = {
  id: 'whip_turn',
  durationSec: 0.22,
  seed: 7201,
} as const;

export function generateWhipTurn(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(WHIP_TURN_SPEC.seed);
  const buf = createBuffer(WHIP_TURN_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const env = Math.sin(Math.min(1, t / WHIP_TURN_SPEC.durationSec) * Math.PI) * expDecay(t, 0.08);
    addPannedSample(buf, i, whiteNoise(rng) * env * 0.7, 0.15);
  }
  applyBiquad(buf, 'bandpass', 1100, 1.1);
  return softLimit(buf);
}
