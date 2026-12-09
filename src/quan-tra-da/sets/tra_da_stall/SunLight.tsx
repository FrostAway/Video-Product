import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { loop, useAmbientTime } from './ambient';
import { SUN_LIGHT, TRA_DA_STALL_ANCHORS } from './anchors';

/**
 * Daylight helpers for the shared tea-stall set. Sun comes from the frame's top-LEFT (~35° down).
 * Flat fills with opacity only: no filters, no blend modes.
 */

export interface RimLightProps {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Corner radius of the shape; rims stop short of rounded corners. */
  radius?: number;
  /** Inset from the shape edge (px), so the rim sits just inside the outline. */
  inset?: number;
  strokeWidth?: number;
}

/**
 * Thin warm highlight on the top + LEFT-of-frame edges and a matching shade on the bottom +
 * RIGHT-of-frame edges of a rect-like shape (in the shape's own coordinates).
 */
export const RimLight: React.FC<RimLightProps> = ({
  x,
  y,
  width,
  height,
  radius = 0,
  inset = 2.5,
  strokeWidth = 2.4,
}) => {
  const r = Math.min(radius, width / 2, height / 2);
  const x0 = x + inset;
  const y0 = y + inset;
  const x1 = x + width - inset;
  const y1 = y + height - inset;
  return (
    <g data-part="rim_light" fill="none" strokeWidth={strokeWidth} strokeLinecap="round" pointerEvents="none">
      <path
        d={`M ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0}, ${x0 + r} ${y0} L ${x1 - r} ${y0}`}
        stroke={SUN_LIGHT.rimHighlight}
        opacity={SUN_LIGHT.rimHighlightOpacity}
      />
      <path
        d={`M ${x0 + r} ${y1} L ${x1 - r} ${y1} Q ${x1} ${y1}, ${x1} ${y1 - r} L ${x1} ${y0 + r}`}
        stroke={SUN_LIGHT.rimShade}
        opacity={SUN_LIGHT.rimShadeOpacity}
      />
    </g>
  );
};

/** World geometry of the default awning valance (matches `Counter` with default anchors). */
const AWNING = (() => {
  const counterX = TRA_DA_STALL_ANCHORS.counter_top.x;
  const counterY = TRA_DA_STALL_ANCHORS.counter_top.y;
  const width = TRA_DA_STALL_ANCHORS.counter_top.width;
  const left = counterX - 45;
  const right = counterX + width + 25;
  const edgeY = counterY - 186 + 12; // scallop flap bottom at the stripe seams
  return { left, right, edgeY, stripes: 12 };
})();

/** Builds a scalloped edge from x=left..right following the awning valance, offset by `dy`. */
function scallopEdge(dy: number, reverse = false): string {
  const { left, right, edgeY, stripes } = AWNING;
  const w = (right - left) / stripes;
  const segs: string[] = [];
  if (!reverse) {
    for (let i = 0; i < stripes; i++) {
      const bx0 = left + i * w;
      const bx1 = bx0 + w;
      segs.push(`Q ${(bx0 + bx1) / 2} ${edgeY + 8 + dy}, ${bx1} ${edgeY + dy}`);
    }
    return segs.join(' ');
  }
  for (let i = stripes - 1; i >= 0; i--) {
    const bx0 = left + i * w;
    const bx1 = bx0 + w;
    segs.push(`Q ${(bx0 + bx1) / 2} ${edgeY + 8 + dy}, ${bx0} ${edgeY + dy}`);
  }
  return segs.join(' ');
}

/** 4% of frame height. */
const AWNING_SHADOW_DEPTH = HEIGHT * 0.04;

/**
 * Shadow band cast by the awning onto the rolling shutter, directly under the scalloped edge
 * (follows the scallops), clipped to the shutter opening.
 */
export const AwningShadowOnShutter: React.FC = () => {
  const clipId = React.useId();
  const { left, right, edgeY } = AWNING;
  const d = `M ${left} ${edgeY} ${scallopEdge(0)} L ${right} ${edgeY + AWNING_SHADOW_DEPTH} ${scallopEdge(AWNING_SHADOW_DEPTH, true)} Z`;
  return (
    <g data-part="awning_shadow_shutter" pointerEvents="none">
      <defs>
        <clipPath id={clipId}>
          <rect x={122} y={650} width={776} height={382} />
        </clipPath>
      </defs>
      <path
        d={d}
        fill={SUN_LIGHT.awningShadow}
        opacity={SUN_LIGHT.awningShadowOpacity}
        clipPath={`url(#${clipId})`}
      />
    </g>
  );
};

/** Unit direction of the sun rays (frame top-LEFT toward bottom-RIGHT, 35° below horizontal). */
const SUN_DIR = { x: Math.cos((35 * Math.PI) / 180), y: Math.sin((35 * Math.PI) / 180) };

function shaftPolygon(startX: number, startY: number, width: number, length: number): string {
  const nx = -SUN_DIR.y;
  const ny = SUN_DIR.x;
  const hw = width / 2;
  const ex = startX + SUN_DIR.x * length;
  const ey = startY + SUN_DIR.y * length;
  return [
    `${startX + nx * hw},${startY + ny * hw}`,
    `${ex + nx * hw},${ey + ny * hw}`,
    `${ex - nx * hw},${ey - ny * hw}`,
    `${startX - nx * hw},${startY - ny * hw}`,
  ].join(' ');
}

const SunShaftPolygons = React.memo(() => (
  <>
    <polygon points={shaftPolygon(-160, -40, 110, 1500)} />
    <polygon points={shaftPolygon(-160, 210, 60, 1450)} />
    <polygon points={shaftPolygon(-160, 420, 140, 1400)} />
  </>
));
SunShaftPolygons.displayName = 'SunShaftPolygons';

/**
 * 3 diagonal translucent sun shafts, drawn behind L3 (awning / shutter / counter).
 * Ambient motion breathes their opacity 0.12 <-> 0.18 (period 6 s); static = 0.15.
 */
export const SunShafts: React.FC = () => {
  const t = useAmbientTime();
  const opacity = t === null ? 0.15 : 0.15 + 0.03 * loop(t, 6);
  return (
    <g data-part="sun_shafts" fill="#FFF3C4" opacity={opacity} pointerEvents="none">
      <SunShaftPolygons />
    </g>
  );
};

/** Screen vignette over the whole set: transparent centre -> #3A1E14 at 15% in the corners. */
export const SetVignette: React.FC = React.memo(() => {
  const id = React.useId();
  return (
    <g data-part="set_vignette" pointerEvents="none">
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="71%">
          <stop offset="55%" stopColor="#3A1E14" stopOpacity={0} />
          <stop offset="100%" stopColor="#3A1E14" stopOpacity={0.15} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={`url(#${id})`} />
    </g>
  );
});
SetVignette.displayName = 'SetVignette';

/** Evaluates a quadratic Bézier wire `M p0 Q p1, p2` at a given x (wires are monotonic in x). */
export function wireYAtX(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  x: number
): number {
  let lo = 0;
  let hi = 1;
  const bx = (t: number) => (1 - t) * (1 - t) * p0.x + 2 * t * (1 - t) * p1.x + t * t * p2.x;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (bx(mid) < x) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  return (1 - t) * (1 - t) * p0.y + 2 * t * (1 - t) * p1.y + t * t * p2.y;
}
