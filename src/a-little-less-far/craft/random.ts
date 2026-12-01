/**
 * Seeded randomness for "A Little Less Far". The ONLY allowed source of randomness
 * (CLAUDE.md rule 3): everything goes through Remotion's random(seed).
 * Seeds are stable strings such as 'subway-rain-17'.
 */
import { random } from 'remotion';

type SeedPart = string | number;

const key = (parts: SeedPart[]) => parts.join(':');

/** Uniform 0..1 for a seed. */
export const rand = (...seed: SeedPart[]): number => random(key(seed));

/** Uniform min..max for a seed. */
export const randRange = (min: number, max: number, ...seed: SeedPart[]): number => min + (max - min) * rand(...seed);

/** Integer in [min, max] inclusive. */
export const randInt = (min: number, max: number, ...seed: SeedPart[]): number =>
  Math.min(max, Math.floor(min + (max - min + 1) * rand(...seed)));

/** Pick one element. */
export const pick = <T,>(items: readonly T[], ...seed: SeedPart[]): T => items[randInt(0, items.length - 1, ...seed)];

/** Signed −1..1 for a seed. */
export const randSigned = (...seed: SeedPart[]): number => rand(...seed) * 2 - 1;

/**
 * Smooth 1-D value noise in −1..1. `t` is in lattice units (e.g. seconds / period);
 * consecutive integers get independent seeded values, interpolated with a cosine curve.
 */
export const smoothNoise = (t: number, ...seed: SeedPart[]): number => {
  const i = Math.floor(t);
  const f = t - i;
  const a = randSigned(...seed, i);
  const b = randSigned(...seed, i + 1);
  const w = (1 - Math.cos(f * Math.PI)) * 0.5;
  return a + (b - a) * w;
};

/** Two octaves of smoothNoise, still roughly −1..1. */
export const fbm = (t: number, ...seed: SeedPart[]): number =>
  (smoothNoise(t, ...seed, 'o1') * 0.7 + smoothNoise(t * 2.13, ...seed, 'o2') * 0.3) / 1;
