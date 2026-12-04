import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const COMEDIC_STING_SPEC = {
  id: 'comedic_sting',
  durationSec: 1.2,
  seed: 2026,
} as const;

/**
 * Synthesizes a short 1.2s comedic "ba-dum-tss / rimshot-chord" sting for S26 freeze title card.
 */
export function generateComedicSting(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const buf = createBuffer(COMEDIC_STING_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  // Quick 3-note comedic cadence: G4 (0.00s), E4 (0.14s), C5+G4+E4 chord (0.28s)
  const hits = [
    { start: 0.0, freqs: [392.0, 196.0], decay: 16, amp: 0.36 },
    { start: 0.14, freqs: [329.63, 164.81], decay: 16, amp: 0.36 },
    { start: 0.28, freqs: [523.25, 392.0, 329.63, 261.63], decay: 4.2, amp: 0.34 },
  ];

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    let sample = 0;
    for (const h of hits) {
      if (t < h.start) continue;
      const dt = t - h.start;
      const env = Math.min(1, dt / 0.008) * Math.exp(-dt * h.decay);
      let s = 0;
      for (const f of h.freqs) {
        s += sine(2 * Math.PI * f * dt) + 0.35 * sine(2 * Math.PI * f * 2 * dt);
      }
      sample += (s / h.freqs.length) * env * h.amp;
    }
    addPannedSample(buf, i, sample, 0);
  }
  applyBiquad(buf, 'lowpass', 3600, 0.7);
  softLimit(buf, 0.85);
  return buf;
}
