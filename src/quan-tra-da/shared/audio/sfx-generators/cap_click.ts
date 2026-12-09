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

export const CAP_CLICK_SPEC = {
  id: 'cap_click',
  durationSec: 0.2,
  seed: 9211,
} as const;

export function generateCapClick(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(CAP_CLICK_SPEC.seed);
  const buf = createBuffer(CAP_CLICK_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // A plastic marker cap snapping on: a bright tick, then a smaller seat-in click.
    phase += (2 * Math.PI * 1900) / sampleRate;
    const tick = whiteNoise(rng) * expDecay(t, 0.002) * 0.45 + sine(phase) * expDecay(t, 0.008) * 0.35;
    const t2 = t - 0.045;
    const seat = t2 > 0 ? whiteNoise(rng) * expDecay(t2, 0.003) * 0.3 + sine(phase * 0.6) * expDecay(t2, 0.012) * 0.3 : 0;
    addPannedSample(buf, i, tick + seat, 0);
  }
  return softLimit(buf, 0.85);
}
