import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface SlamTitleProps {
  /** Local time in seconds since S02 started. */
  shotTimeSec: number;
}

/**
 * S02 on-screen slam title: "HÀNG XÓM MỚI"
 * - Yellow #FFD600, black #111111 outline 10px, drop shadow #00000055 offset (6, 8)
 * - Height ~9% of 1920px frame, placed at y 18–27% (safe from Shorts UI zones)
 * - Slam-in scale 1.4 -> 1.0 in 0.15s
 */
export const HangXomMoiTitle: React.FC<SlamTitleProps> = ({ shotTimeSec }) => {
  const p = Math.max(0, Math.min(1, shotTimeSec / 0.15));
  const scale = 1.4 - 0.4 * (1 - Math.pow(1 - p, 2));
  const cx = 540;
  const cy = 435;

  return (
    <g
      data-overlay="ep07-hang-xom-moi"
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
    >
      {/* Drop shadow #00000055 offset (6, 8) */}
      <text
        x={6}
        y={8}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#00000055"
        fontSize={106}
        fontWeight={900}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        HÀNG XÓM MỚI
      </text>
      {/* Black outline 10px + yellow fill #FFD600 */}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFD600"
        stroke="#111111"
        strokeWidth={10}
        paintOrder="stroke fill"
        strokeLinejoin="round"
        fontSize={106}
        fontWeight={900}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        HÀNG XÓM MỚI
      </text>
    </g>
  );
};

/**
 * S46 title card overlay: "ĐỦ CÚP." / "THIẾU VÉ." + crossed-out paper ticket.
 * - Same style, 2 lines, each ~8% of frame height, y 10–28% (y=280 and y=430)
 * - At the end of "THIẾU VÉ.": small paper ticket (cream #F4EBD0, perforated edge, grey text "VÉ")
 *   crossed out with a red #E53935 slash.
 */
export const DuCupThieuVeTitle: React.FC = () => {
  const renderLine = (text: string, x: number, y: number) => (
    <g>
      <text
        x={x + 6}
        y={y + 8}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#00000055"
        fontSize={108}
        fontWeight={900}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        {text}
      </text>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFD600"
        stroke="#111111"
        strokeWidth={10}
        paintOrder="stroke fill"
        strokeLinejoin="round"
        fontSize={108}
        fontWeight={900}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        {text}
      </text>
    </g>
  );

  return (
    <g data-overlay="ep07-du-cup-thieu-ve">
      {renderLine('ĐỦ CÚP.', 540, 275)}
      {renderLine('THIẾU VÉ.', 475, 425)}

      {/* Small paper ticket at the end of "THIẾU VÉ." */}
      <g transform="translate(835, 422) rotate(-8)">
        <rect
          x={-52}
          y={-30}
          width={104}
          height={60}
          rx={6}
          fill="#F4EBD0"
          stroke="#111111"
          strokeWidth={4}
        />
        {/* Perforated edge */}
        <line
          x1={-28}
          y1={-26}
          x2={-28}
          y2={26}
          stroke="#9E9788"
          strokeWidth={2.5}
          strokeDasharray="4 4"
        />
        <text
          x={14}
          y={2}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#7A756B"
          fontSize={34}
          fontWeight={900}
          fontFamily={VIETNAMESE_FONT_FAMILY}
        >
          VÉ
        </text>
        {/* Red #E53935 slash */}
        <line
          x1={-46}
          y1={24}
          x2={46}
          y2={-24}
          stroke="#E53935"
          strokeWidth={9}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};
