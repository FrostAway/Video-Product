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

export const DEFLATE_WHISTLE_SPEC = {
  id: 'deflate_whistle',
  durationSec: 0.55,
  seed: 7203,
} as const;

export function generateDeflateWhistle(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(DEFLATE_WHISTLE_SPEC.seed);
  const buf = createBuffer(DEFLATE_WHISTLE_SPEC.durationSec, sampleRate);
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const u = t / DEFLATE_WHISTLE_SPEC.durationSec;
    const hz = 920 * Math.pow(0.28, u); // descending balloon deflate
    phase += (2 * Math.PI * hz) / sampleRate;
    const env = Math.min(1, t / 0.04) * expDecay(t, 0.28);
    const sig = (sine(phase) * 0.65 + whiteNoise(rng) * 0.25) * env;
    addPannedSample(buf, i, sig * 0.7, 0.2);
  }
  applyBiquad(buf, 'bandpass', 650, 0.8);
  return softLimit(buf);
}
