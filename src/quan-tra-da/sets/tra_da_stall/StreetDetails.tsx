import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';
import { frac, loop, useAmbientTime } from './ambient';
import { wireYAtX } from './SunLight';

/**
 * Hanoi street details for the shared tea-stall set (static art: none of these read the frame).
 * Flat fills + opacity only. Coordinates are master-shot 1080x1920 frame coordinates.
 */

/* ------------------------------------------------------------------ */
/* L0 — sky gradient + 2 flat clouds                                   */
/* ------------------------------------------------------------------ */

export const SkyArt: React.FC<{ lighting: StallLighting }> = React.memo(({ lighting }) => {
  const isNight = lighting === 'night';
  const skyId = React.useId();
  return (
    <g data-part="sky">
      <defs>
        {/* Vertical gradient across the visible sky strip above the yellow house */}
        <linearGradient id={skyId} gradientUnits="userSpaceOnUse" x1={0} y1={-120} x2={0} y2={200}>
          <stop offset="0%" stopColor={isNight ? '#14213D' : '#9ED2EF'} />
          <stop offset="100%" stopColor={isNight ? '#1F2F55' : '#DDF1FA'} />
        </linearGradient>
      </defs>
      <rect x={-520} y={-240} width={WIDE_SKY_WIDTH} height={1340} fill={`url(#${skyId})`} />
      {!isNight && <DriftingClouds />}
    </g>
  );
});
SkyArt.displayName = 'SkyArt';

const WIDE_SKY_WIDTH = 2120;

const CLOUDS = [
  { x: 520, y: 34, w: 150, phase: 0.5 },
  { x: 1020, y: 58, w: 110, phase: 0.08 },
] as const;
/** 15% of frame width over 40 s. */
const CLOUD_DRIFT_PX = 1080 * 0.15;
const CLOUD_PERIOD_SEC = 40;
/** Fraction of the loop spent fading out / in at the wrap so it never pops. */
const CLOUD_WRAP_FADE = 0.12;

/**
 * Clouds drift toward frame RIGHT and wrap. Each cloud fades out at the end of its run and back in at the
 * start, so the wrap is seamless. Static (ambient off) = original positions at full opacity.
 */
const DriftingClouds: React.FC = () => {
  const t = useAmbientTime();
  return (
    <g data-part="clouds" fill="#FFFFFF" opacity={0.85}>
      {CLOUDS.map((c) => {
        if (t === null) return <Cloud key={c.x} x={c.x} y={c.y} w={c.w} />;
        const p = frac(t / CLOUD_PERIOD_SEC + c.phase);
        const fade = Math.min(1, p / CLOUD_WRAP_FADE, (1 - p) / CLOUD_WRAP_FADE);
        return (
          <g key={c.x} transform={`translate(${CLOUD_DRIFT_PX * (p - 0.5)} 0)`} opacity={fade}>
            <Cloud x={c.x} y={c.y} w={c.w} />
          </g>
        );
      })}
    </g>
  );
};

/** Flat cartoon cloud with a flat bottom (no outline). (x, y) = centre of the flat base line. */
const Cloud: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const h = w * 0.3;
  return (
    <path
      d={`M ${x - w / 2} ${y}
          Q ${x - w / 2} ${y - h * 0.55}, ${x - w * 0.28} ${y - h * 0.55}
          Q ${x - w * 0.2} ${y - h * 1.15}, ${x - w * 0.02} ${y - h}
          Q ${x + w * 0.12} ${y - h * 1.45}, ${x + w * 0.27} ${y - h * 0.82}
          Q ${x + w / 2} ${y - h * 0.8}, ${x + w / 2} ${y}
          Z`}
    />
  );
};

/* ------------------------------------------------------------------ */
/* L1 — far skyline silhouettes (visible only above the yellow house)  */
/* ------------------------------------------------------------------ */

interface SkylineHouse {
  x: number;
  w: number;
  top: number;
  tank?: 'left' | 'right';
  antenna?: number;
}

/** Tall narrow tube houses (overscan included). Bottoms are hidden behind the yellow house wall. */
const SKYLINE_HOUSES: readonly SkylineHouse[] = [
  { x: -500, w: 84, top: 46, tank: 'left' },
  { x: -410, w: 66, top: 70, antenna: 34 },
  { x: -338, w: 92, top: 38, tank: 'right' },
  { x: -240, w: 70, top: 62 },
  { x: -164, w: 78, top: 30, antenna: 40 },
  { x: -80, w: 64, top: 56, tank: 'left' },
  { x: -10, w: 86, top: 40 },
  { x: 82, w: 70, top: 64, tank: 'right' },
  { x: 160, w: 90, top: 36, antenna: 36 },
  { x: 256, w: 66, top: 58 },
  { x: 330, w: 74, top: 44, tank: 'right' },
  { x: 408, w: 62, top: 60, antenna: 30 },
  { x: 474, w: 52, top: 76 },
  // old tiled-roof house sits at 532..648 (see OLD_ROOF)
  { x: 652, w: 78, top: 42, tank: 'left', antenna: 38 },
  // distant tree crown at ~736..826 (see FAR_TREE)
  { x: 828, w: 64, top: 64, tank: 'right' },
  { x: 896, w: 72, top: 50 },
  { x: 972, w: 58, top: 70, antenna: 32 },
  { x: 1034, w: 88, top: 46, tank: 'left' },
  { x: 1126, w: 68, top: 62 },
  { x: 1198, w: 94, top: 36, tank: 'right', antenna: 36 },
  { x: 1296, w: 70, top: 58 },
  { x: 1370, w: 80, top: 42, tank: 'left' },
  { x: 1454, w: 66, top: 66, antenna: 30 },
  { x: 1524, w: 70, top: 48 },
];

const OLD_ROOF = { x: 532, w: 116, eaveY: 84, ridgeY: 60 };
const FAR_TREE = { cx: 782, y: 70 };

export const SkylineArt: React.FC<{ lighting: StallLighting }> = React.memo(({ lighting }) => {
  const isNight = lighting === 'night';
  const fill = isNight ? '#26324C' : '#AFC3CE';
  const roof = isNight ? '#2E3B57' : '#C6D5DD';
  const line = isNight ? '#1B2440' : '#8BA0AC';
  const tank = isNight ? '#34425F' : '#D7E1E7';
  const sw = STALL_STYLE.strokeWidth / 2;
  const bottom = 210;

  return (
    <g data-part="far_skyline" stroke={line} strokeWidth={sw} strokeLinejoin="round">
      {/* Distant tree crown */}
      <g fill={fill}>
        <circle cx={FAR_TREE.cx - 28} cy={FAR_TREE.y + 8} r={26} />
        <circle cx={FAR_TREE.cx + 4} cy={FAR_TREE.y - 6} r={32} />
        <circle cx={FAR_TREE.cx + 34} cy={FAR_TREE.y + 10} r={24} />
        <rect x={FAR_TREE.cx - 6} y={FAR_TREE.y + 20} width={12} height={bottom - FAR_TREE.y} />
      </g>

      {SKYLINE_HOUSES.map((h) => (
        <g key={h.x}>
          <rect x={h.x} y={h.top} width={h.w} height={bottom - h.top} fill={fill} />
          {/* Roof cap */}
          <rect x={h.x - 2} y={h.top - 5} width={h.w + 4} height={7} fill={roof} />
          {/* Narrow window slits */}
          <rect x={h.x + h.w * 0.22} y={h.top + 16} width={h.w * 0.2} height={14} fill={roof} strokeWidth={sw * 0.8} />
          <rect x={h.x + h.w * 0.58} y={h.top + 16} width={h.w * 0.2} height={14} fill={roof} strokeWidth={sw * 0.8} />
          {/* Stainless water tank on the roof */}
          {h.tank && (
            <g transform={`translate(${h.tank === 'left' ? h.x + 8 : h.x + h.w - 38}, ${h.top - 20})`}>
              <line x1={5} y1={12} x2={5} y2={16} />
              <line x1={25} y1={12} x2={25} y2={16} />
              <rect x={0} y={0} width={30} height={13} rx={6} fill={tank} />
              <line x1={10} y1={1} x2={10} y2={12} strokeWidth={sw * 0.6} />
              <line x1={20} y1={1} x2={20} y2={12} strokeWidth={sw * 0.6} />
            </g>
          )}
          {/* TV antenna mast */}
          {h.antenna && (
            <g fill="none" strokeLinecap="round">
              <line x1={h.x + h.w * 0.5} y1={h.top - 5} x2={h.x + h.w * 0.5} y2={h.top - 5 - h.antenna} />
              <line x1={h.x + h.w * 0.5 - 12} y1={h.top - 5 - h.antenna * 0.75} x2={h.x + h.w * 0.5 + 12} y2={h.top - 5 - h.antenna * 0.75} />
              <line x1={h.x + h.w * 0.5 - 8} y1={h.top - 5 - h.antenna * 0.45} x2={h.x + h.w * 0.5 + 8} y2={h.top - 5 - h.antenna * 0.45} />
            </g>
          )}
        </g>
      ))}

      {/* One old tiled roof */}
      <g data-part="old_tiled_roof">
        <rect x={OLD_ROOF.x + 8} y={OLD_ROOF.eaveY} width={OLD_ROOF.w - 16} height={bottom - OLD_ROOF.eaveY} fill={fill} />
        <polygon
          points={`${OLD_ROOF.x},${OLD_ROOF.eaveY} ${OLD_ROOF.x + 22},${OLD_ROOF.ridgeY} ${OLD_ROOF.x + OLD_ROOF.w - 22},${OLD_ROOF.ridgeY} ${OLD_ROOF.x + OLD_ROOF.w},${OLD_ROOF.eaveY}`}
          fill={roof}
        />
        {[0.2, 0.35, 0.5, 0.65, 0.8].map((r) => {
          const xTop = OLD_ROOF.x + 22 + (OLD_ROOF.w - 44) * r;
          const xBot = OLD_ROOF.x + OLD_ROOF.w * r;
          return <line key={r} x1={xTop} y1={OLD_ROOF.ridgeY + 2} x2={xBot} y2={OLD_ROOF.eaveY - 1} strokeWidth={sw * 0.7} />;
        })}
        <line x1={OLD_ROOF.x + 11} y1={OLD_ROOF.eaveY - 12} x2={OLD_ROOF.x + OLD_ROOF.w - 11} y2={OLD_ROOF.eaveY - 12} strokeWidth={sw * 0.7} />
      </g>
    </g>
  );
});
SkylineArt.displayName = 'SkylineArt';

/* ------------------------------------------------------------------ */
/* L2b — 3 sparrows perched on the wires LEFT of the pole (static)     */
/* ------------------------------------------------------------------ */

/** Must match the first two wire paths in `PowerPoleWires`. */
const WIRE_A = [{ x: -500, y: 32 }, { x: 240, y: 165 }, { x: 935, y: 128 }] as const;
const WIRE_B = [{ x: -500, y: 58 }, { x: 250, y: 192 }, { x: 935, y: 138 }] as const;

const SPARROWS = [
  { x: 612, wire: WIRE_A, facing: 1 },
  { x: 664, wire: WIRE_A, facing: -1 },
  { x: 752, wire: WIRE_B, facing: 1 },
] as const;

const Sparrow: React.FC<{ x: number; y: number; facing: 1 | -1 }> = ({ x, y, facing }) => {
  const stroke = STALL_STYLE.strokeColor;
  return (
    <g transform={`translate(${x}, ${y}) scale(${facing * 0.95}, 0.95)`} strokeLinejoin="round">
      {/* Feet gripping the wire */}
      <g stroke="#3B2B1F" strokeWidth={1.5} strokeLinecap="round">
        <line x1={-2} y1={-3} x2={-3} y2={0.5} />
        <line x1={3} y1={-3} x2={3.5} y2={0.5} />
      </g>
      {/* Tail */}
      <polygon points="-12,-9 -24,-3 -22,1 -10,-5" fill="#5E3F27" stroke={stroke} strokeWidth={1.6} />
      {/* Body */}
      <ellipse cx={-1} cy={-9} rx={12} ry={7.5} fill="#7A5536" stroke={stroke} strokeWidth={1.8} />
      {/* Cream belly */}
      <ellipse cx={3} cy={-5.5} rx={7.5} ry={4} fill="#EADBC0" />
      {/* Wing */}
      <ellipse cx={-4} cy={-11} rx={7.5} ry={4} fill="#5E3F27" transform="rotate(-12 -4 -11)" />
      {/* Head */}
      <circle cx={9} cy={-15} r={6} fill="#7A5536" stroke={stroke} strokeWidth={1.8} />
      <circle cx={10.5} cy={-12.5} r={2.8} fill="#EADBC0" />
      <circle cx={11} cy={-16.5} r={1.3} fill={stroke} />
      {/* Beak */}
      <polygon points="14.5,-16.5 19.5,-15 14.5,-13" fill="#3B2B1F" />
    </g>
  );
};

const HOP_PERIOD_SEC = 5;
const HOP_SEC = 0.45;
const HOP_PX = 8;
const HOP_START_SEC = [0.9, 2.6, 4.1] as const;

/**
 * Sparrows perched on the wires. With ambient motion each one hops 8 px up and back about every 5 s
 * (staggered) and lands facing the other way. Static (ambient off) = original pose.
 */
export const Sparrows: React.FC = () => {
  const t = useAmbientTime();
  return (
    <g data-part="sparrows" pointerEvents="none">
      {SPARROWS.map((b, idx) => {
        const perchY = wireYAtX(b.wire[0], b.wire[1], b.wire[2], b.x) - 1;
        let lift = 0;
        let flips = 0;
        if (t !== null) {
          const since = t - HOP_START_SEC[idx];
          if (since >= 0) {
            const local = since % HOP_PERIOD_SEC;
            if (local < HOP_SEC) lift = HOP_PX * Math.sin((Math.PI * local) / HOP_SEC);
            // Turn around at the top of each hop.
            flips = Math.floor((since - HOP_SEC / 2) / HOP_PERIOD_SEC) + 1;
          }
        }
        const facing = (flips % 2 === 0 ? b.facing : -b.facing) as 1 | -1;
        return <Sparrow key={b.x} x={b.x} y={perchY - lift} facing={facing} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* L5 — large dark leaves hanging in from the frame's top-LEFT corner  */
/* ------------------------------------------------------------------ */

/** Obovate bàng leaf: base at (0,0), tip at (len,0), widest near 70% of its length. */
function leafPath(len: number, halfW: number): string {
  return `M 0 0
    C ${len * 0.22} ${-halfW * 0.45}, ${len * 0.5} ${-halfW * 1.05}, ${len * 0.8} ${-halfW * 0.85}
    C ${len * 0.98} ${-halfW * 0.7}, ${len * 1.02} ${-halfW * 0.1}, ${len} 0
    C ${len * 1.02} ${halfW * 0.1}, ${len * 0.98} ${halfW * 0.7}, ${len * 0.8} ${halfW * 0.85}
    C ${len * 0.5} ${halfW * 1.05}, ${len * 0.22} ${halfW * 0.45}, 0 0 Z`;
}

/** Kept within x 0–22%, y 0–9% of the frame (0..237 x 0..172). */
const FOREGROUND_LEAVES = [
  { x: -18, y: -26, rot: 14, len: 205, halfW: 40 },
  { x: -34, y: -10, rot: 38, len: 172, halfW: 44 },
  { x: -30, y: 8, rot: 66, len: 128, halfW: 36 },
] as const;

interface LeafColors {
  leaf: string;
  leafShade: string;
  vein: string;
}

/** One static leaf drawing (base at local origin), memoised so only the wrapping rotation changes per frame. */
const ForegroundLeafArt = React.memo<{ len: number; halfW: number; colors: LeafColors }>(
  ({ len, halfW, colors }) => (
    <>
      <path d={leafPath(len, halfW)} fill={colors.leaf} stroke={STALL_STYLE.strokeColor} strokeWidth={STALL_STYLE.strokeWidth} />
      {/* Lower half in shade (light from top-left) */}
      <path
        d={`M 0 0 L ${len} 0 C ${len * 1.02} ${halfW * 0.1}, ${len * 0.98} ${halfW * 0.7}, ${len * 0.8} ${halfW * 0.85} C ${len * 0.5} ${halfW * 1.05}, ${len * 0.22} ${halfW * 0.45}, 0 0 Z`}
        fill={colors.leafShade}
      />
      {/* Midrib + side veins */}
      <g stroke={colors.vein} strokeWidth={2} strokeLinecap="round" fill="none">
        <line x1={6} y1={0} x2={len * 0.94} y2={0} />
        {[0.3, 0.5, 0.7].map((r) => (
          <g key={r}>
            <line x1={len * r} y1={0} x2={len * (r + 0.12)} y2={-halfW * 0.6} />
            <line x1={len * r} y1={0} x2={len * (r + 0.12)} y2={halfW * 0.6} />
          </g>
        ))}
      </g>
    </>
  )
);
ForegroundLeafArt.displayName = 'ForegroundLeafArt';

const LEAF_COLORS_DAY: LeafColors = { leaf: '#3C6A3A', leafShade: '#30562F', vein: '#5C8A55' };
const LEAF_COLORS_NIGHT: LeafColors = { leaf: '#1C3320', leafShade: '#15281A', vein: '#2A4A2E' };

/** Each leaf rotates ±3° around its stem point (period 4 s, phase offset per leaf) when ambient motion is on. */
export const ForegroundLeaves: React.FC<{ lighting: StallLighting }> = ({ lighting }) => {
  const t = useAmbientTime();
  const stroke = STALL_STYLE.strokeColor;
  const colors = lighting === 'night' ? LEAF_COLORS_NIGHT : LEAF_COLORS_DAY;

  return (
    <g data-part="foreground_leaves" pointerEvents="none">
      {/* Twig the leaves hang from (off-frame corner) */}
      <path d="M -60 -40 Q -20 -22, 10 -6" fill="none" stroke={stroke} strokeWidth={11} strokeLinecap="round" />
      <path d="M -60 -40 Q -20 -22, 10 -6" fill="none" stroke="#3B2A1E" strokeWidth={6} strokeLinecap="round" />
      {FOREGROUND_LEAVES.map((l, idx) => {
        const rot = t === null ? l.rot : l.rot + 3 * loop(t, 4, idx * 0.31);
        return (
          <g key={idx} transform={`translate(${l.x}, ${l.y}) rotate(${rot})`}>
            <ForegroundLeafArt len={l.len} halfW={l.halfW} colors={colors} />
          </g>
        );
      })}
    </g>
  );
};
