import { HEIGHT, WIDTH } from '../../series.config';
import { buildCastState } from '../../characters/base';
import { chuBayDefinition, chuBayOutfits, minhDefinition, minhOutfits } from '../../characters';
import { clampCameraToLayerBounds, type ResolvedShot } from '../../shared/shots';
import { EP04_MINH_REST } from './poses';
import { scene1Camera } from './Scene1Camera';
import { S52_REVEAL, type Scene4Performance } from './Scene4Acting';
import { PAYMENT_NOTE } from './Scene4Table';

const minh = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST).worldSockets.faceCenter;

function framePoint(p: { x: number; y: number }, zoom: number, screenX = WIDTH / 2, screenY = HEIGHT * 0.36) {
  return clampCameraToLayerBounds({
    zoom, x: WIDTH / 2 + (p.x - WIDTH / 2) * zoom - screenX,
    y: HEIGHT / 2 + (p.y - HEIGHT / 2) * zoom - screenY,
  });
}

export function scene4Camera(shot: ResolvedShot, frame: number, acting: Scene4Performance) {
  const id = shot.shot.id;
  if (id === 'S43') return framePoint({ x: PAYMENT_NOTE.x - 26, y: PAYMENT_NOTE.y - 25 }, 7.4, WIDTH * 0.50, HEIGHT * 0.48);
  if (id === 'S42' || id === 'S44' || id === 'S46' || id === 'S47' || id === 'S49' || id === 'S51') {
    const face = buildCastState(chuBayDefinition, chuBayOutfits, acting.chuBay).worldSockets.faceCenter;
    if (id === 'S42') return framePoint({ x: (face.x + minh.x) / 2, y: (face.y + minh.y) / 2 }, 3.40);
    if (id === 'S46' || id === 'S47') {
      const left = id === 'S46';
      return framePoint({ x: 675, y: 1045 }, 3.05, WIDTH * (left ? 0.48 : 0.53), HEIGHT * 0.36);
    }
    return framePoint({ x: 700, y: 902 }, 4.65, WIDTH * 0.61, HEIGHT * 0.34);
  }
  if (id === 'S52' && frame - shot.startFrame >= S52_REVEAL) return undefined;
  return scene1Camera(shot, frame);
}
