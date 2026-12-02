/**
 * craft/life motion primitives: Sway, Flicker profiles, Drift, Ticker (story-time clocks), LineBoil.
 * All motion is a pure function of the frame; every moving component registers with the life counter.
 * Pick periods that are not multiples of each other (e.g. 37, 53, 89 frames).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Rect } from '../../core/cameraContext';
import { rand, randRange, smoothNoise } from '../random';
import { useLifeMotion } from './LifeContext';
import { wind } from './wind';

// ------------------------------------------------------------------ Sway
export interface SwayParams {
  /** Degrees. */
  amplitude: number;
  /** Frames. */
  period: number;
  phase?: number;
  /** Frames at which the set is bumped (door closes…): adds a damped secondary swing. */
  bumps?: readonly number[];
  bumpAmplitude?: number;
  /** Add the set wind (degrees per unit wind). */
  windSet?: string;
  windGain?: number;
}

export const swayAngle = (frame: number, p: SwayParams): number => {
  let a = Math.sin(((frame + (p.phase ?? 0)) / p.period) * Math.PI * 2) * p.amplitude;
  for (const b of p.bumps ?? []) {
    const t = frame - b;
    if (t >= 0 && t < 90) a += (p.bumpAmplitude ?? p.amplitude * 3) * Math.exp(-t / 22) * Math.sin(t * 0.32);
  }
  if (p.windSet) a += wind(frame, p.windSet) * (p.windGain ?? p.amplitude);
  return a;
};

/** Rotates children around a pivot (world coords): curtains, cables, leaves, signs, tags. */
export const Sway: React.FC<SwayParams & { id: string; pivot: { x: number; y: number }; bbox?: Rect; lifeGroup?: string; children: React.ReactNode }> = ({ id, pivot, bbox, lifeGroup, children, ...p }) => {
  const frame = useCurrentFrame();
  useLifeMotion(id, p.period, bbox, true, lifeGroup);
  return <g transform={`rotate(${swayAngle(frame, p)}, ${pivot.x}, ${pivot.y})`}>{children}</g>;
};

// ------------------------------------------------------------------ Flicker
export type FlickerProfile = 'fluorescent' | 'neon' | 'candle' | 'screen' | 'standbyLed' | 'steady';

/** Period (frames) reported to the life counter for each profile (0 = aperiodic). */
export const FLICKER_PERIOD: Record<FlickerProfile, number> = { fluorescent: 0, neon: 0, candle: 0, screen: 0, standbyLed: 71, steady: -1 };

/** Brightness multiplier ~0..1 for a flicker profile. */
export const flicker = (profile: FlickerProfile, frame: number, seed: string, fps = 30): number => {
  const t = frame / fps;
  switch (profile) {
    case 'fluorescent': {
      // mostly steady 50 Hz shimmer; rare double stutter (two 2-frame drops) every 4–9 s
      let v = 0.97 + Math.sin(frame * 2.7) * 0.015;
      let at = randRange(1, 4, 'fl', seed, 'first') * fps;
      let i = 0;
      while (at <= frame) {
        const age = frame - at;
        if (age < 2 || (age >= 5 && age < 7)) v = 0.35 + rand('fl', seed, 'depth', i) * 0.2;
        i++;
        at += randRange(4, 9, 'fl', seed, 'gap', i) * fps;
      }
      return v;
    }
    case 'neon':
      return 0.9 + smoothNoise(t * 9, 'neon', seed) * 0.06 + Math.sin(frame * 3.1) * 0.03;
    case 'candle':
      return 0.82 + smoothNoise(t * 3.3, 'candle', seed) * 0.12 + smoothNoise(t * 11, 'candle2', seed) * 0.05;
    case 'screen':
      return 0.97 + smoothNoise(t * 5, 'screen', seed) * 0.03;
    case 'standbyLed':
      return 0.25 + 0.75 * Math.sin((frame / 71) * Math.PI) ** 2;
    default:
      return 1;
  }
};

/** Neon sign: index of the letter currently dropped out (−1 = all lit). Dropouts last 4–10 frames, every 3–8 s. */
export const neonDropout = (frame: number, seed: string, letters: number, fps = 30): number => {
  let at = randRange(1, 4, 'neon-drop', seed, 'first') * fps;
  let i = 0;
  while (at <= frame) {
    const len = randRange(4, 10, 'neon-drop', seed, 'len', i);
    if (frame - at < len) return Math.floor(rand('neon-drop', seed, 'idx', i) * letters);
    i++;
    at += randRange(3, 8, 'neon-drop', seed, 'gap', i) * fps;
  }
  return -1;
};

// ------------------------------------------------------------------ Drift
/** Moves children along x at `speed` px/frame, wrapping inside [x0, x1]: clouds, far traffic lights, planes, ships. */
export const Drift: React.FC<{ id: string; x0: number; x1: number; speed: number; y?: number; offset?: number; bob?: number; bobPeriod?: number; bbox?: Rect; children: React.ReactNode }> = ({ id, x0, x1, speed, y = 0, offset = 0, bob = 0, bobPeriod = 97, bbox, children }) => {
  const frame = useCurrentFrame();
  const span = x1 - x0;
  const period = Math.abs(span / (speed || 1));
  useLifeMotion(id, period, bbox ?? { x: x0, y: y - 200, w: span, h: 400 });
  const x = x0 + ((((offset + frame * speed) % span) + span) % span);
  const dy = bob ? Math.sin((frame / bobPeriod) * Math.PI * 2) * bob : 0;
  return <g transform={`translate(${x}, ${y + dy})`}>{children}</g>;
};

/** Blinking light (aircraft beacon, standby LED): returns 0..1. */
export const blink = (frame: number, period: number, on = 3, phase = 0) => (((frame + phase) % period) + period) % period < on ? 1 : 0;

// ------------------------------------------------------------------ Ticker (story-time clocks)
export type ClockCity = 'hanoi' | 'toronto';

/** Toronto is 12 h behind Hanoi in this film (PLAN D8). */
export const cityHours = (hanoiHours: number, city: ClockCity) => (city === 'hanoi' ? hanoiHours : hanoiHours - 12);

export interface ClockProps {
  id: string;
  x: number;
  y: number;
  r: number;
  city: ClockCity;
  /** Hanoi story time at frame 0 of the containing sequence, in hours (e.g. 22.5 = 22:30). */
  hanoiHoursAtStart: number;
  /** Seconds at frame 0 (so cuts can continue the same second hand). */
  secondsAtStart?: number;
  face?: string;
  rim?: string;
  hand?: string;
  secondHand?: string;
  /** Story seconds per real second (1 = real time; 900 = time-lapse, hands spin). Default 1. */
  rate?: number;
  /** Life-counter group: identical tickers on one wall are ONE motion. */
  lifeGroup?: string;
  /** Day/night icon on the dial (Toronto day = sun, Hanoi night = moon). */
  icon?: 'sun' | 'moon';
}

/** Wall clock showing the correct story time; the second hand ticks once per second (30 f) with a 2-frame overshoot. */
export const Clock: React.FC<ClockProps> = ({ id, x, y, r, city, hanoiHoursAtStart, secondsAtStart = 0, face = '#F6F1E7', rim = '#5A5048', hand = '#2F2A26', secondHand = '#C0392B', rate = 1, lifeGroup, icon }) => {
  const frame = useCurrentFrame();
  useLifeMotion(id, 30, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, true, lifeGroup);
  const sec = secondsAtStart + (frame / 30) * rate;
  const whole = Math.floor(sec);
  const inTick = frame % 30;
  const overshoot = rate === 1 ? (inTick === 0 ? 1.6 : inTick === 1 ? -0.6 : 0) : 0; // degrees
  // time-lapse: the second hand sweeps smoothly instead of ticking
  const secDeg = rate === 1 ? whole * 6 + overshoot : sec * 6;
  const hours = cityHours(hanoiHoursAtStart, city) + sec / 3600;
  const minDeg = ((hours % 1) * 60) * 6;
  const hourDeg = ((((hours % 12) + 12) % 12) / 12) * 360;
  return (
    <g transform={`translate(${x}, ${y})`} data-part={`clock-${city}`}>
      <circle r={r} fill={face} stroke={rim} strokeWidth={Math.max(2, r * 0.1)} />
      {icon === 'sun' && (
        <g transform={`translate(0, ${r * 0.36})`} data-part="clock-sun">
          <circle r={r * 0.1} fill="#E8A030" />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={0} y1={-r * 0.14} x2={0} y2={-r * 0.2} stroke="#E8A030" strokeWidth={Math.max(1, r * 0.03)} strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
        </g>
      )}
      {icon === 'moon' && <path transform={`translate(0, ${r * 0.36})`} d={`M ${r * 0.06} ${-r * 0.13} A ${r * 0.13} ${r * 0.13} 0 1 0 ${r * 0.06} ${r * 0.13} A ${r * 0.1} ${r * 0.1} 0 1 1 ${r * 0.06} ${-r * 0.13} Z`} fill="#F2E6B0" data-part="clock-moon" />}
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * (i % 3 === 0 ? 0.66 : 0.74)} stroke={rim} strokeWidth={i % 3 === 0 ? 2.4 : 1.4} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={r * 0.1} x2={0} y2={-r * 0.48} stroke={hand} strokeWidth={r * 0.09} strokeLinecap="round" transform={`rotate(${hourDeg})`} />
      <line x1={0} y1={r * 0.12} x2={0} y2={-r * 0.7} stroke={hand} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${minDeg})`} />
      <line x1={0} y1={r * 0.18} x2={0} y2={-r * 0.78} stroke={secondHand} strokeWidth={Math.max(1, r * 0.025)} strokeLinecap="round" transform={`rotate(${secDeg})`} />
      <circle r={r * 0.06} fill={secondHand} />
    </g>
  );
};

// ------------------------------------------------------------------ LineBoil
const jitterPath = (d: string, amp: number, seed: string, variant: number): string => {
  let n = 0;
  return d.replace(/-?\d*\.?\d+(?:e-?\d+)?/gi, (num) => {
    const v = parseFloat(num);
    const j = (rand('boil', seed, variant, n++) * 2 - 1) * amp;
    return (v + j).toFixed(2);
  });
};

/**
 * Hand-drawn line boil for SET linework only (never characters): 3 jittered variants (±amp px) of the
 * path, cycled every `every` frames (12 fps feel). No filters. Use absolute path commands only.
 */
export const BoilPath: React.FC<React.SVGProps<SVGPathElement> & { d: string; id: string; amp?: number; every?: number; register?: boolean }> = ({ d, id, amp = 1.2, every = 4, register = false, ...rest }) => {
  const frame = useCurrentFrame();
  const variants = useMemo(() => [0, 1, 2].map((v) => jitterPath(d, amp, id, v)), [d, amp, id]);
  // the boil is texture, not "life": it only registers when asked (otherwise every set would trivially pass)
  useLifeMotion(`boil:${id}`, every * 3, undefined, register);
  return <path {...rest} d={variants[Math.floor(frame / every) % 3]} />;
};
