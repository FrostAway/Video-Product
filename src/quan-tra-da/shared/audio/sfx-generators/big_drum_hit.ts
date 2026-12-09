import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const BIG_DRUM_HIT_SPEC = {
  id: 'big_drum_hit',
  durationSec: 0.75,
  seed: 7102,
} as const;

export function generateBigDrumHit(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(BIG_DRUM_HIT_SPEC.seed);
  const buf = createBuffer(BIG_DRUM_HIT_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const hz = 48 + 95 * expDecay(t, 0.055);
    phase += (2 * Math.PI * hz) / sampleRate;
    const body = sine(phase) * expDecay(t, 0.22) * 0.9;
    const snap = whiteNoise(rng) * expDecay(t, 0.025) * 0.45;
    addPannedSample(buf, i, body + snap, 0);
  }
  applyBiquad(buf, 'lowpass', 1800, 0.7);
  return softLimit(buf);
}
