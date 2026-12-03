import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';

export interface PowerPoleWiresProps {
  lighting?: StallLighting;
}

/**
 * Concrete Vietnamese utility pole (#9DA3A6) at screen-right with a dense tangle
 * of overhead wires (#2E2E2E) across the sky, plus a distant street lamp glow (#F4A259) at night.
 */
export const PowerPoleWires: React.FC<PowerPoleWiresProps> = ({
  lighting = 'day',
}) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;

  return (
    <g data-part="power_pole_wires">
      {/* Dense tangle of overhead street wires (#2E2E2E) continuing across full overscan */}
      <g fill="none" stroke="#2E2E2E" strokeLinecap="round">
        <path d="M -500 32 Q 240 165, 935 128" strokeWidth={3.4} />
        <path d="M -500 58 Q 250 192, 935 138" strokeWidth={2.8} />
        <path d="M -500 84 Q 230 208, 935 148" strokeWidth={2.4} />
        <path d="M -500 112 Q 280 236, 935 162" strokeWidth={3.0} />
        <path d="M -500 138 Q 260 252, 935 174" strokeWidth={2.0} />
        <path d="M 935 132 Q 1245 182, 1580 124" strokeWidth={3.0} />
        <path d="M 935 152 Q 1245 208, 1580 152" strokeWidth={2.4} />
        <path d="M 935 170 Q 1240 226, 1580 184" strokeWidth={2.2} />
        <path d="M 935 186 Q 1260 242, 1580 206" strokeWidth={1.9} />
        {/* Coiled telecom loops hanging near the pole */}
        <circle cx={882} cy={176} r={19} strokeWidth={2.6} />
        <circle cx={875} cy={180} r={14} strokeWidth={2.0} />
        <circle cx={906} cy={182} r={15} strokeWidth={2.2} />
        <path d="M 855 155 Q 890 218, 935 190" strokeWidth={2.4} />
        <path d="M 810 148 Q 870 210, 935 178" strokeWidth={1.9} />
      </g>

      {/* Street lamp arm extending left from the pole */}
      <path
        d="M 935 104 Q 875 78, 825 88"
        fill="none"
        stroke="#6B7278"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <ellipse
        cx={822}
        cy={90}
        rx={18}
        ry={7}
        fill="#7C858C"
        stroke={stroke}
        strokeWidth={2.5}
      />

      {/* Warm street lamp glow (#F4A259) at night */}
      {isNight && (
        <g>
          <circle cx={822} cy={98} r={165} fill="#F4A259" opacity={0.14} />
          <circle cx={822} cy={98} r={85} fill="#F4A259" opacity={0.26} />
          <ellipse cx={822} cy={94} rx={13} ry={5} fill="#FFE29E" />
        </g>
      )}

      {/* Concrete power pole (#9DA3A6) at screen-right */}
      <g>
        {/* Crossbars */}
        <rect
          x={892}
          y={122}
          width={98}
          height={11}
          rx={3}
          fill="#6E757A"
          stroke={stroke}
          strokeWidth={2.5}
        />
        <rect
          x={898}
          y={154}
          width={86}
          height={10}
          rx={3}
          fill="#6E757A"
          stroke={stroke}
          strokeWidth={2.5}
        />
        {/* Main tapered concrete shaft */}
        <polygon
          points="922,0 960,0 976,1085 916,1085"
          fill={isNight ? '#5C6678' : '#9DA3A6'}
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Vertical cel shade strip on right half */}
        <polygon
          points="945,0 960,0 976,1085 952,1085"
          fill={isNight ? '#465063' : '#838A8E'}
        />
        {/* Utility junction box on pole */}
        <rect
          x={910}
          y={450}
          width={56}
          height={74}
          rx={4}
          fill={isNight ? '#556070' : '#B4BABE'}
          stroke={stroke}
          strokeWidth={sw}
        />
        <line x1={918} y1={470} x2={958} y2={470} stroke={stroke} strokeWidth={2} />
      </g>
    </g>
  );
};
