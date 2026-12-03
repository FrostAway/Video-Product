import React from 'react';

export const TEA_STREAM_ID = 'tea_stream';
export const TEA_PUDDLE_ID = 'tea_puddle';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export interface TeaPuddleProps {
  /** Center X on the tabletop/countertop. */
  x: number;
  /** Surface Y at the base of the glass. */
  y: number;
  /** Spread progress 0..1 (frame-driven). */
  progress: number;
  maxRadiusX?: number;
  maxRadiusY?: number;
  strokeColor?: string;
}

/**
 * Spreading amber tea puddle on the counter/tabletop (flat perspective-matched ellipse).
 * Grows outward from the glass base until reaching the counter front edge.
 */
export const TeaPuddle: React.FC<TeaPuddleProps> = ({
  x,
  y,
  progress,
  maxRadiusX = 68,
  maxRadiusY = 11,
  strokeColor = '#1E1A18',
}) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;

  const rx = 14 + (maxRadiusX - 14) * p;
  const ry = 3.5 + (maxRadiusY - 3.5) * p;

  return (
    <g data-prop={TEA_PUDDLE_ID} transform={`translate(${x}, ${y})`}>
      <ellipse
        cx={0}
        cy={1.5}
        rx={rx}
        ry={ry}
        fill="#C98A2B"
        stroke={strokeColor}
        strokeWidth={2.2}
        opacity={0.92}
      />
      {/* Secondary spread lobe toward screen-left / front edge */}
      <ellipse
        cx={-rx * 0.28}
        cy={ry * 0.26}
        rx={rx * 0.48}
        ry={ry * 0.62}
        fill="#C98A2B"
        opacity={0.86}
      />
      {/* Warm amber surface highlight */}
      <ellipse
        cx={-rx * 0.22}
        cy={-ry * 0.18}
        rx={rx * 0.34}
        ry={ry * 0.22}
        fill="#F2C879"
        opacity={0.55}
      />
    </g>
  );
};

export interface TeaStreamProps {
  /** World coordinates of the teapot spout tip. */
  fromX: number;
  fromY: number;
  /** World coordinates of the target glass mouth center (slightly inside the rim). */
  toX: number;
  toY: number;
  /** Optional animation frame for gentle live wobble along the stream. */
  frame?: number;
  /** Pour progress 0..1 (when < 1, animates initial stream descent; 1 = steady mid-pour). */
  progress?: number;
  /** Stream thickness in px (default 6.5 — thin spout ribbon). */
  width?: number;
  /** Legacy props kept optional for compatibility with StagingShowcase. */
  tableY?: number;
  overflow?: boolean;
  strokeColor?: string;
}

/**
 * Thin curved amber tea stream arcing from the teapot spout tip into the glass mouth.
 * Render in front of the glass's back rim and behind the glass's front rim so it visibly enters the glass.
 */
export const TeaStream: React.FC<TeaStreamProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  frame = 0,
  progress = 1,
  width = 6.5,
  strokeColor = '#1E1A18',
}) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;

  const reach = Math.min(1, p * 2.5);
  const wobble1 = Math.sin(frame * 0.55) * 1.4;
  const wobble2 = Math.cos(frame * 0.42 + 1.1) * 1.2;

  const endX = fromX + (toX - fromX) * reach;
  const endY = fromY + (toY - fromY) * reach;

  // Parabolic gravity arc from spout tip into glass mouth with subtle wobble
  const c1x = fromX + (endX - fromX) * 0.45 + wobble1;
  const c1y = fromY + (endY - fromY) * 0.18;
  const c2x = fromX + (endX - fromX) * 0.85 + wobble2;
  const c2y = fromY + (endY - fromY) * 0.62;

  const streamD = `M ${fromX.toFixed(1)} ${fromY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

  return (
    <g data-prop={TEA_STREAM_ID}>
      {/* Thin dark cel outline */}
      <path
        d={streamD}
        fill="none"
        stroke={strokeColor}
        strokeWidth={width + 3}
        strokeLinecap="round"
      />
      {/* Amber tea ribbon (#C98A2B) */}
      <path
        d={streamD}
        fill="none"
        stroke="#C98A2B"
        strokeWidth={width}
        strokeLinecap="round"
      />
      {/* Lighter specular highlight line */}
      <path
        d={streamD}
        fill="none"
        stroke="#F6D58E"
        strokeWidth={Math.max(1.4, width * 0.28)}
        strokeLinecap="round"
        opacity={0.78}
      />
    </g>
  );
};

export interface TeaOverflowProps {
  /** Base center X of the overflowing glass. */
  glassX: number;
  /** Base Y of the glass on the counter top. */
  glassBaseY: number;
  /** Glass scale (default 0.92). */
  glassScale?: number;
  /** Overflow progress 0..1 (grows rivulets, puddle, and front-edge drips). */
  progress: number;
  /** Animation frame for shimmering rivulets and falling counter-edge drops. */
  frame?: number;
  /** Y coordinate of the counter's front edge (drops fall from here once puddle reaches it). */
  counterEdgeY?: number;
  strokeColor?: string;
}

/**
 * Overflowing tea running over the glass rim down the outside walls as 2–3 thin rivulets,
 * plus 2–4 small separate drops falling from the counter front edge once the puddle reaches it.
 * (No thick tube from the glass bottom.)
 */
export const TeaOverflow: React.FC<TeaOverflowProps> = ({
  glassX,
  glassBaseY,
  glassScale = 0.92,
  progress,
  frame = 0,
  counterEdgeY,
  strokeColor = '#1E1A18',
}) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;

  const glassH = 42 * glassScale;
  const rimY = glassBaseY - glassH;
  const rimHalfW = 16 * glassScale;
  const botHalfW = 12 * glassScale;
  const edgeY = counterEdgeY ?? glassBaseY + 12;

  const shimmer = Math.sin(frame * 0.45) * 0.8;

  // 3 thin rivulets running over the rim and down the outside glass walls
  const rivulets = [
    {
      startX: glassX - rimHalfW * 0.88,
      endX: glassX - botHalfW * 0.95,
      bendX: -3.2 + shimmer,
      w: 3.4,
    },
    {
      startX: glassX - rimHalfW * 0.15,
      endX: glassX - botHalfW * 0.1,
      bendX: 1.4 - shimmer * 0.7,
      w: 2.8,
    },
    {
      startX: glassX + rimHalfW * 0.82,
      endX: glassX + botHalfW * 0.92,
      bendX: 3.0 + shimmer * 0.6,
      w: 3.2,
    },
  ];

  // Separate counter-edge drops appear once puddle nears the counter's front edge (p > 0.45)
  const dripActive = p > 0.45;
  const drops = [
    { x: glassX - 18, phase: 0.0, speed: 0.055, fallDist: 56 },
    { x: glassX + 4, phase: 0.36, speed: 0.062, fallDist: 64 },
    { x: glassX + 22, phase: 0.71, speed: 0.05, fallDist: 50 },
  ];

  return (
    <g data-prop="tea_overflow">
      {/* Amber foam crest brimming over the glass rim */}
      <ellipse
        cx={glassX}
        cy={rimY + 1}
        rx={rimHalfW + 1.5}
        ry={3.4 * glassScale}
        fill="#C98A2B"
        stroke={strokeColor}
        strokeWidth={1.8}
      />
      <ellipse
        cx={glassX - 2}
        cy={rimY + 0.5}
        rx={rimHalfW * 0.55}
        ry={1.4 * glassScale}
        fill="#F6D58E"
        opacity={0.7}
      />

      {/* 3 thin overflow sheets/rivulets clinging to the outside of the glass walls */}
      {rivulets.map((r, idx) => {
        const midY = (rimY + glassBaseY) * 0.52;
        const d = `M ${r.startX.toFixed(1)} ${(rimY + 1).toFixed(1)} Q ${((r.startX + r.endX) * 0.5 + r.bendX).toFixed(1)} ${midY.toFixed(1)}, ${r.endX.toFixed(1)} ${(glassBaseY + 0.5).toFixed(1)}`;
        return (
          <g key={idx}>
            <path
              d={d}
              fill="none"
              stroke={strokeColor}
              strokeWidth={r.w + 2}
              strokeLinecap="round"
              opacity={0.85}
            />
            <path
              d={d}
              fill="none"
              stroke="#C98A2B"
              strokeWidth={r.w}
              strokeLinecap="round"
            />
            <path
              d={d}
              fill="none"
              stroke="#F6D58E"
              strokeWidth={1}
              strokeLinecap="round"
              opacity={0.65}
            />
          </g>
        );
      })}

      {/* 3 small separate drops falling from the counter front edge with short trails */}
      {dripActive &&
        drops.map((drop, idx) => {
          const cycle = (frame * drop.speed + drop.phase) % 1;
          const dy = cycle * cycle * drop.fallDist; // gravity acceleration
          const dropY = edgeY + dy;
          const opacity = cycle > 0.85 ? (1 - cycle) / 0.15 : 0.95;
          const trailLen = Math.min(10, 3 + cycle * 9);
          return (
            <g key={`drop-${idx}`} opacity={opacity}>
              {/* Short falling trail */}
              <line
                x1={drop.x}
                y1={Math.max(edgeY, dropY - trailLen)}
                x2={drop.x}
                y2={dropY - 3}
                stroke="#C98A2B"
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.7}
              />
              {/* Small teardrop */}
              <path
                d={`M ${drop.x} ${dropY - 5} C ${drop.x + 3.2} ${dropY}, ${drop.x + 3.2} ${dropY + 4.5}, ${drop.x} ${dropY + 4.5} C ${drop.x - 3.2} ${dropY + 4.5}, ${drop.x - 3.2} ${dropY}, ${drop.x} ${dropY - 5} Z`}
                fill="#C98A2B"
                stroke={strokeColor}
                strokeWidth={1.6}
              />
              <circle
                cx={drop.x - 0.8}
                cy={dropY + 1.2}
                r={0.9}
                fill="#F6D58E"
                opacity={0.8}
              />
            </g>
          );
        })}
    </g>
  );
};
