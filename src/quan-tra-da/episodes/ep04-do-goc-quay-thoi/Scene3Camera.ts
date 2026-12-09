import { HEIGHT, WIDTH } from '../../series.config';
import { buildCastState } from '../../characters/base';
import { hungDefinition, hungOutfits, minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { clampCameraToLayerBounds, type ResolvedShot } from '../../shared/shots';
import { EP04_HUNG_REST, EP04_MINH_REST, EP04_TUAN_REST } from './poses';
import { scene1Camera } from './Scene1Camera';

const hung = buildCastState(hungDefinition, hungOutfits, EP04_HUNG_REST).worldSockets.faceCenter;
const minh = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST).worldSockets.faceCenter;
const tuan = buildCastState(tuanDefinition, tuanOutfits, EP04_TUAN_REST).worldSockets.faceCenter;

function twoShot(a: { x: number; y: number }, b: { x: number; y: number }, zoom: number) {
  const x = ((a.x + b.x - WIDTH) / 2) * zoom;
  const y = ((a.y + b.y - HEIGHT) / 2) * zoom + HEIGHT * 0.12;
  return clampCameraToLayerBounds({ x, y, zoom });
}

export function scene3Camera(entry: ResolvedShot, frame: number) {
  const id = entry.shot.id;
  if (id === 'S32') return twoShot(hung, minh, 1.89);
  if (id === 'S41') return twoShot(minh, tuan, 2.70);
  const base = scene1Camera(entry, frame);
  if (!base || id !== 'S37') return base;
  const progress = (frame - entry.startFrame) / Math.max(1, entry.durationFrames - 1);
  const push = 1 + 0.07 * progress * progress * (3 - 2 * progress);
  return clampCameraToLayerBounds({
    zoom: base.zoom * push,
    x: base.x + (minh.x - WIDTH / 2) * base.zoom * (push - 1),
    y: base.y + (minh.y - HEIGHT / 2) * base.zoom * (push - 1),
  });
}
