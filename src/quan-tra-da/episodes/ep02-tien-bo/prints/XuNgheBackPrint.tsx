import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

/**
 * Ông Sáu's windbreaker back print (visible in back view only):
 * "XỨ NGHỆ" in red #B5473A at opacity 0.45 with subtle worn/peeled texture.
 */
export const XuNgheBackPrint: React.FC = () => (
  <g data-print="xu_nghe_back" opacity={0.45}>
    <text
      x={0}
      y={-2}
      textAnchor="middle"
      fill="#B5473A"
      fontFamily={VIETNAMESE_FONT_FAMILY}
      fontSize={13}
      fontWeight={800}
      letterSpacing={1.2}
    >
      XỨ NGHỆ
    </text>
    {/* Subtle worn/peeled crack lines over lettering */}
    <path
      d="M -26 -8 L -14 -4 M -4 -10 L 6 -3 M 14 -9 L 25 -5 M -18 1 L -6 -2 M 10 0 L 22 -3"
      stroke="#E6D38A"
      strokeWidth={1.6}
      strokeLinecap="round"
      opacity={0.75}
    />
  </g>
);
