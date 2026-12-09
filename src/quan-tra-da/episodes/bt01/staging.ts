// Kit view mapping (from @pinla/character-kit rigMath.ts): 'front' (turnX=0) => CHAR-RIGHT on SCREEN-LEFT; 'three_quarter_right' (turnX=+0.5) => turned toward SCREEN-RIGHT (CHAR-RIGHT near camera); 'three_quarter_left' (turnX=-0.5) => turned toward SCREEN-LEFT (CHAR-LEFT near camera).

import {
  computeLocomotionPose,
  computeWalkSlumpedPose,
  type LocomotionGait,
} from '@pinla/character-kit/presets/poses';
import type { CharacterAppearance, CharacterView } from '@pinla/character-kit/types';
import { lucOutfits } from '../../characters/luc';
import { type CounterItemsLayout } from '../../sets/TraDaStall';
import { phongOutfits } from '../../shared/characters/phong';
import { LUC_CHELSEA_LAYER_COLORS, LUC_MU_LAYER_COLORS } from '../../shared/lucTeePresets';
import type { OutfitSpec } from '../../shared/types';

/**
 * Issue-specific styling for Phong in `bt01` (he changes hairstyle and shoes every issue):
 * - Hair comes from the shared `PHONG_HAIR` in `shared/characters/phong.ts` (no per-episode override)
 * - Brand-new white sneakers `#FAFAFA` with neon-orange `#FF7A1A` heel/tongue accent
 */
export const PHONG_BT01_OUTFIT: OutfitSpec = {
  ...phongOutfits.default,
  footwear: 'shoes',
  footwearConfig: {
    color: '#FAFAFA',
    strapColor: '#FF7A1A',
    soleColor: '#FFFFFF',
  },
  colors: {
    ...phongOutfits.default.colors,
    shoes: '#FAFAFA',
    accent: '#D9D9D9',
  },
};

export type LucBt01MiddleLayer = 'default' | 'mu' | 'barca' | 'chelsea';

/**
 * Lực's `bt01` news-anchor outfit (K46 + K47 + K48):
 * - `layered_tee` with outer `dress_shirt_tie` (#FAFAF5 short sleeves, chest pocket CHAR-LEFT + blue pen #2B5BA8,
 *   tie #C0392B with stripes #9E2A20, `tieOffsetDeg: 10`, `tieLength: 0.5`).
 * - Inner collar rims show yellow #F2C94C, dark red #A3192A, blue #2457C5.
 * - Middle layer swaps cleanly on poof peak for MU (S27), Barca vertical stripes (S32), and Chelsea (S47).
 */
export function buildLucBt01Outfit(
  middleLayer: LucBt01MiddleLayer = 'default',
  outerState: 'on' | 'off' = 'on',
  poofProgress = 0
): OutfitSpec {
  const middleBody =
    middleLayer === 'mu'
      ? LUC_MU_LAYER_COLORS.shirt
      : middleLayer === 'barca'
        ? '#1F4FA0'
        : middleLayer === 'chelsea'
          ? LUC_CHELSEA_LAYER_COLORS.shirt
          : '#A3192A';

  const middleCollar =
    middleLayer === 'mu'
      ? LUC_MU_LAYER_COLORS.collar
      : middleLayer === 'barca'
        ? '#1F4FA0'
        : middleLayer === 'chelsea'
          ? LUC_CHELSEA_LAYER_COLORS.collar
          : '#A3192A';

  const barcaStripes =
    middleLayer === 'barca'
      ? { colorA: '#1F4FA0', colorB: '#A3193A', stripeCount: 6 }
      : null;

  return {
    ...lucOutfits.default,
    top: 'layered_tee',
    layeredTeeOuterType: 'dress_shirt_tie',
    dressShirt: {
      shirtColor: '#FAFAF5',
      tieColor: '#C0392B',
      tieStripeColor: '#9E2A20',
      tieOffsetDeg: 10,
      tieLength: 0.5,
      pocketSide: 'left',
      hasPen: true,
      penColor: '#2B5BA8',
    },
    layeredTeeColors: ['#F2C94C', middleBody, LUC_CHELSEA_LAYER_COLORS.shirt, '#FAFAF5'],
    layeredTeeCollarColors: ['#F2C94C', middleCollar, LUC_CHELSEA_LAYER_COLORS.shirt, '#FAFAF5'],
    layeredTeeStripes: [null, barcaStripes, null, null],
    layeredTeeOuterState: outerState,
    layeredTeePoofProgress: poofProgress > 0 && poofProgress < 1 ? poofProgress : undefined,
    footwear: 'flip_flops',
    footwearConfig: {
      color: '#8A5A3B',
      strapColor: '#5C3A24',
      soleColor: '#6E462D',
    },
    colors: {
      ...lucOutfits.default.colors,
      shirt: '#FAFAF5',
      trim: '#F2C94C',
    },
  };
}

/**
 * Landscape canvas constants for news-recap branch "Tin Nóng Như Trà… Đá" (bt01).
 * 16:9 horizontal (1920x1080 @ 30fps), distinct from vertical 9:16 ep01–ep03.
 */
export const BT01_WIDTH = 1920;
export const BT01_HEIGHT = 1080;
export const BT01_FPS = 30;

/** Convert percentage of 1920x1080 frame to SVG pixels. */
export const pctX = (pct: number): number => (pct / 100) * BT01_WIDTH;
export const pctY = (pct: number): number => (pct / 100) * BT01_HEIGHT;

export interface PercentRect {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

export function rectToPx(r: PercentRect) {
  return {
    x: pctX(r.xPct),
    y: pctY(r.yPct),
    width: pctX(r.wPct),
    height: pctY(r.hPct),
  };
}

/**
 * Default master wide shot (WS) camera over the unzoomed 1920x1080 landscape set:
 * crops x 10%–74% (192..1420.8), y 3%–67% (32.4..723.6) and scales 1.5625x to fill 1920x1080.
 */
export const BT01_MASTER_CAMERA = {
  x: 192, // 10% of 1920
  y: 32.4, // 3% of 1080
  zoom: 1.5625, // 1 / 0.64
} as const;

/** Vertical shift (portrait px) positioning the tea table so its far edge covers up to Chú Bảy's hips. */
export const BT01_TABLE_OFFSET_Y = -20;

/**
 * Issue-only staging data for `bt01` ("Tin Nóng Như Trà… Đá — Số 1"), zoomed master WS.
 * Screen-space overlays (`NewsPanel`, `RentCounter`, `bt_peek_right_edge`, `ong_sau_arm`) stay in 1920x1080.
 */
export const BT01_STAGING = {
  /** Counter item overrides for `bt01`: shift TV +5% right, teapot/tray +1.5% right, keep thermos, hide 3 candy jars & shorten seed packets before Lực. */
  counterLayout: {
    tv: { x: 356, y: 900, visible: true },
    cupTray: { x: 483, y: 900, visible: true },
    teapot: { x: 503, y: 892, visible: true },
    candyJars: { x: 622, visible: false },
    seedPackets: { x: 395, count: 4, spacing: 50, visible: true },
  } satisfies CounterItemsLayout,

  /** Characters present at rest on the anchor set. */
  atRest: {
    /**
     * Lực @ bt_anchor_counter: shifted ≈3.5% toward SCREEN-LEFT (portrait x=729) so he is clear
     * of the awning post & calendar, chest-up above counter top (y=900), tablet resting on counter.
     */
    luc: {
      positionId: 'bt_anchor_counter',
      portraitX: 729,
      portraitY: 935,
      view: 'front' as const,
      scale: 0.82,
      z: 10,
      pose: 'hold_tablet_two_hands' as const,
      /** Screen-space tablet center in zoomed master WS for light streak origin. */
      tabletScreenAnchor: {
        xPct: 77.9,
        yPct: 48,
      },
    },
    /**
     * Chú Bảy @ bt_table_chubay: lowered so top of head is level with counter top (y=900),
     * scaled to 0.9x (1.00), behind the tea table, front view.
     */
    chu_bay: {
      positionId: 'bt_table_chubay',
      portraitX: 423,
      portraitY: 1124,
      stoolY: 1202,
      view: 'front' as const,
      scale: 1.0,
      z: 20,
      pose: 'sit_low_stool' as const,
    },
  },

  /** Positions used by visiting characters (defined here; nobody stands there at rest). */
  visitingPositions: {
    /** Behind counter on luc's SCREEN-LEFT side (portrait x=617), three_quarter_right toward luc, masked by counter. */
    bt_behind_counter_mid: {
      portraitX: 617,
      portraitY: 935,
      view: 'three_quarter_right' as const,
      scale: 0.82,
      z: 10,
    },
    /** Behind counter on luc's SCREEN-RIGHT side (portrait x=834, ~1.1 head widths right of luc), three_quarter_left toward luc, masked by counter. */
    bt_behind_counter_right: {
      portraitX: 834,
      portraitY: 935,
      view: 'three_quarter_left' as const,
      scale: 0.82,
      z: 10,
    },
    /** Behind counter behind teapot (portrait x=462, shifted with teapot), masked by counter. */
    bt_behind_counter_left: {
      portraitX: 462,
      portraitY: 935,
      view: 'three_quarter_right' as const,
      scale: 0.82,
      z: 10,
    },
    /** Right of utility pole, inside zoomed frame (portrait x=962, feet y≈1235), three_quarter_left. */
    bt_enter_right: {
      portraitX: 962,
      portraitY: 1010,
      view: 'three_quarter_left' as const,
      scale: 0.95,
      z: 25,
    },
    /** Standing on sidewalk just SCREEN-RIGHT of fan (in front of fan & counter end, <=1/4 far shoulder overlap); hiddenX=92 behind fan. */
    bt_peek_left: {
      portraitX: 212,
      hiddenX: 92,
      portraitY: 980,
      view: 'three_quarter_right' as const,
      scale: 0.82,
      z: 25,
    },
    /** Sidewalk floor just in front of counter base (groundY=1100, ≈2% below counter bottom 1082); behind chu_bay (z=15 < z=20) & table. */
    bt_walk_lane: {
      portraitY: 992,
      groundY: 1100,
      portraitXStart: -150,
      khaiStopX: 525,
      portraitXEnd: 1050,
      scale: 0.82,
      z: 15,
    },
    /** bac_tai's head with half helmet pops in from SCREEN-RIGHT frame edge (screen-space, S59 only). */
    bt_peek_right_edge: {
      headXPct: 94,
      headYPct: 30,
      view: 'side_left' as const,
      scale: 1.1,
    },
    /** ong_sau arm (S42): bottom-left corner of zoomed frame (screen-space). */
    ong_sau_arm: {
      xMaxPct: 10,
      yMinPct: 72,
      yMaxPct: 92,
    },
  },

  /** Reserved screen-space overlay rectangles. */
  reservedRects: {
    /** News panel full mode: x 2–40%, y 6–62%. */
    newsPanelFull: { xPct: 2, yPct: 6, wPct: 38, hPct: 56 } satisfies PercentRect,
    /** News panel compact mode: x 2–20%, y 3–24%. */
    newsPanelCompact: { xPct: 2, yPct: 3, wPct: 18, hPct: 21 } satisfies PercentRect,
    /** Rent counter note: top-right x 78–97%, y 2–9% (clear of shop sign). */
    rentCounterNote: { xPct: 78, yPct: 2, wPct: 19, hPct: 7 } satisfies PercentRect,
  },
} as const;

export interface WalkLaneMotionSpec {
  xStart: number;
  xEnd: number;
  elapsedSec: number;
  durationSec: number;
  fps: number;
  view: CharacterView;
  gait: LocomotionGait | 'walk_slumped';
  proportions: CharacterAppearance['proportions'];
  scale: number;
  startRampSec?: number;
  stopSettleSec?: number;
}

/**
 * Generic `bt_walk_lane` locomotion helper with 1-step accelerate, distance-locked stride phase
 * (planted foot fixed on ground line, zero foot sliding), and 1-step settle to idle.
 */
export function computeWalkLaneMotion({
  xStart,
  xEnd,
  elapsedSec,
  durationSec,
  fps,
  view,
  gait,
  proportions,
  scale,
  startRampSec = 0.25,
  stopSettleSec = 0.22,
}: WalkLaneMotionSpec) {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const dur = Math.max(0.1, durationSec);
  const t = Math.max(0, Math.min(dur, elapsedSec));
  const ramp = Math.min(startRampSec, dur * 0.35);
  const settle = Math.min(stopSettleSec, dur * 0.35);
  const cruiseDur = Math.max(0.01, dur - ramp - settle);
  const totalNorm = 0.5 * ramp + cruiseDur + 0.5 * settle;

  let progress = 0;
  if (t <= ramp && ramp > 0) {
    progress = (0.5 * t * t) / ramp / totalNorm;
  } else if (t <= ramp + cruiseDur) {
    progress = (0.5 * ramp + (t - ramp)) / totalNorm;
  } else {
    const rem = dur - t;
    progress = 1 - (0.5 * rem * rem) / Math.max(0.01, settle) / totalNorm;
  }
  progress = clamp(progress);

  const x = xStart + (xEnd - xStart) * progress;
  const distanceTraveled = Math.abs(x - xStart) / Math.max(0.1, scale);
  const isWalking = elapsedSec >= 0 && elapsedSec < dur;

  const turnX =
    view === 'side_left'
      ? -1
      : view === 'three_quarter_left'
        ? -0.5
        : view === 'three_quarter_right'
          ? 0.5
          : view === 'side_right'
            ? 1
            : 0;

  const loco =
    gait === 'walk_slumped'
      ? computeWalkSlumpedPose(Math.round(t * fps), fps, view, proportions, {
          distanceTraveled,
        })
      : computeLocomotionPose(
          gait,
          Math.round(t * fps),
          fps,
          turnX,
          view === 'back',
          proportions,
          undefined,
          0,
          distanceTraveled
        );

  return {
    x,
    yOffset: isWalking ? loco.bounceY * scale : 0,
    pose: isWalking ? loco.pose : null,
    stridePhase: loco.stridePhase,
    isWalking,
  };
}

const BT01_SEATED_POSES = new Set<string>([
  'sit_chair',
  'sit_typing',
  'slump_desk',
  'sit_floor',
  'sitting_lean_wall',
  'sitting_chin_rest',
  'sitting_curled_sofa',
  'sitting_floor_hug_knees',
  'sit_stairs',
  'sit_low_stool',
  'lean_back_feet_up',
  'squat',
]);

/** Hard rule for bt01: only `chu_bay` may ever receive a seated pose. */
export function assertBt01StandingPose(characterId: string, gesture?: string): void {
  if (
    process.env.NODE_ENV !== 'production' &&
    characterId !== 'chu_bay' &&
    gesture &&
    BT01_SEATED_POSES.has(gesture)
  ) {
    throw new Error(
      `[bt01] Visitor "${characterId}" received seated pose "${gesture}". Only chu_bay may be seated.`
    );
  }
}

export interface EnterExitRightSpec {
  elapsedSec: number;
  durationSec?: number;
  fps: number;
  proportions: CharacterAppearance['proportions'];
  xOutside?: number;
  xMark?: number;
  baseY?: number;
  scale?: number;
  view?: CharacterView;
}

/**
 * Walks a visitor from just outside SCREEN-RIGHT (`xOutside`) to `bt_enter_right` (`xMark`)
 * with distance-locked stride (no foot sliding), then settles to standing `idle`.
 */
export function enterRight({
  elapsedSec,
  durationSec = 0.45,
  fps,
  proportions,
  xOutside = 1140,
  xMark = BT01_STAGING.visitingPositions.bt_enter_right.portraitX,
  baseY = BT01_STAGING.visitingPositions.bt_enter_right.portraitY,
  scale = BT01_STAGING.visitingPositions.bt_enter_right.scale,
  view = 'three_quarter_left',
}: EnterExitRightSpec) {
  const motion = computeWalkLaneMotion({
    xStart: xOutside,
    xEnd: xMark,
    elapsedSec,
    durationSec,
    fps,
    view,
    gait: 'walk',
    proportions,
    scale,
    startRampSec: 0.12,
    stopSettleSec: 0.14,
  });
  return {
    x: motion.x,
    y: baseY + motion.yOffset,
    view,
    gesture: 'idle' as const,
    leftLegTarget: motion.pose?.leftLegTarget,
    rightLegTarget: motion.pose?.rightLegTarget,
    leftArmTarget: motion.pose?.leftArmTarget,
    rightArmTarget: motion.pose?.rightArmTarget,
    stridePhase: motion.stridePhase,
    isWalking: motion.isWalking,
  };
}

/**
 * Walks a visitor from `bt_enter_right` (`xMark`) back out past SCREEN-RIGHT (`xOutside`)
 * with distance-locked stride (no foot sliding).
 */
export function exitRight({
  elapsedSec,
  durationSec = 0.38,
  fps,
  proportions,
  xOutside = 1140,
  xMark = BT01_STAGING.visitingPositions.bt_enter_right.portraitX,
  baseY = BT01_STAGING.visitingPositions.bt_enter_right.portraitY,
  scale = BT01_STAGING.visitingPositions.bt_enter_right.scale,
  view = 'three_quarter_left',
}: EnterExitRightSpec) {
  const motion = computeWalkLaneMotion({
    xStart: xMark,
    xEnd: xOutside,
    elapsedSec,
    durationSec,
    fps,
    view: 'side_right',
    gait: 'walk',
    proportions,
    scale,
    startRampSec: 0.1,
    stopSettleSec: 0.08,
  });
  return {
    x: motion.x,
    y: baseY + motion.yOffset,
    view: motion.isWalking ? ('side_right' as const) : view,
    gesture: 'idle' as const,
    leftLegTarget: motion.pose?.leftLegTarget,
    rightLegTarget: motion.pose?.rightLegTarget,
    leftArmTarget: motion.pose?.leftArmTarget,
    rightArmTarget: motion.pose?.rightArmTarget,
    stridePhase: motion.stridePhase,
    isWalking: motion.isWalking,
  };
}
