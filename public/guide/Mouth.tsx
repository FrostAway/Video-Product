import React from 'react';
import type {CharacterConfig, View} from '../../types';
import type {ExpressionParams} from '../../expressions/params';
import type {MouthParams} from '../../lipsync/visemes';
import {mouthRegistry, registerIfMissing, type MouthVariantSpec} from '../../catalog';
import {Shape, useRenderContext} from '../../render';
import {clamp} from '../../../core/math';

const MOUTH_SPECS: readonly MouthVariantSpec[] = [
  {id: 'default', widthScale: 1.0, heightScale: 1.0, lipStrokeRatio: 0.013},
  {id: 'small', widthScale: 0.76, heightScale: 0.85, lipStrokeRatio: 0.012},
  {id: 'wide', widthScale: 1.22, heightScale: 1.08, lipStrokeRatio: 0.014},
];

for (const spec of MOUTH_SPECS) {
  registerIfMissing(mouthRegistry, spec.id, spec);
}

export interface MouthProps {
  config: CharacterConfig;
  expression: ExpressionParams;
  mouth: MouthParams;
  view?: View;
  shiftX?: number;
  shiftY?: number;
}

/**
 * Parametric mouth renderer (docs/02 & docs/04):
 * - Built purely from `MouthParams` (`open, width, round, teeth, tongue, press, tuck`)
 *   combined with expression `mouthCurve`, `mouthSmirk`, and `cheekRaise`.
 * - Whole mouth group drops `open * 3` units for jaw motion feel while speaking.
 * - Interior teeth & tongue are clipped strictly inside the lip outline using `clipPath`.
 */
export const Mouth: React.FC<MouthProps> = ({
  config,
  expression,
  mouth,
  view = 'front',
  shiftX = 0,
  shiftY = 0,
}) => {
  const ctx = useRenderContext();
  if (view === 'back' || ctx.pass === 'outline') return null;

  const spec = mouthRegistry.get(config.features.mouthStyle);
  const {headWidth: W, headHeight: H} = config.proportions;
  const {palette} = config;

  const open = clamp(mouth.open * (1 - mouth.press * 0.85), 0, 1);
  const round = clamp(mouth.round, 0, 1);
  const widthParam = clamp(mouth.width, 0.15, 1);

  // Mouth group drops open * 3 units for jaw feel (docs/04)
  const cx = view === 'side' ? W * 0.34 : shiftX * 1.05;
  const cy = -H * 0.2 + shiftY + open * 3;

  // Roundness pulls corners inward; expression smile/cheekRaise stretches slightly
  const baseHalfW =
    W *
    0.16 *
    spec.widthScale *
    (0.45 + widthParam * 0.65) *
    (1 - round * 0.35) *
    (view === 'side' ? 0.62 : 1);
  const halfW = clamp(baseHalfW, W * 0.04, W * 0.24);

  const curveOffset =
    expression.mouthCurve * (H * 0.042) * (1 - round * 0.55) * (1 - mouth.press * 0.7);
  const smirkL = -expression.mouthSmirk * (H * 0.022);
  const smirkR = expression.mouthSmirk * (H * 0.022);

  const leftCornerY = cy - curveOffset * 0.55 + smirkL;
  const rightCornerY = cy - curveOffset * 0.55 - smirkR;
  const strokeW = Math.max(2.6, H * spec.lipStrokeRatio);

  // Closed or pressed mouth -> clean curved line
  if (open < 0.06) {
    const midY = cy + curveOffset * 0.65 - mouth.tuck * (H * 0.012);
    const linePath = `M ${cx - halfW} ${leftCornerY} Q ${cx} ${midY} ${cx + halfW} ${rightCornerY}`;
    return (
      <g>
        <Shape
          as="path"
          detail
          d={linePath}
          fill="none"
          stroke={palette.outline}
          strokeWidth={strokeW * (1 + mouth.press * 0.2)}
          strokeLinecap="round"
        />
        {view === 'side' && (
          <Shape
            as="path"
            detail
            d={`M ${cx + halfW * 0.15} ${midY + H * 0.018} Q ${cx + halfW * 0.65} ${midY + H * 0.028} ${cx + halfW * 0.92} ${rightCornerY + H * 0.012}`}
            fill="none"
            stroke={palette.skinShadow}
            strokeWidth={Math.max(2, strokeW * 0.7)}
            strokeLinecap="round"
          />
        )}
        {mouth.press > 0.4 && (
          <Shape
            as="path"
            detail
            d={`M ${cx - halfW * 0.4} ${midY + strokeW * 1.2} Q ${cx} ${
              midY + strokeW * 1.5
            } ${cx + halfW * 0.4} ${midY + strokeW * 1.2}`}
            fill="none"
            stroke={palette.skinShadow}
            strokeWidth={strokeW * 0.7}
            strokeLinecap="round"
          />
        )}
      </g>
    );
  }

  // Open mouth
  const gapH = open * (H * 0.145) * spec.heightScale;
  const topArchY = cy - gapH * (0.45 + round * 0.18) + curveOffset * 0.2;
  const botArchY = cy + gapH * (0.85 + round * 0.18) + curveOffset * 0.35;

  const lipPath = [
    `M ${cx - halfW} ${leftCornerY}`,
    `Q ${cx} ${topArchY} ${cx + halfW} ${rightCornerY}`,
    `Q ${cx + halfW * (0.88 - round * 0.15)} ${botArchY} ${cx} ${botArchY}`,
    `Q ${cx - halfW * (0.88 - round * 0.15)} ${botArchY} ${cx - halfW} ${leftCornerY}`,
    'Z',
  ].join(' ');

  const clipId = `${ctx.idPrefix}-mouth-clip`;
  const avgCornerY = 0.5 * (leftCornerY + rightCornerY);
  // Actual quadratic bezier midpoint of the upper lip is 0.5 * avgCornerY + 0.5 * topArchY
  const upperLipMidY = 0.5 * avgCornerY + 0.5 * topArchY;
  const mouthOpenSpan = Math.max(4, botArchY - upperLipMidY);
  const teethH = clamp(mouth.teeth, 0, 1) * Math.max(mouthOpenSpan * 0.52, H * 0.032);
  const tongueLift = clamp(mouth.tongue, 0, 1) * mouthOpenSpan * 0.65;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={lipPath} />
        </clipPath>
      </defs>

      {/* Dark mouth interior */}
      <path d={lipPath} fill={palette.mouthInner} />

      {/* Clipped Teeth & Tongue */}
      <g clipPath={`url(#${clipId})`}>
        {/* Tongue ellipse */}
        {(mouth.tongue > 0.05 || open > 0.22) && (
          <ellipse
            cx={cx}
            cy={botArchY - tongueLift * 0.35}
            rx={halfW * 0.68}
            ry={Math.max(mouthOpenSpan * 0.38, tongueLift * 0.72)}
            fill={palette.tongue}
          />
        )}

        {/* Upper teeth strip */}
        {mouth.teeth > 0.05 && (
          <rect
            x={cx - halfW - 2}
            y={upperLipMidY - 4}
            width={halfW * 2 + 4}
            height={teethH + 4}
            rx={2}
            fill={palette.teeth}
          />
        )}
      </g>

      {/* Outer Lip Outline */}
      <path
        d={lipPath}
        fill="none"
        stroke={palette.outline}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />

      {/* Lower lip tuck crease for F/V (viseme G) */}
      {mouth.tuck > 0.25 && (
        <path
          d={`M ${cx - halfW * 0.55} ${botArchY + strokeW} Q ${cx} ${
            botArchY + strokeW * 1.8
          } ${cx + halfW * 0.55} ${botArchY + strokeW}`}
          fill="none"
          stroke={palette.outline}
          strokeWidth={strokeW * 0.65}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};
