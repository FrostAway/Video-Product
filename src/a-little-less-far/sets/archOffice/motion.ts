/**
 * ArchOffice life periods (frames) — prime numbers, no near-integer multiples:
 * CN Tower beacon 67 · streetcar 449 (~15 s) · phin coffee drip 73 · plotter feed 311 ·
 * monstera sway 109 · snake plant sway 137 · chair scarf sway 163 · pendant sway 199 ·
 * stairwell ceiling drip 113 · bin note draft 181 · glassECU hero drop 83.
 * RainOnGlass, Snow, DustMotes, fluorescent flicker, Crowd, and Clock are aperiodic / story-timed.
 */
import { randInt } from '../../craft/random';

export const PERIOD = {
  cnBlink: 67,
  streetcar: 449,
  phinDrip: 73,
  plotter: 311,
  monstera: 109,
  snakePlant: 137,
  scarfSway: 163,
  pendant: 199,
  stairDrip: 113,
  binNote: 181,
  glassDrop: 83,
} as const;

export const phaseOf = (name: string, period: number) => randInt(0, period - 1, 'ao-phase', name);
