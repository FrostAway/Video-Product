import React from 'react';
import { STALL_STYLE, SUN_LIGHT, TRA_DA_STALL_ANCHORS, type StallLighting } from './anchors';
import { RimLight } from './SunLight';

export const STALL_COUNTER_ID = 'stall_counter';

export interface CounterProps {
  /** Left edge X of counter (defaults to `TRA_DA_STALL_ANCHORS.counter_top.x`). */
  x?: number;
  /** Top surface Y of counter (defaults to `TRA_DA_STALL_ANCHORS.counter_top.y`). */
  y?: number;
  width?: number;
  height?: number;
  /** Whether to draw the blue-white striped awning & support poles above the counter (default true). */
  showAwning?: boolean;
  lighting?: StallLighting;
  scale?: number;
}

/**
 * Low wooden tea-stall counter (#9C6B43) under a raised, compact blue-white striped awning (#2F80C9 / #FFFFFF).
 * Leaves clear space behind the counter (`counter_back_left` / `counter_back_center` / `counter_back_right`).
 */
export const Counter: React.FC<CounterProps> = ({
  x = TRA_DA_STALL_ANCHORS.counter_top.x,
  y = TRA_DA_STALL_ANCHORS.counter_top.y,
  width = TRA_DA_STALL_ANCHORS.counter_top.width,
  height = 185,
  showAwning = true,
  lighting = 'day',
  scale = 1,
}) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;
  const topH = 22;

  // Awning spans slightly wider than the counter; top stays just below "TRÀ ĐÁ – NƯỚC CHÈ" sign (y=634),
  // slanted depth reduced ~28% (100 -> 72) and lower valance edge raised ~64px for generous headroom.
  const awningLeft = -45;
  const awningRight = width + 25;
  const awningW = awningRight - awningLeft;
  const awningTopY = -258; // world y = 642 (just below sign bottom 634)
  const awningBotY = -186; // world y = 714 (valance bottom ~728, raised ~63px from 791)
  const stripeCount = 12;
  const stripeW = awningW / stripeCount;

  return (
    <g
      data-prop={STALL_COUNTER_ID}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Awning support poles (left & right corners behind counter) */}
      {showAwning && (
        <g>
          <rect
            x={-16}
            y={awningBotY - 10}
            width={14}
            height={height - awningBotY + 10}
            fill="#7B858C"
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={width - 26}
            y={awningBotY - 10}
            width={14}
            height={height - awningBotY + 10}
            fill="#7B858C"
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Blue-white striped awning (#2F80C9 / #FFFFFF) */}
          <g>
            {/* Outer thick outline */}
            <path
              d={`M ${awningLeft + 24} ${awningTopY} L ${awningRight - 24} ${awningTopY} L ${awningRight} ${awningBotY} L ${awningLeft} ${awningBotY} Z`}
              fill="none"
              stroke={stroke}
              strokeWidth={outlineW}
              strokeLinejoin="round"
            />
            {Array.from({ length: stripeCount }).map((_, idx) => {
              const bx0 = awningLeft + idx * stripeW;
              const bx1 = bx0 + stripeW;
              const tx0 = awningLeft + 24 + (idx / stripeCount) * (awningW - 48);
              const tx1 =
                awningLeft + 24 + ((idx + 1) / stripeCount) * (awningW - 48);
              const isBlue = idx % 2 === 0;
              return (
                <g key={idx}>
                  <polygon
                    points={`${tx0},${awningTopY} ${tx1},${awningTopY} ${bx1},${awningBotY} ${bx0},${awningBotY}`}
                    fill={isBlue ? '#2F80C9' : '#FFFFFF'}
                    stroke={stroke}
                    strokeWidth={2}
                  />
                  {/* Scalloped valance flap */}
                  <path
                    d={`M ${bx0} ${awningBotY} L ${bx0} ${awningBotY + 12} Q ${(bx0 + bx1) * 0.5} ${awningBotY + 20}, ${bx1} ${awningBotY + 12} L ${bx1} ${awningBotY} Z`}
                    fill={isBlue ? '#2569A8' : '#ECEEF0'}
                    stroke={stroke}
                    strokeWidth={2.2}
                  />
                </g>
              );
            })}

            {/* Dappled leaf shadows across the awning canopy during day / power_off */}
            {!isNight && (
              <g fill="#4F6274" opacity={0.22}>
                <ellipse cx={68} cy={awningTopY + 34} rx={68} ry={16} transform={`rotate(-8 68 ${awningTopY + 34})`} />
                <ellipse cx={215} cy={awningTopY + 46} rx={52} ry={14} transform={`rotate(6 215 ${awningTopY + 46})`} />
                <ellipse cx={-4} cy={awningTopY + 52} rx={44} ry={12} transform={`rotate(-10 -4 ${awningTopY + 52})`} />
              </g>
            )}
          </g>
        </g>
      )}

      {/* Pass 1: Counter outer thick silhouette */}
      <g
        fill="none"
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x={8} y={topH - 2} width={width - 16} height={height - topH + 2} rx={6} />
        <rect x={0} y={0} width={width} height={topH} rx={5} />
      </g>

      {/* Pass 2: Flat cel wooden counter fills (#9C6B43) */}
      <rect
        x={8}
        y={topH - 2}
        width={width - 16}
        height={height - topH + 2}
        rx={6}
        fill="#9C6B43"
      />
      {/* Plank seams */}
      {[0.18, 0.36, 0.54, 0.72, 0.88].map((r) => (
        <line
          key={r}
          x1={8 + (width - 16) * r}
          y1={topH + 4}
          x2={8 + (width - 16) * r}
          y2={height - 6}
          stroke="#7A5030"
          strokeWidth={2.4}
        />
      ))}
      {/* Horizontal wood rail & soft cel shadow under tabletop */}
      <rect
        x={10}
        y={topH}
        width={width - 20}
        height={13}
        fill="#754C2D"
        opacity={0.75}
      />
      <rect
        x={10}
        y={height - 20}
        width={width - 20}
        height={14}
        fill="#7A5030"
        opacity={0.55}
      />

      {/* Counter top slab */}
      <rect x={0} y={0} width={width} height={topH} rx={5} fill="#B37F54" />
      <line
        x1={12}
        y1={6}
        x2={width - 12}
        y2={6}
        stroke="#CFA078"
        strokeWidth={2.6}
        strokeLinecap="round"
      />

      {!isNight && (
        <g pointerEvents="none">
          {/* Awning shadow over the back half of the counter top */}
          {showAwning && (
            <rect
              x={1}
              y={1}
              width={width - 2}
              height={topH / 2}
              rx={4}
              fill={SUN_LIGHT.awningShadow}
              opacity={SUN_LIGHT.awningShadowOpacity}
            />
          )}
          {/* Rim light on the counter top slab */}
          <RimLight x={0} y={0} width={width} height={topH} radius={5} />
        </g>
      )}
    </g>
  );
};
