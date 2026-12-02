/**
 * HuyKitchen — world geometry. The narrow kitchen at the back of the same 4th-floor tube house (≈2.2 m wide):
 * one world canvas (~2800 × 1500 units, drawn −400…3200 × −420…1820). Same scale as HuyRoom
 * (Huy ≈ 660 units tall at scale 1.3 → ≈ 388 units per metre).
 * Layout frame-left → frame-right (wide view): fridge → the narrow wall gap where Huy sits on the floor →
 * counter (gas stove, rice cooker, cutting board, sink under the small alley window, dish rack, sauces)
 * → wall shelf → the corner with the low plastic table and the red stool.
 */
import type { Rect } from '../../core/cameraContext';

export const ROOM = {
  minX: -400,
  maxX: 3200,
  minY: -420,
  maxY: 1820,
  ceilingY: 40,
  floorY: 1180,
  standY: 1255,
  leftCornerX: 40,
  cornerX: 2760,
} as const;

/** One-point perspective toward the alley window. */
export const VP = { x: 1480, y: 520 };
export const alongRay = (x0: number, y0: number, x: number) => ({ x, y: VP.y + (y0 - VP.y) * ((x - VP.x) / (x0 - VP.x)) });

export const FRIDGE: Rect = { x: 120, y: 620, w: 280, h: 565 };
export const CALENDAR: Rect = { x: 162, y: 716, w: 196, h: 236 };
/** Narrow wall between the fridge and the counter: Huy sits here on the floor (floorCorner). */
export const SIT_GAP = { x0: 400, x1: 640 };
export const COUNTER = { x: 640, x2: 1920, topY: 855 };
export const BACKSPLASH_TOP = 560;
export const WINDOW: Rect = { x: 1280, y: 300, w: 400, h: 340 };
export const WINDOW_CENTER = { x: WINDOW.x + WINDOW.w / 2, y: WINDOW.y + WINDOW.h / 2 };
export const VIEW_ANCHOR = { x: 1480, y: 520 };
export const STOVE = { x: 680, x2: 1010, burners: [760, 930] as const };
export const POT = { x: 760, w: 120, h: 78 };
export const KETTLE = { x: 930 };
export const RICE_COOKER: Rect = { x: 1030, y: 770, w: 110, h: 85 };
export const SINK = { x: 1330, x2: 1630, tapX: 1480 };
export const DISH_RACK = { x: 1650, x2: 1800 };
export const SHELF = { x: 2000, x2: 2420, boards: [520, 720] as const };
export const TABLE = { x: 2230, x2: 2540, topY: 1110 };
export const STOOL = { x: 2650, topY: 1150 };
/** The bare bulb: cord from the ceiling plane, hanging in front of the back wall. */
export const BULB = { x: 1140, y: 250, cordTop: -300 };
export const GECKO_ZONE = { x0: 900, x1: 1080, y: 210 };
