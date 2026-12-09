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

export const PAPER_TAP_SPEC = {
  id: 'paper_tap',
  durationSec: 0.14,
  seed: 9204,
} as const;

export function generatePaperTap(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(PAPER_TAP_SPEC.seed);
  const buf = createBuffer(PAPER_TAP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Fingertip tapping a stack of paper: a soft, dry tick.
    phase += (2 * Math.PI * 260) / sampleRate;
    const tick = whiteNoise(rng) * expDecay(t, 0.005) * 0.45;
    const body = sine(phase) * expDecay(t, 0.02) * 0.35;
    addPannedSample(buf, i, tick + body, 0);
  }
  return softLimit(buf, 0.85);
}
