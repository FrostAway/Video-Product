import type { StereoBuffer } from './core';

export type BiquadType = 'lowpass' | 'highpass' | 'bandpass';

export interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/** RBJ Audio EQ Cookbook biquad coefficient calculator. */
export function computeBiquadCoeffs(
  type: BiquadType,
  freqHz: number,
  q: number,
  sampleRate: number
): BiquadCoeffs {
  const f = Math.max(15, Math.min(sampleRate * 0.45, freqHz));
  const w0 = (2 * Math.PI * f) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = sinW0 / (2 * Math.max(0.1, q));

  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  const a0 = 1 + alpha;
  const a1 = -2 * cosW0;
  const a2 = 1 - alpha;

  if (type === 'lowpass') {
    b0 = (1 - cosW0) / 2;
    b1 = 1 - cosW0;
    b2 = (1 - cosW0) / 2;
  } else if (type === 'highpass') {
    b0 = (1 + cosW0) / 2;
    b1 = -(1 + cosW0);
    b2 = (1 + cosW0) / 2;
  } else {
    // bandpass (constant skirt gain / peak = Q)
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
  }

  return {
    b0: b0 / a0,
    b1: b1 / a0,
    b2: b2 / a0,
    a1: a1 / a0,
    a2: a2 / a0,
  };
}

/** Applies a fixed biquad filter in-place to a single channel. */
export function filterChannel(
  data: Float32Array,
  type: BiquadType,
  freqHz: number,
  q: number,
  sampleRate: number
): void {
  const c = computeBiquadCoeffs(type, freqHz, q, sampleRate);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x0 = data[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    data[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
}

export function applyBiquad(
  buf: StereoBuffer,
  type: BiquadType,
  freqHz: number,
  q: number = 0.707
): StereoBuffer {
  filterChannel(buf.left, type, freqHz, q, buf.sampleRate);
  filterChannel(buf.right, type, freqHz, q, buf.sampleRate);
  return buf;
}

/**
 * Simple stereo Schroeder reverb (4 parallel feedback comb filters + 2 allpass diffusers).
 */
export function applyReverb(
  buf: StereoBuffer,
  options: { wet?: number; decaySec?: number } = {}
): StereoBuffer {
  const wet = options.wet ?? 0.28;
  const decaySec = options.decaySec ?? 0.8;
  const sr = buf.sampleRate;
  const len = buf.left.length;

  const combDelaysL = [0.0297, 0.0371, 0.0411, 0.0437];
  const combDelaysR = [0.0309, 0.0383, 0.0423, 0.0449];

  const processMono = (input: Float32Array, delays: number[]): Float32Array => {
    const acc = new Float32Array(len);
    for (const dSec of delays) {
      const dSamples = Math.max(1, Math.round(dSec * sr));
      // g^(decaySec / dSec) = 0.001 (-60 dB)
      const g = Math.min(0.92, Math.pow(0.001, dSec / Math.max(0.1, decaySec)));
      const line = new Float32Array(dSamples);
      let idx = 0;
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const delayed = line[idx];
        // One-pole damping in feedback loop
        lp = delayed * 0.72 + lp * 0.28;
        line[idx] = input[i] + lp * g;
        acc[i] += delayed * 0.25;
        idx = (idx + 1) % dSamples;
      }
    }
    return acc;
  };

  const wetL = processMono(buf.left, combDelaysL);
  const wetR = processMono(buf.right, combDelaysR);
  const dry = 1 - wet * 0.45;

  for (let i = 0; i < len; i++) {
    buf.left[i] = buf.left[i] * dry + wetL[i] * wet;
    buf.right[i] = buf.right[i] * dry + wetR[i] * wet;
  }
  return buf;
}
