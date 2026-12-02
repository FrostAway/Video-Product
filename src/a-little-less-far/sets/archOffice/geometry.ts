/**
 * ArchOffice — world geometry.
 * 1) Studio (~3600 × 1500, 3rd floor of a 1900s converted brick warehouse in Toronto, King West):
 *    Frame-left → frame-right: glass entrance door → snake plant → pin-up wall & model table → plotter →
 *    big steel-frame factory windows (3 bays) with MAI'S DESK (hero area) in front → monstera → heavy fire door.
 * 2) Stairwell sub-set (1920 × 1200):
 *    Upper landing (frame-left) with fire door + EXIT sign → 6+ concrete steps (riser 0.10 H = 108, tread
 *    0.16 H = 172) descending frame-left → frame-right → lower landing with recycling bin (rejected model).
 */
import type { Rect } from '../../core/cameraContext';
import { HEIGHT } from '../../constants';

export const STUDIO = {
  minX: -400,
  maxX: 4000,
  minY: -360,
  maxY: 1760,
  ceilingY: 40,
  floorY: 1180,
  standY: 1260,
  leftCornerX: 240,
  rightCornerX: 3360,
} as const;

/** Big steel-frame factory windows (3 bays on the back wall, behind Mai's desk). */
export const WINDOW_BAYS: readonly Rect[] = [
  { x: 1800, y: 180, w: 350, h: 640 },
  { x: 2190, y: 180, w: 350, h: 640 },
  { x: 2580, y: 180, w: 350, h: 640 },
];
export const WINDOW_SPAN: Rect = { x: 1800, y: 180, w: 1130, h: 640 };
export const WINDOW_CENTER = { x: WINDOW_SPAN.x + WINDOW_SPAN.w / 2, y: WINDOW_SPAN.y + WINDOW_SPAN.h / 2 };

/** Parallax anchor for Toronto skyline & sky (centred on the main factory windows). */
export const VIEW_ANCHOR = { x: WINDOW_CENTER.x, y: WINDOW_CENTER.y };

/** One-point perspective vanishing point near the windows. */
export const VP = { x: WINDOW_CENTER.x - 160, y: 560 };
export const alongRay = (x0: number, y0: number, x: number) => ({
  x,
  y: VP.y + (y0 - VP.y) * ((x - VP.x) / (x0 - VP.x)),
});

/** Hero raindrop target inside the middle factory window (for glassECU, shot 12). */
export const GLASS_HERO = { x: 2365, y: 470 };

/** Studio glass entrance door (frame-left; match cut in shot 8 with Huy's door). */
export const OFFICE_DOOR: Rect = { x: 340, y: 500, w: 340, h: 680 };

/** Pin-up wall, model table, and plotter (left-mid studio). */
export const PINUP_WALL: Rect = { x: 840, y: 310, w: 640, h: 430 };
export const MODEL_TABLE = { x: 890, x2: 1470, topY: 985 };
export const PLOTTER: Rect = { x: 1520, y: 840, w: 230, h: 340 };

/** Mai's desk (hero area, in front of the factory windows). */
export const MAI_DESK = { x: 1980, x2: 2740, topY: 980 };
export const MAI_CHAIR = { x: 2360, seatY: 1030 };
export const MAI_MONITORS = {
  left: { x: 2050, y: 810, w: 170, h: 112 },
  right: { x: 2515, y: 810, w: 170, h: 112 },
} as const;
export const MAI_CUP = { x: 2245, y: MAI_DESK.topY - 8 };
export const MAI_PHONE = { x: 2278, y: MAI_DESK.topY - 34 };
export const MAI_PHIN = { x: 2150, y: MAI_DESK.topY - 10 };
export const MAI_CLOCK = { x: 2470, y: MAI_DESK.topY - 30, r: 22 };
export const MAI_HOUSE_MODEL = { x: 2625, y: MAI_DESK.topY - 12 };
export const MAI_LUNCH = { x: 2350, y: MAI_DESK.topY - 14 };

/** Plants and fire door (frame-right end of the studio). */
export const SNAKE_PLANT = { x: 755, y: STUDIO.floorY };
export const MONSTERA = { x: 2945, y: STUDIO.floorY };
export const STUDIO_FIRE_DOOR: Rect = { x: 3060, y: 520, w: 230, h: 660 };

/** Warm pendant lamps over shared desks (frame-left → frame-right). */
export const PENDANTS = [
  { x: 1180, y: 390 },
  { x: 2160, y: 390 },
  { x: 2620, y: 390 },
] as const;

// ---------------------------------------------------------------------------
// Stairwell sub-set (1920 × 1200)
// Proper concrete stairs: riser 0.10 H (108 px), tread 0.16 H (172 px), 6 steps + landings.
// ---------------------------------------------------------------------------

export const STAIR_RISER = Math.round(HEIGHT * 0.1); // 108 px
export const STAIR_TREAD = Math.round(HEIGHT * 0.16); // 172.8 -> 173 px
export const STAIR_COUNT = 6;

export const STAIRWELL = {
  minX: -200,
  maxX: 2120,
  minY: -200,
  maxY: 1320,
  ceilingY: 40,
  upperLandingX: 460,
  upperLandingY: 310,
  lowerLandingY: 310 + STAIR_COUNT * STAIR_RISER, // 958
  lowerLandingX: 460 + STAIR_COUNT * STAIR_TREAD, // 1498
} as const;

/** Step i (0..STAIR_COUNT-1) top-left corner in stairwell world coordinates. */
export const stairStep = (i: number) => ({
  x: STAIRWELL.upperLandingX + i * STAIR_TREAD,
  y: STAIRWELL.upperLandingY + i * STAIR_RISER,
});

export const STAIR_FIRE_DOOR: Rect = { x: 90, y: 60, w: 210, h: 250 };
export const STAIR_EXIT_SIGN: Rect = { x: 130, y: 12, w: 130, h: 42 };
export const STAIR_FLOOR_NUM = { x: 640, y: 260 };
export const STAIR_EXTINGUISHER = { x: 370, y: 210 };
export const STAIR_WINDOW: Rect = { x: 1370, y: 160, w: 250, h: 290 };
export const STAIR_FLUORESCENT = { x: 960, y: 64, w: 340 };
export const STAIR_STAIN = { x: 1580, y: 54 };
export const STAIR_BIN: Rect = { x: 1620, y: STAIRWELL.lowerLandingY - 126, w: 126, h: 126 };
