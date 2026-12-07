import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const GRAND_WAREHOUSE_REVEAL_SPEC = {
  id: 'grand_warehouse_reveal',
  durationSec: 4.85,
  seed: 1045,
} as const;

interface ChordLayer {
  startSec: number;
  durSec: number;
  freqs: readonly number[];
  gain: number;
  bright: boolean;
}

/**
 * Exaggerated grand orchestral reveal + heavenly choir accent + crisp comedic ending (~4.85 s)
 * for Scene 5 (S11 "KHO ĐIỂM" shutter reveal -> S12 "3 ĐIỂM" distribution).
 */
export function generateGrandWarehouseReveal(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(GRAND_WAREHOUSE_REVEAL_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  const layers: ChordLayer[] = [
    // S11 (0.0 -> 2.3s): Heavenly Aah choir + majestic brass swell in D major
    { startSec: 0.05, durSec: 2.35, freqs: [146.83, 293.66, 369.99, 440.0, 587.33, 739.99], gain: 0.28, bright: true },
    { startSec: 0.35, durSec: 1.95, freqs: [587.33, 739.99, 880.0, 1174.66], gain: 0.16, bright: false }, // Choir shimmer
    // S12 (2.25 -> 4.1s): Triumphant bustling comedic march chord progression (G -> A -> D)
    { startSec: 2.25, durSec: 0.85, freqs: [196.0, 293.66, 392.0, 493.88, 587.33], gain: 0.24, bright: true },
    { startSec: 3.05, durSec: 0.8, freqs: [220.0, 329.63, 440.0, 554.37, 659.25], gain: 0.26, bright: true },
    // Crisp triumphant comedic button ending at 3.85 -> 4.75s (D major full fanfare hit)
    { startSec: 3.82, durSec: 0.92, freqs: [73.42, 146.83, 293.66, 369.99, 440.0, 587.33, 739.99], gain: 0.34, bright: true },
  ];

  for (const ch of layers) {
    const sIdx = Math.round(ch.startSec * sampleRate);
    const dSamples = Math.round(ch.durSec * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / (ch.bright ? 0.07 : 0.28));
      const rel = Math.min(1, (ch.durSec - t) / 0.22);
      const vib = 1 + 0.005 * Math.sin(2 * Math.PI * 5.4 * t);
      const hDecay = 0.6 + 0.4 * expDecay(t, 0.35);

      for (let k = 0; k < ch.freqs.length; k++) {
        const f = ch.freqs[k] * vib;
        const sig =
          (sine(2 * Math.PI * f * t) * 0.58 +
            sine(2 * Math.PI * f * 2 * t) * (ch.bright ? 0.26 : 0.16) * hDecay +
            sine(2 * Math.PI * f * 3 * t) * (ch.bright ? 0.12 : 0.06) * hDecay) *
          att *
          rel *
          (ch.gain / Math.sqrt(ch.freqs.length));
        const pan = ((k % 3) - 1) * 0.28;
        addPannedSample(buf, sIdx + i, sig, pan);
      }
    }
  }

  applyBiquad(buf, 'lowpass', 4600, 0.72);
  return softLimit(buf);
}
