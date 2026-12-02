/**
 * HuyKitchen mood / time variants.
 * 'dayCycle' (shot 33 rebuild montage) is driven by `dayIndex` (one step per beat from the shot): the
 * window light runs morning → noon → evening → night, one more red X on the calendar per step.
 */
import type { Ambient, LightInfo } from '../../craft/light';
import type { Mood } from '../../craft/grade';
import { BULB, COUNTER, RICE_COOKER, STOVE, WINDOW_CENTER } from './geometry';
import { bulbSwing } from './motion';

/**
 * The fridge calendar follows the story (December 2026; Mai is back on Friday 18):
 * act 1 (shots 5–6) crossed through the 2nd (today = 3) · shot 25 (act 2) the 8th (today = 9) · act 3
 * (shots 29–32) the 12th (today = 13, five days left) · shot 33 (rebuild montage) one more red X per
 * beat, 13 → 17 (ending on 18).
 */
export const CALENDAR_STORY = { act1: 2, act2: 8, act3: 12, rebuildFrom: 13, rebuildTo: 17 } as const;

export type HuyKitchenVariant = 'eveningWarm' | 'nightBright' | 'bottom' | 'dayCycle';
export const HUY_KITCHEN_VARIANTS: readonly HuyKitchenVariant[] = ['eveningWarm', 'nightBright', 'bottom', 'dayCycle'];

export type DayPhase = 'morning' | 'noon' | 'evening' | 'night';
export const DAY_PHASES: readonly DayPhase[] = ['morning', 'noon', 'evening', 'night'];

export interface KitchenLook {
  label: string;
  ambient: Ambient;
  mood: Mood;
  /** Bare bulb intensity (0 = off). */
  bulb: number;
  /** Rare flicker of a tired bulb ('bottom'). */
  bulbFlicker: boolean;
  /** Gas flame under the pot (0 = off). */
  flame: number;
  /** Boiling pot (steam + rattling lid) 0..1. */
  boil: number;
  riceCooker: number;
  window: { color: string; intensity: number };
  sky: { top: string; bottom: string };
  /** Neighbour's kitchen window across the alley (0 = dark). */
  neighbor: number;
  /** The alley's dangling bulb (0 = off). */
  alleyBulb: number;
  /** Extra saturation / warmth (nightBright). */
  warmBoost: number;
  /** Last crossed day on the fridge calendar (story-driven, see CALENDAR_STORY). */
  crossedThrough: number;
  wall: string;
  floor: string;
}

const BASE: Omit<KitchenLook, 'label'> = {
  ambient: { color: '#6A5A7E', level: 0.48 },
  mood: 'warm',
  bulb: 1,
  bulbFlicker: false,
  flame: 0.9,
  boil: 1,
  riceCooker: 1,
  window: { color: '#6E6AA8', intensity: 0.34 },
  sky: { top: '#2A2458', bottom: '#7A5A9A' },
  neighbor: 1,
  alleyBulb: 1,
  warmBoost: 0,
  crossedThrough: 2,
  wall: '#E6DCC4',
  floor: '#B8A48A',
};

/** Day-cycle look for one phase (the montage cycles these on every beat). */
const DAY: Record<DayPhase, Partial<KitchenLook>> = {
  morning: { ambient: { color: '#B8B0C8', level: 0.72 }, bulb: 0, flame: 0, boil: 0, window: { color: '#F2D8B0', intensity: 0.7 }, sky: { top: '#9EB8DA', bottom: '#F6D6B0' }, neighbor: 0, alleyBulb: 0 },
  noon: { ambient: { color: '#C8C8C4', level: 0.82 }, bulb: 0, flame: 0, boil: 0, window: { color: '#FFF4DC', intensity: 0.85 }, sky: { top: '#7EA8D8', bottom: '#CFE2F2' }, neighbor: 0, alleyBulb: 0 },
  evening: { ambient: { color: '#7A6688', level: 0.55 }, bulb: 0.8, flame: 0, boil: 0, window: { color: '#E8A07A', intensity: 0.5 }, sky: { top: '#3A2E6A', bottom: '#E89A70' }, neighbor: 1, alleyBulb: 0.6 },
  night: { ambient: { color: '#4A4E78', level: 0.4 }, bulb: 0.9, flame: 0, boil: 0, window: { color: '#5A6AA0', intensity: 0.3 }, sky: { top: '#0E1430', bottom: '#2A3058' }, neighbor: 0.7, alleyBulb: 1 },
};

export const dayPhaseOf = (dayIndex: number): DayPhase => DAY_PHASES[((dayIndex % 4) + 4) % 4];

export const kitchenLook = (variant: HuyKitchenVariant, dayIndex = 0): KitchenLook => {
  switch (variant) {
    case 'eveningWarm':
      return { ...BASE, label: 'evening · warm (shots 5–6)' };
    case 'nightBright':
      return {
        ...BASE,
        label: 'night · bright (shot 25, chorus 2)',
        ambient: { color: '#7A5E70', level: 0.55 },
        bulb: 1.15,
        flame: 0,
        boil: 0,
        window: { color: '#4E5A98', intensity: 0.3 },
        sky: { top: '#0E1430', bottom: '#28305A' },
        warmBoost: 1,
        crossedThrough: CALENDAR_STORY.act2,
      };
    case 'bottom':
      return {
        ...BASE,
        label: 'bottom (shots 29–32)',
        ambient: { color: '#2E2548', level: 0.36 },
        mood: 'bottom',
        bulb: 0.7,
        bulbFlicker: true,
        flame: 0,
        boil: 0,
        riceCooker: 0.6,
        window: { color: '#3E3A6A', intensity: 0.24 },
        sky: { top: '#0C0A1C', bottom: '#221B3A' },
        neighbor: 0,
        alleyBulb: 0.5,
        crossedThrough: CALENDAR_STORY.act3,
      };
    case 'dayCycle': {
      const phase = dayPhaseOf(dayIndex);
      return { ...BASE, ...DAY[phase], label: `day cycle · ${phase} (shot 33)`, crossedThrough: Math.min(CALENDAR_STORY.rebuildTo, CALENDAR_STORY.rebuildFrom + dayIndex) };
    }
  }
};

/**
 * Static light declarations for <LightProvider lights>. The bulb swings, so its position follows the frame.
 * Ids match the <LightSource> ids (`hk-<uid>-…`) so a source that renders overwrites — never doubles — its entry.
 */
export const kitchenLights = (L: KitchenLook, frame: number, uid = 'main'): LightInfo[] => {
  const id = (n: string) => `hk-${uid}-${n}`;
  const a = (bulbSwing(frame) * Math.PI) / 180;
  const len = BULB.y - BULB.cordTop;
  const out: LightInfo[] = [{ id: id('window'), kind: 'window', x: WINDOW_CENTER.x, y: WINDOW_CENTER.y, color: L.window.color, intensity: L.window.intensity, radius: 520 }];
  if (L.bulb > 0) out.push({ id: id('bulb'), kind: 'lamp', x: BULB.x + Math.sin(a) * len, y: BULB.cordTop + Math.cos(a) * len, color: '#FFC277', intensity: L.bulb, radius: 620 });
  if (L.flame > 0) out.push({ id: id('flame'), kind: 'candle', x: STOVE.burners[0], y: COUNTER.topY - 30, color: '#6FA8FF', intensity: 0.5 * L.flame, radius: 170 });
  if (L.riceCooker > 0) out.push({ id: id('rice'), kind: 'candle', x: RICE_COOKER.x + 80, y: RICE_COOKER.y + 50, color: '#FF9A40', intensity: 0.3 * L.riceCooker, radius: 60 });
  return out;
};
