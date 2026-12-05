import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

export const BANKNOTE_WIDTH = 140;
export const BANKNOTE_HEIGHT = 68;
export const BANKNOTE_ANCHORS = { grip: { x: -59, y: 14 }, tabletop: { x: 0, y: 0 } } as const;

const views = {
  face: { yaw: 0, pitch: 0 },
  left: { yaw: -47, pitch: 18 },
  right: { yaw: 47, pitch: 18 },
  overhead: { yaw: 0, pitch: 0 },
  held: { yaw: -16, pitch: 14 },
  tabletop: { yaw: 4, pitch: 53 },
} as const;

interface BanknoteProps {
  view?: keyof typeof views;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  yaw?: number;
  pitch?: number;
}

const NoteFace: React.FC = () => (
  <g stroke="#634128" strokeLinejoin="round">
    <rect x={-70} y={-34} width={BANKNOTE_WIDTH} height={BANKNOTE_HEIGHT} rx={5} fill="#DFBA7E" strokeWidth={3} />
    <rect x={-64} y={-28} width={128} height={56} rx={2} fill="none" stroke="#A16E46" strokeWidth={1.5} />
    <path d="M-64-19l12-9 M64-19l-12-9 M-64 19l12 9 M64 19l-12 9" fill="none" strokeWidth={1.5} />
    <circle cx={-35} cy={0} r={17} fill="#C68C56" stroke="#915E3B" strokeWidth={1.8} />
    <path d="M-47 7l9-13 5 7 4-4 7 10Z" fill="#F7D899" stroke="#78492F" strokeWidth={1.3} />
    <g fill="#65422B" stroke="none" fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={800} textAnchor="middle">
      <text x={22} y={4} fontSize={22}>10.000</text>
      <text x={22} y={17} fontSize={7.2}>MƯỜI NGHÌN ĐỒNG</text>
    </g>
  </g>
);

export const Banknote: React.FC<BanknoteProps> = ({
  view = 'face', x = 0, y = 0, scale = 1, rotation = 0, yaw = views[view].yaw, pitch = views[view].pitch,
}) => {
  const toRadians = Math.PI / 180;
  // Clamp the view to the printed face and keep a positive projection determinant.
  const yawRad = Math.max(-75, Math.min(75, yaw)) * toRadians;
  const pitchRad = Math.max(-75, Math.min(75, pitch)) * toRadians;
  const anchor = view === 'held' ? BANKNOTE_ANCHORS.grip : BANKNOTE_ANCHORS.tabletop;
  return (
    <g data-prop="ep04-banknote-10000" data-view={view} transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
      <g transform={`matrix(${Math.cos(yawRad)} ${Math.sin(yawRad) * 0.28} 0 ${Math.cos(pitchRad)} 0 0) translate(${-anchor.x} ${-anchor.y})`}>
        <NoteFace />
      </g>
    </g>
  );
};
