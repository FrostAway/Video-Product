import React from 'react';

export const CANNON_PRINT_ID = 'cannon_print';

export interface CannonPrintProps {
  /** Single cream print color for red shirt (default `#F6E7C1`). */
  color?: string;
  /**
   * Mirrors horizontally when true so barrel points screen-right (+X) in three_quarter_right
   * (pointing toward screen-right / Tuấn while staying on the front chest).
   */
  flipX?: boolean;
}

/**
 * Original chunky cartoon cannon on wheels (~58px wide, ~55-60% of chest width),
 * with a small smoke puff. Single color #F6E7C1 on red shirt. No club logos.
 */
export const CannonPrint: React.FC<CannonPrintProps> = ({
  color = '#F6E7C1',
  flipX = false,
}) => {
  return (
    <g
      data-print={CANNON_PRINT_ID}
      transform={flipX ? 'scale(-1.35, 1.35)' : 'scale(1.35)'}
    >
      {/* Small cartoon smoke puff at muzzle */}
      <circle cx={-23} cy={-5} r={3.4} fill={color} opacity={0.92} />
      <circle cx={-27.5} cy={-8.5} r={2.5} fill={color} opacity={0.78} />
      <circle cx={-27} cy={-1.5} r={2.0} fill={color} opacity={0.72} />

      {/* Chunky barrel */}
      <path
        d="M -18 -9.5 L 15 -6 C 19.5 -5.5, 20.5 1.5, 16 3.5 L -18 1.5 Z"
        fill={color}
      />
      {/* Muzzle flare ring */}
      <rect x={-19.5} y={-11} width={4.2} height={14} rx={1.8} fill={color} />
      {/* Rear breech knob */}
      <circle cx={19.5} cy={-1.5} r={3.4} fill={color} />

      {/* Carriage */}
      <path d="M -5 2.5 L 16 2.5 L 20.5 11.5 L 8 11.5 L 4 6.5 L -5 6.5 Z" fill={color} />

      {/* Chunky spoked wheel */}
      <circle
        cx={-1}
        cy={8}
        r={8.2}
        fill="none"
        stroke={color}
        strokeWidth={3.4}
      />
      <circle cx={-1} cy={8} r={2.4} fill={color} />
      <line x1={-1} y1={0} x2={-1} y2={16} stroke={color} strokeWidth={1.8} />
      <line x1={-9} y1={8} x2={7} y2={8} stroke={color} strokeWidth={1.8} />
    </g>
  );
};
