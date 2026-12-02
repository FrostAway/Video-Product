/**
 * HuyRoom life periods (frames). Every swaying INSTANCE has its own prime period and a seeded phase.
 * The set below was found by search so that no two are near-integer multiples (ratio ≤ 8.5, ±0.08 —
 * see LifeContext): 30 (clocks, one group) · 47 drip · 67/79/101 pothos trails · 127/167 curtain L/R ·
 * 217 fan · 277/349/521 shirts · 457 cables · 578 plane (kept) · 727 sweater · 787 birds.
 * Reflections/shadows of a motion (mirror sliver, curtain shadow on the bed) join that motion's group.
 */
import { randInt } from '../../craft/random';

export const PERIOD = {
  clock: 30,
  drip: 47,
  pothos: [67, 79, 101] as const,
  curtainL: 127,
  curtainR: 167,
  fan: 217,
  shirts: [277, 349, 521] as const,
  cables: 457,
  plane: 578,
  sweater: 727,
  birds: 787,
} as const;

/** Seeded phase in [0, period). */
export const phaseOf = (name: string, period: number) => randInt(0, period - 1, 'hr-phase', name);

/** Standing fan head yaw in degrees (+ = facing frame-right), oscillating ±55° over PERIOD.fan. */
export const fanYaw = (frame: number) => 55 * Math.sin((frame / PERIOD.fan) * Math.PI * 2);

/**
 * How hard the fan blows toward the window / curtain / pothos / door side (frame-left of the fan): 0…1.
 * Used as extra sway amplitude so things move a bit more when the fan faces them.
 */
export const fanGust = (frame: number) => Math.max(0, -Math.sin((fanYaw(frame) * Math.PI) / 180) / Math.sin((55 * Math.PI) / 180)) ** 1.5;
