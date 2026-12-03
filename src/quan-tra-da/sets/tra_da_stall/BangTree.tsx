import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';

export interface BangTreeProps {
  lighting?: StallLighting;
}

/**
 * Vietnamese bàng tree (#4F8A3A / #6FAE4F) with visible trunk (#6B4F3A / #4E3A2B)
 * and branches entering from the screen-left edge so the canopy is clearly attached.
 * Casts stronger multiply dappled leaf shadows on the yellow wall during day / power_off.
 */
export const BangTree: React.FC<BangTreeProps> = ({ lighting = 'day' }) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const darkLeaf = isNight ? '#1E3A28' : '#4F8A3A';
  const brightLeaf = isNight ? '#2C4F36' : '#6FAE4F';
  const trunkMain = isNight ? '#3A2C22' : '#6B4F3A';
  const trunkShade = isNight ? '#271D16' : '#4E3A2B';

  return (
    <g data-part="bang_tree">
      {/* Stronger dappled leaf shadows on the wall (multiply, ~15–20% darker, concentrated screen-left) */}
      {!isNight && (
        <g style={{ mixBlendMode: 'multiply' }} fill="#B89B62" opacity={0.42}>
          <ellipse cx={125} cy={395} rx={86} ry={34} transform="rotate(-14 125 395)" />
          <ellipse cx={255} cy={455} rx={68} ry={26} transform="rotate(8 255 455)" />
          <ellipse cx={92} cy={495} rx={92} ry={32} transform="rotate(-8 92 495)" />
          <ellipse cx={195} cy={545} rx={74} ry={25} transform="rotate(10 195 545)" />
          <ellipse cx={335} cy={520} rx={52} ry={20} transform="rotate(14 335 520)" />
          <ellipse cx={135} cy={625} rx={64} ry={24} transform="rotate(-6 135 625)" />
        </g>
      )}

      {/* Tree trunk entering along screen-left edge + 2 sturdy branches into canopy */}
      <g data-part="bang_trunk">
        {/* Pass 1: Thick trunk & branch outline */}
        <path
          d="M -18 1045 C 4 820, 12 560, 26 300 L 66 300 C 56 560, 62 820, 82 1045 Z"
          fill="none"
          stroke={stroke}
          strokeWidth={STALL_STYLE.outlineWidth}
          strokeLinejoin="round"
        />
        <path
          d="M 28 345 Q 105 265, 232 238"
          fill="none"
          stroke={stroke}
          strokeWidth={24}
          strokeLinecap="round"
        />
        <path
          d="M 18 425 Q 88 370, 152 330"
          fill="none"
          stroke={stroke}
          strokeWidth={18}
          strokeLinecap="round"
        />

        {/* Pass 2: Trunk cel fills (#6B4F3A main + #4E3A2B darker side) */}
        <path
          d="M -18 1045 C 4 820, 12 560, 26 300 L 66 300 C 56 560, 62 820, 82 1045 Z"
          fill={trunkMain}
        />
        {/* Darker screen-right shadow side of trunk */}
        <path
          d="M 38 300 L 66 300 C 56 560, 62 820, 82 1045 L 48 1045 C 36 820, 32 560, 38 300 Z"
          fill={trunkShade}
        />
        {/* Bark grain lines */}
        <path
          d="M 16 480 Q 22 610, 18 760 M 32 690 Q 38 820, 34 950"
          fill="none"
          stroke={trunkShade}
          strokeWidth={2.6}
          strokeLinecap="round"
        />

        {/* Branches connecting trunk into the canopy */}
        <path
          d="M 28 345 Q 105 265, 232 238"
          fill="none"
          stroke={trunkMain}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <path
          d="M 32 350 Q 108 272, 232 243"
          fill="none"
          stroke={trunkShade}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M 18 425 Q 88 370, 152 330"
          fill="none"
          stroke={trunkMain}
          strokeWidth={11}
          strokeLinecap="round"
        />
        {/* Flared tree roots gripping the pavement in left overscan */}
        <path
          d="M -68 1064 C -42 1046, -24 1036, -12 1018 L 78 1022 C 88 1044, 102 1056, 118 1064 Q 32 1072, -68 1064 Z"
          fill={trunkMain}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path
          d="M 48 1020 L 78 1022 C 88 1044, 102 1056, 118 1064 Q 82 1068, 52 1066 Z"
          fill={trunkShade}
        />
      </g>

      {/* Pass 1: Thick canopy outline (extended into left overscan, 0..380 unchanged) */}
      <g
        fill="none"
        stroke={stroke}
        strokeWidth={STALL_STYLE.outlineWidth}
        strokeLinejoin="round"
      >
        <ellipse cx={-125} cy={140} rx={170} ry={115} />
        <ellipse cx={50} cy={120} rx={190} ry={125} />
        <ellipse cx={225} cy={145} rx={140} ry={95} />
        <ellipse cx={105} cy={275} rx={155} ry={92} />
        <ellipse cx={305} cy={235} rx={95} ry={66} />
      </g>

      {/* Pass 2: Flat cel canopy fills */}
      <ellipse cx={-125} cy={140} rx={170} ry={115} fill={darkLeaf} />
      <ellipse cx={50} cy={120} rx={190} ry={125} fill={darkLeaf} />
      <ellipse cx={105} cy={275} rx={155} ry={92} fill={darkLeaf} />
      <ellipse cx={225} cy={145} rx={140} ry={95} fill={brightLeaf} />
      <ellipse cx={305} cy={235} rx={95} ry={66} fill={brightLeaf} />

      {/* Iconic broad oval bàng leaf clusters */}
      {[
        { x: 140, y: 120, r: -18 },
        { x: 255, y: 165, r: 12 },
        { x: 195, y: 240, r: -8 },
        { x: 325, y: 245, r: 24 },
        { x: 80, y: 295, r: -25 },
      ].map((leaf, idx) => (
        <g key={idx} transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.r})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={34}
            ry={18}
            fill={idx % 2 === 0 ? brightLeaf : darkLeaf}
            stroke={stroke}
            strokeWidth={sw * 0.75}
          />
          <line
            x1={-24}
            y1={0}
            x2={24}
            y2={0}
            stroke={isNight ? '#162B1D' : '#3B6E29'}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
};
