/**
 * EP09 SFX that the series library does not have, synthesized in code (deterministic, 48 kHz mono).
 * Usage (repo root): node src/quan-tra-da/episodes/ep09-cat-chuoi/audio/sfx/generate-sfx.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 48000;
const DIR = path.dirname(fileURLToPath(import.meta.url));
const TAU = Math.PI * 2;

const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

/** One-pole low-pass; `high` returns the complement. */
const filter = (hz, high = false) => {
  let y = 0;
  const a = 1 - Math.exp((-TAU * hz) / SR);
  return (x) => {
    y += a * (x - y);
    return high ? x - y : y;
  };
};

const decay = (t, tau) => (t < 0 ? 0 : Math.exp(-t / tau) * Math.min(1, t / 0.002));
const swell = (t, dur, edge = 0.1) => Math.max(0, Math.min(1, t / edge, (dur - t) / edge));

/** `make()` returns a per-sample function of time. */
const SOUNDS = {
  cricket_chirp: [0.35, () => (t) => Math.sin(TAU * 4600 * t) * (t % 0.06 < 0.035 ? 1 : 0) * swell(t, 0.24, 0.02) * 0.45],
  jump_land: [0.35, () => {
    const noise = rng(11);
    const low = filter(500);
    return (t) => Math.sin(TAU * (95 - 90 * t) * t) * decay(t, 0.07) * 0.9 + low(noise()) * decay(t, 0.05) * 1.2;
  }],
  table_tap: [0.16, () => {
    const noise = rng(12);
    return (t) => (Math.sin(TAU * 210 * t) * 0.7 + Math.sin(TAU * 560 * t) * 0.25) * decay(t, 0.028) + noise() * decay(t, 0.004) * 0.3;
  }],
  wind_gust: [1.4, () => {
    const noise = rng(13);
    let y = 0;
    return (t) => {
      const e = Math.sin(Math.PI * Math.min(1, t / 1.4)) ** 2;
      y += (1 - Math.exp((-TAU * (250 + 900 * e)) / SR)) * (noise() - y);
      return y * e * 1.8;
    };
  }],
  freeze_hit: [0.7, () => {
    const noise = rng(14);
    return (t) =>
      Math.sin(TAU * (60 + 40 * Math.exp(-t * 18)) * t) * decay(t, 0.18) * 0.9 +
      (Math.sin(TAU * 1180 * t) + Math.sin(TAU * 1770 * t)) * decay(t, 0.16) * 0.14 +
      noise() * decay(t, 0.012) * 0.5;
  }],
  tiny_puff: [0.3, () => {
    const noise = rng(15);
    const low = filter(2200);
    const high = filter(600, true);
    return (t) => high(low(noise())) * Math.sin(Math.PI * Math.min(1, t / 0.24)) ** 2 * 0.9;
  }],
  wind_whistle: [3.0, () => {
    const noise = rng(16);
    const low = filter(700);
    let phase = 0;
    return (t) => {
      const hz = 880 + 130 * Math.sin(TAU * 0.66 * t) + 20 * Math.sin(TAU * 6 * t);
      phase += (TAU * hz) / SR;
      return (Math.sin(phase) * 0.16 + low(noise()) * 0.55) * swell(t, 3, 0.35);
    };
  }],
  tension_drone: [6.0, () => (t) =>
    (Math.sin(TAU * 55 * t) + Math.sin(TAU * 55.5 * t) + Math.sin(TAU * 82.5 * t) * 0.5 + Math.sin(TAU * 110 * t) * 0.25) *
    swell(t, 6, 0.5) * 0.22],
  balloon_deflate: [1.3, () => {
    const noise = rng(17);
    const low = filter(3000);
    let phase = 0;
    return (t) => {
      const hz = 950 - 560 * (t / 1.3) + 90 * Math.sin(TAU * 17 * t);
      phase += (TAU * hz) / SR;
      return (Math.sin(phase) * 0.4 + Math.sin(phase * 2) * 0.12 + low(noise()) * 0.16) * swell(t, 1.3, 0.08) * (1 - t / 2);
    };
  }],
  crash_thud: [0.6, () => {
    const noise = rng(18);
    const low = filter(1400);
    return (t) =>
      Math.sin(TAU * (80 - 60 * t) * t) * decay(t, 0.12) * 0.9 +
      low(noise()) * decay(t, 0.09) * 0.8 +
      Math.sin(TAU * 640 * t) * decay(t - 0.06, 0.08) * 0.18;
  }],
  shutter_rattle_down: [0.38, () => {
    const noise = rng(19);
    const high = filter(900, true);
    return (t) => high(noise()) * (0.2 + 0.8 * (t % 0.042 < 0.016 ? 1 : 0)) * (0.35 + t * 1.6) * swell(t, 0.38, 0.02) * 0.7;
  }],
  shutter_slam: [0.8, () => {
    const noise = rng(20);
    return (t) =>
      Math.sin(TAU * 62 * t) * decay(t, 0.16) * 0.9 +
      noise() * decay(t, 0.05) * 0.7 +
      (Math.sin(TAU * 410 * t) + Math.sin(TAU * 655 * t) + Math.sin(TAU * 1030 * t)) * decay(t, 0.2) * 0.12;
  }],
  record_scratch: [0.45, () => {
    const noise = rng(22);
    const low = filter(3500);
    let phase = 0;
    return (t) => {
      // Needle dragged back and forth: the pitch swings down, up, down.
      const hz = 700 + 600 * Math.sin(TAU * 4.4 * t);
      phase += (TAU * hz) / SR;
      return (Math.sin(phase) * 0.35 + low(noise()) * 0.9) * Math.abs(Math.sin(TAU * 4.4 * t)) * swell(t, 0.45, 0.02);
    };
  }],
  sword_swish: [0.35, () => {
    const noise = rng(23);
    let y = 0;
    return (t) => {
      const e = Math.sin(Math.PI * Math.min(1, t / 0.3)) ** 3;
      y += (1 - Math.exp((-TAU * (1200 + 7000 * e)) / SR)) * (noise() - y);
      return y * e * 1.4 + Math.sin(TAU * 2900 * t) * decay(t - 0.16, 0.06) * 0.12;
    };
  }],
  sip: [0.45, () => {
    const noise = rng(24);
    const low = filter(4000);
    const high = filter(1500, true);
    return (t) => high(low(noise())) * (0.5 + 0.5 * Math.sin(TAU * 34 * t)) * swell(t, 0.36, 0.08) * 0.8;
  }],
  shoulder_pat: [0.18, () => {
    const noise = rng(25);
    const low = filter(700);
    return (t) => Math.sin(TAU * 130 * t) * decay(t, 0.03) * 0.5 + low(noise()) * decay(t, 0.025) * 1.5;
  }],
  tv_zoom_whoosh: [0.55, () => {
    const noise = rng(26);
    let y = 0;
    return (t) => {
      const e = Math.sin(Math.PI * Math.min(1, t / 0.55)) ** 2;
      y += (1 - Math.exp((-TAU * (3000 - 4500 * t)) / SR)) * (noise() - y);
      return y * e * 1.3;
    };
  }],
  leaf_fall: [0.9, () => {
    const noise = rng(27);
    const low = filter(5000);
    const high = filter(1800, true);
    return (t) => high(low(noise())) * Math.max(0, Math.sin(TAU * 3.5 * t)) ** 4 * swell(t, 0.9, 0.15) * 0.7;
  }],
  // One soft piano note (A3): decaying harmonics, higher ones fading faster; released before the next line.
  piano_note: [0.5, () => (t) =>
    [1, 2, 3, 4, 5].reduce((sum, h) => sum + (Math.sin(TAU * 220 * h * 1.0008 ** h * t) / h ** 1.6) * decay(t, 1.1 / h), 0) *
    Math.min(1, t / 0.008) * Math.min(1, (0.5 - t) / 0.15) * 0.5],
  // Comic "dun-dun": two low stabs, the second a step lower and longer.
  dun_dun: [0.75, () => (t) =>
    [[0, 147, 0.1], [0.2, 110, 0.28]].reduce((sum, [at, hz, fade]) => {
      const u = t - at;
      if (u < 0) return sum;
      const tone = [1, 2, 3, 5].reduce((a, h) => a + Math.sin(TAU * hz * h * u) / h, 0);
      return sum + tone * decay(u, fade) * Math.min(1, u / 0.006) * 0.4;
    }, 0)],
  title_boom: [1.1, () => {
    const noise = rng(21);
    const low = filter(300);
    return (t) => Math.sin(TAU * (48 + 45 * Math.exp(-t * 9)) * t) * decay(t, 0.38) + low(noise()) * decay(t, 0.2) * 1.4;
  }],
};

for (const [id, [dur, make]] of Object.entries(SOUNDS)) {
  const sample = make();
  const n = Math.round(dur * SR);
  const data = Buffer.alloc(44 + n * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + n * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    // Soft clip, then a 5 ms fade at the very end so nothing clicks.
    const v = Math.tanh(sample(i / SR)) * Math.min(1, (n - i) / (SR * 0.005));
    data.writeInt16LE(Math.round(v * 30000), 44 + i * 2);
  }
  fs.writeFileSync(path.join(DIR, `${id}.wav`), data);
  console.log(`  [sfx] ${id} ${dur}s`);
}
