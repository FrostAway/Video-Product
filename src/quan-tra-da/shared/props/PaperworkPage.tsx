import React from 'react';
import { STALL_STYLE } from '../../sets/tra_da_stall/anchors';

const INK = STALL_STYLE.strokeColor;

/**
 * Single flying/loose paperwork sheet (used for Khải's flying paper sheets).
 * Origin at sheet center; ~68x90 local units.
 */
export const PaperworkPage: React.FC<{ marked?: boolean }> = ({ marked = false }) => (
  <g>
    <path
      d="M -34 -45 L 23 -45 L 34 -34 L 34 45 L -34 45 Z"
      fill="#F5EAD4"
      stroke={INK}
      strokeWidth={2.8}
      strokeLinejoin="round"
    />
    <path
      d="M 23 -44 V -34 H 33 M -25 -31 H 10 M -25 -20 H 25 M -25 -11 H 25 M -25 -2 H 25 M -25 7 H 25"
      fill="none"
      stroke="#8B806E"
      strokeWidth={2}
      strokeLinecap="round"
    />
    {marked && (
      <g fill="none" stroke="#B3463B" strokeWidth={2}>
        <circle cx={16} cy={25} r={10} />
        <path d="M 10 25 L 14 29 L 22 21" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </g>
);
