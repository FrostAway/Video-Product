import type React from 'react';
import type { ShopDogSetProps } from './dog/dogTypes';

export type StallLighting = 'day' | 'power_off' | 'night';

export interface StallCamera {
  x: number;
  y: number;
  zoom: number;
}

export interface StallTableItemsOptions {
  /** Vertical jump offset in px for the 4 tea glasses. */
  glassJump?: number;
  /** When true, tips one glass on the table with an amber spill. */
  glassSpill?: boolean;
}

export type TableSlotName =
  | 'table_slot_left'
  | 'table_slot_right'
  | 'table_slot_back'
  | 'table_slot_front_left'
  | 'table_slot_front_right';

export type StallStoolPlacement =
  | {
      slot: TableSlotName;
      color?: 'red' | 'blue' | string;
      scale?: number;
      flip?: boolean;
      shadow?: boolean;
    }
  | {
      x: number;
      y: number;
      color?: 'red' | 'blue' | string;
      scale?: number;
      flip?: boolean;
      shadow?: boolean;
    };

export interface CounterItemPosition {
  x: number;
  /** Optional Y override (defaults to `TRA_DA_STALL_ANCHORS.counter_top.y`). */
  y?: number;
  visible?: boolean;
}

export interface CounterItemsLayout {
  tv?: CounterItemPosition;
  cupTray?: CounterItemPosition;
  teapot?: CounterItemPosition;
  thermos?: CounterItemPosition;
  candyJars?: CounterItemPosition & { count?: number };
  seedPackets?: CounterItemPosition & { count?: number; spacing?: number };
}

export const DEFAULT_COUNTER_LAYOUT: Required<{
  cupTray: { x: number; y: number; visible: boolean };
  teapot: { x: number; y: number; visible: boolean };
  thermos: { x: number; y: number; visible: boolean };
  candyJars: { x: number; y: number; count: number; visible: boolean };
}> = {
  cupTray: { x: 465, y: 900, visible: true },
  teapot: { x: 485, y: 892, visible: true },
  thermos: { x: 562, y: 900, visible: true },
  candyJars: { x: 622, y: 900, count: 3, visible: true },
};

export type StallAspect = 'portrait' | 'landscape';

export interface TraDaStallProps extends ShopDogSetProps {
  /** Canvas aspect: `'portrait'` (1080x1920, default for ep01–ep03) or `'landscape'` (1920x1080, bt01+). */
  aspect?: StallAspect;
  lighting?: StallLighting;
  /** Fan blades rotate when true, ease smoothly to a stop over ~1s when false. Defaults to true for 'day', false for 'power_off'/'night'. */
  fanSpinning?: boolean;
  /** Optional frame at which the fan switched off (drives the ~1s ease-out deceleration; defaults to frame 0). */
  fanStopFrame?: number;
  /** Custom TV screen content inside `tv_screen_rect` (100x68 local viewport). */
  tvScreen?: React.ReactNode;
  /** Forces TV screen black `#111111`. Defaults to true for 'power_off'/'night'. */
  tvOff?: boolean;
  /** Optional blur in px applied to the Far layer (useful for close-ups). */
  farBlur?: number;
  /** Tableware overrides (jump bounce, spill). */
  tableItems?: StallTableItemsOptions;
  /** Optional list of stools to place around the set; defaults to empty (no stools rendered). */
  stools?: readonly StallStoolPlacement[];
  /** Optional position/visibility overrides for counter items (teapot, thermos, jars, cup tray). */
  counterLayout?: CounterItemsLayout;
  /** Camera pan/zoom applied with per-layer depth parallax (see `STALL_DEPTH`). At rest (none) nothing moves. */
  camera?: StallCamera;
  /** Bàng tree leaf season (default `'winter'`: 3–4 leaves turn red-orange). */
  leafSeason?: LeafSeason;
  /**
   * Light looping ambient motion (clouds, leaf shadows, laundry, tea steam, sparrows, falling leaf,
   * sun shafts). Default `true`; `false` renders the exact static set.
   */
  ambient?: boolean;
  /** Debug overlay drawing small labeled markers at every neutral anchor in `TRA_DA_STALL_ANCHORS`. */
  showAnchors?: boolean;
  /** Whether to render the generic foreground motorbike at bottom screen-right (default `true`). */
  showForegroundBike?: boolean;
  /** Optional custom foreground bike slot rendered at bottom SCREEN-RIGHT in landscape mode (e.g. `TaiMotorbike`). */
  foregroundBike?: React.ReactNode;
  /** Optional layer rendered behind the wooden counter (e.g. Lực as news anchor) in landscape mode. */
  behindCounter?: React.ReactNode;
  /** Optional props placed on top of the foreground tea table (e.g. open DebtTallyPage) in landscape mode. */
  onTable?: React.ReactNode;
  /** Optional vertical offset (portrait px) for the tea table + tableware in landscape mode. */
  tableOffsetY?: number;
  /** Optional top-level overlay layer (e.g. NewsPanel, RentCounter) rendered above foreground elements in landscape mode. */
  overlay?: React.ReactNode;
  /** Optional children rendered inside the root SVG. */
  children?: React.ReactNode;
}

/** Art-style constants matching `@pinla/character-kit` (two-pass thick-stroke outline, flat cel fills). */
export const STALL_STYLE = {
  strokeColor: '#1E1A18',
  strokeWidth: 3.5,
  outlineWidth: 7,
} as const;

/**
 * Ordered depth layers of the set (parallax factor per layer, back to front):
 * L0 sky 0.1 | L1 far skyline 0.25 | L2 yellow house wall 0.6 | L2b tree + power pole + wires 0.7 |
 * L3 awning, shutter, counter & counter items 0.85 | L4 floor, table, fan 1.0 |
 * motorbike 1.15 (unchanged) | L5 foreground leaves 1.25.
 */
export const STALL_DEPTH = {
  sky: 0.1,
  skyline: 0.25,
  wall: 0.6,
  treePole: 0.7,
  stall: 0.85,
  floor: 1.0,
  bike: 1.15,
  leaves: 1.25,
} as const;

/**
 * Factors of the four exported layer components (`TraDaStall.Far/Mid/Near/Foreground`).
 * Episodes use these to keep characters on the same plane as the set (Chú Bảy behind the counter uses `mid`).
 */
export const PARALLAX_FACTORS = {
  far: STALL_DEPTH.wall,
  mid: STALL_DEPTH.stall,
  near: STALL_DEPTH.floor,
  foreground: STALL_DEPTH.bike,
} as const;

/** Bàng (Indian almond) leaf season: `'winter'` tints a few leaves red-orange. */
export type LeafSeason = 'green' | 'winter';

/** Daylight effects (sun wash, rims, light pool, shafts) are drawn for every lighting except night. */
export const isSunlit = (lighting: StallLighting | undefined) => lighting !== 'night';

/** Sun light / shade palette (sun from frame top-LEFT, ~35° down). */
export const SUN_LIGHT = {
  rimHighlight: '#FFF6DC',
  rimHighlightOpacity: 0.4,
  rimShade: '#7A4A2A',
  rimShadeOpacity: 0.25,
  contactShadow: '#5E2A1C',
  contactShadowOpacity: 0.3,
  awningShadow: '#2E3A4A',
  awningShadowOpacity: 0.22,
} as const;

export interface LayerBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Drawn overscan bounds (in layer-local 1080x1920 coordinates) for each TraDaStall depth layer.
 * Every layer extends >= 480 px horizontally on each side and >= 10% vertically top & bottom
 * so MS/MCU/CU pans never reveal a set edge.
 */
export const SET_LAYER_BOUNDS: Record<keyof typeof PARALLAX_FACTORS, LayerBounds> = {
  far: { minX: -480, maxX: 1560, minY: -220, maxY: 2120 },
  mid: { minX: -480, maxX: 1560, minY: -220, maxY: 2120 },
  near: { minX: -520, maxX: 1600, minY: -220, maxY: 2140 },
  foreground: { minX: -600, maxX: 1680, minY: -240, maxY: 2160 },
};

/**
 * Computes an SVG transform string for a given depth layer around the 1080x1920 frame center.
 */
export function getParallaxTransform(
  camera: StallCamera | undefined,
  factor: number
): string | undefined {
  if (!camera) return undefined;
  const cx = 540;
  const cy = 960;
  const z = 1 + (camera.zoom - 1) * factor;
  const tx = -camera.x * factor;
  const ty = -camera.y * factor;
  return `translate(${cx + tx}, ${cy + ty}) scale(${z}) translate(${-cx}, ${-cy})`;
}

/**
 * Neutral suggested placement anchors in master-shot 1080x1920 frame coordinates.
 * The shared set does not own character placement or stool assignments.
 */
export const TRA_DA_STALL_ANCHORS = {
  /** Suggested seat-top slot on screen-left of the table. */
  table_slot_left: { x: 185, y: 1320 },
  /** Suggested seat-top slot on screen-right of the table (keeps seated figure <= 920px). */
  table_slot_right: { x: 805, y: 1320 },
  /** Suggested seat-top slot behind the table center (knees just behind tabletop back edge). */
  table_slot_back: { x: 495, y: 1275 },
  /** Suggested seat-top / footrest slot in lower-front screen-left of the table. */
  table_slot_front_left: { x: 345, y: 1470 },
  /** Suggested seat-top / footrest slot in lower-front screen-right of the table. */
  table_slot_front_right: { x: 645, y: 1470 },
  /** Suggested standing/squatting spot behind counter (screen-left). */
  counter_back_left: { x: 310, y: 895 },
  /** Suggested standing/squatting spot behind counter (center). */
  counter_back_center: { x: 540, y: 895 },
  /** Suggested standing/squatting spot behind counter (screen-right). */
  counter_back_right: { x: 755, y: 895 },
  /** Low aluminum table top surface line & bounding rect (1.3x scale). */
  table_top: { y: 1210, x: 294, width: 403, height: 60 },
  /** Low wooden counter top surface line & span. */
  counter_top: { y: 900, x: 195, width: 690 },
  /** CRT TV screen inner viewport rect (100x68). */
  tv_screen_rect: { x: 237, y: 808, width: 100, height: 68 },
  /** Default resting position of the teapot on the counter tray. */
  teapot_position: { x: 485, y: 892 },
  /** Base resting positions of the 4 ribbed tea glasses on the 1.3x aluminum table. */
  glass_positions: [
    { x: 352, y: 1207 },
    { x: 420, y: 1194 },
    { x: 570, y: 1194 },
    { x: 638, y: 1207 },
  ] as const,
} as const;
