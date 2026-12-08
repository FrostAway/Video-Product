import React, { useId } from 'react';
import { STALL_STYLE } from '../sets/tra_da_stall/anchors';

export interface TabletPropProps {
  /** Center X in local or SVG coordinates (default 0 for `customSlots.tablet`). */
  x?: number;
  /** Center Y in local or SVG coordinates (default 0 for `customSlots.tablet`). */
  y?: number;
  /** Head width of the character holding the tablet (tablet width ≈ 1.6 × headWidth). */
  headWidth?: number;
  /** Optional tilt rotation in degrees. */
  rotationDeg?: number;
  /**
   * 2D fake-perspective tilt (`0` = upright, `1` = lying flat).
   * At `0.45`: apparent height ≈ 60% of upright, top edge ≈ 6% wider, top thickness strip + vertical gradient.
   */
  tilt?: number;
  /** Render optional faint screen glow on holder's chin/cheeks (#CFE8FF opacity 0.12). */
  showScreenGlow?: boolean;
  /** Optional offset for screen glow relative to tablet center. */
  glowOffsetY?: number;
}

function roundedTrapezoidPath(topHw: number, bottomHw: number, hh: number, r: number): string {
  const cr = Math.min(r, hh * 0.45, bottomHw * 0.35);
  return [
    `M ${(-topHw + cr).toFixed(2)} ${(-hh).toFixed(2)}`,
    `L ${(topHw - cr).toFixed(2)} ${(-hh).toFixed(2)}`,
    `Q ${topHw.toFixed(2)} ${(-hh).toFixed(2)} ${(topHw - cr * 0.08).toFixed(2)} ${(-hh + cr).toFixed(2)}`,
    `L ${(bottomHw + cr * 0.08).toFixed(2)} ${(hh - cr).toFixed(2)}`,
    `Q ${bottomHw.toFixed(2)} ${hh.toFixed(2)} ${(bottomHw - cr).toFixed(2)} ${hh.toFixed(2)}`,
    `L ${(-bottomHw + cr).toFixed(2)} ${hh.toFixed(2)}`,
    `Q ${(-bottomHw).toFixed(2)} ${hh.toFixed(2)} ${(-bottomHw - cr * 0.08).toFixed(2)} ${(hh - cr).toFixed(2)}`,
    `L ${(-topHw + cr * 0.08).toFixed(2)} ${(-hh + cr).toFixed(2)}`,
    `Q ${(-topHw).toFixed(2)} ${(-hh).toFixed(2)} ${(-topHw + cr).toFixed(2)} ${(-hh).toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Reusable rented tablet prop (back side facing viewer, no brand logo):
 * - Silver-grey body (`#CFD1D4` → `#B8BBBF` when tilted, `#C7C9CC` upright), beveled edge `#9EA2A6`,
 *   top thickness rim (`#9EA2A6` + `#DADCDF` highlight), squashed round camera bump `#2B2B2B` at top corner.
 * - Width ≈ 1.6 × holder's head width at bottom edge.
 */
export const TabletProp: React.FC<TabletPropProps> = ({
  x = 0,
  y = 0,
  headWidth = 86,
  rotationDeg = 0,
  tilt = 0,
}) => {
  const gradId = useId();
  const clampedTilt = Math.max(0, Math.min(1, tilt));
  const heightScale = Math.max(0.22, 1 - (0.4 / 0.45) * clampedTilt);
  const topExpand = (0.06 / 0.45) * clampedTilt;

  const width = headWidth * 1.6;
  const uprightHeight = width * 0.72;
  const height = uprightHeight * heightScale;
  const bottomHw = width / 2;
  const topHw = bottomHw * (1 + topExpand);
  const hh = height / 2;
  const stroke = STALL_STYLE.strokeColor;
  const edgeThickness = clampedTilt > 0.02 ? Math.min(6, clampedTilt * 9) : 0;

  const camX = -topHw + 18 + clampedTilt * 4;
  const camY = -hh + 14 * heightScale + 4;
  const camRx = 7.5;
  const camRy = 7.5 * heightScale;

  return (
    <g
      data-prop="ban_tin_tablet"
      transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={clampedTilt > 0.02 ? '#CFD1D4' : '#C7C9CC'} />
          <stop offset="100%" stopColor={clampedTilt > 0.02 ? '#B8BBBF' : '#C7C9CC'} />
        </linearGradient>
      </defs>

      {/* Top edge thickness strip (#9EA2A6 with #DADCDF highlight) when tilted */}
      {edgeThickness > 0 && (
        <g>
          <path
            d={roundedTrapezoidPath(topHw + 0.5, topHw, hh + edgeThickness * 0.5, 10)}
            transform={`translate(0, ${(-edgeThickness * 0.5).toFixed(2)})`}
            fill="#9EA2A6"
            stroke={stroke}
            strokeWidth={STALL_STYLE.strokeWidth * 1.05}
          />
          <line
            x1={-topHw + 12}
            y1={-hh - edgeThickness + 1.5}
            x2={topHw - 12}
            y2={-hh - edgeThickness + 1.5}
            stroke="#DADCDF"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Outer edge / bevel (#9EA2A6) + thick kit outline */}
      <path
        d={roundedTrapezoidPath(topHw, bottomHw, hh, 12 * Math.max(0.65, heightScale))}
        fill="#9EA2A6"
        stroke={stroke}
        strokeWidth={STALL_STYLE.strokeWidth * 1.15}
      />

      {/* Silver-grey back panel with soft vertical gradient (#CFD1D4 -> #B8BBBF) */}
      <path
        d={roundedTrapezoidPath(
          topHw - 4,
          bottomHw - 4,
          hh - 4,
          9 * Math.max(0.65, heightScale)
        )}
        fill={`url(#${gradId})`}
      />

      {/* Round camera bump (#2B2B2B) at top corner, squashed with the back, NO logo */}
      <ellipse
        cx={camX}
        cy={camY}
        rx={camRx}
        ry={camRy}
        fill="#2B2B2B"
        stroke={stroke}
        strokeWidth={2}
      />
      <ellipse cx={camX} cy={camY} rx={3} ry={3 * heightScale} fill="#4A525A" />
      <ellipse
        cx={camX - 1.5}
        cy={camY - 1.5 * heightScale}
        rx={1.2}
        ry={1.2 * heightScale}
        fill="#FFFFFF"
        opacity={0.7}
      />
    </g>
  );
};
