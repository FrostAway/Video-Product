import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';
import { LeatherBriefcase } from '../../../shared/props/LeatherBriefcase';

const INK = STALL_STYLE.strokeColor;

export const Scene2Briefcase: React.FC<{ open: number }> = ({ open }) => {
  if (open === 0) return <LeatherBriefcase />;

  const lidLift = 19 * open;
  return (
    <g data-prop="ep03-open-briefcase">
      <defs>
        <clipPath id="ep03-briefcase-shell">
          <rect x={-33} y={-18} width={66} height={42} />
        </clipPath>
      </defs>
      <g clipPath="url(#ep03-briefcase-shell)"><LeatherBriefcase /></g>
      <path d="M -27 -17 Q 0 -25 27 -17 Q 0 -7 -27 -17 Z" opacity={open}
        fill="#302019" stroke={INK} strokeWidth={2.6} />
      <g transform={`translate(0 -20) rotate(${-12 * open})`}>
        <path d={`M -28 4 Q 0 ${14 - 10 * open} 28 4 L 28 ${-lidLift} Q 0 ${-lidLift - 2 * open} -28 ${-lidLift} Z`}
          fill="#59331C" stroke={INK} strokeWidth={1.8 + 0.8 * open} strokeLinejoin="round" />
        <path d={`M -20 ${-lidLift + 4} Q 0 ${-lidLift + 2} 20 ${-lidLift + 4}`}
          opacity={open} fill="none" stroke="#A0714C" strokeWidth={1.3} strokeDasharray="3 3" />
        <path d={`M -10 ${-lidLift} Q -10 ${-lidLift - 8} 0 ${-lidLift - 8} Q 10 ${-lidLift - 8} 10 ${-lidLift}`}
          fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const PaperworkPage: React.FC<{ marked?: boolean }> = ({ marked = false }) => (
  <g>
    <path d="M -34 -45 L 23 -45 L 34 -34 L 34 45 L -34 45 Z"
      fill="#F5EAD4" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
    <path d="M 23 -44 V -34 H 33 M -25 -31 H 10 M -25 -20 H 25 M -25 -11 H 25 M -25 -2 H 25 M -25 7 H 25"
      fill="none" stroke="#8B806E" strokeWidth={2} strokeLinecap="round" />
    {marked && (
      <g fill="none" stroke="#B3463B" strokeWidth={2}>
        <circle cx={16} cy={25} r={10} />
        <path d="M 10 25 L 14 29 L 22 21" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </g>
);

export const NecklaceSparkle: React.FC<{ strength: number }> = ({ strength }) => (
  <g data-fx="ep03-gold-sparkle" opacity={strength} transform={`translate(-9 32) scale(${0.65 + 0.45 * strength})`}>
    <path d="M 0 -12 Q 2 -2 11 0 Q 2 2 0 12 Q -2 2 -11 0 Q -2 -2 0 -12 Z"
      fill="#FFF7BD" stroke="#A57825" strokeWidth={1.35} />
  </g>
);
