/**
 * HuyKitchen life periods (frames), found by search so no two are near-integer multiples (LifeContext rule):
 * bulb sway 197 · tap drip 59 · moths 37 / 41 · pot-lid rattle 47 · fridge hum 53 · alley cables 71 ·
 * chili plant 89 · dish towel 127 · alley bulb 151; 4B-2: rice-cooker blink 31 · calendar paper corner 227 ·
 * noodle-lifting loop 61 (only with things it can sit beside in tableEat) · stray moth 337.
 * Stove flame, steam, wisps, the neighbour, the gecko and the moth's shadow are aperiodic (seeded).
 */
import { randInt } from '../../craft/random';

export const PERIOD = {
  bulb: 197,
  drip: 59,
  moths: [37, 41] as const,
  lid: 47,
  fridgeHum: 53,
  cables: 71,
  chili: 89,
  towel: 127,
  alleyBulb: 151,
  riceBlink: 31,
  calendarCorner: 227,
  noodleLoop: 61,
  strayMoth: 337,
} as const;

export const phaseOf = (name: string, period: number) => randInt(0, period - 1, 'hk-phase', name);

/** The bare bulb swings a little on its cord (degrees, ± 2.2°) — shadows drift with it. */
export const bulbSwing = (frame: number) => 2.2 * Math.sin(((frame + phaseOf('bulb', PERIOD.bulb)) / PERIOD.bulb) * Math.PI * 2);
