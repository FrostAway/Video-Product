import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const SAD_TROMBONE_SHORT_SPEC = {
  id: 'sad_trombone_short',
  durationSec: 0.8,
  seed: 8801,
} as const;

export function generateSadTromboneShort(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(SAD_TROMBONE_SHORT_SPEC.durationSec, sampleRate);
  // Two descending brassy notes ("tèn tèn").
  const notes = [{ at: 0, len: 0.26, hz: 233 }, { at: 0.3, len: 0.48, hz: 175 }];
  for (const n of notes) {
    let phase = 0;
    for (let i = Math.floor(n.at * sampleRate); i < Math.min(buf.left.length, (n.at + n.len) * sampleRate); i++) {
      const t = i / sampleRate - n.at;
      const wobble = 1 + Math.sin(2 * Math.PI * 6 * t) * 0.012 * Math.min(1, t / 0.12);
      phase += (2 * Math.PI * n.hz * wobble * (1 - t * 0.08)) / sampleRate;
      const env = Math.min(1, t / 0.025) * Math.min(1, (n.len - t) / 0.08);
      const sig = sine(phase) * 0.55 + sine(2 * phase) * 0.25 + sine(3 * phase) * 0.14 + sine(4 * phase) * 0.07;
      addPannedSample(buf, i, sig * env * 0.55, 0);
    }
  }
  return softLimit(buf);
}
