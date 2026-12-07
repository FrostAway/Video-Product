import {
  addPannedSample,
  applyBiquad,
  createBuffer,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  type StereoBuffer,
} from '../dsp';

export const TRIUMPH_FANFARE_SPEC = {
  id: 'triumph_fanfare',
  durationSec: 3.8,
  seed: 1028,
} as const;

interface BrassNote {
  startSec: number;
  durSec: number;
  hz: number;
  gain: number;
  pan: number;
}

/**
 * Original short triumphant brass & strings fanfare cue (~3.8 s) in C major:
 * - Rising heroic fifth motif (G4 -> C5 -> E5 -> G5 peak chord)
 * - Ends with a crisp resolving cadence suitable for cutting cleanly into S03
 */
export function generateTriumphFanfare(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(TRIUMPH_FANFARE_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  const notes: BrassNote[] = [
    // Anticipation pickup (0.00 - 0.95s)
    { startSec: 0.0, durSec: 0.42, hz: 196.0, gain: 0.24, pan: -0.25 }, // G3
    { startSec: 0.0, durSec: 0.42, hz: 392.0, gain: 0.26, pan: 0.15 }, // G4
    { startSec: 0.4, durSec: 0.45, hz: 261.63, gain: 0.26, pan: -0.2 }, // C4
    { startSec: 0.4, durSec: 0.45, hz: 523.25, gain: 0.3, pan: 0.2 }, // C5
    // Peak championship chord at ~0.92s ("chiến thắng!")
    { startSec: 0.9, durSec: 1.9, hz: 130.81, gain: 0.32, pan: 0.0 }, // C3 bass
    { startSec: 0.9, durSec: 1.9, hz: 261.63, gain: 0.28, pan: -0.3 }, // C4
    { startSec: 0.9, durSec: 1.9, hz: 329.63, gain: 0.28, pan: 0.28 }, // E4
    { startSec: 0.9, durSec: 1.9, hz: 392.0, gain: 0.26, pan: -0.15 }, // G4
    { startSec: 0.9, durSec: 1.9, hz: 523.25, gain: 0.32, pan: 0.12 }, // C5
    { startSec: 0.95, durSec: 1.85, hz: 659.25, gain: 0.24, pan: 0.35 }, // E5
    { startSec: 1.0, durSec: 1.8, hz: 783.99, gain: 0.22, pan: -0.35 }, // G5 shimmer
    // Crisp button accent at 2.85s
    { startSec: 2.82, durSec: 0.65, hz: 130.81, gain: 0.34, pan: 0.0 },
    { startSec: 2.82, durSec: 0.65, hz: 261.63, gain: 0.26, pan: -0.22 },
    { startSec: 2.82, durSec: 0.65, hz: 392.0, gain: 0.24, pan: 0.22 },
    { startSec: 2.82, durSec: 0.65, hz: 523.25, gain: 0.3, pan: 0.0 },
  ];

  for (const n of notes) {
    const sIdx = Math.round(n.startSec * sampleRate);
    const dSamples = Math.round(n.durSec * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const attack = Math.min(1, t / 0.055);
      const release = Math.min(1, (n.durSec - t) / 0.18);
      const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t);
      const f = n.hz * vib;
      // Warm brass-like harmonic stack (1st, 2nd, 3rd, 4th harmonics with brightness swell)
      const bright = 0.55 + 0.45 * expDecay(t, 0.35);
      const sig =
        (sine(2 * Math.PI * f * t) * 0.55 +
          sine(2 * Math.PI * f * 2 * t) * 0.28 * bright +
          sine(2 * Math.PI * f * 3 * t) * 0.13 * bright +
          sine(2 * Math.PI * f * 4 * t) * 0.05 * bright) *
        attack *
        release *
        n.gain;
      addPannedSample(buf, sIdx + i, sig, n.pan);
    }
  }

  applyBiquad(buf, 'lowpass', 4200, 0.7);
  return softLimit(buf);
}
