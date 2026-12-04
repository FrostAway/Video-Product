import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const BOOK_SLAM_SPEC = {
  id: 'book_slam',
  durationSec: 0.45,
  seed: 2020,
} as const;

/**
 * Synthesizes a 0.45s crisp notebook-on-wooden-counter slam for S20.
 */
export function generateBookSlam(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(BOOK_SLAM_SPEC.seed);
  const buf = createBuffer(BOOK_SLAM_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let thudPh = 0;
  let slapPh = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    // Deep counter thud
    const thudHz = 145 * Math.exp(-t * 24) + 52;
    thudPh += (2 * Math.PI * thudHz) / sampleRate;
    const thudEnv = Math.exp(-t * 18) * 0.72;

    // Paper/cover slap transient
    const slapHz = 420 * Math.exp(-t * 35) + 180;
    slapPh += (2 * Math.PI * slapHz) / sampleRate;
    const slapEnv = Math.exp(-t * 42) * 0.55;

    const sample =
      sine(thudPh) * thudEnv +
      (whiteNoise(rng) * 0.75 + sine(slapPh) * 0.25) * slapEnv;
    addPannedSample(buf, i, sample, 0.12);
  }
  applyBiquad(buf, 'lowpass', 2400, 0.7);
  softLimit(buf, 0.88);
  return buf;
}
