import { buildCastState } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import { PARALLAX_FACTORS, type StallCamera } from '../../sets/tra_da_stall/anchors';
import { clampCameraToLayerBounds, type ResolvedShot } from '../../shared/shots';
import { SCENE1_BASE_CAST, type Scene1Cast } from './Scene1Acting';
import { SCENE1_SLAP_FRAME } from './timeline';

function portraitTarget(id: Scene1Cast) {
  const [definition, outfits, pose] = SCENE1_BASE_CAST[id];
  const cast = buildCastState(definition, outfits, pose);
  return {
    face: cast.worldSockets.faceCenter,
    diameter: 2 * cast.appearance.proportions.headRadius * pose.scale,
    depth: id === 'chu_bay' ? PARALLAX_FACTORS.mid : PARALLAX_FACTORS.near,
  };
}

const portraitTargets = {
  hung: portraitTarget('hung'),
  tuan: portraitTarget('tuan'),
  minh: portraitTarget('minh'),
  luc: portraitTarget('luc'),
  chu_bay: portraitTarget('chu_bay'),
} satisfies Record<Scene1Cast, ReturnType<typeof portraitTarget>>;

const headFractions = { MS: 0.15, MCU: 0.24, CU: 0.40 } as const;
const shake = [6, -5, 4, -2.5, 1.2, -0.45] as const;
const screenTargetX: Partial<Record<Scene1Cast, number>> = { hung: 465, tuan: 645, chu_bay: 587 };

export function scene1Camera(entry: ResolvedShot, frame: number): StallCamera | undefined {
  const { framing, id } = entry.shot;
  if (framing.preset === 'WS') {
    const bump = id === 'S13' ? shake[frame - SCENE1_SLAP_FRAME] : undefined;
    return bump === undefined ? undefined : clampCameraToLayerBounds({
      x: bump, y: -bump * 0.55, zoom: 1 + Math.abs(bump) * 0.0025,
    });
  }
  if (framing.preset === 'INSERT' || framing.preset === 'TWO_SHOT') return undefined;

  const target = portraitTargets[framing.target as Scene1Cast];
  const progress = (frame - entry.startFrame) / Math.max(1, entry.durationFrames - 1);
  const push = id === 'S06' ? 1 + 0.04 * progress : 1;
  const depthZoom = HEIGHT * headFractions[framing.preset] / target.diameter * push;
  const x = screenTargetX[framing.target as Scene1Cast] ?? WIDTH / 2;
  const y = framing.preset === 'CU' ? HEIGHT * 0.39 : HEIGHT * 0.35;
  return clampCameraToLayerBounds({
    zoom: 1 + (depthZoom - 1) / target.depth,
    x: (WIDTH / 2 + (target.face.x - WIDTH / 2) * depthZoom - x) / target.depth,
    y: (HEIGHT / 2 + (target.face.y - HEIGHT / 2) * depthZoom - y) / target.depth,
  });
}
