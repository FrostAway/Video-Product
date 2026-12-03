import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createPinkNoise,
  createRng,
  crossfadeLoop,
  SAMPLE_RATE,
  saw,
  sine,
  softLimit,
  square,
  type StereoBuffer,
} from '../dsp';

export const STREET_AMBIENCE_SPEC = {
  id: 'street_ambience',
  durationSec: 30.0,
  seed: 1007,
} as const;

/**
 * Seamless 30s daytime Vietnamese street ambience bed (no music, no voices):
 * - Low-passed pink noise city floor
 * - 5 distant motorbike pass-bys (saw 90–140 Hz + harmonics, LP, doppler pitch drop, L<->R pan)
 * - 1 faint distant double-beep horn
 * - Occasional bird chirps (fast FM sine sweeps 2–5 kHz)
 * - Crossfaded loop seam
 */
export function generateStreetAmbience(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(STREET_AMBIENCE_SPEC.seed);
  const crossfadeSec = 2.0;
  const rawDur = STREET_AMBIENCE_SPEC.durationSec + crossfadeSec;
  const raw = createBuffer(rawDur, sampleRate);
  const len = raw.left.length;

  // 1. Low-passed pink noise street bed
  const pinkL = createPinkNoise(rng);
  const pinkR = createPinkNoise(rng);
  const bed = createBuffer(rawDur, sampleRate);
  for (let i = 0; i < len; i++) {
    bed.left[i] = pinkL() * 0.34;
    bed.right[i] = pinkR() * 0.34;
  }
  applyBiquad(bed, 'lowpass', 620, 0.7);
  for (let i = 0; i < len; i++) {
    raw.left[i] += bed.left[i];
    raw.right[i] += bed.right[i];
  }

  // 2. 5 distant motorbike pass-bys (panned L<->R with doppler pitch drop)
  const bikes = [
    { startSec: 2.2, durSec: 4.4, baseHz: 112, dir: 1 },
    { startSec: 8.6, durSec: 3.8, baseHz: 132, dir: -1 },
    { startSec: 14.5, durSec: 4.6, baseHz: 96, dir: 1 },
    { startSec: 20.8, durSec: 4.0, baseHz: 124, dir: -1 },
    { startSec: 26.2, durSec: 4.2, baseHz: 104, dir: 1 },
  ];

  const bikeBuf = createBuffer(rawDur, sampleRate);
  for (const bike of bikes) {
    const startIdx = Math.round(bike.startSec * sampleRate);
    const numSamples = Math.round(bike.durSec * sampleRate);
    let ph = 0;
    let ph2 = 0;
    for (let i = 0; i < numSamples; i++) {
      const frac = i / numSamples;
      // Smooth bell swell peaking at center of pass-by
      const env = Math.pow(Math.sin(frac * Math.PI), 1.6) * 0.24;
      // Subtle Doppler shift (~+6% approaching -> -8% receding)
      const doppler = 1.06 - 0.14 * frac;
      const hz = bike.baseHz * doppler;
      ph += (2 * Math.PI * hz) / sampleRate;
      ph2 += (2 * Math.PI * hz * 2.01) / sampleRate;
      const engine = saw(ph) * 0.55 + saw(ph2) * 0.25 + sine(ph * 0.5) * 0.2;
      const pan = bike.dir * (frac * 1.6 - 0.8);
      addPannedSample(bikeBuf, startIdx + i, engine * env, pan);
    }
  }
  applyBiquad(bikeBuf, 'lowpass', 520, 0.9);
  for (let i = 0; i < len; i++) {
    raw.left[i] += bikeBuf.left[i];
    raw.right[i] += bikeBuf.right[i];
  }

  // 3. 1 faint distant scooter horn (two short square tones around 12.2s)
  const hornBuf = createBuffer(rawDur, sampleRate);
  for (const beepStart of [12.15, 12.42]) {
    const startIdx = Math.round(beepStart * sampleRate);
    const durSamples = Math.round(0.14 * sampleRate);
    for (let i = 0; i < durSamples; i++) {
      const t = i / sampleRate;
      const win = Math.sin((i / durSamples) * Math.PI);
      const s =
        (square(2 * Math.PI * 440 * t) * 0.5 +
          square(2 * Math.PI * 554 * t) * 0.35) *
        win *
        0.055;
      addPannedSample(hornBuf, startIdx + i, s, 0.45);
    }
  }
  applyBiquad(hornBuf, 'bandpass', 900, 1.2);
  for (let i = 0; i < len; i++) {
    raw.left[i] += hornBuf.left[i];
    raw.right[i] += hornBuf.right[i];
  }

  // 4. Distant street bird chirps (fast FM sine sweeps 2–5 kHz)
  const birds = [4.1, 4.32, 11.4, 17.8, 18.02, 24.6, 24.85];
  for (const bStart of birds) {
    const startIdx = Math.round(bStart * sampleRate);
    const durSamples = Math.round(0.095 * sampleRate);
    const fStart = 2400 + rng() * 1400;
    const fEnd = fStart + (rng() > 0.5 ? 1100 : -800);
    const pan = (rng() - 0.5) * 1.1;
    let ph = 0;
    for (let i = 0; i < durSamples; i++) {
      const frac = i / durSamples;
      const hz = fStart + (fEnd - fStart) * frac + Math.sin(frac * 28) * 120;
      ph += (2 * Math.PI * hz) / sampleRate;
      const win = Math.sin(frac * Math.PI);
      addPannedSample(raw, startIdx + i, sine(ph) * win * 0.045, pan);
    }
  }

  const looped = crossfadeLoop(
    raw,
    STREET_AMBIENCE_SPEC.durationSec,
    crossfadeSec
  );
  return softLimit(looped);
}
