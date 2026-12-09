import React from 'react';
import { MiniTrophyKeychain } from '../../bt01/props';
import { OUTLINE } from './math';

/** Cường's `headRadius * 2 * scale`, the unit bt01's keychain is sized by. */
const HEAD_HEIGHT = 130;
/** Centre of the cup below the ring, in keychain-local px at HEAD_HEIGHT. */
const CUP_CENTER_Y = 23;

/** White tissue; `phase` circles the cup once per 0..1. */
const Tissue: React.FC<{ phase: number }> = ({ phase }) => {
  const a = phase * Math.PI * 2;
  return (
    <path
      transform={`translate(${Math.cos(a) * 15} ${CUP_CENTER_Y + Math.sin(a) * 10})`}
      d="M -13 -8 L -2 -13 L 12 -7 L 14 6 L 3 13 L -12 8 Z"
      fill="#F2F2F2"
      stroke={OUTLINE}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  );
};

/** One 4-point white sparkle, `progress` 0..1 over 0.3 s. */
const Sparkle: React.FC<{ progress: number }> = ({ progress }) =>
  progress > 0 && progress < 1 ? (
    <path
      transform={`translate(14 ${CUP_CENTER_Y - 6}) scale(${Math.sin(progress * Math.PI) * 1.5})`}
      d="M 0 -18 Q 2 -2 18 0 Q 2 2 0 18 Q -2 2 -18 0 Q -2 -2 0 -18 Z"
      fill="#FFFFFF"
      stroke="#FFE08A"
      strokeWidth={1.4}
    />
  ) : null;

/**
 * The trophy keychain, hung from (0, 0). In a hand slot the ring is held by the fingers.
 * `wipePhase` shows the tissue; `sparkle` drives the S21 flash.
 */
export const CuongKeychain: React.FC<{ scale?: number; timeSec: number; wipePhase?: number; sparkle?: number }> = ({
  scale = 1,
  timeSec,
  wipePhase,
  sparkle = 0,
}) => (
  <g data-prop="cuong-keychain" transform={`scale(${scale})`}>
    <MiniTrophyKeychain headHeight={HEAD_HEIGHT} timeSec={timeSec} swingDeg={3} />
    {wipePhase !== undefined && <Tissue phase={wipePhase} />}
    <Sparkle progress={sparkle} />
  </g>
);

/** The empty silver ring left on the belt loop while the trophy is in his hand. */
export const BeltRing: React.FC = () => (
  <g data-prop="belt-ring" fill="none">
    <circle r={6} stroke={OUTLINE} strokeWidth={4.4} />
    <circle r={6} stroke="#C7CCD1" strokeWidth={2.4} />
  </g>
);
