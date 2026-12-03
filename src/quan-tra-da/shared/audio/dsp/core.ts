export const SAMPLE_RATE = 48_000;

export interface StereoBuffer {
  sampleRate: number;
  left: Float32Array;
  right: Float32Array;
}

/** Deterministic seeded PRNG (Mulberry32). */
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBuffer(
  durationSec: number,
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const len = Math.max(1, Math.round(durationSec * sampleRate));
  return {
    sampleRate,
    left: new Float32Array(len),
    right: new Float32Array(len),
  };
}

export function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

/** Equal-power pan (-1 = full left, 0 = center, +1 = full right). */
export function addPannedSample(
  buf: StereoBuffer,
  index: number,
  sample: number,
  pan: number = 0
): void {
  if (index < 0 || index >= buf.left.length) return;
  const p = Math.max(-1, Math.min(1, pan));
  const angle = ((p + 1) * Math.PI) / 4;
  buf.left[index] += sample * Math.cos(angle);
  buf.right[index] += sample * Math.sin(angle);
}

export function mixInto(
  dest: StereoBuffer,
  src: StereoBuffer,
  offsetSec: number = 0,
  gain: number = 1
): void {
  const offset = Math.round(offsetSec * dest.sampleRate);
  const len = src.left.length;
  for (let i = 0; i < len; i++) {
    const j = offset + i;
    if (j >= 0 && j < dest.left.length) {
      dest.left[j] += src.left[i] * gain;
      dest.right[j] += src.right[i] * gain;
    }
  }
}

/**
 * Soft limiter targeting ceiling (default -1 dBTP ≈ 0.89125) using smooth tanh knee
 * so peaks never hard-clip.
 */
export function softLimit(
  buf: StereoBuffer,
  ceilingLinear: number = dbToGain(-1)
): StereoBuffer {
  const threshold = ceilingLinear * 0.78;
  const headroom = ceilingLinear - threshold;

  const limitSample = (x: number): number => {
    const ax = Math.abs(x);
    if (ax <= threshold) return x;
    const over = (ax - threshold) / headroom;
    const compressed = threshold + headroom * Math.tanh(over);
    return Math.sign(x) * Math.min(ceilingLinear, compressed);
  };

  for (let i = 0; i < buf.left.length; i++) {
    buf.left[i] = limitSample(buf.left[i]);
    buf.right[i] = limitSample(buf.right[i]);
  }
  return buf;
}

/**
 * Makes a buffer loop seamlessly by generating `extraSec` extra tail and crossfading
 * the tail into the start of the buffer (returning exact `targetDurationSec` length).
 */
export function crossfadeLoop(
  src: StereoBuffer,
  targetDurationSec: number,
  crossfadeSec: number = 1.5
): StereoBuffer {
  const sr = src.sampleRate;
  const targetLen = Math.round(targetDurationSec * sr);
  const xfadeLen = Math.min(
    Math.round(crossfadeSec * sr),
    src.left.length - targetLen,
    Math.floor(targetLen * 0.4)
  );
  const out = createBuffer(targetDurationSec, sr);

  for (let i = 0; i < targetLen; i++) {
    out.left[i] = src.left[i] ?? 0;
    out.right[i] = src.right[i] ?? 0;
  }

  if (xfadeLen > 0) {
    for (let i = 0; i < xfadeLen; i++) {
      const t = i / xfadeLen;
      const fadeIn = Math.sin(t * Math.PI * 0.5);
      const fadeOut = Math.cos(t * Math.PI * 0.5);
      const tailIdx = targetLen + i;
      out.left[i] = out.left[i] * fadeIn + (src.left[tailIdx] ?? 0) * fadeOut;
      out.right[i] = out.right[i] * fadeIn + (src.right[tailIdx] ?? 0) * fadeOut;
    }
  }
  return out;
}
