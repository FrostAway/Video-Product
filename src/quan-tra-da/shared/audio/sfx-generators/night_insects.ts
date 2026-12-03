import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  crossfadeLoop,
  SAMPLE_RATE,
  saw,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const NIGHT_INSECTS_SPEC = {
  id: 'night_insects',
  durationSec: 15.0,
  seed: 1008,
} as const;

/**
 * Seamless 15s night ambience bed:
 * - Soft dense crickets layer
 * - Steady narrow band-passed insect drone (~5 kHz)
 * - Very faint street-lamp hum (100 Hz + 200 Hz)
 * - One very distant motorbike pass-by
 * - Crossfaded loop seam
 */
export function generateNightInsects(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(NIGHT_INSECTS_SPEC.seed);
  const crossfadeSec = 1.5;
  const rawDur = NIGHT_INSECTS_SPEC.durationSec + crossfadeSec;
  const raw = createBuffer(rawDur, sampleRate);
  const len = raw.left.length;

  // 1. Steady narrow band-passed insect drone (~5 kHz)
  const drone = createBuffer(rawDur, sampleRate);
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const shimmer = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.35 * t);
    drone.left[i] = whiteNoise(rng) * shimmer * 0.14;
    drone.right[i] = whiteNoise(rng) * shimmer * 0.14;
  }
  applyBiquad(drone, 'bandpass', 5050, 7.5);
  for (let i = 0; i < len; i++) {
    raw.left[i] += drone.left[i];
    raw.right[i] += drone.right[i];
  }

  // 2. Very faint street-lamp ballast hum (100 Hz + 200 Hz, slightly right-panned toward lamp)
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const hum =
      (sine(2 * Math.PI * 100 * t) * 0.65 + sine(2 * Math.PI * 200 * t) * 0.35) *
      0.032;
    addPannedSample(raw, i, hum, 0.35);
  }

  // 3. Soft dense crickets scattered across the 16.5s raw bed
  for (let c = 0; c < 34; c++) {
    const startSec = (c / 34) * (rawDur - 0.5) + rng() * 0.3;
    const carrierHz = 4150 + rng() * 750;
    const pulses = 3 + Math.floor(rng() * 3);
    const pulseDur = 0.022;
    const pulseGap = 0.015;
    const pan = (rng() - 0.5) * 1.4;
    const amp = 0.07 + rng() * 0.06;

    for (let p = 0; p < pulses; p++) {
      const startIdx = Math.round(
        (startSec + p * (pulseDur + pulseGap)) * sampleRate
      );
      const numSamples = Math.round(pulseDur * sampleRate);
      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        const win = Math.sin((i / numSamples) * Math.PI);
        addPannedSample(
          raw,
          startIdx + i,
          sine(2 * Math.PI * carrierHz * t) * win * amp,
          pan
        );
      }
    }
  }

  // 4. One very distant late-night motorbike pass-by (around 7.5s)
  const bikeBuf = createBuffer(rawDur, sampleRate);
  const bStart = Math.round(6.8 * sampleRate);
  const bLen = Math.round(4.6 * sampleRate);
  let ph = 0;
  for (let i = 0; i < bLen; i++) {
    const frac = i / bLen;
    const env = Math.pow(Math.sin(frac * Math.PI), 1.8) * 0.09;
    const hz = 108 * (1.05 - 0.12 * frac);
    ph += (2 * Math.PI * hz) / sampleRate;
    const pan = frac * 1.5 - 0.75;
    addPannedSample(bikeBuf, bStart + i, saw(ph) * env, pan);
  }
  applyBiquad(bikeBuf, 'lowpass', 420, 0.9);
  for (let i = 0; i < len; i++) {
    raw.left[i] += bikeBuf.left[i];
    raw.right[i] += bikeBuf.right[i];
  }

  const looped = crossfadeLoop(
    raw,
    NIGHT_INSECTS_SPEC.durationSec,
    crossfadeSec
  );
  return softLimit(looped);
}
