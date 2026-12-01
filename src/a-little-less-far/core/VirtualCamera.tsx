/**
 * VirtualCamera — x, y (world point at the centre of the view), zoom, rotate, handheld shake, and
 * eased keyed moves (gentle / push / whip / settle with a 4-frame overshoot). Dolly = zoom + parallax
 * (ParallaxLayer reads CameraContext). Camera moves never count as "life".
 */
import React from 'react';
import { Easing, useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../constants';
import { smoothNoise } from '../craft/random';
import { CameraContext, FULL_FRAME, type Rect, cameraView, intersect } from './cameraContext';

export interface CameraPose {
  x: number;
  y: number;
  zoom: number;
  rotate: number;
}

export const NEUTRAL_POSE: CameraPose = { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1, rotate: 0 };

export type CameraEase = 'gentle' | 'push' | 'whip' | 'settle' | 'linear';

const EASES: Record<Exclude<CameraEase, 'settle'>, (t: number) => number> = {
  gentle: Easing.inOut(Easing.sin),
  push: Easing.inOut(Easing.cubic),
  whip: Easing.inOut(Easing.exp),
  linear: (t) => t,
};

export interface CameraKey extends Partial<CameraPose> {
  /** Frame (shot-local, from the timeline) at which this pose is reached. */
  at: number;
  ease?: CameraEase;
}

/**
 * Camera pose at `frame` from keys sorted by `at`. Each key eases from the previous key's pose.
 * 'settle' overshoots by ~6 % and settles in the last 4 frames.
 */
export function cameraAt(frame: number, keys: readonly CameraKey[]): CameraPose {
  if (keys.length === 0) return NEUTRAL_POSE;
  const full = (k: CameraKey, prev: CameraPose): CameraPose => ({ x: k.x ?? prev.x, y: k.y ?? prev.y, zoom: k.zoom ?? prev.zoom, rotate: k.rotate ?? prev.rotate });
  let pose = full(keys[0], NEUTRAL_POSE);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const target = full(k, pose);
    const start = keys[i - 1].at;
    if (frame >= k.at) {
      pose = target;
      continue;
    }
    if (frame <= start) break;
    const dur = Math.max(1, k.at - start);
    const t = (frame - start) / dur;
    let e: number;
    if ((k.ease ?? 'gentle') === 'settle') {
      const main = Math.max(1, dur - 4);
      const f = frame - start;
      e = f < main ? Easing.out(Easing.cubic)(f / main) * 1.06 : 1.06 - 0.06 * Easing.out(Easing.quad)((f - main) / 4);
    } else {
      e = EASES[(k.ease ?? 'gentle') as Exclude<CameraEase, 'settle'>](t);
    }
    return {
      x: pose.x + (target.x - pose.x) * e,
      y: pose.y + (target.y - pose.y) * e,
      zoom: pose.zoom + (target.zoom - pose.zoom) * e,
      rotate: pose.rotate + (target.rotate - pose.rotate) * e,
    };
  }
  return pose;
}

export interface VirtualCameraProps extends Partial<CameraPose> {
  /** Handheld shake amplitude in screen px (keep it small: 1–4). */
  shake?: number;
  seed?: string;
  /** Screen-space clip of this camera (e.g. one SplitStage half) — used for life-counter visibility. */
  screenClip?: Rect;
  children: React.ReactNode;
}

export const VirtualCamera: React.FC<VirtualCameraProps> = ({ x = WIDTH / 2, y = HEIGHT / 2, zoom = 1, rotate = 0, shake = 0, seed = 'cam', screenClip = FULL_FRAME, children }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const sx = shake ? (smoothNoise(t * 1.7, 'shake', seed, 'x') * 0.7 + smoothNoise(t * 4.1, 'shake', seed, 'x2') * 0.3) * shake : 0;
  const sy = shake ? (smoothNoise(t * 1.5, 'shake', seed, 'y') * 0.7 + smoothNoise(t * 3.7, 'shake', seed, 'y2') * 0.3) * shake : 0;
  const sr = shake ? smoothNoise(t * 1.2, 'shake', seed, 'r') * shake * 0.04 : 0;
  const cx = x - sx / zoom;
  const cy = y - sy / zoom;
  // visible world rect = what this camera sees through its screen clip
  const view = cameraView(cx, cy, zoom, intersect(screenClip, FULL_FRAME));
  return (
    <CameraContext.Provider value={{ x: cx, y: cy, zoom, rotate: rotate + sr, view }}>
      <g transform={`translate(${WIDTH / 2}, ${HEIGHT / 2}) rotate(${rotate + sr}) scale(${zoom}) translate(${-cx}, ${-cy})`}>{children}</g>
    </CameraContext.Provider>
  );
};
