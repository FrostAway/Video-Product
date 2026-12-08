import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface DebtTallyPageProps {
  /** Number of tally marks drawn (grouped in 5s: 4 vertical + 1 diagonal). ~30 marks ≈ 2/3 full page at S59. */
  tallyCount: number;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

/**
 * Open debt notebook tally page extending the shared debt-ledger look:
 * - Tally marks in groups of 5 (4 vertical + 1 diagonal), blue ballpoint `#2B3A67`, slightly shaky hand strokes.
 * - API `tallyCount` lets each rent-counter jump add marks (e.g. S48 adds 3 quickly; ~2/3 full at S59).
 */
export const DebtTallyPage: React.FC<DebtTallyPageProps> = ({
  tallyCount,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const count = Math.max(0, Math.round(tallyCount));
  const groups = Math.ceil(count / 5);
  const cols = 3;

  return (
    <g
      data-prop="debt_tally_page"
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Open lined notebook sheet */}
      <rect
        x={-84}
        y={-106}
        width={168}
        height={212}
        rx={6}
        fill="#F6EFE0"
        stroke={stroke}
        strokeWidth={3.2}
      />
      {/* Faint ruled notebook lines */}
      {Array.from({ length: 8 }, (_, i) => (
        <line
          key={i}
          x1={-72}
          y1={-78 + i * 24}
          x2={72}
          y2={-78 + i * 24}
          stroke="#C9D4E3"
          strokeWidth={1.4}
        />
      ))}

      {/* Tally marks in groups of 5 (blue ballpoint #2B3A67) */}
      <g stroke="#2B3A67" strokeWidth={2.6} strokeLinecap="round" fill="none">
        {Array.from({ length: groups }, (_, gIdx) => {
          const col = gIdx % cols;
          const row = Math.floor(gIdx / cols);
          const gx = -64 + col * 48;
          const gy = -72 + row * 34;
          const marksInGroup = Math.min(5, count - gIdx * 5);
          const jitter = ((gIdx * 7) % 5) - 2;
          return (
            <g key={gIdx} transform={`translate(${gx}, ${gy})`}>
              {[0, 1, 2, 3].map((m) =>
                m < marksInGroup ? (
                  <path
                    key={m}
                    d={`M ${m * 7 + (m % 2) * 0.6} ${jitter * 0.4} Q ${m * 7 + 1} 10, ${m * 7 - 0.5} ${22 + (m % 2)}`}
                  />
                ) : null
              )}
              {marksInGroup >= 5 && (
                <path d={`M -3 19 Q 11 10, 26 ${2 + jitter * 0.3}`} />
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};
