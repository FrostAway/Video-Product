import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface MirrorPhoneProps {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  /** `'back'` = mirror back with triple camera (default); `'screen'` = front screen facing camera. */
  side?: 'back' | 'screen';
}

/**
 * Phong's mirror-case phone: mirror back `#C8D0D8` with diagonal white reflection `#F2F5F8`,
 * or front screen facing camera (`side="screen"`).
 */
export const MirrorPhone: React.FC<MirrorPhoneProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  side = 'back',
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const clipId = React.useId();

  if (side === 'screen') {
    return (
      <g
        data-prop="phong_mirror_phone_screen"
        transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={-13} y={-25} width={26} height={48} rx={4} />
          </clipPath>
        </defs>
        {/* Outer phone frame */}
        <rect
          x={-15}
          y={-28}
          width={30}
          height={54}
          rx={6}
          fill="#22252A"
          stroke={stroke}
          strokeWidth={3.2}
        />
        {/* Lit front screen */}
        <rect x={-13} y={-25} width={26} height={48} rx={4} fill="#DCEBFF" />
        {/* Subtle diagonal screen glare */}
        <g clipPath={`url(#${clipId})`}>
          <polygon points="-16,-6 16,-30 16,-18 -16,6" fill="#FFFFFF" opacity={0.45} />
        </g>
        {/* Top pill / speaker notch */}
        <rect x={-5} y={-23} width={10} height={3} rx={1.5} fill="#1E1A18" />
      </g>
    );
  }

  return (
    <g
      data-prop="phong_mirror_phone"
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={-15} y={-28} width={30} height={54} rx={6} />
        </clipPath>
      </defs>
      {/* Mirror back #C8D0D8 */}
      <rect
        x={-15}
        y={-28}
        width={30}
        height={54}
        rx={6}
        fill="#C8D0D8"
        stroke={stroke}
        strokeWidth={3.2}
      />
      {/* Diagonal white reflection #F2F5F8 */}
      <g clipPath={`url(#${clipId})`}>
        <polygon points="-18,-8 18,-32 18,-18 -18,6" fill="#F2F5F8" opacity={0.92} />
        <polygon points="-18,12 18,-12 18,-6 -18,18" fill="#F2F5F8" opacity={0.65} />
      </g>
      {/* Triple camera island */}
      <rect x={-11} y={-24} width={12} height={13} rx={3} fill="#9BA4AD" stroke={stroke} strokeWidth={1.6} />
      <circle cx={-8} cy={-21} r={2} fill="#1E1A18" />
      <circle cx={-8} cy={-15} r={2} fill="#1E1A18" />
      <circle cx={-3} cy={-18} r={2} fill="#1E1A18" />
    </g>
  );
};
