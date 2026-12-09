import {
  addPannedSample,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  createRng,
  whiteNoise,
  expDecay,
  applyBiquad,
  type StereoBuffer,
} from '../dsp';

export const ICE_SPILL_SPEC = {
  id: 'ice_spill',
  durationSec: 0.9,
  seed: 8802,
} as const;

export function generateIceSpill(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(ICE_SPILL_SPEC.durationSec, sampleRate);
  const rng = createRng(ICE_SPILL_SPEC.seed);
  // Splash noise followed by a scatter of glassy ice clicks.
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const splash = whiteNoise(rng) * Math.min(1, t / 0.03) * expDecay(t, 0.16) * 0.4;
    addPannedSample(buf, i, splash, 0.15);
  }
  const clicks = [0.18, 0.25, 0.31, 0.42, 0.47, 0.6, 0.72];
  clicks.forEach((at, k) => {
    const hz = 2300 + ((k * 613) % 1900);
    for (let i = Math.floor(at * sampleRate); i < Math.min(buf.left.length, (at + 0.12) * sampleRate); i++) {
      const t = i / sampleRate - at;
      const sig = (sine(2 * Math.PI * hz * t) + sine(2 * Math.PI * hz * 1.51 * t) * 0.5) * expDecay(t, 0.022);
      addPannedSample(buf, i, sig * 0.3 * (1 - k * 0.07), k % 2 === 0 ? -0.2 : 0.3);
    }
  });
  return softLimit(buf);
}
