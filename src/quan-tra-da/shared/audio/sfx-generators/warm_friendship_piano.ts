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

export const WARM_FRIENDSHIP_PIANO_SPEC = {
  id: 'warm_friendship_piano',
  durationSec: 24.5,
  seed: 1038,
} as const;

interface PianoNote {
  startSec: number;
  durSec: number;
  hz: number;
  gain: number;
  pan: number;
}

interface PadChord {
  startSec: number;
  durSec: number;
  freqs: readonly number[];
  gain: number;
}

/**
 * Original warm emotional piano & sustained strings cue (~22 s, F major) for Scene 3 ("True Friendship"):
 * - 0..7s (S06): Gentle piano arpeggios + soft warm pad (sincere reassurance)
 * - 7..13s (S06 climax -> S07): Rising hopeful harmony & emotional string swell
 * - 13..18s (S08 embrace): Full warm emotional climax
 * - 18..22s (S08 farewell): Warm sustained chord continuing smoothly across the S08->S09 boundary
 *   (no fade-out or cadence ending, so Scene 4 can cut it off abruptly).
 */
export function generateWarmFriendshipPiano(sampleRate: number = SAMPLE_RATE): StereoBuffer {
  const buf = createBuffer(WARM_FRIENDSHIP_PIANO_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  // F major progression: F -> C/E -> Dm -> Bb -> F -> C -> Bb -> C -> F (sustained)
  const chords: PadChord[] = [
    { startSec: 0.0, durSec: 2.8, freqs: [174.61, 220.0, 261.63], gain: 0.07 }, // F
    { startSec: 2.6, durSec: 2.8, freqs: [164.81, 261.63, 329.63], gain: 0.08 }, // C/E
    { startSec: 5.2, durSec: 2.8, freqs: [146.83, 220.0, 293.66, 349.23], gain: 0.1 }, // Dm7
    { startSec: 7.8, durSec: 2.8, freqs: [116.54, 233.08, 293.66, 349.23], gain: 0.13 }, // Bb
    { startSec: 10.4, durSec: 2.8, freqs: [174.61, 261.63, 349.23, 440.0], gain: 0.16 }, // F (S07 swell)
    { startSec: 13.0, durSec: 2.8, freqs: [130.81, 261.63, 329.63, 392.0, 523.25], gain: 0.19 }, // C (S08 peak)
    { startSec: 15.6, durSec: 2.8, freqs: [116.54, 233.08, 293.66, 466.16, 587.33], gain: 0.18 }, // Bbmaj9
    { startSec: 18.2, durSec: 6.3, freqs: [174.61, 261.63, 349.23, 440.0, 523.25], gain: 0.16 }, // F sustained
  ];

  // Warm piano arpeggio & melody notes across the 22s arc
  const pianoNotes: PianoNote[] = [];
  const arpeggios: readonly (readonly number[])[] = [
    [349.23, 440.0, 523.25, 440.0], // F4 A4 C5 A4
    [329.63, 392.0, 523.25, 392.0], // E4 G4 C5 G4
    [293.66, 349.23, 440.0, 523.25], // D4 F4 A4 C5
    [233.08, 293.66, 349.23, 466.16], // Bb3 D4 F4 Bb4
    [349.23, 440.0, 523.25, 698.46], // F4 A4 C5 F5
    [329.63, 392.0, 523.25, 659.25], // E4 G4 C5 E5
    [293.66, 349.23, 466.16, 587.33], // D4 F4 Bb4 D5
    [349.23, 440.0, 523.25, 698.46], // F4 A4 C5 F5
  ];

  for (let bar = 0; bar < arpeggios.length; bar++) {
    const barStart = bar * 2.6;
    const notes = arpeggios[bar];
    const barGain = 0.16 + 0.015 * Math.min(bar, 5);
    for (let step = 0; step < notes.length; step++) {
      const startSec = barStart + step * 0.65;
      if (startSec >= WARM_FRIENDSHIP_PIANO_SPEC.durationSec - 0.15) continue;
      pianoNotes.push({
        startSec,
        durSec: 1.9,
        hz: notes[step],
        gain: barGain,
        pan: (step - 1.5) * 0.14,
      });
    }
  }

  // Render sustained warm strings pad
  for (const ch of chords) {
    const sIdx = Math.round(ch.startSec * sampleRate);
    const dSamples = Math.round(ch.durSec * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / 0.48);
      // Keep the final chord sustained right to the end (no fade-out on last bar!)
      const isLast = ch === chords[chords.length - 1];
      const rel = isLast ? 1 : Math.min(1, (ch.durSec - t) / 0.55);
      const vib = 1 + 0.0045 * Math.sin(2 * Math.PI * 4.8 * t);
      let sumL = 0;
      let sumR = 0;
      for (let k = 0; k < ch.freqs.length; k++) {
        const f = ch.freqs[k] * vib;
        const v =
          (sine(2 * Math.PI * f * t) * 0.62 +
            sine(2 * Math.PI * f * 2 * t) * 0.22 +
            sine(2 * Math.PI * f * 3 * t) * 0.08) *
          (ch.gain / Math.sqrt(ch.freqs.length));
        const pan = k % 2 === 0 ? -0.22 : 0.22;
        sumL += v * (1 - Math.max(0, pan));
        sumR += v * (1 + Math.min(0, pan));
      }
      const env = att * rel;
      buf.left[sIdx + i] += sumL * env;
      buf.right[sIdx + i] += sumR * env;
    }
  }

  // Render warm felt-piano notes
  for (const n of pianoNotes) {
    const sIdx = Math.round(n.startSec * sampleRate);
    const dSamples = Math.round(n.durSec * sampleRate);
    for (let i = 0; i < dSamples && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const att = Math.min(1, t / 0.012);
      const decay = expDecay(t, 0.72);
      const sig =
        (sine(2 * Math.PI * n.hz * t) * 0.68 +
          sine(2 * Math.PI * n.hz * 2 * t) * 0.22 * expDecay(t, 0.35) +
          sine(2 * Math.PI * n.hz * 3 * t) * 0.08 * expDecay(t, 0.18)) *
        att *
        decay *
        n.gain;
      addPannedSample(buf, sIdx + i, sig, n.pan);
    }
  }

  applyBiquad(buf, 'lowpass', 3200, 0.7);
  return softLimit(buf);
}
