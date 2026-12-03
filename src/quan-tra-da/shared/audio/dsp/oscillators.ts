/** Basic oscillators, noise generators, and envelopes for procedural SFX. */

export function sine(phaseRad: number): number {
  return Math.sin(phaseRad);
}

/** Band-naive sawtooth (-1..1) from phase in radians. */
export function saw(phaseRad: number): number {
  const norm = ((phaseRad / (2 * Math.PI)) % 1 + 1) % 1;
  return 2 * norm - 1;
}

/** Square wave (-1..1) from phase in radians. */
export function square(phaseRad: number): number {
  return Math.sin(phaseRad) >= 0 ? 1 : -1;
}

export function whiteNoise(rng: () => number): number {
  return rng() * 2 - 1;
}

/** Paul Kellet's 7-stage pink noise generator (-1..1 approx). */
export function createPinkNoise(rng: () => number): () => number {
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  return () => {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    return pink;
  };
}

export interface AdsrParams {
  attackSec: number;
  decaySec: number;
  sustainLevel: number;
  holdSec: number;
  releaseSec: number;
}

export function adsrEnvelope(t: number, p: AdsrParams): number {
  if (t < 0) return 0;
  if (t < p.attackSec) {
    return p.attackSec > 0 ? t / p.attackSec : 1;
  }
  const tDecay = t - p.attackSec;
  if (tDecay < p.decaySec) {
    const frac = p.decaySec > 0 ? tDecay / p.decaySec : 1;
    return 1 - (1 - p.sustainLevel) * frac;
  }
  const tHold = tDecay - p.decaySec;
  if (tHold < p.holdSec) {
    return p.sustainLevel;
  }
  const tRel = tHold - p.holdSec;
  if (tRel < p.releaseSec) {
    const frac = p.releaseSec > 0 ? tRel / p.releaseSec : 1;
    return p.sustainLevel * (1 - frac);
  }
  return 0;
}

export function expDecay(t: number, tauSec: number): number {
  if (t < 0) return 0;
  return Math.exp(-t / Math.max(1e-5, tauSec));
}

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
