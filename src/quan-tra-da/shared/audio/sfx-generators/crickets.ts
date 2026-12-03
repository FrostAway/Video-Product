import {
  addPannedSample,
  applyReverb,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const CRICKETS_SPEC = {
  id: 'crickets',
  durationSec: 3.0,
  seed: 1006,
} as const;

/**
 * Awkward-silence crickets: 4.2–4.8 kHz sine carrier, 6 chirps of 3–5 pulses
 * (~25ms each) with small timing jitter and light reverb.
 */
export function generateCrickets(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(CRICKETS_SPEC.seed);
  const buf = createBuffer(CRICKETS_SPEC.durationSec, sampleRate);

  const chirpStarts = [0.15, 0.62, 1.12, 1.58, 2.08, 2.52];

  for (const baseStart of chirpStarts) {
    const jitter = (rng() - 0.5) * 0.06;
    const chirpStart = Math.max(0.02, baseStart + jitter);
    const carrierHz = 4250 + rng() * 520;
    const pulses = 3 + Math.floor(rng() * 3); // 3–5 pulses
    const pulseDur = 0.024;
    const pulseGap = 0.016;
    const pan = (rng() - 0.5) * 0.7;

    for (let p = 0; p < pulses; p++) {
      const pStartSec = chirpStart + p * (pulseDur + pulseGap);
      const startIdx = Math.round(pStartSec * sampleRate);
      const numSamples = Math.round(pulseDur * sampleRate);

      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        // Raised cosine pulse window
        const win = Math.sin((i / numSamples) * Math.PI);
        const s =
          (sine(2 * Math.PI * carrierHz * t) * 0.8 +
            sine(2 * Math.PI * carrierHz * 2 * t) * 0.14) *
          win *
          0.32;
        addPannedSample(buf, startIdx + i, s, pan);
      }
    }
  }

  applyReverb(buf, { wet: 0.18, decaySec: 0.45 });
  return softLimit(buf);
}
