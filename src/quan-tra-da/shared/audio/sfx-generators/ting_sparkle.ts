import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  expDecay,
  type StereoBuffer,
} from '../dsp';

export const TING_SPARKLE_SPEC = {
  id: 'ting_sparkle',
  durationSec: 0.9,
  seed: 8804,
} as const;

export function generateTingSparkle(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(TING_SPARKLE_SPEC.durationSec, sampleRate);
  const bells = [{ at: 0, hz: 1760 }, { at: 0.11, hz: 2637 }, { at: 0.22, hz: 3520 }];
  for (const b of bells) {
    for (let i = Math.floor(b.at * sampleRate); i < buf.left.length; i++) {
      const t = i / sampleRate - b.at;
      const sig = sine(2 * Math.PI * b.hz * t) * 0.7 + sine(2 * Math.PI * b.hz * 2.01 * t) * 0.2;
      addPannedSample(buf, i, sig * expDecay(t, 0.18) * 0.3, 0);
    }
  }
  return softLimit(buf);
}
