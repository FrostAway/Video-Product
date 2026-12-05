import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { BANKNOTE_ANCHORS, Banknote } from './Banknote';
import { EP04_PAYMENT, EP04_STAGING } from './staging';

export const PAYMENT_NOTE = {
  x: EP04_PAYMENT.noteOnTable.x - 6,
  y: EP04_PAYMENT.noteOnTable.y + 5,
  scale: 0.265,
  rotation: -6,
  yaw: 4,
  pitch: 53,
} as const;

export type PaymentNotePose = { x: number; y: number; scale: number; rotation: number; yaw: number; pitch: number };

export function noteGrip(pose: PaymentNotePose) {
  const rad = Math.PI / 180;
  const g = BANKNOTE_ANCHORS.grip;
  const x = g.x * Math.cos(pose.yaw * rad);
  const y = g.x * Math.sin(pose.yaw * rad) * 0.28 + g.y * Math.cos(pose.pitch * rad);
  const c = Math.cos(pose.rotation * rad), s = Math.sin(pose.rotation * rad);
  return { x: (x * c - y * s) * pose.scale, y: (x * s + y * c) * pose.scale };
}

const table = EP04_STAGING.table;
const depthScale = Math.cos(PAYMENT_NOTE.pitch * Math.PI / 180);
const topY = (y: number) => table.y + (y - table.y) / depthScale;
const tableHalf = 155 * table.scale;
const tableBack = topY(table.y - 18 * table.scale);
const tableFront = topY(table.y + 34 * table.scale);

export const BanknoteOverhead: React.FC = () => {
  const zoom = 9.2;
  return (
    <g data-insert="payment-overhead">
      <rect width={WIDTH} height={HEIGHT} fill="#A86048" />
      <g transform={`translate(${WIDTH * 0.47} ${HEIGHT * 0.43}) scale(${zoom}) translate(${-PAYMENT_NOTE.x} ${-topY(PAYMENT_NOTE.y)})`}>
        <rect x={table.x - tableHalf} y={tableBack} width={tableHalf * 2} height={tableFront - tableBack} rx={4}
          fill="#C7CCD1" stroke="#292623" strokeWidth={3.5} />
        <path d={`M${table.x + 28} ${topY(table.y + 8)}l64 -6 M${table.x - 30} ${topY(table.y + 16)}l38 3`}
          fill="none" stroke="#E9EEF2" strokeWidth={2} strokeLinecap="round" />
        <rect x={table.x + 56 * table.scale} y={topY(table.y - 16 * table.scale) - 8} width={52 * table.scale} height={16} rx={3}
          fill="#F2F2F2" stroke="#292623" strokeWidth={2.5} />
        <path d={`M${table.x + 78 * table.scale} ${topY(table.y - 16 * table.scale)}l9 -5 7 5z`}
          fill="#FFF" stroke="#B5B9BD" strokeWidth={1.3} />
        <SeedPlate {...EP04_STAGING.seedPlate} y={topY(EP04_STAGING.seedPlate.y)} />
        {EP04_STAGING.glasses.map(({ id, x, y, scale, fill }) => (
          <g key={id} transform={`translate(${x} ${topY(y)}) scale(${scale * 0.9})`}>
            <circle r={15} fill="#EDF5F9" stroke="#292623" strokeWidth={3} />
            <circle r={12} fill="#C98A2B" opacity={fill + 0.16} />
            <rect x={-7} y={-6} width={7} height={8} rx={1.5} fill="#EAF6FB" stroke="#3C4647" strokeWidth={1} transform="rotate(-16)" />
            <rect x={2} y={-1} width={7} height={8} rx={1.5} fill="#EAF6FB" stroke="#3C4647" strokeWidth={1} transform="rotate(14)" />
          </g>
        ))}
        <Banknote {...PAYMENT_NOTE} y={topY(PAYMENT_NOTE.y)} view="overhead" yaw={0} pitch={0} />
      </g>
    </g>
  );
};
