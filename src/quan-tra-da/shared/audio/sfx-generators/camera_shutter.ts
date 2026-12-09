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

export const CAMERA_SHUTTER_SPEC = {
  id: 'camera_shutter',
  durationSec: 0.3,
  seed: 9212,
} as const;

export function generateCameraShutter(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(CAMERA_SHUTTER_SPEC.seed);
  const buf = createBuffer(CAMERA_SHUTTER_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    // Phone camera shutter: a crisp click, a short mechanical gap, then the closing click.
    phase += (2 * Math.PI * 1300) / sampleRate;
    const open = whiteNoise(rng) * expDecay(t, 0.004) * 0.6 + sine(phase) * expDecay(t, 0.012) * 0.4;
    const t2 = t - 0.09;
    const close = t2 > 0 ? whiteNoise(rng) * expDecay(t2, 0.006) * 0.5 + sine(phase * 0.7) * expDecay(t2, 0.02) * 0.35 : 0;
    addPannedSample(buf, i, open + close, 0);
  }
  return softLimit(buf, 0.85);
}
