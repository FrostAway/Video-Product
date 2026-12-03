import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createPinkNoise,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const POWER_OFF_SPEC = {
  id: 'power_off',
  durationSec: 2.5,
  seed: 1005,
} as const;

/**
 * Power cut:
 * - Dry electrical relay click
 * - CRT whine sweeping down (~4 kHz -> 150 Hz) and fading
 * - Stand-fan motor wind-down (~100 Hz hum + whoosh AM slowing from ~12 Hz -> 0 over 2s)
 */
export function generatePowerOff(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(POWER_OFF_SPEC.seed);
  const pink = createPinkNoise(rng);
  const buf = createBuffer(POWER_OFF_SPEC.durationSec, sampleRate);
  const whooshLayer = createBuffer(POWER_OFF_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let crtPhase = 0;
  let motorPhase = 0;
  let bladePhase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;

    // 1. Dry electrical breaker click at t = 0..8ms
    const click =
      t < 0.01
        ? (whiteNoise(rng) * 0.7 + sine(2 * Math.PI * 1650 * t) * 0.45) *
          expDecay(t, 0.0022)
        : 0;

    // 2. CRT whine sweeping down ~4 kHz -> 150 Hz over ~1.3s
    const crtFrac = Math.min(1, t / 1.35);
    const crtHz = 150 + 3850 * Math.pow(1 - crtFrac, 2.4);
    crtPhase += (2 * Math.PI * crtHz) / sampleRate;
    const crtEnv = Math.min(1, t / 0.01) * expDecay(t, 0.45);
    const crt = sine(crtPhase) * crtEnv * 0.28;

    // 3. Fan motor hum slowing down (~100 Hz -> 22 Hz over 2.2s)
    const fanFrac = Math.min(1, t / 2.2);
    const motorHz = 22 + 78 * Math.pow(1 - fanFrac, 1.5);
    motorPhase += (2 * Math.PI * motorHz) / sampleRate;
    const fanEnv = Math.pow(Math.max(0, 1 - t / 2.35), 1.4);
    const motorHum =
      (sine(motorPhase) * 0.55 + sine(motorPhase * 2) * 0.22) * fanEnv * 0.32;

    // 4. Blade air "whoosh" AM whose rate slows from 12 Hz -> 0 over 2s
    const bladeRateHz = 12 * Math.max(0, 1 - t / 2.0);
    bladePhase += (2 * Math.PI * bladeRateHz) / sampleRate;
    const whooshAm = 0.45 + 0.55 * Math.sin(bladePhase);
    const whoosh = pink() * whooshAm * fanEnv * 0.55;

    addPannedSample(buf, i, click + crt + motorHum, 0);
    addPannedSample(whooshLayer, i, whoosh, -0.2);
  }

  applyBiquad(whooshLayer, 'bandpass', 420, 0.9);
  for (let i = 0; i < len; i++) {
    buf.left[i] += whooshLayer.left[i];
    buf.right[i] += whooshLayer.right[i];
  }

  return softLimit(buf);
}
