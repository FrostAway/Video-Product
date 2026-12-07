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

export const TV_FOOTBALL_AMBIENCE_SPEC = {
  id: 'tv_football_ambience',
  durationSec: 6.0,
  seed: 1034,
} as const;

/**
 * Subtle muffled television football broadcast ambience (~6.0 s):
 * Small-speaker bandpass crowd wash for the MatchRoomSet flashback montage.
 */
export function generateTvFootballAmbience(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rngL = createRng(TV_FOOTBALL_AMBIENCE_SPEC.seed);
  const rngR = createRng(TV_FOOTBALL_AMBIENCE_SPEC.seed + 37);
  const buf = createBuffer(TV_FOOTBALL_AMBIENCE_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const mod = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.45 * t);
    lpL = lpL * 0.86 + whiteNoise(rngL) * 0.14;
    lpR = lpR * 0.86 + whiteNoise(rngR) * 0.14;
    const hum = sine(2 * Math.PI * 220 * t) * 0.025;
    // Slight screen-left stereo bias matching TV placement
    buf.left[i] = (lpL * 1.4 + hum) * mod * 0.55;
    buf.right[i] = (lpR * 1.1 + hum) * mod * 0.42;
  }

  applyBiquad(buf, 'bandpass', 950, 0.85);
  return softLimit(buf);
}
