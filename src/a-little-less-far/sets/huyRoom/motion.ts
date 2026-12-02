/**
 * HuyRoom life periods (frames). Checked so no two are near-integer multiples (ratio ≤ 8.5, ±0.08) —
 * see LifeContext. Keep the plane's 578 (inherited from the showcase).
 */
export const PERIOD = {
  clock: 30,
  drip: 47,
  shirtA: 67,
  pothos: 85,
  curtain: 103,
  shirtB: 127,
  shirtC: 157,
  cables: 177,
  fan: 217,
  sweater: 243,
  plane: 578,
  birds: 670,
} as const;

/** Standing fan head yaw in degrees (+ = facing frame-right), oscillating ±55° over PERIOD.fan. */
export const fanYaw = (frame: number) => 55 * Math.sin((frame / PERIOD.fan) * Math.PI * 2);

/**
 * How hard the fan blows toward the window / curtain / pothos / door side (frame-left of the fan): 0…1.
 * Used as extra sway amplitude so things move a bit more when the fan faces them.
 */
export const fanGust = (frame: number) => Math.max(0, -Math.sin((fanYaw(frame) * Math.PI) / 180) / Math.sin((55 * Math.PI) / 180)) ** 1.5;
