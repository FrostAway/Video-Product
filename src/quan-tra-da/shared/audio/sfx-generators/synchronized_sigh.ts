import {
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const SYNCHRONIZED_SIGH_SPEC = {
  id: 'synchronized_sigh',
  durationSec: 1.15,
  seed: 1041,
} as const;

/**
 * Exaggerated synchronized stereo sigh of relief (two voices panned slightly L/R):
 * Breath-noise exhale + soft descending vocal formant sigh (240->155 Hz & 280->180 Hz).
 */
export function generateSynchronizedSigh(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rngL = createRng(SYNCHRONIZED_SIGH_SPEC.seed);
  const rngR = createRng(SYNCHRONIZED_SIGH_SPEC.seed + 19);
  const buf = createBuffer(SYNCHRONIZED_SIGH_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let pL = 0;
  let pR = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const u = t / SYNCHRONIZED_SIGH_SPEC.durationSec;
    const env = Math.min(1, t / 0.08) * Math.pow(Math.max(0, 1 - u), 1.35);

    const hzL = 235 - 78 * u;
    const hzR = 270 - 85 * u;
    pL += (2 * Math.PI * hzL) / sampleRate;
    pR += (2 * Math.PI * hzR) / sampleRate;

    const breathL = whiteNoise(rngL) * 0.42;
    const breathR = whiteNoise(rngR) * 0.42;
    const toneL = (sine(pL) * 0.22 + sine(pL * 2) * 0.08) * Math.max(0, 1 - u * 1.2);
    const toneR = (sine(pR) * 0.2 + sine(pR * 2) * 0.07) * Math.max(0, 1 - u * 1.2);

    buf.left[i] = (breathL + toneL) * env * 0.82;
    buf.right[i] = (breathR + toneR) * env * 0.82;
  }

  applyBiquad(buf, 'bandpass', 780, 0.75);
  return softLimit(buf);
}
