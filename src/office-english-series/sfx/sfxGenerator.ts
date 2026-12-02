import type { OfficeSfxType } from '../types';

export const SFX_SAMPLE_RATE = 44100;

export type SfxSynthesizer = (sampleRate?: number) => Float32Array;

function clampSample(v: number): number {
  return Math.max(-1, Math.min(1, v));
}

function lowPass(
  samples: Float32Array,
  cutoffHz: number,
  sr: number = SFX_SAMPLE_RATE
): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sr;
  const alpha = dt / (rc + dt);
  const out = new Float32Array(samples.length);
  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    prev = prev + alpha * (samples[i]! - prev);
    out[i] = prev;
  }
  return out;
}

function highPass(
  samples: Float32Array,
  cutoffHz: number,
  sr: number = SFX_SAMPLE_RATE
): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sr;
  const alpha = rc / (rc + dt);
  const out = new Float32Array(samples.length);
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i]!;
    prevOut = alpha * (prevOut + x - prevIn);
    prevIn = x;
    out[i] = prevOut;
  }
  return out;
}

function normalizePeak(samples: Float32Array, targetPeak = 0.88): Float32Array {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]!);
    if (a > peak) peak = a;
  }
  if (peak <= 1e-6) return samples;
  const gain = targetPeak / peak;
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    out[i] = clampSample(samples[i]! * gain);
  }
  return out;
}

/** Deterministic PRNG for reproducible procedural noise textures. */
function createRng(seed = 1337): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/**
 * Encodes mono Float32Array [-1..1] samples into a 16-bit PCM RIFF WAV byte buffer.
 * Browser-safe (uses Uint8Array + DataView, no Node `Buffer` dependency).
 */
export function encodeWavPcm16(
  samples: Float32Array,
  sampleRate: number = SFX_SAMPLE_RATE
): Uint8Array {
  const numSamples = samples.length;
  const byteLength = 44 + numSamples * 2;
  const bytes = new Uint8Array(byteLength);
  const view = new DataView(bytes.buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const s = clampSample(samples[i]!);
    view.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }

  return bytes;
}

/** Urgent double-pulse digital office alarm / deadline alert (0.85s). */
export const synthAlarmPulse: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.85);
  const buf = new Float32Array(len);
  const pulses = [0.0, 0.22, 0.44];

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sample = 0;
    for (const pStart of pulses) {
      const dt = t - pStart;
      if (dt >= 0 && dt < 0.16) {
        const env = Math.min(1, dt / 0.008) * Math.min(1, (0.16 - dt) / 0.02);
        const f1 = Math.sin(2 * Math.PI * 880 * dt);
        const f2 = Math.sin(2 * Math.PI * 1320 * dt) * 0.35;
        sample += (f1 + f2) * env * 0.5;
      }
    }
    buf[i] = sample;
  }
  return normalizePeak(lowPass(buf, 3600, sr), 0.78);
};

/** Crisp two-tone office chat / Slack notification ping (0.45s). */
export const synthSlackPing: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.45);
  const buf = new Float32Array(len);

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    // Note 1: G5 (783.99 Hz)
    const env1 = Math.min(1, t / 0.004) * Math.exp(-t * 22);
    const tone1 = Math.sin(2 * Math.PI * 783.99 * t) * env1 * 0.6;

    // Note 2: C6 (1046.5 Hz) starting at 0.075s
    let tone2 = 0;
    if (t >= 0.075) {
      const dt = t - 0.075;
      const env2 = Math.min(1, dt / 0.004) * Math.exp(-dt * 14);
      tone2 =
        (Math.sin(2 * Math.PI * 1046.5 * dt) +
          Math.sin(2 * Math.PI * 2093.0 * dt) * 0.18) *
        env2 *
        0.7;
    }
    buf[i] = tone1 + tone2;
  }
  return normalizePeak(lowPass(buf, 5200, sr), 0.85);
};

/** Classic comedy vinyl record-scratch stop (0.55s). */
export const synthRecordScratch: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.55);
  const buf = new Float32Array(len);
  const rng = createRng(90210);
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const progress = t / 0.55;
    // Rapid pitch drop + brief reverse zip at the end
    const freq =
      progress < 0.65
        ? 520 * Math.pow(1 - progress / 0.65, 1.4) + 75
        : 90 + Math.sin((progress - 0.65) * 40) * 140;
    phase += (2 * Math.PI * freq) / sr;
    const saw = (2 * (phase / (2 * Math.PI) - Math.floor(phase / (2 * Math.PI) + 0.5)));
    const grit = rng() * 0.25;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 4.5);
    buf[i] = (saw * 0.75 + grit) * env;
  }
  return normalizePeak(lowPass(buf, 2800, sr), 0.85);
};

/** Punchy sub-bass comedy/dramatic boom impact (0.9s). */
export const synthBoomImpact: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.9);
  const buf = new Float32Array(len);
  const rng = createRng(4242);
  let phase = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const freq = 140 * Math.exp(-t * 10) + 38;
    phase += (2 * Math.PI * freq) / sr;
    const sub = Math.sin(phase) * Math.exp(-t * 4.2);
    const crack = rng() * Math.exp(-t * 45) * 0.65;
    buf[i] = sub * 0.85 + crack;
  }
  return normalizePeak(lowPass(buf, 1800, sr), 0.92);
};

/** Bright ascending shimmer ding for idiom "aha!" reveals (0.95s). */
export const synthSparkleDing: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.95);
  const buf = new Float32Array(len);
  const notes = [1046.5, 1318.51, 1567.98, 2093.0];

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (let n = 0; n < notes.length; n++) {
      const dt = t - n * 0.045;
      if (dt >= 0) {
        const env = Math.min(1, dt / 0.005) * Math.exp(-dt * 5.8);
        sum += Math.sin(2 * Math.PI * notes[n]! * dt) * env * 0.35;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(buf, 0.85);
};

/** Awkward-silence rhythmic night cricket chirps (2.2s). */
export const synthCricketsLoop: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 2.2);
  const buf = new Float32Array(len);
  const chirpStarts = [0.1, 0.24, 0.38, 1.15, 1.29, 1.43];

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const cStart of chirpStarts) {
      const dt = t - cStart;
      if (dt >= 0 && dt < 0.09) {
        const pulseMod = Math.pow(Math.sin(Math.PI * (dt / 0.09) * 3), 2);
        const carrier = Math.sin(2 * Math.PI * 4150 * dt);
        const env = Math.min(1, dt / 0.008) * Math.min(1, (0.09 - dt) / 0.015);
        sum += carrier * pulseMod * env * 0.55;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(highPass(buf, 2400, sr), 0.72);
};

/** Snappy filtered-noise whoosh for scene/card transitions (0.45s). */
export const synthWhooshTransition: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.45);
  const raw = new Float32Array(len);
  const rng = createRng(777);

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const norm = t / 0.45;
    // Bell-shaped air envelope peaking slightly before midpoint
    const env = Math.pow(Math.sin(Math.PI * Math.pow(norm, 0.75)), 1.6);
    const tonalAir = Math.sin(2 * Math.PI * (180 + norm * 320) * t) * 0.2;
    raw[i] = (rng() * 0.85 + tonalAir) * env;
  }
  return normalizePeak(lowPass(highPass(raw, 220, sr), 2600, sr), 0.82);
};

/** Rapid furious mechanical keyboard typing burst (2.1s). */
export const synthKeyboardSmash: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 2.1);
  const buf = new Float32Array(len);
  const rng = createRng(55123);

  // Rapid irregular keystroke timestamps ~16-20 keys/sec
  let cursor = 0.02;
  while (cursor < 1.98) {
    const startIdx = Math.floor(cursor * sr);
    const keyDur = Math.floor(0.032 * sr);
    const pitch = 1400 + ((rng() + 1) * 0.5) * 900;
    const thock = 190 + ((rng() + 1) * 0.5) * 70;
    for (let j = 0; j < keyDur; j++) {
      if (startIdx + j >= len) break;
      const dt = j / sr;
      const click = rng() * Math.exp(-dt * 240) * 0.7;
      const switchTone = Math.sin(2 * Math.PI * pitch * dt) * Math.exp(-dt * 180) * 0.35;
      const bodyThock = Math.sin(2 * Math.PI * thock * dt) * Math.exp(-dt * 95) * 0.45;
      buf[startIdx + j] += click + switchTone + bodyThock;
    }
    cursor += 0.042 + ((rng() + 1) * 0.5) * 0.028;
  }

  // Final aggressive Enter-key slam at 1.98s
  const enterIdx = Math.floor(1.98 * sr);
  for (let j = 0; j < Math.floor(0.09 * sr); j++) {
    if (enterIdx + j >= len) break;
    const dt = j / sr;
    buf[enterIdx + j] +=
      (Math.sin(2 * Math.PI * 140 * dt) * 0.8 + rng() * 0.5) * Math.exp(-dt * 45);
  }

  return normalizePeak(lowPass(buf, 4800, sr), 0.88);
};

/** Short 1.2s triumphant synth chord/sting for victory reveals. */
export const synthVictoryFanfare: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.2);
  const buf = new Float32Array(len);
  // Bright brassy C5 -> E5 -> G5 -> C6 arpeggiated power chord
  const hits = [
    { start: 0.0, freq: 523.25 },
    { start: 0.08, freq: 659.25 },
    { start: 0.16, freq: 783.99 },
    { start: 0.24, freq: 1046.5 },
  ];

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const h of hits) {
      const dt = t - h.start;
      if (dt >= 0) {
        const env = Math.min(1, dt / 0.012) * Math.exp(-dt * 2.4);
        const f1 = Math.sin(2 * Math.PI * h.freq * dt);
        const f2 = Math.sin(2 * Math.PI * h.freq * 2 * dt) * 0.35;
        const f3 = Math.sin(2 * Math.PI * h.freq * 3 * dt) * 0.15;
        sum += (f1 + f2 + f3) * env * 0.32;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(lowPass(buf, 5500, sr), 0.88);
};

/** Soft espresso steam-wand hiss (0.9s). */
export const synthCoffeeHiss: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.9);
  const buf = new Float32Array(len);
  const rng = createRng(101);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.08) * Math.min(1, (0.9 - t) / 0.25);
    buf[i] = rng() * env * 0.55;
  }
  return normalizePeak(highPass(lowPass(buf, 7500, sr), 1800, sr), 0.65);
};

/** Espresso brew hum + liquid pour (1.8s). */
export const synthCoffeeMachineBrew: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.8);
  const buf = new Float32Array(len);
  const rng = createRng(202);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.12) * Math.min(1, (1.8 - t) / 0.25);
    const pump = (Math.sin(2 * Math.PI * 110 * t) * 0.4 + Math.sin(2 * Math.PI * 220 * t) * 0.18);
    const pour = t > 0.25 ? rng() * (0.25 + 0.15 * Math.sin(t * 18)) : 0;
    buf[i] = (pump * 0.55 + pour) * env;
  }
  return normalizePeak(lowPass(buf, 3200, sr), 0.72);
};

/** Slow dragging zombie footsteps (1.1s). */
export const synthZombieFootsteps: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.1);
  const buf = new Float32Array(len);
  const rng = createRng(303);
  const steps = [0.05, 0.58];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const s of steps) {
      const dt = t - s;
      if (dt >= 0 && dt < 0.28) {
        const thud = Math.sin(2 * Math.PI * 82 * dt) * Math.exp(-dt * 24) * 0.6;
        const drag = rng() * Math.sin((dt / 0.28) * Math.PI) * 0.35;
        sum += thud + drag;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(lowPass(buf, 1600, sr), 0.78);
};

/** Tactile espresso button press (0.15s). */
export const synthButtonClick: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.15);
  const buf = new Float32Array(len);
  const rng = createRng(404);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const click = (Math.sin(2 * Math.PI * 1650 * t) * 0.6 + rng() * 0.5) * Math.exp(-t * 95);
    buf[i] = click;
  }
  return normalizePeak(buf, 0.82);
};

/** Clean UI pop chime for VocabPopCard (0.4s). */
export const synthPopDing: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.4);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const pop = Math.sin(2 * Math.PI * (340 + t * 1800) * Math.min(t, 0.04)) * Math.exp(-t * 45) * 0.5;
    const ding = Math.sin(2 * Math.PI * 1318.51 * t) * Math.min(1, t / 0.005) * Math.exp(-t * 10) * 0.7;
    buf[i] = pop + ding;
  }
  return normalizePeak(buf, 0.82);
};

/** Crisp dress-shoe office footsteps (1.1s). */
export const synthHeavyFootsteps: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.1);
  const buf = new Float32Array(len);
  const rng = createRng(505);
  const steps = [0.02, 0.28, 0.54, 0.8];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const s of steps) {
      const dt = t - s;
      if (dt >= 0 && dt < 0.09) {
        const heel = Math.sin(2 * Math.PI * 155 * dt) * Math.exp(-dt * 42) * 0.75;
        const tap = rng() * Math.exp(-dt * 95) * 0.55;
        sum += heel + tap;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(lowPass(buf, 3200, sr), 0.85);
};

/** Short red-alert radar ping (0.6s). */
export const synthRadarAlert: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.6);
  const buf = new Float32Array(len);
  const pings = [0.0, 0.22];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const p of pings) {
      const dt = t - p;
      if (dt >= 0 && dt < 0.18) {
        const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 16);
        sum += Math.sin(2 * Math.PI * 1480 * dt) * env * 0.7;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(buf, 0.84);
};

/** Crisp mechanical toggle "CLACK!" (0.18s). */
export const synthSwitchClick: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.18);
  const buf = new Float32Array(len);
  const rng = createRng(606);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const clack = (Math.sin(2 * Math.PI * 980 * t) * 0.65 + rng() * 0.7) * Math.exp(-t * 65);
    buf[i] = clack;
  }
  return normalizePeak(lowPass(buf, 4800, sr), 0.88);
};

/** Calm, subtle coffee sip (0.55s). */
export const synthCoffeeSip: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.55);
  const buf = new Float32Array(len);
  const rng = createRng(707);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.sin(Math.PI * Math.min(1, t / 0.55));
    const slurp = rng() * (0.4 + 0.3 * Math.sin(t * 28));
    buf[i] = slurp * env;
  }
  return normalizePeak(highPass(lowPass(buf, 2800, sr), 600, sr), 0.58);
};

/** Brief 0.4s deadpan cricket chirp (0.4s). */
export const synthCricketsShort: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.4);
  const buf = new Float32Array(len);
  const chirpStarts = [0.04, 0.19];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (const cStart of chirpStarts) {
      const dt = t - cStart;
      if (dt >= 0 && dt < 0.09) {
        const pulseMod = Math.pow(Math.sin(Math.PI * (dt / 0.09) * 3), 2);
        const carrier = Math.sin(2 * Math.PI * 4150 * dt);
        const env = Math.min(1, dt / 0.008) * Math.min(1, (0.09 - dt) / 0.015);
        sum += carrier * pulseMod * env * 0.55;
      }
    }
    buf[i] = sum;
  }
  return normalizePeak(highPass(buf, 2400, sr), 0.72);
};

/** Crisp UI card flip (0.24s). */
export const synthCardFlip: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.24);
  const buf = new Float32Array(len);
  const rng = createRng(808);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const swish = rng() * Math.sin(Math.PI * (t / 0.24)) * 0.5;
    const snap = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 36) * 0.45;
    buf[i] = swish + snap;
  }
  return normalizePeak(lowPass(highPass(buf, 300, sr), 4200, sr), 0.78);
};

/** Crisp, bright corporate email notification chime (0.42s). */
export const synthEmailPing: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.42);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env1 = Math.min(1, t / 0.004) * Math.exp(-t * 16);
    const n1 = Math.sin(2 * Math.PI * 1174.66 * t) * env1 * 0.55; // D6
    let n2 = 0;
    if (t >= 0.065) {
      const dt = t - 0.065;
      const env2 = Math.min(1, dt / 0.004) * Math.exp(-dt * 12);
      n2 = Math.sin(2 * Math.PI * 1567.98 * dt) * env2 * 0.7; // G6
    }
    buf[i] = n1 + n2;
  }
  return normalizePeak(lowPass(buf, 5500, sr), 0.85);
};

/** Snappy upward air-swoosh for hitting Send (0.38s). */
export const synthWhooshSend: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.38);
  const buf = new Float32Array(len);
  const rng = createRng(909);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const norm = t / 0.38;
    const env = Math.pow(Math.sin(Math.PI * Math.pow(norm, 0.65)), 1.4);
    const sweep = Math.sin(2 * Math.PI * (240 + norm * 620) * t) * 0.25;
    buf[i] = (rng() * 0.8 + sweep) * env;
  }
  return normalizePeak(lowPass(highPass(buf, 280, sr), 3400, sr), 0.84);
};

/** Deep, ominous low-end email chime with subtle gong resonance (1.4s). */
export const synthBossEmailGong: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.4);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.012) * Math.exp(-t * 2.1);
    const f1 = Math.sin(2 * Math.PI * 110 * t) * 0.65;
    const f2 = Math.sin(2 * Math.PI * 164.81 * t) * 0.35;
    const f3 = Math.sin(2 * Math.PI * 220 * t) * 0.22;
    const chime = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 6.5) * 0.28;
    buf[i] = (f1 + f2 + f3) * env + chime;
  }
  return normalizePeak(lowPass(buf, 2600, sr), 0.9);
};

export const synthClockTickSlow: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 2.4);
  const buf = new Float32Array(len);
  const rng = createRng(401);
  const tickTimes = [0.05, 0.85, 1.65];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let v = 0;
    for (let k = 0; k < tickTimes.length; k++) {
      const dt = t - tickTimes[k]!;
      if (dt >= 0 && dt < 0.08) {
        const freq = k % 2 === 0 ? 1850 : 1420;
        const env = Math.exp(-dt * 95);
        v += (Math.sin(2 * Math.PI * freq * dt) * 0.7 + rng() * 0.35) * env;
      }
    }
    buf[i] = v;
  }
  return normalizePeak(highPass(buf, 400, sr), 0.75);
};

export const synthRadarBeep: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 1.1);
  const buf = new Float32Array(len);
  const pings = [0.02, 0.34, 0.66];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let v = 0;
    for (const p of pings) {
      const dt = t - p;
      if (dt >= 0 && dt < 0.28) {
        const env = Math.min(1, dt / 0.006) * Math.exp(-dt * 14);
        v +=
          (Math.sin(2 * Math.PI * 1320 * dt) * 0.75 +
            Math.sin(2 * Math.PI * 2640 * dt) * 0.25) *
          env;
      }
    }
    buf[i] = v;
  }
  return normalizePeak(buf, 0.85);
};

export const synthPowerUpCharge: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.75);
  const buf = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / 0.75;
    const freq = 180 + Math.pow(p, 1.8) * 1140;
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.min(1, t / 0.04) * Math.min(1, (0.75 - t) / 0.08);
    buf[i] =
      (Math.sin(phase) * 0.65 +
        Math.sin(phase * 2) * 0.25 +
        Math.sin(phase * 3) * 0.1) *
      env;
  }
  return normalizePeak(buf, 0.88);
};

export const synthCartoonSprintWhoosh: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.65);
  const buf = new Float32Array(len);
  const rng = createRng(404);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / 0.65;
    const freq = 980 * Math.exp(-p * 2.2) + 220;
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.sin(p * Math.PI);
    buf[i] = (Math.sin(phase) * 0.45 + rng() * 0.55) * env;
  }
  return normalizePeak(lowPass(buf, 3400, sr), 0.88);
};

export const synthSkidStop: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.45);
  const buf = new Float32Array(len);
  const rng = createRng(405);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / 0.45;
    const freq = 2100 - p * 950 + Math.sin(t * 90) * 120;
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.min(1, t / 0.015) * Math.exp(-p * 4.5);
    buf[i] = (Math.sin(phase) * 0.65 + rng() * 0.3) * env;
  }
  return normalizePeak(highPass(buf, 650, sr), 0.82);
};

export const synthSlurpDrink: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.6);
  const buf = new Float32Array(len);
  const rng = createRng(406);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / 0.6;
    const flutter = 0.5 + 0.5 * Math.sin(t * 68);
    const freq = 320 + p * 780 + Math.sin(t * 55) * 140;
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.min(1, t / 0.03) * Math.min(1, (0.6 - t) / 0.06);
    buf[i] = (Math.sin(phase) * 0.45 + rng() * 0.55 * flutter) * env;
  }
  return normalizePeak(lowPass(buf, 2800, sr), 0.85);
};

export const synthPowerDownFail: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const len = Math.floor(sr * 0.85);
  const buf = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / 0.85;
    const freq = 620 * Math.pow(0.14, p);
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.min(1, t / 0.02) * Math.exp(-p * 2.4);
    buf[i] = (Math.sin(phase) * 0.7 + Math.sin(phase * 0.5) * 0.3) * env;
  }
  return normalizePeak(lowPass(buf, 2200, sr), 0.88);
};

/** Rapid sped-up mechanical wall clock ticking (1.2s). */
export const synthClockFastTick: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const duration = 1.2;
  const len = Math.floor(sr * duration);
  const buf = new Float32Array(len);
  const rng = createRng(601);
  const interval = 0.085;
  for (let tick = 0; tick * interval < duration - 0.04; tick++) {
    const startSec = tick * interval;
    const isTock = tick % 2 === 1;
    const baseFreq = isTock ? 1450 : 1850;
    const startIdx = Math.floor(startSec * sr);
    const tickLen = Math.floor(0.032 * sr);
    for (let j = 0; j < tickLen && startIdx + j < len; j++) {
      const lt = j / sr;
      const env = Math.exp(-lt * 165);
      const click =
        Math.sin(2 * Math.PI * baseFreq * lt) * 0.65 +
        Math.sin(2 * Math.PI * baseFreq * 1.9 * lt) * 0.25 +
        rng() * 0.22;
      buf[startIdx + j] += click * env;
    }
  }
  return normalizePeak(highPass(buf, 420, sr), 0.85);
};

/** Crisp short time-rewind tape swoosh (~0.6s). */
export const synthRewindWhoosh: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const duration = 0.6;
  const len = Math.floor(sr * duration);
  const buf = new Float32Array(len);
  const rng = createRng(602);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const p = t / duration;
    const freq = 320 + 1850 * Math.pow(p, 1.4);
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.sin(Math.PI * p) * (0.45 + 0.55 * p);
    const flutter = 0.7 + 0.3 * Math.sin(2 * Math.PI * 38 * t);
    buf[i] =
      (Math.sin(phase) * 0.45 + Math.sin(phase * 1.5) * 0.2 + rng() * 0.35) *
      env *
      flutter;
  }
  return normalizePeak(lowPass(buf, 5200, sr), 0.86);
};

/** Light rapid ballpoint pen scratching on paper (0.75s). */
export const synthPenScribble: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const duration = 0.75;
  const len = Math.floor(sr * duration);
  const buf = new Float32Array(len);
  const rng = createRng(603);
  const strokes = [0.02, 0.14, 0.25, 0.39, 0.51, 0.62];
  for (const s of strokes) {
    const startIdx = Math.floor(s * sr);
    const strokeLen = Math.floor(0.085 * sr);
    for (let j = 0; j < strokeLen && startIdx + j < len; j++) {
      const lt = j / sr;
      const p = lt / 0.085;
      const env = Math.sin(Math.PI * p) * Math.exp(-lt * 10);
      const scratch =
        rng() * 0.65 +
        Math.sin(2 * Math.PI * (2600 + p * 900) * lt) * 0.25;
      buf[startIdx + j] += scratch * env;
    }
  }
  return normalizePeak(highPass(lowPass(buf, 5800, sr), 1100, sr), 0.8);
};

/** Crisp snappy double-laptop lid slam shut (0.55s). */
export const synthLaptopSlamClose: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const duration = 0.55;
  const len = Math.floor(sr * duration);
  const buf = new Float32Array(len);
  const rng = createRng(604);
  const slams = [0.02, 0.16];
  for (const s of slams) {
    const startIdx = Math.floor(s * sr);
    const slamLen = Math.floor(0.2 * sr);
    for (let j = 0; j < slamLen && startIdx + j < len; j++) {
      const lt = j / sr;
      const body =
        Math.sin(2 * Math.PI * (165 * Math.exp(-lt * 18) + 65) * lt) *
        Math.exp(-lt * 22);
      const plasticClack =
        (Math.sin(2 * Math.PI * 1120 * lt) * 0.45 + rng() * 0.55) *
        Math.exp(-lt * 85);
      buf[startIdx + j] += body * 0.75 + plasticClack * 0.65;
    }
  }
  return normalizePeak(lowPass(buf, 4500, sr), 0.9);
};

/** Heavy comedic dull wooden thud when Leo's forehead hits the table (0.55s). */
export const synthDeskThud: SfxSynthesizer = (sr = SFX_SAMPLE_RATE) => {
  const duration = 0.55;
  const len = Math.floor(sr * duration);
  const buf = new Float32Array(len);
  const rng = createRng(605);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const pitch = 135 * Math.exp(-t * 16) + 52;
    const thud = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t * 12);
    const woodKnock =
      Math.sin(2 * Math.PI * 240 * t) * Math.exp(-t * 28) * 0.45;
    const transient = rng() * Math.exp(-t * 95) * 0.35;
    buf[i] = thud * 0.9 + woodKnock + transient;
  }
  return normalizePeak(lowPass(buf, 950, sr), 0.92);
};

export const STARTER_SFX_GENERATORS: Record<OfficeSfxType, SfxSynthesizer> = {
  alarm_pulse: synthAlarmPulse,
  slack_ping: synthSlackPing,
  record_scratch: synthRecordScratch,
  boom_impact: synthBoomImpact,
  keyboard_smash: synthKeyboardSmash,
  sparkle_ding: synthSparkleDing,
  victory_fanfare: synthVictoryFanfare,
  crickets_loop: synthCricketsLoop,
  whoosh_transition: synthWhooshTransition,
  coffee_hiss: synthCoffeeHiss,
  coffee_machine_brew: synthCoffeeMachineBrew,
  zombie_footsteps: synthZombieFootsteps,
  button_click: synthButtonClick,
  pop_ding: synthPopDing,
  heavy_footsteps: synthHeavyFootsteps,
  radar_alert: synthRadarAlert,
  switch_click: synthSwitchClick,
  coffee_sip: synthCoffeeSip,
  crickets_short: synthCricketsShort,
  card_flip: synthCardFlip,
  email_ping: synthEmailPing,
  whoosh_send: synthWhooshSend,
  boss_email_gong: synthBossEmailGong,
  clock_tick_slow: synthClockTickSlow,
  radar_beep: synthRadarBeep,
  power_up_charge: synthPowerUpCharge,
  cartoon_sprint_whoosh: synthCartoonSprintWhoosh,
  skid_stop: synthSkidStop,
  slurp_drink: synthSlurpDrink,
  power_down_fail: synthPowerDownFail,
  clock_fast_tick: synthClockFastTick,
  rewind_whoosh: synthRewindWhoosh,
  pen_scribble: synthPenScribble,
  laptop_slam_close: synthLaptopSlamClose,
  desk_thud: synthDeskThud,
};

/**
 * Returns the relative `public/` path for an Office English SFX asset,
 * ready to pass to Remotion's `staticFile(getSfxStaticPath(type))`.
 */
export function getSfxStaticPath(type: OfficeSfxType | (string & {})): string {
  return `office-english/sfx/${type}.wav`;
}

/**
 * Synthesizes a starter or custom SFX into a 16-bit PCM WAV `Uint8Array`.
 */
export function generateSfxWavBytes(
  type: OfficeSfxType | (string & {}),
  customSynthesizer?: SfxSynthesizer,
  sampleRate: number = SFX_SAMPLE_RATE
): Uint8Array {
  const synth =
    customSynthesizer ??
    STARTER_SFX_GENERATORS[type as OfficeSfxType];

  if (!synth) {
    throw new Error(
      `Unknown SFX type "${type}". Provide a customSynthesizer or use one of: ${Object.keys(
        STARTER_SFX_GENERATORS
      ).join(', ')}`
    );
  }

  const samples = synth(sampleRate);
  return encodeWavPcm16(samples, sampleRate);
}
