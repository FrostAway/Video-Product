import React from 'react';
import { EP08_STAGING } from '../staging';
import { PRINT_FONT } from './fonts';

export const Ep08TvScreen: React.FC = () => {
  const tv = EP08_STAGING.tvScreen;
  return (
    <g fontFamily={PRINT_FONT} fontWeight={900} textAnchor="middle">
      <rect x={0} y={0} width={100} height={68} fill={tv.bgColor} />
      <rect x={3} y={3} width={94} height={62} rx={2} fill="none" stroke={tv.borderColor} strokeWidth={2} />
      <rect x={18} y={7} width={64} height={14} rx={2} fill={tv.stripColor} />
      <text x={50} y={17.5} fontSize={9.5} fill={tv.stripTextColor}>
        {tv.stripText}
      </text>
      <text x={50} y={40} fontSize={13} fill={tv.headlineColor}>
        {tv.headline[0]}
      </text>
      <text x={50} y={57} fontSize={14} fill={tv.headlineColor}>
        {tv.headline[1]}
      </text>
    </g>
  );
};
