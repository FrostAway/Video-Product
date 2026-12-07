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

export const CINEMATIC_BASS_HIT_SPEC = {
  id: 'cinematic_bass_hit',
  durationSec: 1.35,
  seed: 1043,
} as const;

/**
 * Deep cinematic sub-bass boom (~1.35 s) for punchline emphasis ("kho điểm") and warehouse reveal.
 */
export function generateCinematicBassHit(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(CINEMATIC_BASS_HIT_SPEC.seed);
  const buf = createBuffer(CINEMATIC_BASS_HIT_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const hz = 46 + 88 * expDecay(t, 0.045);
    phase += (2 * Math.PI * hz) / sampleRate;
    const sub = sine(phase) * expDecay(t, 0.38) * 0.85;
    const punch = sine(phase * 2) * expDecay(t, 0.12) * 0.35;
    const crack = whiteNoise(rng) * expDecay(t, 0.018) * 0.32;
    addPannedSample(buf, i, sub + punch + crack, 0);
  }

  applyBiquad(buf, 'lowpass', 420, 0.8);
  return softLimit(buf);
}
