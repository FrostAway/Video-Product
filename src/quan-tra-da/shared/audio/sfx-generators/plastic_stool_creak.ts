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

export const PLASTIC_STOOL_CREAK_SPEC = {
  id: 'plastic_stool_creak',
  durationSec: 0.45,
  seed: 1042,
} as const;

/**
 * Subtle hollow plastic-stool flex & floor-scuff creak (~0.45 s) when slumping back.
 */
export function generatePlasticStoolCreak(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(PLASTIC_STOOL_CREAK_SPEC.seed);
  const buf = createBuffer(PLASTIC_STOOL_CREAK_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const u = t / PLASTIC_STOOL_CREAK_SPEC.durationSec;
    const pulses = Math.pow(Math.abs(Math.sin(2 * Math.PI * 15 * t)), 1.6);
    const env = Math.min(1, t / 0.03) * expDecay(t, 0.16) * (0.45 + 0.55 * pulses);
    const hz = 340 + 180 * Math.sin(u * Math.PI * 1.5);
    phase += (2 * Math.PI * hz) / sampleRate;
    const sig = (sine(phase) * 0.5 + sine(phase * 2.3) * 0.25 + whiteNoise(rng) * 0.18) * env * 0.55;
    addPannedSample(buf, i, sig, -0.15);
  }

  applyBiquad(buf, 'bandpass', 620, 1.4);
  return softLimit(buf);
}
