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

export const GLASS_SHATTER_SPEC = {
  id: 'glass_shatter',
  durationSec: 1.5,
  seed: 1004,
} as const;

/**
 * Cartoon glass shatter: sharp bright initial crack + 34 random stereo-panned
 * high sine partial clusters (3–8 kHz, 20–120ms decays) spreading over ~1s.
 */
export function generateGlassShatter(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(GLASS_SHATTER_SPEC.seed);
  const buf = createBuffer(GLASS_SHATTER_SPEC.durationSec, sampleRate);

  // 1. Sharp bright initial crack
  const crackBuf = createBuffer(0.25, sampleRate);
  for (let i = 0; i < crackBuf.left.length; i++) {
    const t = i / sampleRate;
    const s = whiteNoise(rng) * expDecay(t, 0.022) * 0.85;
    crackBuf.left[i] = s;
    crackBuf.right[i] = s;
  }
  applyBiquad(crackBuf, 'highpass', 2400, 0.8);
  for (let i = 0; i < crackBuf.left.length; i++) {
    buf.left[i] += crackBuf.left[i];
    buf.right[i] += crackBuf.right[i];
  }

  // 2. 34 random glass tinkles spread over 0.01..1.05s
  const numTinkles = 34;
  for (let k = 0; k < numTinkles; k++) {
    // Cluster more densely near the start, tapering out over ~1s
    const startSec = 0.01 + Math.pow(rng(), 1.65) * 1.02;
    const startIdx = Math.round(startSec * sampleRate);
    const decaySec = 0.02 + rng() * 0.1;
    const durSamples = Math.round(decaySec * 3.5 * sampleRate);
    const f1 = 3000 + rng() * 4200;
    const f2 = f1 * (1.13 + rng() * 0.35);
    const f3 = f1 * (1.62 + rng() * 0.25);
    const pan = (rng() - 0.5) * 1.3;
    const amp = (0.14 + rng() * 0.16) * (1 - startSec * 0.45);

    for (let i = 0; i < durSamples; i++) {
      const t = i / sampleRate;
      const env = expDecay(t, decaySec * 0.45);
      const s =
        (sine(2 * Math.PI * f1 * t) * 0.5 +
          sine(2 * Math.PI * f2 * t) * 0.32 +
          sine(2 * Math.PI * f3 * t) * 0.18) *
        env *
        amp;
      addPannedSample(buf, startIdx + i, s, pan);
    }
  }

  return softLimit(buf);
}
