import { buildCastState } from '../../characters/base';
import { minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { clampCameraToLayerBounds, type ResolvedShot } from '../../shared/shots';
import { type StallCamera } from '../../sets/tra_da_stall/anchors';
import { EP04_MINH_REST, EP04_TUAN_REST } from './poses';
import { scene1Camera } from './Scene1Camera';
import type { Scene2Performance } from './Scene2Acting';

const minh = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST);
const tuan = buildCastState(tuanDefinition, tuanOutfits, EP04_TUAN_REST);
const minhHead = minh.appearance.proportions.headRadius * 2 * EP04_MINH_REST.scale;
const tuanHead = tuan.appearance.proportions.headRadius * 2 * EP04_TUAN_REST.scale;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (n: number) => {
  const p = Math.max(0, Math.min(1, n));
  return p * p * (3 - 2 * p);
};

function framePoint(point: { x: number; y: number }, x: number, y: number, zoom: number): StallCamera {
  return {
    zoom,
    x: WIDTH / 2 + (point.x - WIDTH / 2) * zoom - x,
    y: HEIGHT / 2 + (point.y - HEIGHT / 2) * zoom - y,
  };
}

export function scene2Camera(entry: ResolvedShot, frame: number, acting: Scene2Performance): StallCamera | undefined {
  const age = frame - entry.startFrame;
  switch (entry.shot.id) {
    case 'S16': {
      const face = buildCastState(tuanDefinition, tuanOutfits, acting.tuan).worldSockets.faceCenter;
      const push = ease((age - 3) / Math.max(1, entry.durationFrames - 5));
      const zoom = mix(1, HEIGHT * 0.15 / tuanHead, push);
      const x = mix(face.x, WIDTH * 0.62, push);
      const y = mix(face.y, HEIGHT * 0.35, push);
      return clampCameraToLayerBounds(framePoint(face, x, y, zoom));
    }
    case 'S18': {
      const face = minh.worldSockets.faceCenter;
      const back = ease((age - 21) / 13);
      const zoom = HEIGHT * mix(0.40, 0.23, back) / minhHead;
      return clampCameraToLayerBounds(framePoint(face, WIDTH * 0.52, HEIGHT * mix(0.37, 0.27, back), zoom));
    }
    case 'S26': {
      const a = minh.worldSockets.faceCenter;
      const b = tuan.worldSockets.faceCenter;
      return clampCameraToLayerBounds(framePoint({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        WIDTH / 2, HEIGHT * 0.38, HEIGHT * 0.19 / tuanHead));
    }
    default: return scene1Camera(entry, frame);
  }
}
