/**
 * HuyRoom mood / time variants. A variant decides the ambient, which lights are on and how strong, the
 * sky, the story time on the clocks and the grade mood. Shots pass `variant` (and may override `hanoiHours`).
 * Time zones (CLAUDE.md rule 13): Toronto = Hanoi − 12 h; clocks read cityHours().
 */
import type { Ambient, LightInfo } from '../../craft/light';
import type { Mood } from '../../craft/grade';
import { CLOCKS, LAMP, MONITOR, ROD_Y, WINDOW_CENTER } from './geometry';

export type HuyRoomVariant = 'nightWarm' | 'lateNight' | 'dawn' | 'crack' | 'bottom' | 'reunion';
export const HUY_ROOM_VARIANTS: readonly HuyRoomVariant[] = ['nightWarm', 'lateNight', 'dawn', 'crack', 'bottom', 'reunion'];

export interface HuyRoomVariantSpec {
  label: string;
  ambient: Ambient;
  mood: Mood;
  /** Desk lamp intensity (0 = off). */
  lamp: number;
  /** Lamp breathes on chorus downbeats (pulse). */
  lampBreath: boolean;
  monitor: number;
  /** What the monitor shows: a design file, a dim sleeping screensaver, or nothing. */
  monitorMode: 'design' | 'screensaver' | 'off';
  window: { color: string; intensity: number };
  /** Strength of the window patch on bed/floor (× base) and its dust colour. */
  patch: { gain: number; core?: string; dust: string };
  /** Fraction of the far city's lit windows that are on (lateNight: 1/3). */
  cityLit: number;
  /** Faint warm falloff of the (possibly off-screen) desk lamp over the frame-right wall and the bed. */
  lampSpill: number;
  neighborTV: number;
  fairy: number;
  sky: { top: string; horizon: string; glow: string };
  /** Sky brightening at the horizon (dawn). */
  dawn: number;
  /** Hanoi story time at frame 0 (hours). */
  hanoiHours: number;
  /** Clock rate (1 = real time, >1 time-lapse). */
  clockRate: number;
  /** Lit windows of the far city switch off one by one over the shot. */
  cityLightsOff: boolean;
  bothPillows: boolean;
  birds: boolean;
  /** Wall colour as painted (before light). */
  wall: string;
  floor: string;
}

export const VARIANTS: Readonly<Record<HuyRoomVariant, HuyRoomVariantSpec>> = {
  nightWarm: {
    label: 'night · warm (act 1)',
    ambient: { color: '#4A5F92', level: 0.44 },
    mood: 'warm',
    lamp: 1.1,
    lampBreath: true,
    monitor: 0.5,
    monitorMode: 'design',
    patch: { gain: 1, dust: '#C8D8F0' },
    cityLit: 1,
    lampSpill: 0.09,
    window: { color: '#6C8EBF', intensity: 0.4 },
    neighborTV: 0.5,
    fairy: 0,
    sky: { top: '#0E1530', horizon: '#1E2A4A', glow: '#3A4A78' },
    dawn: 0,
    hanoiHours: 22.5,
    clockRate: 1,
    cityLightsOff: false,
    bothPillows: false,
    birds: false,
    wall: '#D8CDB4',
    floor: '#B9A88E',
  },
  lateNight: {
    label: 'late night · time-lapse (10–12)',
    ambient: { color: '#4A5F92', level: 0.374 },
    mood: 'warm',
    lamp: 0.66,
    lampBreath: false,
    monitor: 0.12,
    monitorMode: 'screensaver',
    patch: { gain: 0.85, dust: '#B8C8E4' },
    cityLit: 0.33,
    lampSpill: 0.05,
    window: { color: '#6C8EBF', intensity: 0.34 },
    neighborTV: 0.35,
    fairy: 0,
    sky: { top: '#0A1026', horizon: '#18223E', glow: '#2C3A62' },
    dawn: 0,
    hanoiHours: 23.75,
    clockRate: 1800,
    cityLightsOff: true,
    bothPillows: false,
    birds: false,
    wall: '#D8CDB4',
    floor: '#B9A88E',
  },
  dawn: {
    label: 'dawn (17)',
    ambient: { color: '#8E86B4', level: 0.5 },
    mood: 'warm',
    lamp: 0.5,
    lampBreath: false,
    monitor: 0.18,
    monitorMode: 'screensaver',
    patch: { gain: 2.3, core: '#FFDDB0', dust: '#FFE2C0' },
    cityLit: 0.25,
    lampSpill: 0.03,
    window: { color: '#F2C9A0', intensity: 0.6 },
    neighborTV: 0,
    fairy: 0,
    sky: { top: '#3A4A78', horizon: '#F2C9A0', glow: '#F7D8B4' },
    dawn: 1,
    hanoiHours: 5.6,
    clockRate: 1,
    cityLightsOff: false,
    bothPillows: false,
    birds: true,
    wall: '#D8CDB4',
    floor: '#B9A88E',
  },
  crack: {
    label: 'crack (act 2)',
    ambient: { color: '#56607A', level: 0.36 },
    mood: 'crack',
    lamp: 0,
    lampBreath: false,
    monitor: 0.55,
    monitorMode: 'design',
    patch: { gain: 1, dust: '#C8D0DC' },
    cityLit: 0.8,
    lampSpill: 0,
    window: { color: '#8496B0', intensity: 0.38 },
    neighborTV: 0.3,
    fairy: 0,
    sky: { top: '#11161F', horizon: '#242B38', glow: '#353E4E' },
    dawn: 0,
    hanoiHours: 23.3,
    clockRate: 1,
    cityLightsOff: false,
    bothPillows: false,
    birds: false,
    wall: '#C9C4B8',
    floor: '#A8A196',
  },
  bottom: {
    label: 'bottom (act 3)',
    ambient: { color: '#2E2548', level: 0.34 },
    mood: 'bottom',
    lamp: 0.3,
    lampBreath: false,
    monitor: 0.22,
    monitorMode: 'design',
    patch: { gain: 0.9, dust: '#B8B0D8' },
    cityLit: 0.6,
    lampSpill: 0.02,
    window: { color: '#5E5A90', intensity: 0.3 },
    neighborTV: 0.2,
    fairy: 0,
    sky: { top: '#0C0A1C', horizon: '#221B3A', glow: '#322A52' },
    dawn: 0,
    hanoiHours: 1.5,
    clockRate: 1,
    cityLightsOff: false,
    bothPillows: false,
    birds: false,
    wall: '#D8CDB4',
    floor: '#B9A88E',
  },
  reunion: {
    label: 'reunion · fairy lights (38–39)',
    // night navy with a 12 % warm tint (#4A5F92 → #F2A07B); the warmth comes FROM the fairy lights
    ambient: { color: '#5E6790', level: 0.42 },
    mood: 'reunion',
    lamp: 0,
    lampBreath: false,
    monitor: 0,
    monitorMode: 'off',
    patch: { gain: 0.8, dust: '#C8D8F0' },
    cityLit: 0.9,
    lampSpill: 0,
    window: { color: '#6C8EBF', intensity: 0.26 },
    neighborTV: 0.25,
    fairy: 0.95,
    sky: { top: '#141A36', horizon: '#3A3050', glow: '#5A4060' },
    dawn: 0,
    hanoiHours: 20.25,
    clockRate: 1,
    cityLightsOff: false,
    bothPillows: true,
    birds: false,
    wall: '#D8CDB4',
    floor: '#B9A88E',
  },
};

/** Static light declarations for <LightProvider lights>; <LightSource>s overwrite them with per-frame values. */
export const huyRoomLights = (v: HuyRoomVariantSpec): LightInfo[] => {
  const out: LightInfo[] = [
    { id: 'hr-window', kind: 'window', x: WINDOW_CENTER.x, y: WINDOW_CENTER.y, color: v.window.color, intensity: v.window.intensity, radius: 720 },
  ];
  if (v.lamp > 0) out.push({ id: 'hr-lamp', kind: 'lamp', x: LAMP.headX - 6, y: LAMP.headY + 22, color: '#FFC877', intensity: v.lamp, radius: 420 });
  if (v.monitor > 0) out.push({ id: 'hr-monitor', kind: 'monitor', x: MONITOR.x + MONITOR.w / 2, y: MONITOR.y + MONITOR.h / 2, color: '#9FB8FF', intensity: v.monitor, radius: 300 });
  if (v.fairy > 0) out.push({ id: 'hr-fairy', kind: 'candle', x: WINDOW_CENTER.x, y: ROD_Y + 10, color: '#FFB86B', intensity: v.fairy, radius: 820 });
  return out;
};

export const CLOCK_LABELS = { hn: { ...CLOCKS.hn, text: 'HN' }, to: { ...CLOCKS.to, text: 'TO' } };
