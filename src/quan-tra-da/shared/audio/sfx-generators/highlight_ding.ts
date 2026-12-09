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

export const HIGHLIGHT_DING_SPEC = {
  id: 'highlight_ding',
  durationSec: 0.55,
  seed: 9103,
} as const;

export function generateHighlightDing(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(HIGHLIGHT_DING_SPEC.durationSec, sampleRate);
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Short bright two-note chime, quieter than the shared `ding`.
    const a = sine(2 * Math.PI * 1568 * t) * expDecay(t, 0.12);
    const b = t > 0.07 ? sine(2 * Math.PI * 2093 * (t - 0.07)) * expDecay(t - 0.07, 0.16) : 0;
    const env = Math.min(1, t / 0.003);
    addPannedSample(buf, i, (a * 0.4 + b * 0.32) * env, 0);
  }
  return softLimit(buf, 0.7);
}
