import React from 'react';

/**
 * Phong's windbreaker chest emblem: small cream (#E8E2D0) lion-holding-a-staff silhouette.
 * No crest, no text. Centered at (0, 0).
 */
export const LionStaffPrint: React.FC = () => (
  <g data-print="lion_staff">
    {/* Staff held diagonally */}
    <line
      x1={-12}
      y1={16}
      x2={10}
      y2={-18}
      stroke="#E8E2D0"
      strokeWidth={2.6}
      strokeLinecap="round"
    />
    <circle cx={11} cy={-19} r={3} fill="#E8E2D0" />
    {/* Stylized rampant lion silhouette (#E8E2D0) */}
    <path
      d="M -2 -14 C 4 -16, 9 -12, 8 -6 C 12 -3, 12 4, 7 7 L 10 16 L 4 16 L 2 9 L -4 16 L -9 16 L -5 6 C -10 2, -11 -4, -7 -8 C -10 -11, -7 -16, -2 -14 Z"
      fill="#E8E2D0"
    />
    {/* Curved tail */}
    <path
      d="M -8 4 C -16 2, -18 -6, -12 -10"
      fill="none"
      stroke="#E8E2D0"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </g>
);
