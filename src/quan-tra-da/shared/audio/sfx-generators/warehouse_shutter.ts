import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const WAREHOUSE_SHUTTER_SPEC = {
  id: 'warehouse_shutter',
  durationSec: 1.45,
  seed: 1044,
} as const;

/**
 * Heavy industrial rolling metal warehouse shutter opening (~1.45 s):
 * Metallic chain/slat clatter + low motor rumble + heavy clank stop at ~1.22s.
 */
export function generateWarehouseShutter(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(WAREHOUSE_SHUTTER_SPEC.seed);
  const buf = createBuffer(WAREHOUSE_SHUTTER_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const running = t < 1.24 ? Math.min(1, t / 0.06) : expDecay(t - 1.24, 0.06);
    // Slat rattle modulation ~24 Hz
    const slats = 0.55 + 0.45 * Math.sin(2 * Math.PI * 24 * t);
    const rumble = (sine(2 * Math.PI * 78 * t) * 0.28 + sine(2 * Math.PI * 118 * t) * 0.2) * running;
    const scrape = whiteNoise(rng) * slats * running * 0.45;
    const ring =
      (sine(2 * Math.PI * 520 * t) * 0.12 + sine(2 * Math.PI * 870 * t) * 0.08) * slats * running;

    // Heavy metallic stop clank at t = 1.22s
    const clankT = t - 1.22;
    const clank =
      clankT >= 0
        ? (whiteNoise(rng) * 0.55 + sine(2 * Math.PI * 165 * clankT) * 0.5 + sine(2 * Math.PI * 640 * clankT) * 0.25) *
          expDecay(clankT, 0.055)
        : 0;

    addPannedSample(buf, i, rumble + scrape + ring + clank, 0);
  }

  applyBiquad(buf, 'bandpass', 720, 0.65);
  return softLimit(buf);
}
