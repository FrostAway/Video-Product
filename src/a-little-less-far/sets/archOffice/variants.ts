/**
 * ArchOffice variants & light declarations (Phase 4C — simple, clean values; final lighting pass comes later).
 * - 'rainyMorning' (act 1, shots 8–12): rain on windows, cozy warm interior vs grey Toronto morning.
 * - 'lunchBright' (shot 25): pale winter sun through windows, coworkers away at lunch, Mai's lunch on desk.
 * - 'crack' (act 2, shots 18, 20–21): overcast flat light, desaturated, studio busier and colder.
 * - 'stairsCold' (shots 22–23, 29–32): emergency stairwell — cold concrete, fluorescent #BFD8D2, green EXIT.
 */
import type { Ambient, LightInfo } from '../../craft/light';
import type { Mood } from '../../craft/grade';
import { flicker } from '../../craft/life/motion';
import { MAI_MONITORS, PENDANTS, STAIR_EXIT_SIGN, STAIR_FIRE_DOOR, STAIR_FLUORESCENT, STAIR_WINDOW, WINDOW_CENTER } from './geometry';

export type ArchOfficeVariant = 'rainyMorning' | 'lunchBright' | 'crack' | 'stairsCold';
export const ARCH_OFFICE_VARIANTS: readonly ArchOfficeVariant[] = ['rainyMorning', 'lunchBright', 'crack', 'stairsCold'];
export const STUDIO_VARIANTS: readonly ArchOfficeVariant[] = ['rainyMorning', 'lunchBright', 'crack'];

export interface ArchOfficeLook {
  label: string;
  isStairwell: boolean;
  ambient: Ambient;
  mood: Mood;
  /** Rain on the factory windows (0 = dry, 1 = steady morning rain). */
  rain: number;
  /** Pale winter sunbeams through the windows (0..1). */
  sun: number;
  /** Warm pendant lamp intensity (0..1). */
  pendants: number;
  /** Monitor glow on Mai's desk (0..1). */
  monitors: number;
  /** Coworker density in the background (0 = away at lunch, 1 = normal, 1.5 = busy). */
  coworkers: number;
  /** Lunch container on Mai's desk (shot 25). */
  lunch: boolean;
  /** Hanoi time in hours for Mai's desk clock (Toronto = Hanoi - 12h). */
  hanoiHours: number;
  window: { color: string; intensity: number };
  sky: { top: string; bottom: string };
  brick: string;
  floor: string;
}

export const archOfficeLook = (variant: ArchOfficeVariant): ArchOfficeLook => {
  switch (variant) {
    case 'rainyMorning':
      return {
        label: 'rainy morning · warm studio (shots 8–12)',
        isStairwell: false,
        ambient: { color: '#7D6A5A', level: 0.56 },
        mood: 'warm',
        rain: 1,
        sun: 0,
        pendants: 0.95,
        monitors: 0.7,
        coworkers: 1,
        lunch: false,
        hanoiHours: 21.5, // Toronto 09:30 AM
        window: { color: '#9CB2C8', intensity: 0.52 },
        sky: { top: '#5D6E82', bottom: '#9EB0C0' },
        brick: '#9B4F3E',
        floor: '#7D5C43',
      };
    case 'lunchBright':
      return {
        label: 'lunch · pale winter sun (shot 25)',
        isStairwell: false,
        ambient: { color: '#A8947C', level: 0.72 },
        mood: 'warm',
        rain: 0,
        sun: 0.85,
        pendants: 0.45,
        monitors: 0.45,
        coworkers: 0,
        lunch: true,
        hanoiHours: 0.5, // Toronto 12:30 PM
        window: { color: '#F5E4C8', intensity: 0.82 },
        sky: { top: '#8EAAC8', bottom: '#E8DFD0' },
        brick: '#A65846',
        floor: '#8A674B',
      };
    case 'crack':
      return {
        label: 'crack · overcast flat & colder (shots 18, 20–21)',
        isStairwell: false,
        ambient: { color: '#647080', level: 0.52 },
        mood: 'crack',
        rain: 0.35,
        sun: 0,
        pendants: 0.55,
        monitors: 0.85,
        coworkers: 1.5,
        lunch: false,
        hanoiHours: 3.0, // Toronto 15:00 PM
        window: { color: '#9AA8B8', intensity: 0.6 },
        sky: { top: '#5C6674', bottom: '#8E98A6' },
        brick: '#8A4E44',
        floor: '#6D584B',
      };
    case 'stairsCold':
      return {
        label: 'stairwell · cold fluorescent (shots 22–23, 29–32)',
        isStairwell: true,
        ambient: { color: '#46585A', level: 0.42 },
        mood: 'bottom',
        rain: 0,
        sun: 0,
        pendants: 0,
        monitors: 0,
        coworkers: 0,
        lunch: false,
        hanoiHours: 4.0, // Toronto 16:00 PM
        window: { color: '#A8B8C4', intensity: 0.4 },
        sky: { top: '#6A7886', bottom: '#B0BCC8' },
        brick: '#7E8688',
        floor: '#626A6C',
      };
  }
};

/** Static light declarations for <LightProvider lights>. */
export const archOfficeLights = (L: ArchOfficeLook, frame: number, uid = 'main', doorOpen = 0): LightInfo[] => {
  const id = (n: string) => `ao-${uid}-${n}`;
  if (L.isStairwell) {
    const fl = flicker('fluorescent', frame, id('fl'));
    const out: LightInfo[] = [
      { id: id('fl'), kind: 'lamp', x: STAIR_FLUORESCENT.x, y: STAIR_FLUORESCENT.y + 12, color: '#BFD8D2', intensity: 0.92 * fl, radius: 780 },
      { id: id('exit'), kind: 'neon', x: STAIR_EXIT_SIGN.x + STAIR_EXIT_SIGN.w / 2, y: STAIR_EXIT_SIGN.y + STAIR_EXIT_SIGN.h / 2, color: '#45E07A', intensity: 0.45, radius: 260 },
      { id: id('swin'), kind: 'window', x: STAIR_WINDOW.x + STAIR_WINDOW.w / 2, y: STAIR_WINDOW.y + STAIR_WINDOW.h / 2, color: L.window.color, intensity: L.window.intensity, radius: 460 },
    ];
    if (doorOpen > 0.02) {
      out.push({
        id: id('door-spill'),
        kind: 'lamp',
        x: STAIR_FIRE_DOOR.x + STAIR_FIRE_DOOR.w,
        y: STAIR_FIRE_DOOR.y + STAIR_FIRE_DOOR.h * 0.55,
        color: '#FFD090',
        intensity: 0.85 * doorOpen,
        radius: 520,
      });
    }
    return out;
  }
  const out: LightInfo[] = [
    { id: id('window'), kind: 'window', x: WINDOW_CENTER.x, y: WINDOW_CENTER.y, color: L.window.color, intensity: L.window.intensity, radius: 980 },
  ];
  if (L.pendants > 0) {
    PENDANTS.forEach((p, i) => {
      out.push({ id: id(`pendant-${i}`), kind: 'lamp', x: p.x, y: p.y + 24, color: '#FFD296', intensity: 0.85 * L.pendants, radius: 640 });
    });
  }
  if (L.monitors > 0) {
    out.push({
      id: id('mon-l'),
      kind: 'monitor',
      x: MAI_MONITORS.left.x + MAI_MONITORS.left.w / 2,
      y: MAI_MONITORS.left.y + MAI_MONITORS.left.h / 2,
      color: '#D8ECFF',
      intensity: 0.42 * L.monitors,
      radius: 300,
    });
    out.push({
      id: id('mon-r'),
      kind: 'monitor',
      x: MAI_MONITORS.right.x + MAI_MONITORS.right.w / 2,
      y: MAI_MONITORS.right.y + MAI_MONITORS.right.h / 2,
      color: '#D8ECFF',
      intensity: 0.35 * L.monitors,
      radius: 280,
    });
  }
  return out;
};
