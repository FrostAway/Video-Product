import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  saw,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const CROW_CAW_SPEC = {
  id: 'crow_caw',
  durationSec: 1.15,
  seed: 2002,
} as const;

/**
 * Synthesizes 2 sharp crow caws ("quạ quạ") panning from SCREEN-LEFT to SCREEN-RIGHT.
 */
export function generateCrowCaw(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(CROW_CAW_SPEC.seed);
  const buf = createBuffer(CROW_CAW_SPEC.durationSec, sampleRate);

  const caws = [
    { startSec: 0.08, durSec: 0.32, baseHz: 465, pan: -0.35 },
    { startSec: 0.54, durSec: 0.36, baseHz: 440, pan: 0.25 },
  ];

  for (const caw of caws) {
    const startIdx = Math.round(caw.startSec * sampleRate);
    const numSamples = Math.round(caw.durSec * sampleRate);
    let ph1 = 0;
    let ph2 = 0;
    let ph3 = 0;

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const frac = i / numSamples;
      // Fast attack, slight nasal dip, crisp release
      const attack = Math.min(1, frac / 0.12);
      const release = Math.min(1, (1 - frac) / 0.22);
      const raspMod = 0.78 + 0.22 * sine(2 * Math.PI * 54 * t);
      const env = attack * release * raspMod * 0.55;

      const pitchDrop = 1.04 - 0.16 * frac;
      const f0 = caw.baseHz * pitchDrop;
      ph1 += (2 * Math.PI * f0) / sampleRate;
      ph2 += (2 * Math.PI * f0 * 2.02) / sampleRate;
      ph3 += (2 * Math.PI * f0 * 3.05) / sampleRate;

      const nasal =
        saw(ph1) * 0.48 +
        saw(ph2) * 0.32 +
        sine(ph3) * 0.2 +
        whiteNoise(rng) * 0.14;

      addPannedSample(buf, startIdx + i, nasal * env, caw.pan);
    }
  }

  applyBiquad(buf, 'bandpass', 1150, 1.1);
  softLimit(buf, 0.88);
  return buf;
}
