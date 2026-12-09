import React from 'react';
import { PRINT_FONT } from './fonts';
import { LeatherBriefcase } from '../../../shared/props/LeatherBriefcase';
import { clamp01 } from './util';

const INK = '#1E1A18';

/** Marker pen: black body, red cap. Local origin = grip, tip at +`reach` along +X. */
export const MarkerPen: React.FC<{ reach: number; capped?: boolean }> = ({ reach, capped = false }) => (
  <g data-prop="ep08-marker">
    <rect x={-16} y={-4} width={reach + 9} height={8} rx={3} fill="#1C1C1C" stroke={INK} strokeWidth={1.4} />
    <rect x={-16} y={-4} width={5} height={8} rx={2} fill="#C62828" />
    {capped ? (
      <rect x={reach - 11} y={-4.8} width={14} height={9.6} rx={3} fill="#C62828" stroke={INK} strokeWidth={1.4} />
    ) : (
      <path d={`M ${reach - 7} -2.8 L ${reach} -1 L ${reach} 1 L ${reach - 7} 2.8 Z`} fill="#1C1C1C" />
    )}
  </g>
);

export const MarkerCap: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <rect x={x - 7} y={y - 4.8} width={14} height={9.6} rx={3} fill="#C62828" stroke={INK} strokeWidth={1.4} />
);

/** Tea and three ice cubes falling from the glass at (x, y); `t` = seconds since the spill. */
export const TeaSpill: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  if (t < 0 || t > 0.9) return null;
  const fall = (vx: number, vy: number, delay: number) => {
    const s = Math.max(0, t - delay);
    return { x: x + vx * s, y: y + vy * s + 900 * s * s };
  };
  return (
    <g data-prop="ep08-tea-spill">
      {Array.from({ length: 11 }, (_, i) => {
        const p = fall(40 + ((i * 37) % 70), -150 + ((i * 53) % 90), (i % 4) * 0.04);
        return <ellipse key={i} cx={p.x} cy={p.y} rx={5 + (i % 3) * 2} ry={8 + (i % 3) * 3} fill="#C98A2B" opacity={0.92} />;
      })}
      {[0, 1, 2].map((i) => {
        const p = fall(30 + i * 42, -190 + i * 35, i * 0.05);
        return (
          <g key={i} transform={`translate(${p.x}, ${p.y}) rotate(${t * (260 + i * 90)})`}>
            <rect x={-9} y={-9} width={18} height={18} rx={4} fill="#EAF6FB" stroke="#7FA9BC" strokeWidth={1.8} />
            <path d="M -5 -3 L -3 -5 H 3" fill="none" stroke="#FFFFFF" strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Light beam from the top frame edge down to the sheet. Soft edge = two stacked opacity layers
 * (0.2 outer + 0.44 inner ≈ 0.55 in the core), no blur filter.
 */
export const LightBeam: React.FC<{ x: number; bottomY: number; opacity?: number }> = ({
  x,
  bottomY,
  opacity = 1,
}) => {
  const trapezoid = (topHalf: number, bottomHalf: number) =>
    `M ${x - topHalf} 0 L ${x + topHalf} 0 L ${x + bottomHalf} ${bottomY} L ${x - bottomHalf} ${bottomY} Z`;
  return (
    <g data-prop="ep08-light-beam" opacity={opacity}>
      <path d={trapezoid(70, 122)} fill="#FFF3C4" opacity={0.2} />
      <path d={trapezoid(48, 94)} fill="#FFF3C4" opacity={0.44} />
    </g>
  );
};

/** Three four-point sparkles blinking out of phase around (x, y). */
export const Sparkles: React.FC<{ x: number; y: number; timeSec: number; opacity?: number }> = ({
  x,
  y,
  timeSec,
  opacity = 1,
}) => (
  <g fill="#FFFFFF" opacity={opacity}>
    {[
      { dx: -92, dy: -58, r: 17 },
      { dx: 88, dy: -20, r: 13 },
      { dx: 52, dy: -104, r: 15 },
    ].map((s, i) => {
      const blink = clamp01(Math.sin((timeSec * 1.7 + i / 3) * Math.PI * 2) * 0.5 + 0.5);
      const k = s.r * 0.16;
      return (
        <path
          key={i}
          transform={`translate(${x + s.dx}, ${y + s.dy}) scale(${0.4 + blink * 0.6})`}
          opacity={blink}
          d={`M 0 ${-s.r} Q ${k} ${-k}, ${s.r} 0 Q ${k} ${k}, 0 ${s.r} Q ${-k} ${k}, ${-s.r} 0 Q ${-k} ${-k}, 0 ${-s.r} Z`}
        />
      );
    })}
  </g>
);

/** Stylised sailing boat (Lực's outer tee): white hull, pale sail, two wave lines. */
export const BoatPrint: React.FC = () => (
  <g>
    <path d="M -2 -22 V 6 H -19 Z" fill="#E8F4FB" />
    <path d="M 2 -17 V 6 H 15 Z" fill="#E8F4FB" />
    <path d="M -22 9 H 20 L 13 18 H -14 Z" fill="#FFFFFF" />
    <g fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round">
      <path d="M -22 24 q 5.5 -5, 11 0 t 11 0 t 11 0 t 11 0" />
      <path d="M -16 31 q 5.5 -5, 11 0 t 11 0 t 11 0" />
    </g>
  </g>
);

/** Gift tag hanging from (0, 0) on a gold string; `angle` is the lagging swing in degrees. */
export const GiftTag: React.FC<{ angle?: number }> = ({ angle = 0 }) => (
  <g transform={`rotate(${angle})`} data-prop="ep08-gift-tag">
    <path d="M 0 0 L 3 13" stroke="#D4A017" strokeWidth={1.6} fill="none" />
    <rect x={-16} y={12} width={38} height={28} rx={3} fill="#F4EBD0" stroke="#D4A017" strokeWidth={2.2} />
    <circle cx={3} cy={15.5} r={1.7} fill="#D4A017" />
    <g textAnchor="middle" fontFamily={PRINT_FONT} fontWeight={900} fontSize={6.6} fill="#C62828">
      <text x={3} y={26}>QUÀ TẶNG</text>
      <text x={3} y={35} fontSize={5.4} textLength={32} lengthAdjust="spacingAndGlyphs">TIỆM ÔNG ANH</text>
    </g>
  </g>
);

/** The blue outer tee folded: half of the boat print and the edge of the gift tag still show. */
export const FoldedShirt: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`} data-prop="ep08-folded-shirt">
    <rect x={-34} y={-13} width={68} height={28} rx={7} fill="#4FA3DD" stroke={INK} strokeWidth={2.4} />
    <path d="M -34 3 H 34" stroke={INK} strokeWidth={1.4} />
    <path d="M -14 -13 Q 0 -5, 14 -13" fill="none" stroke="#FFFFFF" strokeWidth={4} />
    {/* Upper half of the boat, cut off by the fold */}
    <path d="M -8 -9 V 3 H -19 Z M -5 -6 V 3 H 4 Z" fill="#E8F4FB" />
    <rect x={28} y={-6} width={11} height={15} rx={2} fill="#F4EBD0" stroke="#D4A017" strokeWidth={1.8} />
  </g>
);

/** One sweat drop in the kit's sweat colours (the kit puts its level-1 drop on the other temple). */
export const TempleDrop: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 5 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path
      d={`M 0 ${-size * 1.35} C ${size * 0.95} ${-size * 0.2}, ${size * 0.8} ${size * 0.85}, 0 ${size * 0.85} C ${-size * 0.8} ${size * 0.85}, ${-size * 0.95} ${-size * 0.2}, 0 ${-size * 1.35} Z`}
      fill="#6EC6FF"
      stroke={INK}
      strokeWidth={2.2}
    />
    <ellipse cx={-size * 0.3} cy={size * 0.15} rx={size * 0.17} ry={size * 0.3} fill="#FFFFFF" />
  </g>
);

/** The blank page lying flat on the tea table. */
export const TablePage: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path
    data-prop="ep08-table-page"
    d={`M ${x - 30} ${y - 12} L ${x + 28} ${y - 14} L ${x + 36} ${y + 9} L ${x - 34} ${y + 11} Z`}
    fill="#FFFFFF"
    stroke={INK}
    strokeWidth={1.8}
    strokeLinejoin="round"
  />
);

/**
 * Khải's leather briefcase with an openable lid (local origin = the case centre, like `LeatherBriefcase`).
 * `children` are drawn inside the case: behind its front face, in front of the lid.
 */
export const OpenBriefcase: React.FC<{ openDeg: number; children?: React.ReactNode }> = ({ openDeg, children }) => {
  const o = Math.sin((Math.min(openDeg, 90) * Math.PI) / 180);
  return (
    <g data-prop="ep08-briefcase">
      {o > 0 && (
        <rect x={-28} y={-20 - 17 * o} width={56} height={17 * o + 3} rx={3} fill="#59331C" stroke={INK} strokeWidth={2.2} />
      )}
      {children}
      <LeatherBriefcase />
      {o > 0 && <rect x={-25} y={-20} width={50} height={Math.max(1, 9 * o)} fill="#1B120C" />}
    </g>
  );
};

/** Jagged cracks bursting from (cx, cy) across the frame; `progress` 0 → 1 over the burst. */
export const GlassCrack: React.FC<{ cx: number; cy: number; progress: number }> = ({ cx, cy, progress }) => {
  const p = clamp01(progress);
  if (p <= 0) return null;
  const rays = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2 + ((i * 53) % 17) * 0.012;
    const length = 330 + ((i * 131) % 7) * 70;
    const pts: string[] = [`${cx},${cy}`];
    let a = angle;
    const steps = 7;
    for (let s = 1; s <= steps; s++) {
      a += (((i * 7 + s * 13) % 11) - 5) * 0.028;
      const r = (length * s * Math.min(1, p * 1.25)) / steps;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return pts.join(' ');
  });
  return (
    <g data-prop="ep08-glass-crack" pointerEvents="none">
      <rect x={cx - 2000} y={cy - 2000} width={4000} height={4000} fill="#FFFFFF" opacity={0.35 * (1 - p)} />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        {rays.map((pts, i) => (
          <polyline key={`d${i}`} points={pts} stroke={INK} strokeWidth={9} />
        ))}
        {rays.map((pts, i) => (
          <polyline key={`l${i}`} points={pts} stroke="#FFFFFF" strokeWidth={4.5} />
        ))}
      </g>
    </g>
  );
};
