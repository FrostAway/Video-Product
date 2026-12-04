import React from 'react';

/**
 * Tuấn's scarf "thrown back over both shoulders" mode — identical to ep02 S23
 * (`scarf: null` on the outfit + both tails drawn behind the shoulders + the small knot at the collar),
 * so the DevilFacePrint on his T-shirt is fully visible. Used in ep03 S33–S34 and the review sheet.
 */
export const TUAN_SCARF_THROWN_BACK_OUTFIT = { scarf: null } as const;

export const TUAN_SCARF_THROWN_BACK_SLOTS = {
  behindBody: (
    <g data-prop="tuan_scarf_behind_shoulders">
      <path
        d="M -26 -270 Q -40 -230, -34 -188 L -18 -190 Q -22 -228, -12 -268 Z"
        fill="#B5332E"
        stroke="#1E1A18"
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path
        d="M 16 -270 Q 34 -226, 30 -184 L 46 -186 Q 48 -230, 30 -268 Z"
        fill="#1E1A18"
        stroke="#1E1A18"
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
    </g>
  ),
  torsoFront: (
    <path
      d="M -22 -2 Q 0 10, 22 -2 Q 0 2, -22 -2 Z"
      fill="#B5332E"
      stroke="#1E1A18"
      strokeWidth={3}
    />
  ),
} as const;
