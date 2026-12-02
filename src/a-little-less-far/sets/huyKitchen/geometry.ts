/**
 * HuyKitchen — world geometry (Phase 4B-2 layout). The narrow kitchen at the back of the 4th-floor tube house.
 * Drawn −400…3200 × −420…1820; the room itself spans the two back corners (280 … 2330) so the wide view shows
 * thin side-wall slivers in one-point perspective. Same scale as HuyRoom (Huy ≈ 600 units at scale 1.3); the
 * counter top sits at his hip so he can reach the pot.
 *
 * Frame-left → frame-right: fridge → the narrow wall where Huy sits on the floor → counter: sink under the
 * (big) louvre window, rice cooker, gas stove, kettle, cutting board, dish rack, sauces → towel hook → shelf
 * wall with the small dining table and its chair in front.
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
  leftCornerX: 280,
  cornerX: 2330,
} as const;

export const WINDOW: Rect = { x: 600, y: 270, w: 600, h: 510 };
export const WINDOW_CENTER = { x: WINDOW.x + WINDOW.w / 2, y: WINDOW.y + WINDOW.h / 2 };
/** The alley layers are authored around this camera position (the window centre). */
export const VIEW_ANCHOR = { x: WINDOW_CENTER.x, y: WINDOW_CENTER.y };
/** One-point perspective toward the window. */
export const VP = { x: WINDOW_CENTER.x + 200, y: 560 };
export const alongRay = (x0: number, y0: number, x: number) => ({ x, y: VP.y + (y0 - VP.y) * ((x - VP.x) / (x0 - VP.x)) });

export const FRIDGE: Rect = { x: 300, y: 620, w: 260, h: 565 };
/** Paper calendar on the fridge door (grid + a notes strip at the bottom for "Mai's back!"). */
export const CALENDAR: Rect = { x: 332, y: 700, w: 196, h: 276 };
/** Narrow wall between the fridge and the counter: Huy sits here on the floor (floorCorner). */
export const SIT_GAP = { x0: 560, x1: 720 };
export const COUNTER = { x: 720, x2: 2080, topY: 1010 };
export const BACKSPLASH_TOP = 660;
export const SINK = { x: 760, x2: 1040, tapX: 900 };
export const RICE_COOKER: Rect = { x: 1050, y: 925, w: 110, h: 85 };
export const STOVE = { x: 1180, x2: 1510, burners: [1260, 1430] as const };
export const POT = { x: 1260, w: 120, h: 68 };
/** The kettle stands on the COUNTER (not the stove) — the phone leans against it. */
export const KETTLE = { x: 1610 };
export const CUTTING_BOARD = { x: 1680, w: 60 };
export const DISH_RACK = { x: 1770, x2: 1900 };
export const SAUCES = { x: 1915 };
export const CHOPSTICK_HOLDER = { x: 1995 };
export const TOWEL_HOOK = { x: 2052, y: 910 };
export const UTENSIL_RAIL = { x: 1210, x2: 1490, y: 730 };
export const SPICE_SHELF = { x: 1560, x2: 1760, y: 720 };
export const WALL_CLOCK = { x: 1360, y: 470, r: 34 };
export const GARLIC_NAIL = { x: 1255, y: 560 };
export const CONDUIT_X = 1232;
export const SOCKET = { x: 1232, y: 955 };
export const SHELF = { x: 2100, x2: 2320, boards: [470, 600] as const };
export const DAY_CALENDAR = { x: 2240, y: 240 };
export const RACKET = { x: 2140, y: 240 };
/** Small square dining table (≈ 75 cm) in front of the shelf wall; its chair stands behind it. */
export const TABLE = { x: 1960, x2: 2300, topY: 1060 };
export const CHAIR = { x: 2140 };
/** Red plastic stool: set dressing under the sink. */
export const STOOL = { x: 905, topY: 1150 };
export const RICE_BAG = { x: 1990, w: 90 };
/** The bare bulb hangs low from the middle of the ceiling. */
export const BULB = { x: 1305, y: 420, cordTop: -300 };
/** Gecko spots (per setup the shot picks the one in frame). */
export const GECKO_ZONES = {
  bulb: { x0: 1215, x1: 1300, y: 330 },
  shelfWall: { x0: 2130, x1: 2310, y: 490 },
  sinkTiles: { x0: 760, x1: 1020, y: 820 },
} as const;
export type GeckoZone = keyof typeof GECKO_ZONES;
