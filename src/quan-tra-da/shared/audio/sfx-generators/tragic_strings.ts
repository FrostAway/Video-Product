import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const TRAGIC_STRINGS_SPEC = {
  id: 'tragic_strings',
  durationSec: 14.5,
  seed: 1033,
} as const;

interface StringVoice {
  startSec: number;
  durSec: number;
  hz: number;
  gain: number;
  pan: number;
}

/**
 * Exaggerated tragic minor-key string ensemble cue (~14.5 s, D minor):
 * Covers the full measured Scene 2 flashback sequence (b05 reflection -> Match 1 -> Match 5 -> Match 11 collapse).
 */
export function generateTragicStrings(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(TRAGIC_STRINGS_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  const voices: StringVoice[] = [
    // Phase 1 (0.0 - 4.8s): b05 reflection — subtle low D minor lament
    { startSec: 0.0, durSec: 5.0, hz: 146.83, gain: 0.18, pan: -0.2 }, // D3
    { startSec: 0.0, durSec: 5.0, hz: 220.0, gain: 0.14, pan: 0.2 }, // A3
    { startSec: 0.4, durSec: 4.6, hz: 349.23, gain: 0.12, pan: -0.1 }, // F4
    // Phase 2 (4.6 - 8.2s): Match 1 -> Match 5 — Bb tragic swell
    { startSec: 4.6, durSec: 3.8, hz: 116.54, gain: 0.24, pan: -0.25 }, // Bb2
    { startSec: 4.6, durSec: 3.8, hz: 233.08, gain: 0.18, pan: 0.22 }, // Bb3
    { startSec: 4.7, durSec: 3.7, hz: 293.66, gain: 0.18, pan: 0.05 }, // D4
    { startSec: 4.8, durSec: 3.6, hz: 349.23, gain: 0.16, pan: -0.15 }, // F4
    // Phase 3 (8.0 - 11.2s): Match 5 exhaustion — Gm -> A7sus tension
    { startSec: 8.0, durSec: 3.4, hz: 98.0, gain: 0.26, pan: 0.0 }, // G2
    { startSec: 8.0, durSec: 3.4, hz: 196.0, gain: 0.2, pan: -0.22 }, // G3
    { startSec: 8.1, durSec: 3.3, hz: 293.66, gain: 0.2, pan: 0.22 }, // D4
    { startSec: 8.2, durSec: 3.2, hz: 392.0, gain: 0.18, pan: -0.1 }, // G4
    // Phase 4 (10.9 - 14.4s): Match 11 complete emotional collapse — peak tragic strings
    { startSec: 10.9, durSec: 3.5, hz: 73.42, gain: 0.3, pan: 0.0 }, // D2 deep cello
    { startSec: 10.9, durSec: 3.5, hz: 146.83, gain: 0.25, pan: -0.3 }, // D3
    { startSec: 11.0, durSec: 1.8, hz: 329.63, gain: 0.23, pan: 0.25 }, // E4 suspension
    { startSec: 12.6, durSec: 1.8, hz: 293.66, gain: 0.24, pan: 0.15 }, // D4 resolve
    { startSec: 11.1, durSec: 3.3, hz: 440.0, gain: 0.2, pan: -0.15 }, // A4 mournful violin
  ];

  for (const v of voices) {
    const sIdx = Math.round(v.startSec * sampleRate);
    const dSamples = Math.round(v.durSec * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / 0.38);
      const rel = Math.min(1, (v.durSec - t) / 0.45);
      const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.0 * t);
      const f = v.hz * vib;
      const sig =
        (sine(2 * Math.PI * f * t) * 0.56 +
          sine(2 * Math.PI * f * 2 * t) * 0.24 +
          sine(2 * Math.PI * f * 3 * t) * 0.12 +
          sine(2 * Math.PI * f * 4 * t) * 0.05) *
        att *
        rel *
        v.gain;
      addPannedSample(buf, sIdx + i, sig, v.pan);
    }
  }

  applyBiquad(buf, 'lowpass', 2400, 0.7);
  return softLimit(buf);
}
