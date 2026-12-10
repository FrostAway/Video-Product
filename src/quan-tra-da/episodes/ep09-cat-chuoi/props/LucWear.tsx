import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';
import { OUTLINE } from './math';

/*
 * Lực's temporary-shirt details. All are drawn in his `torsoFront` slot: origin = chest (shoulder line),
 * rig units, +x = CHAR-LEFT. The slot follows his body lean and sits under both arms.
 */

/** Small stylised 3-point crown (no crest, no text) on the CHAR-LEFT chest. */
export const CrownBadge: React.FC = () => (
  <path
    data-prop="crown-badge"
    transform="translate(17 38)"
    d="M -11 9 L -12 -9 L -5 -1 L 0 -12 L 5 -1 L 12 -9 L 11 9 Z"
    fill="#C9A227"
    stroke={OUTLINE}
    strokeWidth={1.8}
    strokeLinejoin="round"
  />
);

/** Small paper price tag (≈ 1/8 of the torso width) on a short string from the collar, CHAR-RIGHT side. */
export const CollarPriceTag: React.FC<{ swingDeg?: number }> = ({ swingDeg = 0 }) => (
  <g data-prop="price-tag" transform={`translate(-17 3) rotate(${6 + swingDeg})`}>
    <path d="M 0 0 L 0 11" fill="none" stroke="#6E6E6E" strokeWidth={1} />
    <rect x={-6.5} y={10} width={13} height={17} rx={2} fill="#FFFFFF" stroke="#7A7A7A" strokeWidth={1.2} />
    <circle cx={0} cy={13} r={1.1} fill="#7A7A7A" />
    <g fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={900} fontSize={4.4} textAnchor="middle" fill="#111111">
      <text x={0} y={20}>MỚI</text>
      <text x={0} y={25}>MUA</text>
    </g>
  </g>
);

/** The red shirt folded over his CHAR-LEFT shoulder, one white-sleeved arm hanging down the chest. */
export const ShoulderShirt: React.FC<{ shoulderWidth: number }> = ({ shoulderWidth }) => {
  const x = shoulderWidth * 0.36;
  return (
    <g data-prop="shoulder-shirt" stroke={OUTLINE} strokeWidth={2.6} strokeLinejoin="round">
      {/* Hanging sleeve: red upper, white lower with the cuff. */}
      <path d={`M ${x - 11} 8 L ${x + 11} 8 L ${x + 10} 48 L ${x - 10} 46 Z`} fill="#D94B3D" />
      <path d={`M ${x - 10} 46 L ${x + 10} 48 L ${x + 8} 76 L ${x - 8} 74 Z`} fill="#F3EFE6" />
      {/* Folded body draped over the shoulder. */}
      <path
        d={`M ${x - 20} -4 Q ${x} -18 ${x + 21} -6 L ${x + 23} 22 Q ${x + 2} 30 ${x - 18} 20 Z`}
        fill="#D94B3D"
      />
      <path d={`M ${x - 16} 6 Q ${x + 2} 12 ${x + 20} 5`} fill="none" strokeWidth={1.8} />
    </g>
  );
};
