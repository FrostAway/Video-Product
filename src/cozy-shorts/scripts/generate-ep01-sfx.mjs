import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(
  process.cwd(),
  'public/cozy-shorts/audio/ep01/sfx'
);

fs.mkdirSync(OUT_DIR, { recursive: true });

function lowPass(samples, cutoffHz, sr = SAMPLE_RATE) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sr;
  const alpha = dt / (rc + dt);
  const out = new Float32Array(samples.length);
  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    prev = prev + alpha * (samples[i] - prev);
    out[i] = prev;
  }
  return out;
}

function writeWav(filename, samples, sr = SAMPLE_RATE) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sr, 24);
  buffer.writeUInt32LE(sr * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  const dest = path.join(OUT_DIR, filename);
  fs.writeFileSync(dest, buffer);
  console.log(`Generated ${dest} (${(numSamples / sr).toFixed(2)}s)`);
}

function makeDoorClose() {
  const len = Math.floor(SAMPLE_RATE * 0.9);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    // Latch click around t=0.08s
    let latch = 0;
    if (t >= 0.08) {
      const dt = t - 0.08;
      latch = Math.sin(2 * Math.PI * 380 * dt) * Math.exp(-dt * 75) * 0.35;
    }
    // Soft muted wooden thud around t=0.18s
    let thud = 0;
    if (t >= 0.18) {
      const dt = t - 0.18;
      const freq = 82 - 34 * Math.min(1, dt * 8);
      thud = Math.sin(2 * Math.PI * freq * dt) * Math.exp(-dt * 14) * 0.65;
    }
    buf[i] = latch + thud;
  }
  writeWav('door-close.wav', lowPass(buf, 620));
}

function makeClockTick() {
  const len = Math.floor(SAMPLE_RATE * 5.0);
  const buf = new Float32Array(len);
  for (let sec = 0; sec < 5; sec++) {
    const startIdx = Math.floor(sec * SAMPLE_RATE);
    const freq = sec % 2 === 0 ? 640 : 520;
    for (let j = 0; j < Math.floor(SAMPLE_RATE * 0.08); j++) {
      if (startIdx + j >= len) break;
      const dt = j / SAMPLE_RATE;
      buf[startIdx + j] +=
        Math.sin(2 * Math.PI * freq * dt) * Math.exp(-dt * 95) * 0.35;
    }
  }
  writeWav('clock-tick.wav', lowPass(buf, 900));
}

function makeTinyNudge() {
  const len = Math.floor(SAMPLE_RATE * 0.4);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const pitch = 330 + 160 * Math.min(1, t * 12);
    const boop = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t * 18) * 0.5;
    const clink =
      Math.sin(2 * Math.PI * 910 * t) * Math.exp(-t * 32) * 0.18;
    buf[i] = boop + clink;
  }
  writeWav('tiny-nudge.wav', lowPass(buf, 1400));
}

function makeLampClick() {
  const len = Math.floor(SAMPLE_RATE * 0.3);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const c1 = Math.sin(2 * Math.PI * 1080 * t) * Math.exp(-t * 140) * 0.45;
    let c2 = 0;
    if (t >= 0.025) {
      const dt = t - 0.025;
      c2 = Math.sin(2 * Math.PI * 820 * dt) * Math.exp(-dt * 120) * 0.55;
    }
    buf[i] = c1 + c2;
  }
  writeWav('lamp-click.wav', lowPass(buf, 1800));
}

function makeMugPlace() {
  const len = Math.floor(SAMPLE_RATE * 0.5);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const wood =
      Math.sin(2 * Math.PI * (105 - 35 * Math.min(1, t * 10)) * t) *
      Math.exp(-t * 22) *
      0.55;
    const ceramic =
      Math.sin(2 * Math.PI * 760 * t) * Math.exp(-t * 36) * 0.22;
    buf[i] = wood + ceramic;
  }
  writeWav('mug-place.wav', lowPass(buf, 1150));
}

function makeWarmChime() {
  const len = Math.floor(SAMPLE_RATE * 2.5);
  const buf = new Float32Array(len);
  // Cmaj7 soft Rhodes/music-box chord
  const notes = [523.25, 659.25, 783.99, 987.77];
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.06);
    const decay = Math.exp(-t * 1.6);
    let sum = 0;
    for (let n = 0; n < notes.length; n++) {
      const noteDelay = n * 0.035;
      if (t >= noteDelay) {
        const dt = t - noteDelay;
        sum += Math.sin(2 * Math.PI * notes[n] * dt) * 0.16;
      }
    }
    buf[i] = sum * attack * decay;
  }
  writeWav('warm-chime.wav', lowPass(buf, 2000));
}

function makeCozyAmbientBed() {
  const duration = 36.0;
  const len = Math.floor(SAMPLE_RATE * duration);
  const buf = new Float32Array(len);
  // Warm Fmaj7 -> Cmaj7 harmonic pad + ultra-soft room tone
  const chordA = [174.61, 220.0, 261.63, 329.63];
  const chordB = [130.81, 196.0, 246.94, 329.63];

  let noiseState = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const blend = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 12.0);
    let pad = 0;
    for (let k = 0; k < 4; k++) {
      const f = chordA[k] * (1 - blend) + chordB[k] * blend;
      pad += Math.sin(2 * Math.PI * f * t) * 0.045;
    }
    // Soft deterministic room noise
    const pseudo = Math.sin(i * 12.9898) * 43758.5453;
    const white = (pseudo - Math.floor(pseudo)) * 2 - 1;
    noiseState = noiseState * 0.97 + white * 0.03;

    const fadeIn = Math.min(1, t / 1.5);
    const fadeOut = Math.min(1, (duration - t) / 1.5);
    buf[i] = (pad + noiseState * 0.06) * fadeIn * fadeOut;
  }
  writeWav('cozy-ambient-bed.wav', lowPass(buf, 520));
}

makeDoorClose();
makeClockTick();
makeTinyNudge();
makeLampClick();
makeMugPlace();
makeWarmChime();
makeCozyAmbientBed();
