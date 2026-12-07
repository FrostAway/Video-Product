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

export const STADIUM_CHEER_SPEC = {
  id: 'stadium_cheer',
  durationSec: 3.8,
  seed: 1027,
} as const;

/**
 * Rising stadium crowd roar (~3.8 s):
 * - Decorrelated stereo pink-ish crowd wash with vocal formant swells (450 Hz, 920 Hz, 1850 Hz)
 * - Swells steadily into a triumphant peak then decays smoothly
 */
export function generateStadiumCheer(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rngL = createRng(STADIUM_CHEER_SPEC.seed);
  const rngR = createRng(STADIUM_CHEER_SPEC.seed + 71);
  const buf = createBuffer(STADIUM_CHEER_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const rise = Math.min(1, Math.pow(t / 1.15, 1.15));
    const tail = t > 2.8 ? Math.max(0, 1 - (t - 2.8) / 1.0) : 1;
    const swell = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.85 * t);
    const env = rise * tail * swell;

    // Simple 1-pole pinkening for dense crowd body
    lpL = lpL * 0.84 + whiteNoise(rngL) * 0.16;
    lpR = lpR * 0.84 + whiteNoise(rngR) * 0.16;

    // Subtle vocal crowd murmur harmonics
    const chant =
      (sine(2 * Math.PI * 310 * t + 0.4 * Math.sin(t * 5.2)) * 0.08 +
        sine(2 * Math.PI * 465 * t + 0.3 * Math.sin(t * 4.1)) * 0.06) *
      env;

    buf.left[i] = (lpL * 1.9 + chant) * env * 0.72;
    buf.right[i] = (lpR * 1.9 + chant * 0.92) * env * 0.72;
  }

  applyBiquad(buf, 'bandpass', 1050, 0.62);
  return softLimit(buf);
}
