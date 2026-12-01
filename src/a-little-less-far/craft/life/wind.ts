/**
 * Shared, in-world wind for a set. Hair, scarf tails, trench belt ends, curtains and hanging
 * props all read the same gusts so they move together (CLAUDE.md rule 8: in-world motion).
 *
 * wind(frame, setId) → −1..1. Each set has its own seeded gust pattern and base strength.
 * Indoor sets should pass a small `strength` (air from a fan / window gap).
 */
import { fbm } from '../random';

export interface WindOptions {
  fps?: number;
  /** 0..1 overall strength (default 1). */
  strength?: number;
  /** Phase offset in seconds, so two objects in the same set do not move in lock-step. */
  lagSeconds?: number;
}

export const wind = (frame: number, setId: string, opts: WindOptions = {}): number => {
  const { fps = 30, strength = 1, lagSeconds = 0 } = opts;
  const t = frame / fps - lagSeconds;
  // slow gusts (~5 s) + fast flutter (~0.9 s); periods are not integer multiples of each other
  const gust = fbm(t / 5.3, 'wind', setId, 'gust');
  const flutter = Math.sin(t * Math.PI * 2 * 1.13 + gust * 2) * 0.25;
  return Math.max(-1, Math.min(1, (gust * 0.8 + flutter * (0.4 + Math.abs(gust) * 0.6)) * strength));
};
