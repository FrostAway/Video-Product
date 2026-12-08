import React from 'react';
import {
  solveMotorbikeRide,
  solveWorldArmTarget,
} from '@pinla/character-kit/interaction';
import type { CharacterPerformance, HandGesture } from '@pinla/character-kit/types';
import {
  BacTai,
  type BacTaiExpressionId,
  type BacTaiProps,
} from '../../characters/bacTai';
import { bacTaiDefinition, bacTaiOutfits } from '../../characters/bacTai';
import { buildCastState } from '../../characters/base';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { EP03_STAGING } from './staging';
import { TAI_MOTORBIKE_ANCHORS, TaiMotorbike } from '../../shared/props/TaiMotorbike';

// Kit view mapping: 'side_left' = turned toward SCREEN-LEFT -> CHAR-LEFT side nearer camera.

const HELMET_COLORS = { shellColor: '#E6DCC3', rimColor: '#2A2A2A' } as const;

type Strap = 'unbuckled' | 'buckled';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function helmetOutfit(strap: Strap) {
  return { halfHelmet: { strap, ...HELMET_COLORS } };
}

/** Gentle episode-level strap sway (-1..1 -> kit clamps to ±6°). */
function strapSway(timeSec: number, amount = 0.45): number {
  return Math.sin(timeSec * 5.3) * amount + Math.sin(timeSec * 8.9 + 1.1) * amount * 0.35;
}

/** Two raised fingers (index + middle) drawn at the palm socket; character-local units. */
const TwoFingers: React.FC<{ uprightDeg: number }> = ({ uprightDeg }) => (
  <g data-prop="bac_tai_two_fingers" transform={`rotate(${uprightDeg})`}>
    {[-4.6, 4.6].map((dx, i) => (
      <g key={i} transform={`translate(${dx}, -6) rotate(${i === 0 ? -8 : 8})`}>
        <rect x={-3.6} y={-22} width={7.2} height={24} rx={3.6} fill="#B97A4E" stroke="#1E1A18" strokeWidth={2.2} />
        <path d="M -2 -14 L 2 -14" stroke="#8E5A36" strokeWidth={1.2} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------------------
// ep_peek_right — head (helmet) leans in from the SCREEN-RIGHT edge above the handlebar
// ---------------------------------------------------------------------------

export const EP_PEEK_RIGHT = EP03_STAGING.characters.bac_tai;

export type PeekArmMode = 'none' | 'helmet_push' | 'two_fingers';

export interface BacTaiPeekProps {
  /** 0 = fully withdrawn to SCREEN-RIGHT (off-frame), 1 = peeking in at ep_peek_right. */
  amount: number;
  expressionId: BacTaiExpressionId;
  strap: Strap;
  /** CHAR-LEFT (near-camera) hand action. Blend between modes with `armBlend`. */
  armFrom?: PeekArmMode;
  armTo?: PeekArmMode;
  armBlend?: number;
  helmetNudge?: number;
  timeSec: number;
  freezePose?: boolean;
  mouthParams?: BacTaiProps['mouthParams'];
  speechCoupling?: BacTaiProps['speechCoupling'];
}

/** Resolves body placement so the face center lands on the ep_peek_right head target. */
export function resolvePeekPlacement(amount: number) {
  const p = EP_PEEK_RIGHT;
  const probe = buildCastState(bacTaiDefinition, bacTaiOutfits, {
    view: p.view,
    gesture: 'idle',
    x: 0,
    y: 0,
    scale: p.scale,
    rotation: p.rotation,
    headTiltOffset: p.headTiltOffset,
  });
  const fc = probe.worldSockets.faceCenter;
  const out = 1 - clamp01(amount);
  return {
    x: p.faceX - fc.x + out * p.withdrawDx,
    y: p.faceY - fc.y + out * p.withdrawDy,
  };
}

function peekArmTarget(mode: PeekArmMode, face: { x: number; y: number }, r: number) {
  switch (mode) {
    case 'helmet_push':
      // front rim of the helmet, above the brow (face looks toward SCREEN-LEFT)
      return { x: face.x - r * 0.62, y: face.y - r * 0.78 };
    case 'two_fingers':
      // hand raised in front of the chin (forearm stays below the face)
      return { x: face.x - r * 1.15, y: face.y + r * 0.85 };
    default:
      return { x: face.x + r * 1.6, y: face.y + r * 2.6 }; // hanging off-frame
  }
}

export function bacTaiPeekPose({ amount, strap, helmetNudge = 0 }: Pick<BacTaiPeekProps, 'amount' | 'strap' | 'helmetNudge'>) {
  const p = EP_PEEK_RIGHT;
  return {
    view: p.view,
    gesture: 'idle' as const,
    ...resolvePeekPlacement(amount),
    scale: p.scale,
    rotation: p.rotation,
    headTiltOffset: p.headTiltOffset - 3 * helmetNudge,
    outfit: helmetOutfit(strap),
  };
}

export const BacTaiPeek: React.FC<BacTaiPeekProps> = ({
  amount,
  expressionId,
  strap,
  armFrom = 'none',
  armTo,
  armBlend = 1,
  helmetNudge = 0,
  timeSec,
  freezePose,
  mouthParams,
  speechCoupling,
}) => {
  if (amount <= 0.001) return null;
  const p = EP_PEEK_RIGHT;
  const props = bacTaiPeekPose({ amount, strap, helmetNudge });
  const { x, y } = props;
  const { appearance, performance, worldSockets } = buildCastState(
    bacTaiDefinition,
    bacTaiOutfits,
    props
  );
  const face = worldSockets.faceCenter;
  const r = appearance.proportions.headRadius * p.scale;
  const to = armTo ?? armFrom;
  const a = peekArmTarget(armFrom, face, r);
  const b = peekArmTarget(to, face, r);
  const k = easeInOut(clamp01(armBlend));
  const handArc = armFrom === 'helmet_push' && to === 'two_fingers' ? 25 * Math.sin(k * Math.PI) : 0;
  const target = { x: lerp(a.x, b.x, k) - handArc, y: lerp(a.y, b.y, k) };
  const activeMode = k < 0.5 ? armFrom : to;
  const leftArmTarget =
    armFrom === 'none' && to === 'none'
      ? undefined
      : solveWorldArmTarget(
          appearance,
          performance,
          { x, y, scale: p.scale, rotationDeg: p.rotation },
          'left',
          target,
          -0.6,
          { palmInset: 8, antiChickenWing: false }
        );
  const leftHandGesture: HandGesture =
    activeMode === 'two_fingers' ? 'fist' : activeMode === 'helmet_push' ? 'palm_push' : 'idle';

  return (
    <BacTai
      instanceId="ep03-bac-tai-peek"
      {...props}
      expressionId={expressionId}
      showKeyBunch={false}
      leftArmTarget={leftArmTarget}
      leftHandGesture={leftHandGesture}
      secondary={{ helmetStrapSway: strapSway(timeSec) }}
      freezePose={freezePose}
      mouthParams={mouthParams}
      speechCoupling={speechCoupling}
      customSlots={
        activeMode === 'two_fingers'
          ? { leftHand: <TwoFingers uprightDeg={-p.rotation} /> }
          : undefined
      }
    />
  );
};

// ---------------------------------------------------------------------------
// S43 — full bike + rider (ride_straddle, side_left, hands on grips via world IK)
// ---------------------------------------------------------------------------

export const RIDER_SCALE = 1.55;

export interface BacTaiRiderProps {
  /** World position of the bike's local origin (front hub) & bike scale. */
  bikeX: number;
  bikeY: number;
  bikeScale?: number;
  timeSec: number;
  rideTimeSec: number;
  travelPx?: number;
  signWindDeg?: number;
  headlightGlow?: number;
  expressionId?: BacTaiExpressionId;
  mouthParams?: BacTaiProps['mouthParams'];
  speechCoupling?: BacTaiProps['speechCoupling'];
}

export function bacTaiRiderPose(bikeX: number, bikeY: number, bikeScale: number) {
  const A = TAI_MOTORBIKE_ANCHORS;
  const w = (pt: { x: number; y: number }) => ({
    x: bikeX + pt.x * bikeScale,
    y: bikeY + pt.y * bikeScale,
  });
  const seat = w(A.seatStraddle);
  const outfit = helmetOutfit('buckled');
  const base = buildCastState(bacTaiDefinition, bacTaiOutfits, {
    view: 'side_left',
    gesture: 'ride_straddle',
    x: seat.x,
    y: seat.y,
    scale: RIDER_SCALE,
    seatDropOverride: 0,
    outfit,
  });
  const ride = solveMotorbikeRide(base.appearance, base.performance, {
    seat,
    leftHandlebar: w(A.handlebarGripLeft),
    rightHandlebar: w(A.handlebarGripRight),
    leftFootrest: w(A.footrestLeft),
    rightFootrest: w(A.footrestRight),
    scale: RIDER_SCALE,
    travelDir: -1,
    windSway: 0.9,
  });
  const rp: CharacterPerformance = ride.performance;

  return {
    instanceId: 'ep03-bac-tai-ride',
    view: 'side_left',
    gesture: 'ride_straddle',
    x: ride.transform.x,
    y: ride.transform.y,
    scale: RIDER_SCALE,
    seatDropOverride: 0,
    outfit,
    showKeyBunch: false,
    bodyLeanOffset: rp.bodyLean - base.performance.bodyLean,
    headTiltOffset: rp.headTilt - base.performance.headTilt,
    handGesture: 'hold',
    leftHandGesture: 'hold',
    leftArmTarget: rp.leftArmTarget,
    rightArmTarget: rp.rightArmTarget,
    leftLegTarget: rp.leftLegTarget,
    rightLegTarget: rp.rightLegTarget,
    secondary: rp.secondary,
  } satisfies BacTaiProps;
}

/**
 * Sandwich: rider body with bike body between the legs, then the shared bike front,
 * then the rider's arms on the grips.
 */
export const BacTaiRider: React.FC<BacTaiRiderProps> = ({
  bikeX,
  bikeY,
  bikeScale = FOREGROUND_BIKE_ORIGIN.scale,
  timeSec,
  rideTimeSec,
  travelPx,
  signWindDeg,
  headlightGlow,
  expressionId = 'squint',
  mouthParams,
  speechCoupling,
}) => {
  const pose = bacTaiRiderPose(bikeX, bikeY, bikeScale);
  const bikeLocal = { x: (bikeX - pose.x) / RIDER_SCALE, y: (bikeY - pose.y) / RIDER_SCALE };
  const riderProps = { ...pose, expressionId, mouthParams, speechCoupling };

  const bikeCommon = {
    state: 'riding' as const,
    timeSec,
    rideTimeSec,
    travelPx,
    signWindDeg,
    headlightGlow,
    keyInserted: true,
    keyTurnDeg: 75,
  };

  return (
    <g data-group="bac_tai_riding">
      <BacTai
        {...riderProps}
        renderLayer="behind_desk"
        customSlots={{
          betweenLegs: (
            <TaiMotorbike
              {...bikeCommon}
              x={bikeLocal.x}
              y={bikeLocal.y}
              scale={bikeScale / RIDER_SCALE}
              travelPx={travelPx === undefined ? undefined : travelPx / RIDER_SCALE}
              layer="body"
              showShadow={false}
            />
          ),
        }}
      />
      <TaiMotorbike {...bikeCommon} x={bikeX} y={bikeY} scale={bikeScale} layer="front" />
      <BacTai {...riderProps} renderLayer="arms_front" />
    </g>
  );
};

/** Ground shadow for the riding bike (drawn before the rider sandwich; ground at local y = +100). */
export const RidingBikeShadow: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={270} cy={106} rx={420} ry={22} fill="#4D2418" opacity={0.3} />
  </g>
);
