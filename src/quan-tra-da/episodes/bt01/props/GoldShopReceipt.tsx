import React from 'react';
import { FONT_HAND } from '../../../ban-tin/fonts';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface GoldShopReceiptProps {
  /** Render full-frame S23 insert (1920x1080) or compact held prop (`variant="held"`). */
  variant?: 'held' | 'insert';
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

const ReceiptSheet: React.FC = () => {
  const stroke = STALL_STYLE.strokeColor;
  // Zig-zag torn top edge, width 340, height 460 centered at (0, 0)
  const zigZagPath =
    'M -170 -215 L -150 -230 L -130 -215 L -110 -230 L -90 -215 L -70 -230 L -50 -215 L -30 -230 L -10 -215 L 10 -230 L 30 -215 L 50 -230 L 70 -215 L 90 -230 L 110 -215 L 130 -230 L 150 -215 L 170 -230 L 170 230 L -170 230 Z';

  return (
    <g data-prop="gold_shop_receipt">
      {/* Paper shadow */}
      <path d={zigZagPath} transform="translate(8, 10)" fill="#000000" opacity={0.16} />
      {/* White receipt paper #FAFAFA */}
      <path
        d={zigZagPath}
        fill="#FAFAFA"
        stroke={stroke}
        strokeWidth={4}
        strokeLinejoin="round"
      />

      {/* Title "HÓA ĐƠN" red #C0392B */}
      <text
        x={0}
        y={-154}
        textAnchor="middle"
        fill="#C0392B"
        fontFamily={FONT_HAND}
        fontSize={46}
      >
        HÓA ĐƠN
      </text>

      {/* Shop line "TIỆM VÀNG KHẢI" bronze #B8862F */}
      <text
        x={0}
        y={-106}
        textAnchor="middle"
        fill="#B8862F"
        fontFamily={FONT_HAND}
        fontSize={29}
      >
        TIỆM VÀNG KHẢI
      </text>

      <line x1={-136} y1={-84} x2={136} y2={-84} stroke="#D4CFC4" strokeWidth={2.5} strokeDasharray="6 4" />

      {/* 4 fake text lines grey #B0B0B0 */}
      {[-44, -6, 32, 70].map((ly, idx) => (
        <g key={idx} stroke="#B0B0B0" strokeWidth={6} strokeLinecap="round">
          <line x1={-130} y1={ly} x2={idx % 2 === 0 ? 32 : 56} y2={ly} />
          <line x1={76} y1={ly} x2={132} y2={ly} />
        </g>
      ))}

      <line x1={-136} y1={112} x2={136} y2={112} stroke="#D4CFC4" strokeWidth={2.5} strokeDasharray="6 4" />

      {/* "TỔNG:" followed by a run of zeros continuing past the paper edge (comic gag) */}
      <text
        x={-134}
        y={170}
        textAnchor="start"
        fill="#C0392B"
        fontFamily={FONT_HAND}
        fontSize={38}
      >
        TỔNG: 9.000.000.000.000.000…
      </text>
    </g>
  );
};

/**
 * Fictional gold-shop receipt ("TIỆM VÀNG KHẢI"):
 * - `variant="held"` for character hand slots
 * - `variant="insert"` for full-frame S23 insert (1920x1080)
 */
export const GoldShopReceipt: React.FC<GoldShopReceiptProps> = ({
  variant = 'held',
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
}) => {
  if (variant === 'insert') {
    return (
      <g data-insert="bt01_s23_receipt">
        <rect x={0} y={0} width={1920} height={1080} fill="#3E352D" />
        <g transform="translate(900, 540) rotate(-3) scale(1.65)">
          <ReceiptSheet />
        </g>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale * 0.28})`}>
      <ReceiptSheet />
    </g>
  );
};
