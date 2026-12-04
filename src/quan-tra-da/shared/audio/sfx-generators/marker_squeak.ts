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

export const MARKER_SQUEAK_SPEC = {
  id: 'marker_squeak',
  durationSec: 0.65,
  seed: 2003,
} as const;

/**
 * Synthesizes felt-tip marker squeaks + cardboard friction over ~0.6s.
 */
export function generateMarkerSqueak(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(MARKER_SQUEAK_SPEC.seed);
  const buf = createBuffer(MARKER_SQUEAK_SPEC.durationSec, sampleRate);

  const strokes = [
    { startSec: 0.03, durSec: 0.16, startHz: 2550, endHz: 2950 },
    { startSec: 0.22, durSec: 0.14, startHz: 2800, endHz: 2400 },
    { startSec: 0.4, durSec: 0.18, startHz: 2650, endHz: 3150 },
  ];

  const squeakBuf = createBuffer(MARKER_SQUEAK_SPEC.durationSec, sampleRate);
  for (const st of strokes) {
    const startIdx = Math.round(st.startSec * sampleRate);
    const numSamples = Math.round(st.durSec * sampleRate);
    let ph = 0;
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const frac = i / numSamples;
      const env = Math.sin(frac * Math.PI) * 0.42;
      const hz = st.startHz + (st.endHz - st.startHz) * frac + sine(2 * Math.PI * 65 * t) * 40;
      ph += (2 * Math.PI * hz) / sampleRate;
      const sample = sine(ph) * 0.65 + sine(ph * 1.49) * 0.22 + whiteNoise(rng) * 0.15;
      addPannedSample(squeakBuf, startIdx + i, sample * env, 0.2);
    }
  }
  applyBiquad(squeakBuf, 'bandpass', 2700, 1.8);

  // Subtle cardboard drag texture
  const scratchBuf = createBuffer(MARKER_SQUEAK_SPEC.durationSec, sampleRate);
  for (let i = 0; i < scratchBuf.left.length; i++) {
    const t = i / sampleRate;
    const env = expDecay(t, 0.28) * 0.18;
    addPannedSample(scratchBuf, i, whiteNoise(rng) * env, 0.2);
  }
  applyBiquad(scratchBuf, 'bandpass', 1600, 1.0);

  for (let i = 0; i < buf.left.length; i++) {
    buf.left[i] = squeakBuf.left[i] + scratchBuf.left[i];
    buf.right[i] = squeakBuf.right[i] + scratchBuf.right[i];
  }

  softLimit(buf, 0.85);
  return buf;
}
