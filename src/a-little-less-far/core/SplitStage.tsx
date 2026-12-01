/**
 * SplitStage — frame-left (Huy) and frame-right (Mai) halves whose clip-paths follow the seam
 * (split ratio, tilt, gap, offsetY). Each half has its own VirtualCamera and its own ColorGrade side.
 * Order: [left half: stage → saturation → grade] [right half: …] → Seam on top (above the grades).
 * The life counter only sees what each half's camera shows through its clip.
 */
import React from 'react';
import { HEIGHT, WIDTH } from '../constants';
import { ColorGrade, MoodSaturation, type Mood } from '../craft/grade';
import type { Rect } from './cameraContext';
import { Seam, type SeamVisual } from './Seam';
import { VirtualCamera, type CameraPose } from './VirtualCamera';

export interface HalfSpec {
  camera?: Partial<CameraPose> & { shake?: number };
  mood: Mood;
  /** 'filter' = feColorMatrix saturation on this half (measured); 'baked' = sets/characters already graded. */
  saturation?: 'filter' | 'baked';
  children: React.ReactNode;
}

export interface SplitStageProps {
  id: string;
  seam: SeamVisual;
  left: HalfSpec;
  right: HalfSpec;
  /** Seam x as a fraction of the width (0.5 = centre). */
  ratio?: number;
  /** Vertical offset of the tilt pivot (px). */
  offsetY?: number;
  globalFrame?: number;
  /** Hide the seam (e.g. after it disappears). */
  showSeam?: boolean;
}

export const SplitStage: React.FC<SplitStageProps> = ({ id, seam, left, right, ratio = 0.5, offsetY = 0, globalFrame, showSeam = true }) => {
  const cx = WIDTH * ratio;
  const pivotY = HEIGHT / 2 + offsetY;
  const tan = Math.tan((seam.tilt * Math.PI) / 180);
  const xAt = (y: number) => cx - (y - pivotY) * tan; // rotate(tilt) about the pivot: + leans top toward frame-right
  const h = seam.gap / 2;
  const top = -80;
  const bot = HEIGHT + 80;
  const leftPoly = `-200,${top} ${xAt(top) - h},${top} ${xAt(bot) - h},${bot} -200,${bot}`;
  const rightPoly = `${xAt(top) + h},${top} ${WIDTH + 200},${top} ${WIDTH + 200},${bot} ${xAt(bot) + h},${bot}`;
  const leftRect: Rect = { x: 0, y: 0, w: Math.max(xAt(0), xAt(HEIGHT)) - h, h: HEIGHT };
  const rx = Math.min(xAt(0), xAt(HEIGHT)) + h;
  const rightRect: Rect = { x: rx, y: 0, w: WIDTH - rx, h: HEIGHT };
  const half = (side: 'left' | 'right', spec: HalfSpec, poly: string, rect: Rect) => {
    const clip = `allf-split-${id}-${side}`;
    const stage = (
      <VirtualCamera {...spec.camera} seed={`${id}-${side}`} screenClip={rect}>
        {spec.children}
      </VirtualCamera>
    );
    return (
      <g data-part={`half-${side}`}>
        <defs>
          <clipPath id={clip}>
            <polygon points={poly} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          {spec.saturation === 'baked' ? stage : <MoodSaturation id={`${id}-${side}`} mood={spec.mood} rect={rect}>{stage}</MoodSaturation>}
        </g>
        <ColorGrade id={`${id}-${side}`} mood={spec.mood} side={side} clipPath={`url(#${clip})`} />
      </g>
    );
  };
  return (
    <g data-part="split-stage">
      {half('left', left, leftPoly, leftRect)}
      {half('right', right, rightPoly, rightRect)}
      {showSeam && (
        <g transform={offsetY ? `translate(0, ${offsetY})` : undefined}>
          <Seam state={seam} cx={cx} globalFrame={globalFrame} seed={`seam-${id}`} />
        </g>
      )}
    </g>
  );
};
