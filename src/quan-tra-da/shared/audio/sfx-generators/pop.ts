import {
  addPannedSample,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const POP_SPEC = {
  id: 'pop',
  durationSec: 0.18,
  seed: 3002,
} as const;

/**
 * Synthesizes a comic cork/bubble pop for CayFx Phase 3 chili pop-in.
 */
export function generatePop(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(POP_SPEC.durationSec, sampleRate);
  const len = buf.left.length;
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const freq = 260 + 620 * expDecay(t, 0.035);
    phase += (2 * Math.PI * freq) / sampleRate;
    const env = Math.min(1, t / 0.003) * expDecay(t, 0.04);
    addPannedSample(buf, i, sine(phase) * env * 0.85, 0);
  }
  softLimit(buf, 0.9);
  return buf;
}
