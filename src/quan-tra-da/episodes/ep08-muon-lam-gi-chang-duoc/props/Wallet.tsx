import React from 'react';
import { KHAI_FONT, PRINT_FONT } from './fonts';
import { clamp01 } from './util';

const NOTE_TILTS = [-8, 5, -3, 8, -6];

/** Stylised play banknote (not real currency): "500" and a wave pattern only. */
const Banknote: React.FC<{ x: number; y: number; rotation: number }> = ({ x, y, rotation }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
    <rect x={-24} y={-14} width={48} height={28} rx={2} fill="#8CC9A0" stroke="#5E9E74" strokeWidth={2.4} />
    <path d="M -19 6 q 5 -5, 10 0 t 10 0 t 10 0 t 9 0" fill="none" stroke="#5E9E74" strokeWidth={1.4} />
    <text x={0} y={0} textAnchor="middle" fontFamily={PRINT_FONT} fontWeight={900} fontSize={11} fill="#2F5E3A">
      500
    </text>
  </g>
);

/**
 * Black leather bifold centred on (x, y). `notesFrame` counts frames since the sticky notes started
 * popping (3 frames apart); negative = no notes yet.
 */
export const Wallet: React.FC<{ x: number; y: number; notesFrame?: number }> = ({ x, y, notesFrame = -1 }) => (
  <g transform={`translate(${x}, ${y})`} data-prop="ep08-wallet">
    <rect x={-56} y={-20} width={112} height={44} rx={6} fill="#2A2522" stroke="#1E1A18" strokeWidth={2.4} />
    {[-34, -17, 0, 17, 34].map((nx, i) => (
      <Banknote key={nx} x={nx} y={-16 - (i % 2) * 5} rotation={(i - 2) * 6} />
    ))}
    {/* Front pocket flap */}
    <path d="M -56 -6 H 56 V 18 Q 56 24, 50 24 H -50 Q -56 24, -56 18 Z" fill="#2A2522" stroke="#1E1A18" strokeWidth={2} />
    <path d="M -51 -1 H 51 V 19 H -51 Z M 0 -1 V 19" fill="none" stroke="#E3B341" strokeWidth={1.4} strokeDasharray="4 3" />
    <g fill="#E3B341" stroke="#1E1A18" strokeWidth={0.8}>
      <path d="M -56 12 L -44 24 H -50 Q -56 24, -56 18 Z" />
      <path d="M 56 12 L 44 24 H 50 Q 56 24, 56 18 Z" />
    </g>
    {NOTE_TILTS.map((tilt, i) => {
      if (notesFrame < i * 3) return null;
      const t = clamp01((notesFrame - i * 3 + 1) / 5);
      const pop = t < 1 ? t * 1.15 : 1;
      return (
        <g
          key={tilt}
          transform={`translate(${-48 + i * 24}, ${-26 - pop * (16 + (i % 2) * 18)}) rotate(${tilt}) scale(${pop})`}
        >
          <path d="M -17 -15 H 17 V 8 L 10 15 H -17 Z" fill="#FFE45C" stroke="#1E1A18" strokeWidth={1.2} />
          <path d="M 17 8 L 10 15 V 8 Z" fill="#E8C93F" />
          <g textAnchor="middle" fontFamily={KHAI_FONT} fontWeight={700} fontSize={7.6} fill="#1C1C1C">
            <text x={0} y={-3} fontSize={6.6} textLength={30} lengthAdjust="spacingAndGlyphs">ANH KHẢI</text>
            <text x={0} y={7}>GỬI</text>
          </g>
        </g>
      );
    })}
  </g>
);
