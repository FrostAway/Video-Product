/**
 * Hùng's statistics sheet in world space. Layer order: Hung (torso, arms) → sheet → hands again.
 * Held corners are pinned to the palm sockets every frame, so they sit inside the fists.
 */
import React from 'react';
import { Character } from '@pinla/character-kit/Character';
import { ACTORS } from './acting';
import { state, type CastProps } from './cast';
import { SHEET_H, SHEET_W, StatisticsSheet } from './props';

export interface HeldSheet {
  /** 0 = both top corners held, 1 = hanging from the CHAR-LEFT hand only. */
  released: number;
  /** 0 = plain back toward us → 1 = turned, chart toward the camera. */
  sag: number;
}

export interface SheetPlacement {
  /** World centre of the sheet. */
  x: number;
  y: number;
  angleDeg: number;
  scaleX: number;
  scaleY: number;
}

/** The corner sits this far (rig units) inside the fist. */
const CORNER_INSET = 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Front view: CHAR-LEFT palm = SCREEN-RIGHT top corner (always held), CHAR-RIGHT palm = SCREEN-LEFT corner. */
export const heldPlacement = (props: CastProps, { released, sag }: HeldSheet): SheetPlacement => {
  const { leftPalm: l, rightPalm: r } = state(ACTORS.hung, props).worldSockets;
  const k = props.scale ?? 1;
  /* Two hands: flat (≤ 3°) and exactly as wide as the grip. */
  const level = Math.max(-3, Math.min(3, (Math.atan2(l.y - r.y, l.x - r.x) * 180) / Math.PI));
  const grip = Math.hypot(l.x - r.x, l.y - r.y) / (SHEET_W * k);
  const angleDeg = lerp(level, -25 - 7 * sag, released);
  const scaleX = k * lerp(grip, 1, released);
  const a = (angleDeg * Math.PI) / 180;
  const dx = (-SHEET_W / 2) * scaleX;
  const dy = (SHEET_H / 2 - CORNER_INSET) * k;
  return {
    x: l.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: l.y + dx * Math.sin(a) + dy * Math.cos(a),
    angleDeg,
    scaleX,
    scaleY: k,
  };
};

export const SheetAt: React.FC<{ at: SheetPlacement; sag: number }> = ({ at, sag }) => (
  <g transform={`translate(${at.x} ${at.y}) rotate(${at.angleDeg}) scale(${at.scaleX} ${at.scaleY})`}>
    {/* The turn squashes about the held corner. */}
    <StatisticsSheet sag={sag} pivotX={SHEET_W / 2} />
  </g>
);

/** Hung's hands only, drawn again over the sheet (his arm layer clipped to a circle round each palm). */
export const HungHandsOver: React.FC<{ props: CastProps }> = ({ props }) => {
  const { appearance, performance, worldSockets: s } = state(ACTORS.hung, props);
  const k = props.scale ?? 1;
  const hands = [
    [s.leftPalm, s.leftWrist],
    [s.rightPalm, s.rightWrist],
  ] as const;
  return (
    <>
      <clipPath id="ep09-hung-hands">
        {hands.map(([palm, wrist], i) => (
          <circle key={i} cx={palm.x + (palm.x - wrist.x) * 0.3} cy={palm.y + (palm.y - wrist.y) * 0.3} r={14 * k} />
        ))}
      </clipPath>
      <g clipPath="url(#ep09-hung-hands)">
        <Character
          appearance={appearance}
          performance={performance}
          x={props.x}
          y={props.y}
          scale={props.scale}
          renderLayer="arms_front"
        />
      </g>
    </>
  );
};
