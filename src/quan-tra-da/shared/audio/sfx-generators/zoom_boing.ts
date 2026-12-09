import {
  addPannedSample,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const ZOOM_BOING_SPEC = {
  id: 'zoom_boing',
  durationSec: 0.7,
  seed: 5207,
} as const;

/** Comedic zoom-in sting: a fast rising whoop, then a springy "boing" with a wobbling pitch. */
export function generateZoomBoing(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(ZOOM_BOING_SPEC.durationSec, sampleRate);
  let phase = 0;
  let phase2 = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    let s = 0;
    if (t < 0.16) {
      // Zoom whoop: 300 → 1300 Hz.
      const f = 300 + (1000 * t) / 0.16;
      phase += (2 * Math.PI * f) / sampleRate;
      s += sine(phase) * Math.min(1, t / 0.01) * (1 - t / 0.18) * 0.35;
    }
    const tb = t - 0.14;
    if (tb > 0) {
      // Boing: pitch drops with a damped wobble.
      const f = 420 + 380 * expDecay(tb, 0.12) + 70 * Math.sin(tb * 2 * Math.PI * 14) * expDecay(tb, 0.2);
      phase2 += (2 * Math.PI * f) / sampleRate;
      s += (sine(phase2) * 0.55 + sine(phase2 * 2) * 0.18) * expDecay(tb, 0.22) * Math.min(1, tb / 0.006);
    }
    addPannedSample(buf, i, s, 0);
  }
  return softLimit(buf, 0.85);
}
