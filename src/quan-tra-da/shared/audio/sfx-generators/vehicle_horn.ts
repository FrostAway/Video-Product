import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const VEHICLE_HORN_SPEC = {
  id: 'vehicle_horn',
  durationSec: 0.62,
  seed: 1032,
} as const;

/**
 * Ordinary Vietnamese street vehicle horn (~0.62 s):
 * Dual-tone reed horn (415 Hz + 523 Hz, ~major third) with crisp, controlled transient
 * and warm nasal harmonics — unmistakably a street vehicle horn, not a referee whistle.
 */
export function generateVehicleHorn(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(VEHICLE_HORN_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  const honks = [
    { start: 0.0, dur: 0.2 },
    { start: 0.24, dur: 0.34 },
  ];

  const tones = [415.3, 523.25]; // G#4 + C5 classic dual-tone car/motorbike horn

  for (const h of honks) {
    const sIdx = Math.round(h.start * sampleRate);
    const dSamples = Math.round(h.dur * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / 0.012);
      const rel = Math.min(1, (h.dur - t) / 0.025);
      let sig = 0;
      for (const hz of tones) {
        // Rich reed-horn harmonic stack (1st..5th harmonics)
        sig +=
          sine(2 * Math.PI * hz * t) * 0.42 +
          sine(2 * Math.PI * hz * 2 * t) * 0.26 +
          sine(2 * Math.PI * hz * 3 * t) * 0.16 +
          sine(2 * Math.PI * hz * 4 * t) * 0.09 +
          sine(2 * Math.PI * hz * 5 * t) * 0.05;
      }
      addPannedSample(buf, sIdx + i, sig * 0.32 * att * rel, 0.35);
    }
  }

  applyBiquad(buf, 'bandpass', 1100, 0.75);
  return softLimit(buf);
}
