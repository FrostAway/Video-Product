import React from 'react';
import { LionStaffPrint } from '../../../shared/prints/LionStaffPrint';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface SuitcaseProps {
  x?: number;
  y?: number;
  scale?: number;
  /** True when pulled in S03 (telescopic handle extended); false when parked upright. */
  handleExtended?: boolean;
}

export const SUITCASE_EXTENDED_HANDLE_HEIGHT = 190;

/**
 * Phong's rigid navy-blue rolling suitcase (`#173A8C`).
 * Bottom-center pivot at `(0, 0)` in character-local units (designed to match
 * `scale = 1.22` in both `customSlots.trailing` during S03 and parked on the ground):
 * - Body height: 113 (138 world px at 1.22 = 1.5x Hùng's red stool height of 92 px)
 * - Body width: 68 (~0.6x body height)
 * - Retracted handle adds ~10% on top; extended handle reaches `SUITCASE_EXTENDED_HANDLE_HEIGHT`.
 */
export const Suitcase: React.FC<SuitcaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  handleExtended = false,
}) => {
  // Handle grip center at -190 when extended, or -133 when retracted (~10% above -124 body top).
  const handleTopY = handleExtended ? -186 : -130;

  return (
    <g
      data-prop="ep07-suitcase"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Silver telescopic handle (#BFC4C8) */}
      <g stroke="#1E1A18" strokeWidth={2.8} strokeLinejoin="round">
        <rect x={-15} y={handleTopY} width={6.5} height={-120 - handleTopY} fill="#BFC4C8" />
        <rect x={8.5} y={handleTopY} width={6.5} height={-120 - handleTopY} fill="#BFC4C8" />
        <rect x={-20} y={handleTopY - 8} width={40} height={10} rx={5} fill="#9BA2A8" />
      </g>

      {/* Two black wheels (#222222) */}
      <circle cx={-21} cy={-7} r={7.5} fill="#222222" stroke="#1E1A18" strokeWidth={2.5} />
      <circle cx={21} cy={-7} r={7.5} fill="#222222" stroke="#1E1A18" strokeWidth={2.5} />

      {/* Rigid shell (#173A8C) with rounded corners: width 68, height 113 */}
      <rect
        x={-34}
        y={-124}
        width={68}
        height={113}
        rx={12}
        fill="#173A8C"
        stroke="#1E1A18"
        strokeWidth={3.6}
      />

      {/* Vertical ribs (#0F2B6B) */}
      <line x1={-17} y1={-113} x2={-17} y2={-22} stroke="#0F2B6B" strokeWidth={3.5} strokeLinecap="round" />
      <line x1={0} y1={-113} x2={0} y2={-22} stroke="#0F2B6B" strokeWidth={3.5} strokeLinecap="round" />
      <line x1={17} y1={-113} x2={17} y2={-22} stroke="#0F2B6B" strokeWidth={3.5} strokeLinecap="round" />

      {/* Stickers on the camera-facing side */}
      {/* (1) Standing lion holding a staff, cream #E8E2D0 on round #2457C5 badge (no shield, no text) */}
      <g transform="translate(11, -92)">
        <circle cx={0} cy={0} r={16} fill="#2457C5" stroke="#1E1A18" strokeWidth={2.2} />
        <g transform="translate(-11.5, -13) scale(0.4)">
          <LionStaffPrint />
        </g>
      </g>

      {/* (2) White luggage tag with blue text "LONDON" */}
      <g transform="translate(-26, -62) rotate(-8)">
        <rect
          x={0}
          y={0}
          width={36}
          height={15}
          rx={3}
          fill="#FFFFFF"
          stroke="#1E1A18"
          strokeWidth={2}
        />
        <text
          x={18}
          y={10.8}
          textAnchor="middle"
          fill="#173A8C"
          fontSize={7.6}
          fontWeight={900}
          fontFamily={VIETNAMESE_FONT_FAMILY}
        >
          LONDON
        </text>
      </g>

      {/* (3) Two small yellow stars */}
      <polygon
        points="-17,-97 -14.8,-91 -8.8,-91 -13.6,-87.3 -11.8,-81.3 -17,-85 -22.2,-81.3 -20.4,-87.3 -25.2,-91 -19.2,-91"
        fill="#FFD600"
        stroke="#1E1A18"
        strokeWidth={1.5}
      />
      <polygon
        points="15,-41 16.8,-36.5 21.5,-36.5 17.7,-33.6 19.1,-29 15,-31.9 10.9,-29 12.3,-33.6 8.5,-36.5 13.2,-36.5"
        fill="#FFD600"
        stroke="#1E1A18"
        strokeWidth={1.5}
      />
    </g>
  );
};
