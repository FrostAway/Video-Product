import type { CharacterId } from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import {
  PARALLAX_FACTORS,
  SET_LAYER_BOUNDS,
  type LayerBounds,
  type StallCamera,
} from '../../sets/tra_da_stall/anchors';
import type {
  ComputedCameraState,
  ResolvedShot,
  ShotCameraOptions,
  ShotFraming,
} from './types';

export interface CharacterStageAnchor {
  x: number;
  y: number;
  scale: number;
  /** Depth layer parallax factor (`0.8` for behind-counter mid layer, `1.0` for table near layer). */
  parallaxFactor: number;
  /** Vertical offset in character-scaled px from pelvis `y` up to head/face center. */
  faceOffsetY?: number;
  /** Vertical offset in character-scaled px from pelvis `y` up to chest center. */
  chestOffsetY?: number;
  /** Vertical offset in character-scaled px from pelvis `y` up to waist center. */
  waistOffsetY?: number;
}

const FRAME_CX = WIDTH * 0.5; // 540
const FRAME_CY = HEIGHT * 0.5; // 960

/**
 * Target screen position where framed subjects sit so they stay clear of:
 * - top Shorts UI (120px),
 * - bottom 20% subtitle/UI band (384px),
 * - right 120px Shorts action buttons.
 */
const SAFE_SUBJECT_SCREEN_X = 505;
const SAFE_SUBJECT_SCREEN_Y = 860;

const QUICK_ZOOM_DURATION_SEC = 0.15;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Computes the visible rectangle `[minX, maxX] x [minY, maxY]` in a layer's local coordinates
 * for a given `camera` and layer parallax `factor`.
 */
export function getLayerVisibleRect(
  camera: StallCamera,
  factor: number
): LayerBounds {
  const zL = 1 + (camera.zoom - 1) * factor;
  return {
    minX: FRAME_CX + (-FRAME_CX + camera.x * factor) / zL,
    maxX: FRAME_CX + (FRAME_CX + camera.x * factor) / zL,
    minY: FRAME_CY + (-FRAME_CY + camera.y * factor) / zL,
    maxY: FRAME_CY + (FRAME_CY + camera.y * factor) / zL,
  };
}

/**
 * Clamps `camera.x` and `camera.y` so that EVERY depth layer's visible rectangle
 * (`far: 0.6`, `mid: 0.8`, `near: 1.0`, `foreground: 1.15`) stays strictly inside
 * that layer's drawn overscan bounds (`SET_LAYER_BOUNDS`).
 * Uses the tightest constraint across all layers so no set edge is ever revealed.
 */
export function clampCameraToLayerBounds(
  camera: StallCamera,
  layerBounds: Record<keyof typeof PARALLAX_FACTORS, LayerBounds> = SET_LAYER_BOUNDS
): StallCamera {
  let minCamX = -Infinity;
  let maxCamX = Infinity;
  let minCamY = -Infinity;
  let maxCamY = Infinity;

  const layers = Object.keys(PARALLAX_FACTORS) as Array<
    keyof typeof PARALLAX_FACTORS
  >;

  for (const key of layers) {
    const factor = PARALLAX_FACTORS[key];
    const bounds = layerBounds[key];
    const zL = 1 + (camera.zoom - 1) * factor;

    const loX = ((bounds.minX - FRAME_CX) * zL + FRAME_CX) / factor;
    const hiX = ((bounds.maxX - FRAME_CX) * zL - FRAME_CX) / factor;
    const loY = ((bounds.minY - FRAME_CY) * zL + FRAME_CY) / factor;
    const hiY = ((bounds.maxY - FRAME_CY) * zL - FRAME_CY) / factor;

    if (loX > minCamX) minCamX = loX;
    if (hiX < maxCamX) maxCamX = hiX;
    if (loY > minCamY) minCamY = loY;
    if (hiY < maxCamY) maxCamY = hiY;
  }

  const clampedX =
    minCamX > maxCamX
      ? (minCamX + maxCamX) * 0.5
      : Math.max(minCamX, Math.min(maxCamX, camera.x));
  const clampedY =
    minCamY > maxCamY
      ? (minCamY + maxCamY) * 0.5
      : Math.max(minCamY, Math.min(maxCamY, camera.y));

  return {
    x: clampedX,
    y: clampedY,
    zoom: camera.zoom,
  };
}

function requireAnchor(
  anchors: Partial<Record<CharacterId, CharacterStageAnchor>>,
  id: CharacterId
): CharacterStageAnchor {
  const anchor = anchors[id];
  if (!anchor) {
    throw new Error(`[framing] Missing stage anchor for character "${id}"`);
  }
  return anchor;
}

/**
 * Computes `StallCamera` (`x`, `y`, `zoom`) + `farBlur` for a shot's framing preset,
 * clamped across all parallax layers so no set edge is ever exposed.
 */
export function computeShotCamera(
  framing: ShotFraming,
  cameraOptions: ShotCameraOptions | undefined,
  anchors: Partial<Record<CharacterId, CharacterStageAnchor>>,
  shotTimeSec: number,
  shotDurationSec: number
): ComputedCameraState {
  if (framing.preset === 'INSERT') {
    return {
      camera: { x: 0, y: 0, zoom: 1 },
      farBlur: 0,
    };
  }

  let baseZoom = 1.0;
  let targetX = FRAME_CX;
  let targetY = FRAME_CY;
  let desiredScreenX = FRAME_CX;
  let desiredScreenY = FRAME_CY;
  let targetParallax: number = PARALLAX_FACTORS.near;
  let defaultFarBlur = 0;

  if (framing.preset === 'WS') {
    baseZoom = 1.0;
    targetX = FRAME_CX;
    targetY = FRAME_CY;
    desiredScreenX = FRAME_CX;
    desiredScreenY = FRAME_CY;
    defaultFarBlur = 0;
  } else if (framing.preset === 'TWO_SHOT') {
    const a = requireAnchor(anchors, framing.targets[0]);
    const b = requireAnchor(anchors, framing.targets[1]);
    const aY = a.y - (a.chestOffsetY ?? 105) * a.scale;
    const bY = b.y - (b.chestOffsetY ?? 105) * b.scale;
    targetX = (a.x + b.x) * 0.5;
    targetY = (aY + bY) * 0.5 + 30;
    desiredScreenX = 500;
    desiredScreenY = 875;
    const spanX = Math.max(220, Math.abs(a.x - b.x) + 320);
    baseZoom = Math.max(1.25, Math.min(1.68, 920 / spanX));
    targetParallax = PARALLAX_FACTORS.near;
    defaultFarBlur = 2.5;
  } else {
    const anchor = requireAnchor(anchors, framing.target);
    const isSmallBackgroundChar = anchor.scale < 0.8;
    targetParallax = anchor.parallaxFactor;
    desiredScreenX = SAFE_SUBJECT_SCREEN_X;
    desiredScreenY = SAFE_SUBJECT_SCREEN_Y;

    if (framing.preset === 'MS') {
      baseZoom = isSmallBackgroundChar ? 2.35 : 1.72;
      targetX = anchor.x;
      targetY = anchor.y - (anchor.waistOffsetY ?? 75) * anchor.scale;
      defaultFarBlur = 2.5;
    } else if (framing.preset === 'MCU') {
      baseZoom = isSmallBackgroundChar ? 2.85 : 2.18;
      targetX = anchor.x;
      targetY = anchor.y - (anchor.chestOffsetY ?? 112) * anchor.scale;
      defaultFarBlur = 5;
    } else {
      // CU (face)
      baseZoom = isSmallBackgroundChar ? 3.45 : 2.85;
      targetX = anchor.x;
      targetY = anchor.y - (anchor.faceOffsetY ?? 155) * anchor.scale;
      defaultFarBlur = 6;
    }
  }

  if (cameraOptions?.zoom !== undefined) {
    baseZoom = cameraOptions.zoom;
  }

  const pushInOpt =
    cameraOptions?.pushIn ??
    ('pushIn' in framing ? framing.pushIn : undefined);
  let zoomMultiplier = 1.0;
  if (pushInOpt) {
    const endFactor = typeof pushInOpt === 'number' ? pushInOpt : 1.08;
    const progress =
      shotDurationSec > 0
        ? Math.max(0, Math.min(1, shotTimeSec / shotDurationSec))
        : 0;
    zoomMultiplier *= 1 + (endFactor - 1) * progress;
  }

  const quickZoomOpt =
    cameraOptions?.quickZoom ??
    ('quickZoom' in framing ? framing.quickZoom : undefined);
  if (quickZoomOpt) {
    const t = easeOutCubic(shotTimeSec / QUICK_ZOOM_DURATION_SEC);
    zoomMultiplier *= 0.9 + 0.1 * t;
  }

  const finalZoom = baseZoom * zoomMultiplier;
  const layerZoom = 1 + (finalZoom - 1) * targetParallax;
  const panX =
    ((targetX - FRAME_CX) * layerZoom + (FRAME_CX - desiredScreenX)) /
      targetParallax +
    (cameraOptions?.x ?? 0);
  const panY =
    ((targetY - FRAME_CY) * layerZoom + (FRAME_CY - desiredScreenY)) /
      targetParallax +
    (cameraOptions?.y ?? 0);

  const clampedCamera = clampCameraToLayerBounds({
    x: panX,
    y: panY,
    zoom: finalZoom,
  });

  return {
    camera: clampedCamera,
    farBlur: cameraOptions?.farBlur ?? defaultFarBlur,
  };
}

export interface FramingValidationWarning {
  shotId: string;
  sample: 'first' | 'middle' | 'last';
  target: string;
  offsetXPct: number;
  offsetYPct: number;
  message: string;
}

/**
 * Samples first, middle, and last frame of every shot and logs/returns any shot
 * where the target character ends up more than 20% off center because of the camera clamp.
 */
export function validateShotFramings(
  resolvedShots: readonly ResolvedShot[],
  anchors: Partial<Record<CharacterId, CharacterStageAnchor>>,
  maxOffCenterRatio: number = 0.2
): FramingValidationWarning[] {
  const warnings: FramingValidationWarning[] = [];

  for (const entry of resolvedShots) {
    const { shot } = entry;
    if (
      shot.framing.preset === 'WS' ||
      shot.framing.preset === 'INSERT'
    ) {
      continue;
    }

    const dur = Math.max(0.001, entry.endSec - entry.startSec);
    const samples: Array<{ label: 'first' | 'middle' | 'last'; t: number }> = [
      { label: 'first', t: 0 },
      { label: 'middle', t: dur * 0.5 },
      { label: 'last', t: dur },
    ];

    let targetX: number;
    let targetY: number;
    let targetParallax: number;
    let targetLabel: string;

    if (shot.framing.preset === 'TWO_SHOT') {
      const a = requireAnchor(anchors, shot.framing.targets[0]);
      const b = requireAnchor(anchors, shot.framing.targets[1]);
      targetX = (a.x + b.x) * 0.5;
      targetY =
        ((a.y - (a.chestOffsetY ?? 105) * a.scale) +
          (b.y - (b.chestOffsetY ?? 105) * b.scale)) *
          0.5 +
        30;
      targetParallax = PARALLAX_FACTORS.near;
      targetLabel = `${shot.framing.targets[0]}+${shot.framing.targets[1]}`;
    } else {
      const a = requireAnchor(anchors, shot.framing.target);
      targetX = a.x;
      targetY =
        a.y -
        (shot.framing.preset === 'CU'
          ? (a.faceOffsetY ?? 155)
          : shot.framing.preset === 'MCU'
            ? (a.chestOffsetY ?? 112)
            : (a.waistOffsetY ?? 75)) *
          a.scale;
      targetParallax = a.parallaxFactor;
      targetLabel = shot.framing.target;
    }

    for (const s of samples) {
      const staticCam =
        typeof shot.camera === 'function' ? undefined : shot.camera;
      const { camera } = computeShotCamera(
        shot.framing,
        staticCam,
        anchors,
        s.t,
        dur
      );
      const zL = 1 + (camera.zoom - 1) * targetParallax;
      const sx = FRAME_CX - camera.x * targetParallax + (targetX - FRAME_CX) * zL;
      const sy = FRAME_CY - camera.y * targetParallax + (targetY - FRAME_CY) * zL;
      const offX = Math.abs(sx - FRAME_CX) / WIDTH;
      const offY = Math.abs(sy - FRAME_CY) / HEIGHT;

      if (offX > maxOffCenterRatio || offY > maxOffCenterRatio) {
        const msg = `[framing] shot=${shot.id} (${s.label}) target=${targetLabel} clamped off-center by x=${(offX * 100).toFixed(1)}%, y=${(offY * 100).toFixed(1)}%`;
        warnings.push({
          shotId: shot.id,
          sample: s.label,
          target: targetLabel,
          offsetXPct: Number((offX * 100).toFixed(1)),
          offsetYPct: Number((offY * 100).toFixed(1)),
          message: msg,
        });
      }
    }
  }

  return warnings;
}
