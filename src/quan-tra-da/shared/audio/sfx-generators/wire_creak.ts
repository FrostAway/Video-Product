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

export const WIRE_CREAK_SPEC = {
  id: 'wire_creak',
  durationSec: 0.7,
  seed: 9101,
} as const;

export function generateWireCreak(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(WIRE_CREAK_SPEC.seed);
  const buf = createBuffer(WIRE_CREAK_SPEC.durationSec, sampleRate);
  // Soft creak of the board swinging on its wire: a slow pitch wobble, amplitude-pulsed, plus faint rasp.
  let phase = 0;
  for (let i = 0; i < buf.left.length; i++) {
    const t = i / sampleRate;
    const hz = 420 + 70 * Math.sin(2 * Math.PI * 2.1 * t) + 40 * t;
    phase += (2 * Math.PI * hz) / sampleRate;
    const pulse = 0.55 + 0.45 * Math.sin(2 * Math.PI * 9 * t);
    const env = Math.sin(Math.PI * Math.min(1, t / 0.66)) ** 1.5;
    const tone = sine(phase) * 0.5 + sine(2.01 * phase) * 0.25;
    addPannedSample(buf, i, (tone * pulse + whiteNoise(rng) * 0.05) * env * 0.32, 0);
  }
  return softLimit(buf, 0.6);
}
