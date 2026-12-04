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

export const RUNNING_STEPS_SPEC = {
  id: 'running_steps',
  durationSec: 1.35,
  seed: 2001,
} as const;

/**
 * Synthesizes 5 brisk sneaker footsteps on pavement followed by a short skid on stop.
 */
export function generateRunningSteps(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(RUNNING_STEPS_SPEC.seed);
  const buf = createBuffer(RUNNING_STEPS_SPEC.durationSec, sampleRate);

  const stepTimes = [0.04, 0.24, 0.44, 0.64, 0.84];
  const stepBuf = createBuffer(RUNNING_STEPS_SPEC.durationSec, sampleRate);

  for (let s = 0; s < stepTimes.length; s++) {
    const startIdx = Math.round(stepTimes[s] * sampleRate);
    const stepSamples = Math.round(0.09 * sampleRate);
    // Pan moves gradually from SCREEN-RIGHT (+0.65) toward center (+0.15)
    const pan = 0.65 - s * 0.12;
    let thudPh = 0;
    for (let i = 0; i < stepSamples; i++) {
      const t = i / sampleRate;
      const thudHz = 135 - 70 * Math.min(1, t / 0.04);
      thudPh += (2 * Math.PI * thudHz) / sampleRate;
      const thud = sine(thudPh) * expDecay(t, 0.022) * 0.62;
      const slap = whiteNoise(rng) * expDecay(t, 0.012) * 0.45;
      addPannedSample(stepBuf, startIdx + i, thud + slap, pan);
    }
  }
  applyBiquad(stepBuf, 'lowpass', 2400, 0.8);

  // Short sneaker skid on stop (0.98s .. 1.24s)
  const skidBuf = createBuffer(RUNNING_STEPS_SPEC.durationSec, sampleRate);
  const skidStart = Math.round(0.98 * sampleRate);
  const skidSamples = Math.round(0.24 * sampleRate);
  let squeakPh = 0;
  for (let i = 0; i < skidSamples; i++) {
    const t = i / sampleRate;
    const frac = i / skidSamples;
    const env = Math.sin(frac * Math.PI) * expDecay(t, 0.14);
    const squeakHz = 1350 - 380 * frac + sine(2 * Math.PI * 38 * t) * 45;
    squeakPh += (2 * Math.PI * squeakHz) / sampleRate;
    const grit = whiteNoise(rng) * 0.55 + sine(squeakPh) * 0.35;
    addPannedSample(skidBuf, skidStart + i, grit * env * 0.55, 0.18);
  }
  applyBiquad(skidBuf, 'bandpass', 1200, 1.4);

  for (let i = 0; i < buf.left.length; i++) {
    buf.left[i] = stepBuf.left[i] + skidBuf.left[i];
    buf.right[i] = stepBuf.right[i] + skidBuf.right[i];
  }

  softLimit(buf, 0.9);
  return buf;
}
