/**
 * ep09 "action movie" camera toolkit. Everything here is a pure function of the frame: no timers, no state.
 * A camera looks at world point (centerX, centerY) with `zoom` and `rotationDeg` (+ = picture rolls
 * clockwise, i.e. its top tilts toward SCREEN-RIGHT).
 */
import { random } from 'remotion';
import { HEIGHT, WIDTH } from '../../../series.config';

export interface Camera {
  centerX: number;
  centerY: number;
  zoom: number;
  rotationDeg: number;
}

/** Size of the picture the camera fills (full frame, or one half of a split). */
export interface Viewport {
  width: number;
  height: number;
}

export const FULL_FRAME: Viewport = { width: WIDTH, height: HEIGHT };

/** The set's master framing. */
export const WS: Camera = { centerX: WIDTH / 2, centerY: HEIGHT / 2, zoom: 1, rotationDeg: 0 };

export const CRASH_FRAMES = 6;
export const WHIP_FRAMES = 5;
/** LOW_ANGLE: the frame sits this fraction of its height lower, and the framed character stretches. */
export const LOW_ANGLE_SHIFT = 0.06;
export const LOW_ANGLE_STRETCH = 1.08;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/**
 * Framing by head height: `headPx` on screen for a head `headWorld` world px tall, with the eyes at
 * `eyeAt` (fraction of the viewport height; the upper third line by default).
 */
export const frameOn = (
  face: { x: number; y: number },
  headWorld: number,
  headPx: number,
  { viewport = FULL_FRAME, eyeAt = 1 / 3 }: { viewport?: Viewport; eyeAt?: number } = {}
): Camera => {
  const zoom = headPx / headWorld;
  return {
    centerX: face.x,
    centerY: face.y + (viewport.height * (0.5 - eyeAt)) / zoom,
    zoom,
    rotationDeg: 0,
  };
};

export const lowAngle = (c: Camera, viewport: Viewport = FULL_FRAME): Camera => ({
  ...c,
  centerY: c.centerY + (viewport.height * LOW_ANGLE_SHIFT) / c.zoom,
});

export const mixCamera = (a: Camera, b: Camera, p: number): Camera => ({
  centerX: lerp(a.centerX, b.centerX, p),
  centerY: lerp(a.centerY, b.centerY, p),
  zoom: lerp(a.zoom, b.zoom, p),
  rotationDeg: lerp(a.rotationDeg, b.rotationDeg, p),
});

/** CRASH_ZOOM: previous camera → target in 6 frames, easeOutExpo. */
export const crashZoom = (from: Camera, to: Camera, frameInShot: number) =>
  mixCamera(from, to, easeOutExpo(clamp01(frameInShot / CRASH_FRAMES)));

/** WHIP_PAN: slide to the target in 5 frames, ease in-out. */
export const whipPan = (from: Camera, to: Camera, frameInShot: number) =>
  mixCamera(from, to, easeInOut(clamp01(frameInShot / WHIP_FRAMES)));

/** PUSH_IN: +`amount` zoom, linear over the shot. */
export const pushIn = (c: Camera, progress: number, amount = 0.08): Camera => ({
  ...c,
  zoom: c.zoom * (1 + amount * clamp01(progress)),
});

export const dutch = (c: Camera, deg: number): Camera => ({ ...c, rotationDeg: deg });

/** SHAKE: ± `px` screen px, deterministic per frame, decaying to 0 over `frames` (0 = no decay: handheld). */
export const shake = (c: Camera, px: number, elapsedFrames: number, frames: number, seed: string): Camera => {
  const f = Math.floor(elapsedFrames);
  if (f < 0 || (frames > 0 && f >= frames)) return c;
  const decay = frames > 0 ? 1 - f / frames : 1;
  const offset = (axis: string) => ((random(`${seed}-${axis}-${f}`) * 2 - 1) * px * decay) / c.zoom;
  return { ...c, centerX: c.centerX + offset('x'), centerY: c.centerY + offset('y') };
};

/** Keeps the picture inside the 1080x1920 set (raising the zoom first if a roll would expose a corner). */
export const clampCamera = (c: Camera, viewport: Viewport = FULL_FRAME): Camera => {
  const rad = (Math.abs(c.rotationDeg) * Math.PI) / 180;
  const boxW = viewport.width * Math.cos(rad) + viewport.height * Math.sin(rad);
  const boxH = viewport.width * Math.sin(rad) + viewport.height * Math.cos(rad);
  const zoom = Math.max(c.zoom, boxW / WIDTH, boxH / HEIGHT);
  const halfW = boxW / zoom / 2;
  const halfH = boxH / zoom / 2;
  return {
    ...c,
    zoom,
    centerX: Math.max(halfW, Math.min(WIDTH - halfW, c.centerX)),
    centerY: Math.max(halfH, Math.min(HEIGHT - halfH, c.centerY)),
  };
};

/** The svg viewBox of a camera (roll is applied separately, around the centre). */
export const viewBoxOf = (c: Camera, viewport: Viewport = FULL_FRAME) => {
  const width = viewport.width / c.zoom;
  const height = viewport.height / c.zoom;
  return `${c.centerX - width / 2} ${c.centerY - height / 2} ${width} ${height}`;
};

/** World point → px inside the viewport (ignores roll). */
export const toScreen = (c: Camera, point: { x: number; y: number }, viewport: Viewport = FULL_FRAME) => ({
  x: (point.x - c.centerX) * c.zoom + viewport.width / 2,
  y: (point.y - c.centerY) * c.zoom + viewport.height / 2,
});
