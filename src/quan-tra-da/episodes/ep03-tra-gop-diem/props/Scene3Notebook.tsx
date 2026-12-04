import React from 'react';
import { HEIGHT, WIDTH } from '../../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';
import { type Scene3Timing } from '../scene3Timing';

const INK = '#2B3A67';
const RED = '#C62828';
const OUTLINE = '#1E1A18';
const ROWS = [-21, -6, 9, 24] as const;
type InsertTiming = Pick<Scene3Timing, 'stampHits' | 'shout' | 'badHit' | 'skidEnd'> & {
  stamps: Pick<Scene3Timing['stamps'], 'startFrame'>;
  smear: Pick<Scene3Timing['smear'], 'startFrame'>;
};

export const BOOK_ON_TABLE = { x: 340, y: 1272, scale: 0.82, pitch: 0.23, angle: 0 } as const;
export const STAMP_ON_TABLE = { x: 380, y: 1274 } as const;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
function smooth(t: number, a: number, b: number) {
  const p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}

export function notebookMarks(frame: number, timing: InsertTiming) {
  return {
    count: timing.stampHits.filter((hit) => frame >= hit).length,
    smear: frame < timing.badHit ? 0 : clamp((frame - timing.badHit + 1) / (timing.skidEnd - timing.badHit + 1)),
  };
}

const PointMark: React.FC<{ y: number; index: number }> = ({ y, index }) => (
  <g data-stamp-mark="one-point" transform={`translate(18.5 ${y - 2}) rotate(${[-3, 2, -4][index]})`}
    fill={RED} stroke={RED}>
    <rect x={-11.4} y={-4.6} width={22.8} height={9.2} rx={1.55} fill="none" strokeWidth={0.7} />
    <path d="M -11 -1.5 L -10.75 1 M 9.8 4.5 H 7.8 M 4 -4.57 H 5.8" opacity={0.44} stroke="#F4EBD0" strokeWidth={0.42} />
    <text textAnchor="middle" y={1.62} fontSize={4.45} fontWeight={900} stroke="none">1 ĐIỂM</text>
  </g>
);

const Smear: React.FC<{ progress: number }> = ({ progress }) => (
  <g data-stamp-mark="draw-smear" transform="translate(18 22)">
    <defs>
      <clipPath id="ep03-notebook-smear-reveal">
        <rect x={-13} y={-8} width={26 * progress} height={17} />
      </clipPath>
    </defs>
    <g clipPath="url(#ep03-notebook-smear-reveal)" fill={RED}>
      <path opacity={0.4} d="M -12 -5 L -8 -7 L 12 5 L 9 7 L 6 6 L 11 9 L -9 2 Z" />
      <path opacity={0.7} d="M -10 0 L -3 2 L 10 8 L 9 6 L 1 1 Z M -8 -6 L 1 -2 L 9 3 L 7 3 Z" />
      <text y={2.9} fontSize={6.7} fontWeight={900} textAnchor="middle" transform="rotate(13)">HÒA</text>
    </g>
  </g>
);

export const Scene3Notebook: React.FC<{
  open: number;
  count?: number;
  smear?: number;
}> = ({ open, count = 0, smear = 0 }) => {
  const fold = -Math.cos(Math.PI * open);
  const slant = 28 * Math.sin(Math.PI * open);
  return (
    <g data-prop="ep03-installment-notebook" data-open={open} fontFamily={VIETNAMESE_FONT_FAMILY}>
      <path d="M 0 -42 H 30 Q 33 -42 33 -39 V 38 L 28 42 H 0 Z" fill="#6E8B5A" stroke={OUTLINE} strokeWidth={1.8} />
      <path d="M 0 -39 H 30 V 35 L 26 39 H 0 Z" fill="#F4EBD0" stroke={OUTLINE} strokeWidth={0.7} />
      <path d="M 26 39 L 30 35 H 26 Z" fill="#DFD4B4" stroke={OUTLINE} strokeWidth={0.55} />
      <path d="M 5 -37 V 37" stroke="#D98C8C" strokeWidth={0.62} />
      <text x={17} y={-29} textAnchor="middle" fontSize={5.25} fontWeight={900} fill={INK}>GÓP ĐIỂM</text>
      {ROWS.map((y, index) => (
        <g key={y}>
          <path d={`M 3 ${y + 4.6} H 28`} stroke="#9DB4C8" strokeWidth={0.52} />
          <text x={6} y={y - 5} fontSize={3.75} fontWeight={700} fill={INK}>Trận {index + 1}</text>
          {index < count && <PointMark y={y + 2} index={index} />}
        </g>
      ))}
      {smear > 0 && <Smear progress={smear} />}
      <g transform={`scale(${fold} 1) skewY(${slant})`}>
        <path d="M 0 -42 H -30 Q -33 -42 -33 -39 V 38 Q -33 42 -30 42 H 0 Z"
          fill="#6E8B5A" stroke={OUTLINE} strokeWidth={1.8} />
        {open > 0.5 ? (
          <>
            <path d="M 0 -39 H -30 V 39 H 0 Z" fill="#F4EBD0" stroke={OUTLINE} strokeWidth={0.7} />
            <path d="M -24 -37 V 37" stroke="#D98C8C" strokeWidth={0.62} />
            {ROWS.map((y) => <path key={y} d={`M -28 ${y + 4.6} H -3`} stroke="#9DB4C8" strokeWidth={0.52} />)}
            <path d="M -20 -15 Q -15 -17 -8 -15 M -20 -11 Q -15 -12 -7 -10" fill="none" stroke={INK} strokeWidth={0.62} />
          </>
        ) : (
          <path d="M -26 -35 H -8 M -27 34 L -23 38 M -23 34 L -19 38" fill="none" stroke="#546C44" strokeWidth={0.85} />
        )}
      </g>
      <path d="M 0 -41 V 41" stroke={OUTLINE} strokeWidth={1.45} />
    </g>
  );
};

export const WoodenStamp: React.FC<{ baseCompression?: number }> = ({ baseCompression = 0 }) => (
  <g data-prop="ep03-wooden-stamp" transform={`scale(1 ${1 - 0.11 * baseCompression})`} stroke={OUTLINE} strokeLinejoin="round">
    <path d="M -3 -6 L -2.3 -11 C -7 -12 -7 -17 -2 -18 H 2 C 7 -17 7 -12 2.3 -11 L 3 -6 Z"
      fill="#A0714C" strokeWidth={1} />
    <path d="M -4 -15 Q -1 -16 3 -15 M -2 -10 L -1.3 -7" fill="none" stroke="#7A5235" strokeWidth={0.65} />
    <path d="M -9 -6 H 9 L 11 -2.4 H -11 Z" fill="#A0714C" strokeWidth={0.9} />
    <path d="M -11 -2.4 H 11 V 0 H -11 Z" fill="#8E1F1F" strokeWidth={0.9} />
  </g>
);

export function notebookStampPose(frame: number, timing: InsertTiming) {
  const { stampHits, stamps, shout, badHit, skidEnd } = timing;
  const row = stampHits.findIndex((hit, index) => frame < hit + (index === 2 ? 7 : 9));
  if (row >= 0) {
    const hit = stampHits[row];
    const begin = row === 0 ? stamps.startFrame : stampHits[row - 1] + 9;
    const shift = row === 0 ? 1 : smooth(frame, begin, begin + 5);
    const down = smooth(frame, begin + 3, hit);
    const up = smooth(frame, hit + 1, hit + 7);
    return {
      x: 18.5, y: mix(ROWS[Math.max(0, row - 1)], ROWS[row], shift),
      lift: (1 - down + up) * 20, angle: -4 * (1 - down + up), impact: frame === hit ? 1 : 0,
    };
  }
  const shift = smooth(frame, stampHits[2] + 7, timing.smear.startFrame);
  const flinch = smooth(frame, shout, shout + 2) * (1 - smooth(frame, shout + 2, badHit));
  const skid = smooth(frame, badHit, skidEnd);
  const lower = smooth(frame, shout + 2, badHit);
  return {
    x: mix(18.5, 25, skid) - 1.5 * flinch,
    y: mix(ROWS[2], ROWS[3], shift) + 5 * skid,
    lift: 20 * (1 - lower) + 6 * flinch + 2 * smooth(frame, skidEnd, skidEnd + 6),
    angle: 8 * flinch + 17 * skid,
    impact: frame === badHit ? 1 : 0,
  };
}

const StampHand: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke={OUTLINE} strokeWidth={1.25} strokeLinejoin="round">
    <path d="M -5 -15 L -12 -26 L -17 -50 L -7 -53 L -2 -30 L 5 -20 L 4 -14 Z" fill="#DDA878" />
    <path d="M -17 -49 L -21 -64 L -9 -66 L -6 -52 Z" fill="#EFE4DA" />
    <path d="M -6 -21 Q -8 -18 -5 -13 L -3 -11 Q -1 -10 0 -12
      Q 2 -10 3 -12 Q 6 -11 6 -15 L 5 -19 Q 4 -23 1 -21 Q -3 -23 -6 -21 Z" fill="#DDA878" />
    <path d="M -3 -17 Q 1 -19 3 -17 M 1 -15 L 2 -13 M 4 -15 L 4 -13" fill="none" strokeWidth={0.65} />
  </g>
);

export const Scene3NotebookInsert: React.FC<{ frame: number; timing: InsertTiming }> = ({ frame, timing }) => {
  const stamp = notebookStampPose(frame, timing);
  const marks = notebookMarks(frame, timing);
  const shake = timing.stampHits.reduce((value, hit, i) => {
    const n = frame - hit;
    return value + (n >= 0 && n < 4 ? (i + 1) * 2 * [1, -0.68, 0.32, -0.12][n] : 0);
  }, 0);
  const magnification = WIDTH * 0.82 / 66;
  return (
    <g data-shot="ep03-notebook-insert">
      <rect width={WIDTH} height={HEIGHT} fill="#69504B" />
      <g transform={`translate(${WIDTH * 0.5 + shake} ${HEIGHT * 0.51 - shake * 0.45}) scale(${magnification})`}>
        <rect x={-34} y={-41} width={69} height={87} rx={4} fill="#4C3535" opacity={0.55} />
        <Scene3Notebook open={1} {...marks} />
        <g transform={`translate(${stamp.x} ${stamp.y - stamp.lift}) rotate(${stamp.angle})`}>
          <WoodenStamp baseCompression={stamp.impact} />
          <StampHand x={0} y={0} />
        </g>
      </g>
    </g>
  );
};
