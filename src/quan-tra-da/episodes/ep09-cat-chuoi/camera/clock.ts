/**
 * SLOWMO / SPEED_RAMP / FREEZE as two clocks derived from the real time:
 * - `stageSec` drives acting milestones and lip-sync (real time, held during a freeze);
 * - `perfSec` drives the animation inside the frozen stage (set ambient, blinks, leaves): it runs slower in
 *   slow-mo, never jumps, and stops during a freeze.
 */
export interface SlowMo {
  from: number;
  to: number;
  rate: number;
  /** SPEED_RAMP: seconds after `to` over which the rate climbs back from `rate` to 1. */
  rampSec?: number;
}

export interface FreezeSpan {
  from: number;
  /** `Infinity` holds to the end. */
  to: number;
}

export interface Clock {
  stageSec: number;
  perfSec: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const clockAt = (t: number, slowMos: readonly SlowMo[], freezes: readonly FreezeSpan[]): Clock => {
  const held = freezes.find((f) => t >= f.from && t < f.to);
  const stageSec = held ? held.from : t;
  let lag = 0;
  for (const s of slowMos) {
    lag += (1 - s.rate) * clamp(stageSec - s.from, 0, s.to - s.from);
    if (s.rampSec) {
      const u = clamp(stageSec - s.to, 0, s.rampSec);
      lag += (1 - s.rate) * (u - (u * u) / (2 * s.rampSec));
    }
  }
  for (const f of freezes) lag += clamp(stageSec - f.from, 0, f.to - f.from);
  return { stageSec, perfSec: stageSec - lag };
};
