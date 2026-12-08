import React from 'react';
import { BikeFrontArt } from '../../../sets/tra_da_stall/BikeFrontArt';
import { FOREGROUND_BIKE_ORIGIN } from '../../../sets/tra_da_stall/ForegroundBike';
import { Pavement } from '../../../sets/tra_da_stall/Pavement';
import { TraDaStall } from '../../../sets/TraDaStall';
import { EP03_STAGING } from '../staging';
import {
  computeIdleJitter, TAI_MOTORBIKE_ANCHORS, TAI_MOTORBIKE_FOREGROUND_SIGN_TIE, TaiMotorbike, TaiMotorbikeSign,
} from '../../../shared/props/TaiMotorbike';

// Foreshorten the profile into the insert's three-quarter view. The frame neck tucks
// behind the shared headlight cowl, and the rear hub rises slightly as it recedes.
const BODY_PROJECTION = { scaleX: 0.72, scaleY: 0.92, slopeY: -0.04, x: 8, y: 10 };
const { scaleX, scaleY, slopeY, x: bodyX, y: bodyY } = BODY_PROJECTION;
const BODY_TRANSFORM = `matrix(${scaleX} ${slopeY} 0 ${scaleY} ${bodyX} ${bodyY})`;
const ignition = TAI_MOTORBIKE_ANCHORS.ignition;
export const FOREGROUND_IGNITION = {
  x: bodyX + ignition.x * scaleX,
  y: bodyY + ignition.x * slopeY + ignition.y * scaleY,
} as const;
export const IGNITION_ON_SEC = 0.46;
const INSERT = { x: 455, y: 1310, scale: 2.5 };
const INSERT_AT = {
  x: INSERT.x + FOREGROUND_IGNITION.x * INSERT.scale,
  y: INSERT.y + FOREGROUND_IGNITION.y * INSERT.scale,
};
const INK = '#1E1A18';

const clamp = (t: number) => Math.max(0, Math.min(1, t));
function ease(t: number, a: number, b: number) {
  const p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}

export function foregroundIdle(timeSec: number, sinceOn: number) {
  const gain = ease(sinceOn, 0, 0.11);
  return computeIdleJitter(timeSec, gain);
}

export function foregroundSignSway(sinceOn: number) {
  const gain = ease(sinceOn, 0.05, 0.26);
  return 4 * gain * Math.sin((sinceOn - 0.05) * 16);
}

export function ignitionInsertState(t: number, timeSec: number) {
  const engage = ease(t, 0, 0.28);
  const turn = ease(t, 0.30, IGNITION_ON_SEC);
  const release = ease(t, 0.48, 0.74);
  const jitter = foregroundIdle(timeSec, t - IGNITION_ON_SEC);
  const pivot = { x: INSERT_AT.x + jitter.x * INSERT.scale, y: INSERT_AT.y + jitter.y * INSERT.scale };
  const key = { x: pivot.x + (1 - engage) * 520, y: pivot.y + (1 - engage) * 52 - 21 * Math.sin(Math.PI * engage) };
  const keyAngle = -36 + 70 * turn;
  const rad = keyAngle * Math.PI / 180;
  // Thumb and index meet at the key head. The common ignition axis also drives
  // that point throughout the turn. Wrist and forearm only follow part of it.
  const pinch = { x: key.x + 26 * Math.sin(rad), y: key.y - 26 * Math.cos(rad) };
  const handAngle = -8 + 18 * turn - 9 * release;
  const hand = { x: pinch.x + release * 480, y: pinch.y + release * 81 };
  const blink = t >= IGNITION_ON_SEC && t <= 0.63
    ? Math.sin(Math.PI * (t - IGNITION_ON_SEC) / (0.63 - IGNITION_ON_SEC))
    : 0;
  return { pivot, key, keyAngle, pinch, hand, handAngle, blink, release, turn, jitter, engaged: engage === 1 };
}

export const ForegroundIgnition: React.FC<{ shotTimeSec: number; timeSec: number }> = ({ shotTimeSec, timeSec }) => {
  const s = ignitionInsertState(shotTimeSec, timeSec);
  return (
    <>
      <defs><filter id="ep03-ignition-bg"><feGaussianBlur stdDeviation={10} /></filter></defs>
      <g filter="url(#ep03-ignition-bg)"
        transform={`translate(${INSERT.x} ${INSERT.y}) scale(${INSERT.scale}) translate(${-FOREGROUND_BIKE_ORIGIN.x} ${-FOREGROUND_BIKE_ORIGIN.y})`}>
        <TraDaStall.Far lighting="day" />
        <Pavement lighting="day" />
        <TraDaStall.Mid lighting="day" fanSpinning={false} counterLayout={EP03_STAGING.counterLayout} />
      </g>
      <g transform={`translate(${INSERT.x + s.jitter.x * INSERT.scale} ${INSERT.y + s.jitter.y * INSERT.scale}) scale(${INSERT.scale})`}>
        <BikeFrontArt
          lighting="day"
          headlightGlow={s.blink}
          body={
            <g transform={BODY_TRANSFORM}>
              <TaiMotorbike layer="body" showShadow={false} />
            </g>
          }
        />
        <TaiMotorbikeSign {...TAI_MOTORBIKE_FOREGROUND_SIGN_TIE} state="parked" timeSec={timeSec}
          swayOffsetDeg={foregroundSignSway(shotTimeSec - IGNITION_ON_SEC)} />
        <g data-prop="ep03-foreground-ignition" transform={`translate(${FOREGROUND_IGNITION.x} ${FOREGROUND_IGNITION.y}) rotate(-23)`}>
          <ellipse rx={8} ry={5.8} fill="#4D565E" stroke={INK} strokeWidth={1.6} />
          <ellipse rx={5.5} ry={3.6} fill="#BFC4C8" stroke={INK} strokeWidth={0.9} />
          <path d="M -2.5 0 H 2.5" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      </g>
      <g data-prop="ep03-ignition-key" transform={`translate(${s.key.x} ${s.key.y}) rotate(${s.keyAngle})`}
        stroke={INK} strokeLinejoin="round" strokeWidth={3}>
        <path d={s.engaged ? 'M -3 -7 H 3 V 0 H -3 Z' : 'M -3 -9 H 3 V 0 H 1 V 5 H -3 Z'} fill="#D2D6DA" />
        <path d="M -4 -7 L -10 -19 Q -12 -30 0 -34 Q 12 -30 10 -19 L 4 -7 Z" fill="#BFC4C8" />
        <path d="M -1 -31 Q 1 -39 10 -35" fill="none" stroke="#BFC4C8" />
        <g transform={`translate(10 -35) rotate(${24 - s.keyAngle + 6 * s.turn})`}>
          <path d="M 0 0 L 11 1 L 15 29 L 4 32 Z" fill="#C0392B" />
        </g>
      </g>
      {s.release < 1 && (
        <g data-part="ep03-ignition-left-hand" transform={`translate(${s.hand.x} ${s.hand.y}) rotate(${s.handAngle})`}
          fill="#B97A4E" stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
          <path d="M 54 -13 Q 176 -22 420 -30 L 432 17 Q 166 12 54 15 Z" />
          <path d="M 409 -31 L 453 -37 L 457 21 L 417 18 Z" fill="#7C8060" />
          <path d="M 60 -13 Q 41 -20 30 -13 L 11 -13 Q -5 -14 -4 -6 Q -2 -3 6 -3
            L 19 -2 Q 10 2 3 3 Q -5 8 3 13 L 17 11 Q 24 20 48 17 L 62 13" />
          <path d={`M 16 -2 L ${24 + 4 * s.turn} -5 M 19 11 Q 28 14 33 10`} fill="none" strokeWidth={2.7} />
        </g>
      )}
    </>
  );
};
