import React from 'react';
import { STALL_STYLE, TRA_DA_STALL_ANCHORS, type StallLighting } from './anchors';

export const LOW_TABLE_ID = 'low_table';

export const LOW_TABLE_METRICS = {
  width: 310,
  topHeight: 46,
  legHeight: 148,
  surfaceOffsetY: 0,
} as const;

export function getLowTableSurface(
  x: number = TRA_DA_STALL_ANCHORS.table_top.x +
    TRA_DA_STALL_ANCHORS.table_top.width * 0.5,
  y: number = TRA_DA_STALL_ANCHORS.table_top.y,
  scale: number = 1
) {
  return {
    topY: y + LOW_TABLE_METRICS.surfaceOffsetY * scale,
    leftX: x - LOW_TABLE_METRICS.width * 0.5 * scale,
    rightX: x + LOW_TABLE_METRICS.width * 0.5 * scale,
    centerX: x,
    width: LOW_TABLE_METRICS.width * scale,
  };
}

export type LowTableLayer = 'all' | 'back_legs' | 'front_legs' | 'top';

export interface LowTableProps {
  /** Center X of the table (default 540). */
  x?: number;
  /** Top surface Y of the tabletop (default `TRA_DA_STALL_ANCHORS.table_top.y = 1350`). */
  y?: number;
  scale?: number;
  lighting?: StallLighting;
  /** Show toothpick holder + white tissue box (#F2F2F2). Set false for night packed-up mode. */
  showTableAccessories?: boolean;
  /** Optional depth-split render pass for interleaving seated back-slot characters cleanly. */
  layer?: LowTableLayer;
}

/**
 * Low square Vietnamese aluminum street table (#C7CCD1) with surface scratches,
 * optional toothpick holder & white tissue box (#F2F2F2), and dappled daylight shadow.
 * Origin (0, 0) is center of the top surface.
 */
export const LowTable: React.FC<LowTableProps> = ({
  x = TRA_DA_STALL_ANCHORS.table_top.x + TRA_DA_STALL_ANCHORS.table_top.width * 0.5,
  y = TRA_DA_STALL_ANCHORS.table_top.y,
  scale = 1.3,
  lighting = 'day',
  showTableAccessories = true,
  layer = 'all',
}) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;
  const halfW = LOW_TABLE_METRICS.width * 0.5;
  const topH = LOW_TABLE_METRICS.topHeight;
  const legBottom = LOW_TABLE_METRICS.legHeight;

  const topColor = isNight ? '#7E8A9C' : '#C7CCD1';
  const rimColor = isNight ? '#606B7D' : '#9FA6AE';
  const legColor = isNight ? '#535D6E' : '#8E969E';

  const drawBackLegs = layer === 'all' || layer === 'back_legs';
  const drawFrontLegs = layer === 'all' || layer === 'front_legs';
  const drawTop = layer === 'all' || layer === 'top';

  return (
    <g
      data-prop={LOW_TABLE_ID}
      data-layer={layer}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Back legs + back half of folding X-brace (behind back-seated character) */}
      {drawBackLegs && (
        <g data-part="low_table_back_legs">
          {/* Rear vertical aluminum legs tucked behind the back edge */}
          <path
            d={`M ${-halfW + 40} ${topH - 8} L ${-halfW + 34} ${legBottom - 16} L ${-halfW + 46} ${legBottom - 16} L ${-halfW + 52} ${topH - 8} Z`}
            fill={legColor}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d={`M ${halfW - 40} ${topH - 8} L ${halfW - 34} ${legBottom - 16} L ${halfW - 46} ${legBottom - 16} L ${halfW - 52} ${topH - 8} Z`}
            fill={legColor}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Back half of X-brace */}
          <line
            x1={-halfW + 46}
            y1={topH - 4}
            x2={halfW - 46}
            y2={legBottom - 16}
            stroke={stroke}
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={-halfW + 46}
            y1={topH - 4}
            x2={halfW - 46}
            y2={legBottom - 16}
            stroke={legColor}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Front tubular aluminum legs + front half of X-brace (in front of back-seated shins) */}
      {drawFrontLegs && (
        <g data-part="low_table_front_legs">
          {/* Front half of X-brace */}
          <line
            x1={halfW - 46}
            y1={topH - 4}
            x2={-halfW + 46}
            y2={legBottom - 16}
            stroke={stroke}
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={halfW - 46}
            y1={topH - 4}
            x2={-halfW + 46}
            y2={legBottom - 16}
            stroke={legColor}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          {/* Front legs outline + fill */}
          <g
            fill="none"
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={`M ${-halfW + 22} ${topH - 4} L ${-halfW + 14} ${legBottom} L ${-halfW + 30} ${legBottom} L ${-halfW + 38} ${topH - 4} Z`} />
            <path d={`M ${halfW - 22} ${topH - 4} L ${halfW - 14} ${legBottom} L ${halfW - 30} ${legBottom} L ${halfW - 38} ${topH - 4} Z`} />
          </g>
          <path
            d={`M ${-halfW + 22} ${topH - 4} L ${-halfW + 14} ${legBottom} L ${-halfW + 30} ${legBottom} L ${-halfW + 38} ${topH - 4} Z`}
            fill={rimColor}
          />
          <path
            d={`M ${halfW - 22} ${topH - 4} L ${halfW - 14} ${legBottom} L ${halfW - 30} ${legBottom} L ${halfW - 38} ${topH - 4} Z`}
            fill={rimColor}
          />
        </g>
      )}

      {/* Tabletop surface, rolled front rim/skirt, scratches, dappled shadow, and accessories */}
      {drawTop && (
        <g data-part="low_table_top">
          <g
            fill="none"
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={`M ${-halfW + 16} -18 L ${halfW - 16} -18 L ${halfW} ${topH - 12} L ${-halfW} ${topH - 12} Z`} />
            <rect x={-halfW} y={topH - 16} width={LOW_TABLE_METRICS.width} height={16} rx={4} />
          </g>

          {/* Square aluminum tabletop in 3/4 perspective (#C7CCD1) */}
          <path
            d={`M ${-halfW + 16} -18 L ${halfW - 16} -18 L ${halfW} ${topH - 12} L ${-halfW} ${topH - 12} Z`}
            fill={topColor}
          />
          {/* Rolled metal front rim */}
          <rect
            x={-halfW}
            y={topH - 16}
            width={LOW_TABLE_METRICS.width}
            height={16}
            rx={4}
            fill={rimColor}
          />

          {/* Fine aluminum surface scratches & sheen */}
          <g
            stroke={isNight ? '#9BA6B8' : '#E9EEF2'}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.7}
          >
            <line x1={-95} y1={-4} x2={-42} y2={-6} />
            <line x1={25} y1={6} x2={88} y2={2} />
            <line x1={-32} y1={14} x2={15} y2={17} />
          </g>
          <g stroke="#7A828A" strokeWidth={1.4} strokeLinecap="round" opacity={0.55}>
            <line x1={-60} y1={9} x2={-18} y2={12} />
            <line x1={55} y1={-8} x2={98} y2={-4} />
          </g>

          {/* Stronger dappled leaf shadows across aluminum tabletop (multiply, ~15–20% darker, screen-left) */}
          {!isNight && (
            <g style={{ mixBlendMode: 'multiply' }} fill="#99A4AE" opacity={0.55}>
              <ellipse cx={-82} cy={4} rx={48} ry={14} transform="rotate(-10 -82 4)" />
              <ellipse cx={-26} cy={-6} rx={36} ry={11} transform="rotate(8 -26 -6)" />
              <ellipse cx={-104} cy={14} rx={32} ry={9} transform="rotate(-6 -104 14)" />
              <ellipse cx={32} cy={-2} rx={26} ry={8} transform="rotate(12 32 -2)" />
            </g>
          )}

          {/* Toothpick holder + white tissue box (#F2F2F2) */}
          {showTableAccessories && (
            <g>
              {/* Small plastic toothpick holder (screen-left back of table) */}
              <g transform="translate(-85, -14)">
                <rect
                  x={-9}
                  y={-22}
                  width={18}
                  height={22}
                  rx={5}
                  fill="#E76F51"
                  stroke={stroke}
                  strokeWidth={sw * 0.75}
                />
                <rect
                  x={-8}
                  y={-25}
                  width={16}
                  height={6}
                  rx={3}
                  fill="#F8F5EC"
                  stroke={stroke}
                  strokeWidth={2}
                />
              </g>

              {/* White plastic tissue box (#F2F2F2) with peeking tissue */}
              <g transform="translate(82, -16)">
                {/* Peeking tissue */}
                <path
                  d="M -6 -22 Q -2 -34, 8 -30 Q 12 -24, 4 -22 Z"
                  fill="#FFFFFF"
                  stroke={stroke}
                  strokeWidth={2}
                />
                {/* Box */}
                <rect
                  x={-26}
                  y={-22}
                  width={52}
                  height={22}
                  rx={4}
                  fill={isNight ? '#A8B2C2' : '#F2F2F2'}
                  stroke={stroke}
                  strokeWidth={sw * 0.75}
                />
                <ellipse cx={0} cy={-22} rx={11} ry={2.5} fill="#C4C9CE" stroke={stroke} strokeWidth={1.6} />
              </g>
            </g>
          )}
        </g>
      )}
    </g>
  );
};
