import React from 'react';
import {
  computeCharacterRig,
  getFrontBackWidthScale,
  type LimbBezierData,
} from '@pinla/character-kit/rigMath';
import type { CharacterView } from '@pinla/character-kit/types';
import { buildCastState, lucDefinition, lucOutfits } from '../../characters';
import { LUC_MU_LAYER_COLORS } from '../../shared/lucTeePresets';
import type { SeriesGesture } from '../../shared/types';
import { LUC_EP02_OUTFIT } from './staging';

export interface LucEp02OverlayProps {
  instanceId: string;
  x: number;
  y: number;
  scale: number;
  view: CharacterView;
  gesture: SeriesGesture;
  seatDropOverride?: number;
  /** Optional downward pull (px) on the middle-layer collar in S16 (default 0). */
  collarPullPx?: number;
}

function evalArmAt(limb: LimbBezierData, t: number) {
  const u = 1 - t;
  const x =
    u * u * limb.start.x +
    2 * u * t * limb.control.x +
    t * t * limb.end.x;
  const y =
    u * u * limb.start.y +
    2 * u * t * limb.control.y +
    t * t * limb.end.y;
  const tx = 2 * u * (limb.control.x - limb.start.x) + 2 * t * (limb.end.x - limb.control.x);
  const ty = 2 * u * (limb.control.y - limb.start.y) + 2 * t * (limb.end.y - limb.control.y);
  const len = Math.hypot(tx, ty) || 1;
  return {
    x,
    y,
    tx: tx / len,
    ty: ty / len,
    nx: -ty / len,
    ny: tx / len,
  };
}

/**
 * Episode-level overlay for Lực's Ep02 layered_tee:
 * - Hidden in `back` view.
 * - In `front` and `three_quarter_*` views, draws the `#151515` black collar band (~5px)
 *   and `#A3192A` dark-red sliver (~3px) below it above the striped outer neckline.
 * - Draws the `#A3192A` dark-red inner sleeve hem peeking ~4px below each visible outer sleeve hem.
 */
export const LucEp02Overlay: React.FC<LucEp02OverlayProps> = ({
  instanceId,
  x,
  y,
  scale,
  view,
  gesture,
  seatDropOverride,
  collarPullPx = 0,
}) => {
  const { appearance, performance } = buildCastState(
    lucDefinition,
    lucOutfits,
    {
      instanceId: `${instanceId}-overlay`,
      outfit: LUC_EP02_OUTFIT,
      x,
      y,
      scale,
      view,
      gesture,
      seatDropOverride,
    }
  );
  const rig = computeCharacterRig(appearance, performance);

  if (rig.isBack) return null;

  const { proportions, strokeColor, strokeWidth } = appearance;
  const turnX = rig.turnX;
  const absTurn = Math.abs(turnX);
  const isProfile = absTurn >= 0.85;
  const isThreeQuarter = absTurn > 0.15 && absTurn < 0.85;
  const dir = turnX < 0 ? -1 : 1;
  const widthScale = getFrontBackWidthScale(turnX);
  const baseHalfW = proportions.shoulderWidth * 0.52 * widthScale;
  const halfTopW = Math.max(18, baseHalfW);
  const neckWidth = Math.max(15, proportions.headRadius * 0.38 * widthScale);
  const tqFarWeight = isThreeQuarter
    ? Math.min(1, Math.max(0, (absTurn - 0.15) / 0.35))
    : 0;
  const tqNeckShiftX = isThreeQuarter ? dir * 4.0 * tqFarWeight : 0;
  const frontShift = turnX * halfTopW * 0.38;
  const colX = isThreeQuarter ? tqNeckShiftX : frontShift;
  const outerW = neckWidth * 0.82;
  const detailStroke = strokeWidth * 0.7;

  const rootTransform = performance.seatDrop
    ? `translate(${x}, ${y}) scale(${scale}) translate(0, ${performance.seatDrop})`
    : `translate(${x}, ${y}) scale(${scale})`;

  const renderSleevePeek = (side: 'left' | 'right', limb: LimbBezierData) => {
    const armLayer = rig.sortedBodyLayers.find(
      (l) => (l.id === 'near_arm' || l.id === 'far_arm') && l.side === side
    );
    if ((armLayer?.zIndex ?? 0) < 30) return null;

    const f = evalArmAt(limb, 0.28);
    const halfW = 10.2;
    const peek = 4.2;
    const p0L = { x: f.x + f.nx * halfW, y: f.y + f.ny * halfW };
    const p0R = { x: f.x - f.nx * halfW, y: f.y - f.ny * halfW };
    const p1L = { x: p0L.x + f.tx * peek, y: p0L.y + f.ty * peek };
    const p1R = { x: p0R.x + f.tx * peek, y: p0R.y + f.ty * peek };

    return (
      <g key={`luc-sleeve-peek-${side}`} data-part={`luc-ep02-sleeve-${side}`}>
        <polygon
          points={`${p0L.x.toFixed(2)},${p0L.y.toFixed(2)} ${p1L.x.toFixed(2)},${p1L.y.toFixed(2)} ${p1R.x.toFixed(2)},${p1R.y.toFixed(2)} ${p0R.x.toFixed(2)},${p0R.y.toFixed(2)}`}
          fill={LUC_MU_LAYER_COLORS.shirt}
          stroke={strokeColor}
          strokeWidth={detailStroke * 0.85}
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <g transform={rootTransform} pointerEvents="none">
      {/* Collar overlay anchored to chest/neck transform */}
      {!isProfile && (() => {
        const pull = Math.max(0, collarPullPx);
        const pullQ = pull * 1.5;
        return (
        <g
          data-part="luc-ep02-collar-overlay"
          transform={`translate(${rig.chest.x}, ${rig.chest.y}) rotate(${performance.bodyLean})`}
        >
          {/* 2px white #F5F5F5 gap separating dark red sliver from striped layer */}
          <path
            d={`M ${colX - outerW * 1.07} 0 Q ${colX} ${29 + pullQ}, ${colX + outerW * 1.07} 0 Q ${colX} ${25 + pullQ}, ${colX - outerW * 1.07} 0 Z`}
            fill="#F5F5F5"
          />
          {/* Dark red #A3192A sliver (~6px at MS scale, widens when pulled) */}
          <path
            d={`M ${colX - outerW * 1.04} 0 Q ${colX} ${26.5 + pullQ}, ${colX + outerW * 1.04} 0 Q ${colX} ${18.5 + pull * 0.5}, ${colX - outerW * 1.04} 0 Z`}
            fill={LUC_MU_LAYER_COLORS.shirt}
          />
          <path
            d={`M ${colX - outerW * 1.04} 0 Q ${colX} ${26.5 + pullQ}, ${colX + outerW * 1.04} 0`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={detailStroke * 0.85}
            strokeLinecap="round"
          />
          {/* Black collar band #151515 (~5px at sheet scale) around neck */}
          <path
            d={`M ${colX - outerW * 0.94} -1 Q ${colX} ${19 + pull * 0.7}, ${colX + outerW * 0.94} -1 Q ${colX} ${12 + pull * 0.3}, ${colX - outerW * 0.94} -1 Z`}
            fill={LUC_MU_LAYER_COLORS.collar}
          />
          <path
            d={`M ${colX - outerW * 0.94} -0.5 Q ${colX} ${19 + pull * 0.7}, ${colX + outerW * 0.94} -0.5`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={detailStroke * 0.8}
            strokeLinecap="round"
          />
        </g>
        );
      })()}

      {/* Middle-layer dark red #A3192A sleeve hem peeking ~4px below outer sleeve */}
      {renderSleevePeek('left', rig.leftArm)}
      {renderSleevePeek('right', rig.rightArm)}
    </g>
  );
};
