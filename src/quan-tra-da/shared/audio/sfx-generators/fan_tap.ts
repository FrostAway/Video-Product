import {
  addPannedSample,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const FAN_TAP_SPEC = {
  id: 'fan_tap',
  durationSec: 0.22,
  seed: 9202,
} as const;

export function generateFanTap(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(FAN_TAP_SPEC.seed);
  const buf = createBuffer(FAN_TAP_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Bamboo hand fan tapped on a wooden counter: a dry knock.
    phase += (2 * Math.PI * 420) / sampleRate;
    const click = whiteNoise(rng) * expDecay(t, 0.003) * 0.5;
    const knock = sine(phase) * expDecay(t, 0.025) * 0.6 + sine(phase * 0.5) * expDecay(t, 0.04) * 0.4;
    addPannedSample(buf, i, click + knock, 0);
  }
  return softLimit(buf, 0.85);
}
