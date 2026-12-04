import React from 'react';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';

export interface BackrestChairProps {
  x: number;
  chairY: number;
  chairColor?: string;
  cushionColor?: string;
  cushionShade?: string;
  stoolScale?: number;
}

/**
 * Khải's blue plastic backrest chair + yellow patterned cushion,
 * shared across episodes (`ep02-tien-bo`, `ep03-tra-gop-diem`).
 */
export const BackrestChair: React.FC<BackrestChairProps> = ({
  x,
  chairY,
  chairColor = '#2F6FD1',
  cushionColor = '#F2C94C',
  cushionShade = '#D9A62E',
  stoolScale = 1.25,
}) => {
  return (
    <g data-prop="backrest_chair">
      {/* Blue backrest */}
      <rect
        x={x + 16}
        y={chairY - 115}
        width={22}
        height={115}
        rx={8}
        fill={chairColor}
        stroke="#1E1A18"
        strokeWidth={3.2}
      />
      <PlasticStool
        x={x}
        y={chairY}
        color={chairColor}
        scale={stoolScale}
      />
      {/* Yellow patterned cushion */}
      <rect
        x={x - 36}
        y={chairY - 22}
        width={72}
        height={18}
        rx={6}
        fill={cushionColor}
        stroke="#1E1A18"
        strokeWidth={2.4}
      />
      <path
        d={`M ${x - 24} ${chairY - 13} L ${x - 8} ${chairY - 13} M ${x + 6} ${chairY - 13} L ${x + 22} ${chairY - 13}`}
        stroke={cushionShade}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
};
