/**
 * HuyRoom — world geometry (one canvas, ~3600 × 1500 units; drawn from x −400…3700, y −300…1700 so every
 * camera setup is covered). 1 unit ≈ 1 px at zoom 1; Huy stands ~660 units tall (scale 1.3).
 * Layout frame-left → frame-right: entrance door + hook → nightstand → bed under the window → fan, books,
 * guitar → desk in the frame-right corner (side wall recedes beyond x = CORNER_X).
 * Huy's room: 4th floor of an old tube house near Long Bien bridge, Ha Noi.
 */
import type { Rect } from '../../core/cameraContext';

export const ROOM = {
  /** Drawn extents (beyond the visible room so wide shots never see an edge). */
  minX: -400,
  maxX: 3700,
  minY: -420,
  maxY: 1820,
  /** Ceiling meets the back wall. */
  ceilingY: 40,
  /** Back wall meets the floor. */
  floorY: 1180,
  /** Characters standing in front of the furniture put their feet here. */
  standY: 1255,
  /** Back corner where the frame-right side wall starts receding. */
  cornerX: 3360,
  /** Back corner where the frame-left side wall starts receding. */
  leftCornerX: 40,
} as const;

/** One-point perspective: side walls, ceiling and floor lines converge here (near the window). */
export const VP = { x: 1600, y: 560 };

/** Point at x along the ray from VP through (x0, y0) — for side-wall / ceiling / floor edges. */
export const alongRay = (x0: number, y0: number, x: number) => ({ x, y: VP.y + (y0 - VP.y) * ((x - VP.x) / (x0 - VP.x)) });

export const WINDOW: Rect = { x: 1340, y: 300, w: 520, h: 520 };
export const WINDOW_CENTER = { x: WINDOW.x + WINDOW.w / 2, y: WINDOW.y + WINDOW.h / 2 };
/** Far layers (sky, skyline, neighbour wall) are authored for a camera centred here. */
export const VIEW_ANCHOR = { x: 1600, y: 600 };
export const ROD_Y = 262;

export const DOOR: Rect = { x: 170, y: 380, w: 370, h: 805 };
export const HOOK = { x: 640, y: 560 };
export const MIRROR: Rect = { x: 760, y: 410, w: 96, h: 140 };
export const SHELF = { x: 720, y: 860, w: 190 };
export const NIGHTSTAND: Rect = { x: 1040, y: 1010, w: 130, h: 175 };
export const BED = { x: 1200, x2: 2110, mattressY: 960, frameY: 1040, headTop: 860, footTop: 975 };
/** Rug from under the bed's front rail forward (Huy sits ON it in floorByBed). */
export const RUG: Rect = { x: 1250, y: 1150, w: 800, h: 170 };
/** Huy lying on his side in bed (pelvis; rotated −90°, head toward frame-left on his pillow). */
export const LYING = { x: 1600, y: 890 };
export const FAN = { x: 2330, headY: 800, r: 84 };
export const DESK = { x: 2620, x2: 3300, topY: 880 };
export const MONITOR: Rect = { x: 2880, y: 640, w: 280, h: 200 };
export const LAMP = { baseX: 3250, headX: 3188, headY: 696 };
export const CORKBOARD: Rect = { x: 2650, y: 370, w: 250, h: 200 };
export const CLOCKS = { hn: { x: 3010, y: 440 }, to: { x: 3200, y: 440 }, r: 50 };
export const POSTER_PATCH: Rect = { x: 2235, y: 380, w: 210, h: 280 };
export const TUBE = { x: 1690, x2: 2110, y: 46 };
