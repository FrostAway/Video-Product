/**
 * Camera / viewport context shared by core (VirtualCamera, SplitStage) and craft (parallax, life counter).
 * All rects are WORLD coordinates (the 1920×1080 set space before the camera transform).
 */
import { createContext, useContext } from 'react';
import { HEIGHT, WIDTH } from '../constants';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CameraState {
  /** World point at the centre of the view. */
  x: number;
  y: number;
  zoom: number;
  rotate: number;
  /** Visible world rect (camera view, intersected with the half clip inside a SplitStage). */
  view: Rect;
}

export const FULL_FRAME: Rect = { x: 0, y: 0, w: WIDTH, h: HEIGHT };

export const DEFAULT_CAMERA: CameraState = { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1, rotate: 0, view: FULL_FRAME };

export const CameraContext = createContext<CameraState>(DEFAULT_CAMERA);

export const useCamera = () => useContext(CameraContext);

export const intersects = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const intersect = (a: Rect, b: Rect): Rect => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  return { x, y, w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x), h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y) };
};

/** World rect seen through a camera centred at (x, y) with `zoom`, optionally limited to a screen-space clip rect. */
export const cameraView = (x: number, y: number, zoom: number, screenClip: Rect = FULL_FRAME): Rect => ({
  x: x + (screenClip.x - WIDTH / 2) / zoom,
  y: y + (screenClip.y - HEIGHT / 2) / zoom,
  w: screenClip.w / zoom,
  h: screenClip.h / zoom,
});
