import React from 'react';
import { Audio, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeLocomotionPose } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import cinematicBassHit from '../../assets/sfx/cinematic_bass_hit.wav';
import grandWarehouseReveal from '../../assets/sfx/grand_warehouse_reveal.wav';
import shoppingCartRoll from '../../assets/sfx/shopping_cart_roll.wav';
import warehouseShutter from '../../assets/sfx/warehouse_shutter.wav';
import {
  Luc,
  lucDefinition,
  Minh,
  minhDefinition,
  minhOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { clamp01, naturalElbowBend, naturalElbowPole } from '../../shared/shots/armIk';
import { ep06Expressions } from './appearance';
import {
  ShoppingCart,
  WarehouseExteriorReveal,
  WarehouseInteriorDistribution,
} from './WarehouseSet';
import type { Ep06Timeline } from './timeline';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };

const MINH_PROPORTIONS = minhDefinition.baseAppearance.proportions;
const LUC_PROPORTIONS = lucDefinition.baseAppearance.proportions;
const MINH_ARM_LEN = MINH_PROPORTIONS.armLength;
const LUC_ARM_LEN = LUC_PROPORTIONS.armLength;

export interface Scene5Props {
  timeline: Ep06Timeline;
}

/**
 * Scene 5 — "Kho điểm của cả giải" (S11–S12, ~4.80 s, purely visual punchline, NO spoken dialogue).
 * - S11: Monumental "KHO ĐIỂM" warehouse shutter opens -> golden light & queueing supporters.
 * - S12: Interior shelves full of "3 ĐIỂM" boxes; Minh & Lực happily push an overflowing shopping cart,
 *        ending with a crisp 0.35s comedic freeze before the series end card.
 */
export const Scene5: React.FC<Scene5Props> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const s11 = timeline.shots[13];
  const s12 = timeline.shots[14];
  const inS11 = frame < s12.startFrame;

  // S11 animation progress
  const s11Time = Math.max(0, timeSec - s11.startSec);
  const shutterOpen = interpolate(s11Time, [0.12, 1.38], [0, 1], EASE);
  const lightIntensity = interpolate(s11Time, [0.35, 1.45], [0, 1], EASE);

  // S12 animation progress with crisp 0.35s comedic freeze-frame right before End Card
  const s12Dur = Math.max(0.5, s12.endSec - s12.startSec);
  const freezeAtSec = s12Dur - 0.35;
  const s12RawTime = Math.max(0, timeSec - s12.startSec);
  const s12Time = Math.min(s12RawTime, freezeAtSec);
  const s12Frame = s12.startFrame + Math.round(s12Time * fps);
  const s12Progress = clamp01(s12Time / Math.max(0.1, freezeAtSec));

  // Minh & Lực strolling happily right across the foreground pushing a loaded "3 ĐIỂM" cart
  const floorY = 1565;
  const minhScale = 1.12;
  const lucScale = 1.14;
  const minhX = 275 + s12Progress * 225;
  const lucX = minhX - 155;
  const cartScale = 1.65;
  const cartX = minhX + 220;
  const cartY = floorY + 12;
  const cartHandleX = cartX - 88 * cartScale;
  const cartHandleY = cartY - 124 * cartScale;
  const distWalked = (minhX - 275) / minhScale;

  const { turnX, isBack } = resolveViewParameters('three_quarter_right');
  const minhWalk = computeLocomotionPose(
    'walk',
    s12Frame,
    FPS,
    turnX,
    isBack,
    MINH_PROPORTIONS,
    undefined,
    0,
    distWalked
  );
  const lucWalk = computeLocomotionPose(
    'walk',
    s12Frame,
    FPS,
    turnX,
    isBack,
    LUC_PROPORTIONS,
    undefined,
    0.38,
    (minhX - 275) / lucScale
  );

  const minhY =
    floorY - (MINH_PROPORTIONS.legLength + 12) * minhScale + minhWalk.bounceY * minhScale * 0.45;
  const lucY =
    floorY - (LUC_PROPORTIONS.legLength + 12) * lucScale + lucWalk.bounceY * lucScale * 0.45;

  // Minh's hands naturally gripping the enlarged shopping cart's red handle in world space
  const minhBaseProps: CastComponentProps = {
    x: minhX,
    y: minhY,
    scale: minhScale,
    view: 'three_quarter_right',
    gesture: 'idle',
    seatDropOverride: 0,
    ...ep06Expressions.minh.satisfied_shopper,
    bodyLeanOffset: 8,
  };
  const minhState = buildCastState(minhDefinition, minhOutfits, minhBaseProps);
  const cartGripNear = solveWorldArmTarget(
    minhState.appearance,
    minhState.performance,
    { x: minhX, y: minhY, scale: minhScale },
    'right',
    { x: cartHandleX - 4, y: cartHandleY },
    naturalElbowBend('three_quarter_right', 'right', 0.45),
    { palmInset: 4 }
  );
  const cartGripFar = solveWorldArmTarget(
    minhState.appearance,
    minhState.performance,
    { x: minhX, y: minhY, scale: minhScale },
    'left',
    { x: cartHandleX + 10, y: cartHandleY - 2 },
    naturalElbowBend('three_quarter_right', 'left', 0.45),
    { palmInset: 4 }
  );
  const minhNearElbow = naturalElbowPole(cartGripNear, MINH_ARM_LEN, 'three_quarter_right', 'right');
  const minhFarElbow = naturalElbowPole(cartGripFar, MINH_ARM_LEN, 'three_quarter_right', 'left');

  // Lực gives a cheerful thumbs-up as he walks beside Minh
  const lucNearHand = { x: 52, y: 18 };
  const lucNearElbow = naturalElbowPole(lucNearHand, LUC_ARM_LEN, 'three_quarter_right', 'right');

  const scene5Dur = Math.max(1, s12.endFrame - s11.startFrame);

  return (
    <>
      {/* S11: Heavy industrial shutter opening */}
      <Sequence from={s11.startFrame + 3} durationInFrames={Math.round(1.45 * fps)} layout="none">
        <Audio src={warehouseShutter} volume={0.56} />
      </Sequence>

      {/* S11: Cinematic bass hit on shutter reveal */}
      <Sequence from={s11.startFrame} durationInFrames={Math.round(1.35 * fps)} layout="none">
        <Audio src={cinematicBassHit} volume={0.52} />
      </Sequence>

      {/* S11->S12: Grand orchestral reveal + heavenly choir + triumphant comedic button ending */}
      <Sequence from={s11.startFrame} durationInFrames={scene5Dur} layout="none">
        <Audio src={grandWarehouseReveal} volume={0.44} />
      </Sequence>

      {/* S12: Shopping-cart wheels rolling (stops cleanly on the final freeze-frame) */}
      <Sequence
        from={s12.startFrame}
        durationInFrames={Math.max(1, Math.round(freezeAtSec * fps))}
        layout="none"
      >
        <Audio src={shoppingCartRoll} volume={0.34} />
      </Sequence>

      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {inS11 ? (
          <WarehouseExteriorReveal
            shutterOpen={shutterOpen}
            lightIntensity={lightIntensity}
            frame={frame}
          />
        ) : (
          <WarehouseInteriorDistribution progress={s12Progress} frame={s12Frame}>
            {/* Lực walking happily beside Minh */}
            <Luc
              instanceId="ep06-s12-luc"
              x={lucX}
              y={lucY}
              scale={lucScale}
              view="three_quarter_right"
              gesture="idle"
              seatDropOverride={0}
              {...ep06Expressions.luc.satisfied_shopper}
              bodyLeanOffset={5}
              leftLegTarget={lucWalk.pose.leftLegTarget}
              rightLegTarget={lucWalk.pose.rightLegTarget}
              leftArmTarget={lucWalk.pose.leftArmTarget}
              rightArmTarget={{ ...lucNearHand, elbowBend: 0, elbowPoint: lucNearElbow }}
              handGesture="thumbs_up"
              farArmOverFarLeg={false}
            />

            {/* Hero shopping cart overflowing with 4 "3 ĐIỂM" packages */}
            <ShoppingCart
              x={cartX}
              y={cartY}
              scale={cartScale}
              boxCount={4}
              wheelRotDeg={s12Time * 360}
            />

            {/* Minh happily pushing the shopping cart loaded with "3 ĐIỂM" boxes */}
            <Minh
              instanceId="ep06-s12-minh"
              {...minhBaseProps}
              leftLegTarget={minhWalk.pose.leftLegTarget}
              rightLegTarget={minhWalk.pose.rightLegTarget}
              rightArmTarget={{ ...cartGripNear, elbowBend: 0, elbowPoint: minhNearElbow }}
              leftArmTarget={{ ...cartGripFar, elbowBend: 0, elbowPoint: minhFarElbow }}
              handGesture="hold"
              leftHandGesture="hold"
              farArmOverFarLeg={false}
              tshirtPrint={{ component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 }}
              secondary={{ scarfSway: -0.35 }}
            />
          </WarehouseInteriorDistribution>
        )}
      </svg>
    </>
  );
};
