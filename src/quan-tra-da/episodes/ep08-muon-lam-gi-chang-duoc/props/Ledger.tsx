import React from 'react';
import { LEDGER_FONT } from './fonts';
import { Highlight } from './marks';

const INK = '#1E1A18';
const HAND = '#2B3A67';

/** Closed "THU – CHI" ledger centred on (x, y). */
export const LedgerClosed: React.FC<{ x: number; y: number; width: number; height: number }> = ({
  x,
  y,
  width,
  height,
}) => (
  <g transform={`translate(${x}, ${y})`} data-prop="ep08-ledger-closed">
    <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={4} fill="#3F7D4E" stroke={INK} strokeWidth={2.4} />
    <g fill="none" stroke="#2F5E3A" strokeWidth={3} strokeLinecap="round">
      <path d={`M ${-width / 2 + 4} ${-height / 2 + 7} v ${height - 14}`} />
      <path d={`M ${width / 2 - 9} ${-height / 2 + 4} h 5 v 5 M ${width / 2 - 9} ${height / 2 - 4} h 5 v -5`} />
    </g>
    <rect x={-width * 0.28} y={-height * 0.24} width={width * 0.58} height={height * 0.48} rx={2} fill="#F4EBD0" stroke={INK} strokeWidth={1} />
    <text
      x={width * 0.01}
      y={height * 0.12}
      textAnchor="middle"
      fontFamily={LEDGER_FONT}
      fontSize={height * 0.32}
      textLength={width * 0.5}
      lengthAdjust="spacingAndGlyphs"
      fill="#1C1C1C"
    >
      THU – CHI
    </text>
  </g>
);

/** One handwritten line of a ledger page; `y` is its baseline (page-centre origin), `hl` = highlight group + part. */
type Row = {
  text: string;
  size: number;
  width: number;
  y: number;
  hl?: { group: 0 | 1; part: number; parts: number };
};

/**
 * Lines are broken for the vertical insert shots (a phone shows ~80 page units across). The first page's
 * main line is two lines; its note is two lines. Page 2 keeps three lines, the last being the main one.
 */
const PAGES: Record<1 | 2, { rows: Row[]; fake: number[] }> = {
  1: {
    rows: [
      { text: 'THU: TÀI TRỢ', size: 11.9, width: 72, y: -21, hl: { group: 0, part: 0, parts: 2 } },
      { text: 'GÓC XEM BÓNG ĐÁ', size: 11.9, width: 80, y: -8, hl: { group: 0, part: 1, parts: 2 } },
      { text: 'Tiệm Ông Anh gửi 1 phong bì mỏng.', size: 7.4, width: 80, y: 8, hl: { group: 1, part: 0, parts: 2 } },
      { text: 'Anh Khải móc túi gửi 1 cọc.', size: 8.3, width: 80, y: 18, hl: { group: 1, part: 1, parts: 2 } },
    ],
    fake: [-44, -35, -28, 30, 40],
  },
  2: {
    rows: [
      { text: 'Hôm treo biển, Mạnh bảo:', size: 6.6, width: 63, y: -14 },
      { text: 'treo đâu chẳng được,', size: 6.6, width: 53, y: -3 },
      { text: 'nhà cháu muốn làm gì chả được.', size: 6.6, width: 80, y: 8, hl: { group: 1, part: 0, parts: 1 } },
    ],
    fake: [-44, -35, -26, 22, 32, 42],
  },
};

/** Text block of each page (page units): vertical centre and width, used to frame the insert shots. */
export const LEDGER_BLOCK: Record<1 | 2, { cy: number; width: number }> = {
  1: { cy: -5, width: 80 },
  2: { cy: -3, width: 84 },
};

/** Open ledger page centred on (x, y); `highlights[g]` sweeps highlight group g (0..1), line by line. */
export const LedgerOpen: React.FC<{
  x: number;
  y: number;
  page: 1 | 2;
  highlights?: readonly number[];
}> = ({ x, y, page, highlights = [] }) => {
  const w = 188;
  const h = 96;
  const { rows, fake } = PAGES[page];
  return (
    <g transform={`translate(${x}, ${y})`} data-prop="ep08-ledger-open">
      <rect x={-w / 2 - 6} y={-h / 2 - 5} width={w + 12} height={h + 10} rx={5} fill="#3F7D4E" stroke={INK} strokeWidth={2.4} />
      <path d={`M ${-w / 2 - 3} ${h / 2 + 2} h 16 M ${w / 2 - 13} ${h / 2 + 2} h 16`} stroke="#2F5E3A" strokeWidth={3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2} fill="#F4EBD0" />
      {[...rows.map((r) => r.y), ...fake].map((ly, i) => (
        <path key={`rule${i}`} d={`M ${-w / 2 + 4} ${ly + 3} H ${w / 2 - 4}`} stroke="#9DB4C8" strokeWidth={1} />
      ))}
      {fake.map((ly, i) => (
        <path key={`fake${i}`} d={`M ${-w / 2 + 26} ${ly - 2} H ${w / 2 - 20 - ((i * 23) % 60)}`} stroke="#B0B0B0" strokeWidth={2.4} />
      ))}
      {rows.map((row) => {
        const p = row.hl ? Math.max(0, Math.min(1, (highlights[row.hl.group] ?? 0) * row.hl.parts - row.hl.part)) : 0;
        return (
          <g key={row.text}>
            <Highlight x={-row.width / 2 - 2} y={row.y - row.size * 0.82} width={row.width + 4} height={row.size * 1.05} progress={p} />
            <text
              x={0}
              y={row.y}
              textAnchor="middle"
              fontFamily={LEDGER_FONT}
              fontSize={row.size}
              textLength={row.width}
              lengthAdjust="spacingAndGlyphs"
              fill={HAND}
            >
              {row.text}
            </text>
          </g>
        );
      })}
      <path d={`M ${-w / 2 + 20} ${-h / 2} V ${h / 2}`} stroke="#D98C8C" strokeWidth={1.4} />
    </g>
  );
};
