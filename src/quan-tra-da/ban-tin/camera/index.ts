export interface CameraViewport {
  x: number;
  y: number;
  zoom: number;
}

export const LANDSCAPE_WIDTH = 1920;
export const LANDSCAPE_HEIGHT = 1080;

/** Exact portrait-to-landscape mapping (LAYOUT V3). */
const PORTRAIT_TO_LANDSCAPE_OFFSET_X = 420;
const PORTRAIT_TO_LANDSCAPE_OFFSET_Y = -518.4;
const PORTRAIT_TO_LANDSCAPE_SCALE_Y = 1080 / 1075.2;

/** Master Wide Shot crop (x 10–74%, y 3–67% of unzoomed 1920x1080 landscape). */
export const WS_CAMERA: CameraViewport = {
  x: 192,
  y: 32.4,
  zoom: 1.5625,
};

export type CameraFraming = 'CU' | 'MCU' | 'MS';

const FRAMING_HEAD_HEIGHT_RATIO: Record<CameraFraming, number> = {
  CU: 0.45,
  MCU: 0.28,
  MS: 0.18,
};

export interface CameraTargetHeadBox {
  /** Center X in unzoomed 1920x1080 landscape coordinates. */
  x: number;
  /** Eye Y in unzoomed 1920x1080 landscape coordinates. */
  eyeY: number;
  /** Full head height in unzoomed 1920x1080 landscape coordinates. */
  headHeight: number;
  /** Shoulder half-width in unzoomed 1920x1080 landscape coordinates. */
  shoulderHalfW: number;
  /** Top of head Y in unzoomed 1920x1080 landscape coordinates. */
  headTopY: number;
  /** Shoulder line Y in unzoomed 1920x1080 landscape coordinates. */
  shoulderBottomY: number;
}

export interface PortraitCharacterMetrics {
  portraitX: number;
  portraitY: number;
  scale: number;
  headRadius?: number;
  torsoHeight?: number;
  shoulderWidth?: number;
  /** Seat drop in character space (0 when `seatDropOverride={0}`). */
  seatDrop?: number;
}

/** Converts a portrait-space character placement into an unzoomed landscape `CameraTargetHeadBox`. */
export function portraitCharacterToHeadBox({
  portraitX,
  portraitY,
  scale,
  headRadius = 56,
  torsoHeight = 126,
  shoulderWidth = 92,
  seatDrop = 0,
}: PortraitCharacterMetrics): CameraTargetHeadBox {
  const pelvisY = portraitY + seatDrop * scale;
  const headCenterPortraitY = pelvisY - (torsoHeight + headRadius * 1.22) * scale;
  const eyePortraitY = headCenterPortraitY - headRadius * 0.08 * scale;
  const headTopPortraitY = headCenterPortraitY - headRadius * 0.95 * scale;
  const shoulderPortraitY = pelvisY - torsoHeight * 0.72 * scale;

  const toLandscapeY = (py: number) =>
    (py + PORTRAIT_TO_LANDSCAPE_OFFSET_Y) * PORTRAIT_TO_LANDSCAPE_SCALE_Y;

  const lx = PORTRAIT_TO_LANDSCAPE_OFFSET_X + portraitX;
  const eyeY = toLandscapeY(eyePortraitY);
  const headTopY = toLandscapeY(headTopPortraitY);
  const shoulderBottomY = toLandscapeY(shoulderPortraitY);
  const headHeight = headRadius * 1.9 * scale * PORTRAIT_TO_LANDSCAPE_SCALE_Y;
  const shoulderHalfW = shoulderWidth * 0.56 * scale;

  return {
    x: lx,
    eyeY,
    headHeight,
    shoulderHalfW,
    headTopY,
    shoulderBottomY,
  };
}

function clampCropToSetBounds(x: number, y: number, zoom: number): CameraViewport {
  const safeZoom = Math.max(1, zoom);
  const cropW = LANDSCAPE_WIDTH / safeZoom;
  const cropH = LANDSCAPE_HEIGHT / safeZoom;
  return {
    x: Math.max(0, Math.min(LANDSCAPE_WIDTH - cropW, x)),
    y: Math.max(0, Math.min(LANDSCAPE_HEIGHT - cropH, y)),
    zoom: safeZoom,
  };
}

export interface FrameOnOptions {
  /** Horizontal target offset as fraction of frame width (+ = target toward SCREEN-RIGHT). */
  offsetX?: number;
}

/**
 * Computes a 16:9 crop framed on `target` at `CU` (head ~45%), `MCU` (~28%), or `MS` (~18%),
 * placing eyes on the upper-third line and clamping to the 1920x1080 set bounds.
 */
export function frameOn(
  target: CameraTargetHeadBox,
  framing: CameraFraming,
  opts?: FrameOnOptions
): CameraViewport {
  const headRatio = FRAMING_HEAD_HEIGHT_RATIO[framing];
  const zoom = (headRatio * LANDSCAPE_HEIGHT) / Math.max(20, target.headHeight);
  const cropW = LANDSCAPE_WIDTH / zoom;
  const cropH = LANDSCAPE_HEIGHT / zoom;

  const targetScreenFracX = 0.5 + (opts?.offsetX ?? 0);
  const rawX = target.x - cropW * targetScreenFracX;
  const rawY = target.eyeY - cropH / 3;
  return clampCropToSetBounds(rawX, rawY, zoom);
}

/**
 * Smallest 16:9 crop containing both targets' heads + shoulders with ~12% margin,
 * never wider than `WS_CAMERA`.
 */
export function frameTwo(
  a: CameraTargetHeadBox,
  b: CameraTargetHeadBox
): CameraViewport {
  return frameGroup([a, b], 1.24);
}

/**
 * Smallest 16:9 crop containing all listed targets' heads + shoulders with ~10% margin,
 * never wider than `WS_CAMERA`.
 */
export function frameGroup(
  targets: readonly CameraTargetHeadBox[],
  marginFactor: number = 1.2
): CameraViewport {
  if (targets.length === 0) return WS_CAMERA;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const t of targets) {
    minX = Math.min(minX, t.x - t.shoulderHalfW);
    maxX = Math.max(maxX, t.x + t.shoulderHalfW);
    minY = Math.min(minY, t.headTopY);
    maxY = Math.max(maxY, t.shoulderBottomY);
  }

  const boxW = Math.max(100, maxX - minX);
  const boxH = Math.max(100, maxY - minY);
  const neededW = boxW * marginFactor;
  const neededH = boxH * marginFactor;
  const zoomFromW = LANDSCAPE_WIDTH / neededW;
  const zoomFromH = LANDSCAPE_HEIGHT / neededH;
  const zoom = Math.max(WS_CAMERA.zoom, Math.min(zoomFromW, zoomFromH));

  const cropW = LANDSCAPE_WIDTH / zoom;
  const cropH = LANDSCAPE_HEIGHT / zoom;
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  return clampCropToSetBounds(cx - cropW * 0.5, cy - cropH * 0.5, zoom);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** Smoothly interpolates between two camera crops over `t in [0, 1]` using ease-in-out. */
export function interpolateCameras(
  from: CameraViewport,
  to: CameraViewport,
  rawT: number
): CameraViewport {
  const t = easeInOutCubic(rawT);
  const fromW = LANDSCAPE_WIDTH / from.zoom;
  const toW = LANDSCAPE_WIDTH / to.zoom;
  const cropW = fromW + (toW - fromW) * t;
  const zoom = LANDSCAPE_WIDTH / cropW;
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  return clampCropToSetBounds(x, y, zoom);
}

/** Deterministic pseudo-random camera shake (±amplitudePx) for `durationFrames` starting at `startFrame`. */
export function applyCameraShake(
  camera: CameraViewport,
  frame: number,
  startFrame: number,
  durationFrames: number,
  amplitudePx: number = 6
): CameraViewport {
  if (frame < startFrame || frame >= startFrame + durationFrames) {
    return camera;
  }
  const idx = frame - startFrame + 1;
  const s1 = Math.sin(idx * 12.9898 + 1.23) * 43758.5453;
  const s2 = Math.sin(idx * 78.233 + 4.56) * 43758.5453;
  const rx = ((s1 - Math.floor(s1)) * 2 - 1) * (amplitudePx / camera.zoom);
  const ry = ((s2 - Math.floor(s2)) * 2 - 1) * (amplitudePx / camera.zoom);
  return clampCropToSetBounds(camera.x + rx, camera.y + ry, camera.zoom);
}
