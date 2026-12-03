import {
  addPannedSample,
  applyBiquad,
  computeBiquadCoeffs,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const POUR_SPILL_SPEC = {
  id: 'pour_spill',
  durationSec: 2.5,
  seed: 1002,
} as const;

/**
 * 0–1.6s: rising band-passed noise "pour" (600 Hz -> 1.8 kHz) with gurgle AM + ice clinks (2–4 kHz).
 * 1.6–2.5s: overflow high-passed splash burst + 5 decaying sine drips.
 */
export function generatePourSpill(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(POUR_SPILL_SPEC.seed);
  const buf = createBuffer(POUR_SPILL_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  // 1. 0..1.65s rising-pitch band-pass filtered noise pour with gurgle modulation
  const pourEnd = Math.round(1.65 * sampleRate);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  let gurglePhase = 0;

  for (let i = 0; i < pourEnd; i++) {
    const t = i / sampleRate;
    const frac = Math.min(1, t / 1.6);
    const centerHz = 600 + frac * 1200; // 600 Hz -> 1800 Hz as glass fills
    const c = computeBiquadCoeffs('bandpass', centerHz, 3.2, sampleRate);
    const n = whiteNoise(rng);
    const y0 = c.b0 * n + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = n;
    y2 = y1;
    y1 = y0;

    gurglePhase += (2 * Math.PI * (7.5 + rng() * 3.5)) / sampleRate;
    const gurgle = 0.65 + 0.35 * Math.sin(gurglePhase);
    const fadeIn = Math.min(1, t / 0.08);
    const fadeOut = t > 1.5 ? Math.max(0, 1 - (t - 1.5) / 0.15) : 1;
    addPannedSample(buf, i, y0 * gurgle * fadeIn * fadeOut * 0.9, -0.1);
  }

  // 2. Small ice clinks (short high sine pings 2–4 kHz) during pour
  const clinks = [0.22, 0.56, 0.89, 1.18, 1.44];
  for (const t0 of clinks) {
    const startIdx = Math.round(t0 * sampleRate);
    const hz1 = 2200 + rng() * 1400;
    const hz2 = hz1 * (1.37 + rng() * 0.15);
    const pan = (rng() - 0.5) * 0.4;
    const durSamples = Math.round(0.08 * sampleRate);
    for (let i = 0; i < durSamples; i++) {
      const t = i / sampleRate;
      const env = expDecay(t, 0.016);
      const s =
        (sine(2 * Math.PI * hz1 * t) * 0.5 + sine(2 * Math.PI * hz2 * t) * 0.3) *
        env *
        0.22;
      addPannedSample(buf, startIdx + i, s, pan);
    }
  }

  // 3. 1.6..2.5s overflow splash (high-passed noise burst)
  const splashBuf = createBuffer(POUR_SPILL_SPEC.durationSec, sampleRate);
  const splashStart = Math.round(1.6 * sampleRate);
  const splashLen = Math.round(0.55 * sampleRate);
  for (let i = 0; i < splashLen; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / 0.025) * expDecay(t, 0.16);
    addPannedSample(splashBuf, splashStart + i, whiteNoise(rng) * env * 0.42, 0.08);
  }
  applyBiquad(splashBuf, 'highpass', 1900, 0.8);
  for (let i = 0; i < len; i++) {
    buf.left[i] += splashBuf.left[i];
    buf.right[i] += splashBuf.right[i];
  }

  // 4. 5 decaying sine drips after overflow (1.72..2.38s)
  const drips = [1.74, 1.89, 2.04, 2.2, 2.34];
  for (const t0 of drips) {
    const startIdx = Math.round(t0 * sampleRate);
    const baseHz = 950 + rng() * 650;
    const pan = (rng() - 0.5) * 0.5;
    const durSamples = Math.round(0.065 * sampleRate);
    let ph = 0;
    for (let i = 0; i < durSamples; i++) {
      const t = i / sampleRate;
      // Classic upward pitch blip of a water droplet
      const hz = baseHz * (1 + 0.9 * (t / 0.065));
      ph += (2 * Math.PI * hz) / sampleRate;
      const env = Math.min(1, t / 0.004) * expDecay(t, 0.015);
      addPannedSample(buf, startIdx + i, sine(ph) * env * 0.28, pan);
    }
  }

  return softLimit(buf);
}
