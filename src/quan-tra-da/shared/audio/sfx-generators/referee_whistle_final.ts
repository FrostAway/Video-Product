import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  createRng,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const REFEREE_WHISTLE_FINAL_SPEC = {
  id: 'referee_whistle_final',
  durationSec: 1.05,
  seed: 1031,
} as const;

/**
 * Recognizable football referee full-time pea-whistle motif (short - short - long)
 * around 3050–3250 Hz with classic ~28 Hz pea trill.
 * Clearly distinct in timbre and pitch from a street vehicle horn.
 */
export function generateRefereeWhistleFinal(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const rng = createRng(REFEREE_WHISTLE_FINAL_SPEC.seed);
  const buf = createBuffer(REFEREE_WHISTLE_FINAL_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  const bursts = [
    { start: 0.0, dur: 0.14, baseHz: 3120 },
    { start: 0.19, dur: 0.14, baseHz: 3150 },
    { start: 0.39, dur: 0.58, baseHz: 3080 },
  ];

  for (const b of bursts) {
    const sIdx = Math.round(b.start * sampleRate);
    const dSamples = Math.round(b.dur * sampleRate);
    let phase = 0;
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / 0.015);
      const rel = Math.min(1, (b.dur - t) / 0.03);
      // Pea trill modulation (FM + AM at ~29 Hz)
      const trill = Math.sin(2 * Math.PI * 29 * t);
      const hz = b.baseHz + 135 * trill;
      phase += (2 * Math.PI * hz) / sampleRate;
      const am = 0.72 + 0.28 * trill;
      const air = whiteNoise(rng) * 0.08;
      const sig = (sine(phase) * 0.72 + sine(phase * 2) * 0.12 + air) * am * att * rel * 0.58;
      addPannedSample(buf, sIdx + i, sig, -0.2);
    }
  }

  applyBiquad(buf, 'bandpass', 3100, 1.8);
  return softLimit(buf);
}
