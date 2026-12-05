import React from 'react';
import { applySeatDrop, solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { hungDefinition, hungOutfits } from '../../characters/hung';
import { HandFan } from '../../shared/props/HandFan';
import { naturalElbowBend } from '../../shared/shots/armIk';
import { FPS } from '../../series.config';
import { EP03_STAGING } from './staging';
import { SCENE4_CUE, type Scene4Timing } from './scene4Timing';
import { clampScene4, easeScene4, HUNG_STAND, SCENE4_SMOKE_FRAMES } from './Scene4Motion';

type Arm = NonNullable<CastComponentProps['leftArmTarget']>;
const HUNG = EP03_STAGING.characters.hung;
const STOOL = EP03_STAGING.hungFootstool;
const { turnX } = resolveViewParameters(HUNG.view);
const proportions = hungDefinition.baseAppearance.proportions;
const shoutPose = resolvePoseForView('cup_hands_shout', turnX, proportions);
const idle = resolvePoseForView('idle', turnX, proportions);
const restLeft: Arm = { x: 15, y: 89, elbowBend: 0.28 };
const restRight: Arm = { x: 7, y: 96, elbowBend: 0.27 };
export const GROUND_FEET = {
  left: { x: HUNG_STAND.x + 43, y: 1486.5 },
  right: { x: HUNG_STAND.x - 31, y: 1501 },
};
const CLOSED_MOUTH = { open: 0, width: 0.38, round: 0, teeth: 0, tongue: 0, press: 0.65, tuck: 0 };
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

function mixArm(a: Arm, b: Arm, p: number): Arm {
  if (p <= 0) return a;
  if (p >= 1) return b;
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), elbowBend: mix(a.elbowBend, b.elbowBend, p) };
}

export function scene4Soot(frame: number, timing: Scene4Timing) {
  const age = frame - timing.ride.startFrame;
  const { face, hair } = SCENE4_SMOKE_FRAMES;
  return {
    soot: easeScene4(age, face, face + 5),
    hairFrazzled: easeScene4(age, hair, hair + 6),
    askew: age >= face + 2,
  };
}

export function scene4Sign(timeSec: number, timing: Scene4Timing) {
  const t = timeSec - Math.round(SCENE4_CUE.installments * FPS) / FPS;
  return t >= 0 && timeSec < timing.plea.endSec ? -9 * Math.exp(-7 * t) * Math.sin(29 * (t + 0.025)) : 0;
}

export function scene4StreetGain(t: number, timing: Scene4Timing) {
  const hush = easeScene4(t, timing.silence.startSec, timing.silence.startSec + 0.48);
  const recover = easeScene4(t, timing.call.startSec, timing.call.startSec + 0.37);
  const ending = easeScene4(t, timing.endCard.startSec - 0.24, timing.endCard.startSec + 0.12);
  return (1 - 0.96 * hush * (1 - recover)) * (1 - ending);
}

export function scene4ChuBay(frame: number, fps: number, timing: Scene4Timing): CastComponentProps | undefined {
  if (frame < timing.sigh.startFrame) return undefined;
  const t = frame / fps;
  const beforeWords = SCENE4_CUE.wearyLine - timing.sigh.startSec;
  const lift = easeScene4(t, timing.sigh.startSec, timing.sigh.startSec + beforeWords * 0.23);
  const settle = easeScene4(t, timing.sigh.startSec + beforeWords * 0.23, SCENE4_CUE.wearyLine + 0.02);
  const stopSec = timing.silence.startSec + 0.61;
  const u = clampScene4((t - timing.sigh.startSec) / (stopSec - timing.sigh.startSec));
  const speed = 1 - u;
  const phase = 6.6 * (t - timing.sigh.startSec) * (1 - u * 0.5);
  const fan = Math.sin(phase) * speed;
  return {
    emotion: 'tired_monday',
    eyeLookY: 0.44,
    eyeLookX: -0.08,
    squashYOffset: 0.027 * lift * (1 - settle),
    headPitchOffset: 2.5 * lift * (1 - settle),
    rightArmTarget: {
      x: -64 + 7 * fan, y: -24 + 5 * fan, elbowBend: -1,
      elbowPoint: { x: -72 + 2 * fan, y: 20 + 2.5 * fan },
    },
    rightHandGripMode: 'grip_palm',
    customSlots: { rightHand: <HandFan scale={0.78} rotationDeg={-12 + 5 * fan} /> },
  };
}

export function scene4Hung(
  frame: number, fps: number, timing: Scene4Timing, seated: CastComponentProps,
  spoken: CastComponentProps, frozen: boolean
): CastComponentProps | undefined {
  if (frame < timing.plea.startFrame) return undefined;
  const t = frame / fps;
  const shoutFrame = Math.round(SCENE4_CUE.call * fps);
  const prepStart = shoutFrame - 27;
  if (frame < prepStart) {
    const plea = frame < timing.plea.endFrame;
    const glance = plea ? easeScene4(frame, timing.plea.startFrame, timing.plea.startFrame + 9) : 1;
    return {
      ...seated,
      ...spoken,
      emotion: plea ? 'worried_soft' : 'neutral',
      eyeLookX: 0.63,
      eyeLookY: -0.59 * glance,
      headPitchOffset: -10 * glance,
      browAsymmetry: 3 * glance,
    };
  }

  const seat = buildCastState(hungDefinition, hungOutfits, seated);
  const seatedRoot = applySeatDrop(HUNG, seat.performance);
  const moveWeight = easeScene4(frame, prepStart + 7, shoutFrame + 5);
  const rise = easeScene4(frame, shoutFrame - 6, shoutFrame + 8);
  const weightLean = easeScene4(frame, prepStart + 3, shoutFrame - 4);
  const lean = mix(seat.performance.bodyLean, 17, weightLean);
  const y = mix(seatedRoot.y, HUNG_STAND.y, rise);
  const x = mix(HUNG.x, HUNG_STAND.x, moveWeight);
  const armsUp = easeScene4(t, SCENE4_CUE.call - 0.27, SCENE4_CUE.call + 0.025) *
    (1 - easeScene4(frame, timing.ride.startFrame - 5, timing.ride.startFrame + 8));
  const age = frame - timing.ride.startFrame;
  const { shoulders, face } = SCENE4_SMOKE_FRAMES;
  const recoil = easeScene4(age, shoulders, shoulders + 3) * (1 - easeScene4(age, shoulders + 4, shoulders + 16));
  const coughing = age >= face && age < face + 23 && !frozen;
  const cough = coughing ? Math.max(0, Math.sin((age - face) / fps * 14)) ** 2 * (1 - clampScene4((age - face) / 23)) : 0;
  const stunned = frame >= timing.reveal.startFrame;
  const props: CastComponentProps = {
    ...HUNG_STAND, x, y, outfit: seated.outfit,
    ...spoken,
    bodyLeanOffset: mix(lean - idle.bodyLean, HUNG_STAND.bodyLeanOffset, rise) - 6 * recoil + 3 * cough,
    squashYOffset: mix(seat.performance.squashY ?? 1, 1, rise) - 1 - 0.019 * cough,
    headTiltOffset: -1 - 6 * recoil,
    headPitchOffset: -10 * (1 - weightLean) - 4 * armsUp + 9 * cough,
    emotion: stunned ? 'speechless' : frame < timing.call.endFrame ? 'gritted_defiant' : 'neutral',
    eyeLookX: 0.71,
    blinkOverride: frozen ? 0 : Math.max(cough * 0.9, recoil * 0.85),
    ...(stunned ? { mouthParams: CLOSED_MOUTH, speechCoupling: undefined }
      : cough > 0.17 ? { mouthOverride: 'surprised_o' as const } : undefined),
  };
  const base = buildCastState(hungDefinition, hungOutfits, props);
  const transform = { x, y, scale: HUNG.scale };
  const adoptStanding = Math.max(rise, easeScene4(frame, prepStart, shoutFrame + 6));
  const armLeft = mixArm(seat.performance.leftArmTarget ?? restLeft, restLeft, adoptStanding);
  const armRight = mixArm(seat.performance.rightArmTarget ?? restRight, restRight, adoptStanding);
  const solveCup = (side: 'left' | 'right', dx: number, bend: number) => {
    const facePoint = base.worldSockets.faceCenter;
    return solveWorldArmTarget(base.appearance, base.performance, transform, side,
      { x: facePoint.x + dx, y: facePoint.y + 30 },
      naturalElbowBend(HUNG_STAND.view, side, bend), { palmInset: 8, antiChickenWing: false }
    );
  };
  const foot = (side: 'left' | 'right', offset: number) => {
    const p = easeScene4(frame, prepStart + offset, prepStart + offset + 14);
    const end = GROUND_FEET[side];
    const start = side === 'left' ? { x: STOOL.x - 28, y: STOOL.y - 3 } : { x: STOOL.x - 6, y: STOOL.y + 4 };
    return solveWorldLegTarget(base.appearance, base.performance, transform, side, {
      x: mix(start.x, end.x, p),
      y: mix(start.y, end.y, p) - 11 * Math.sin(Math.PI * p),
    }, { kneeBend: mix(0.73, 0.27, rise), soleOffsetY: 14 });
  };
  return {
    ...props,
    leftLegTarget: foot('left', 0),
    rightLegTarget: foot('right', 6),
    leftArmTarget: mixArm(armLeft, solveCup('left', 44, shoutPose.leftArmTarget?.elbowBend ?? 0.6), armsUp),
    rightArmTarget: mixArm(armRight, solveCup('right', -15, shoutPose.rightArmTarget?.elbowBend ?? 0.6), armsUp),
    leftHandGesture: armsUp > 0.42 ? shoutPose.leftHand : 'idle',
    handGesture: armsUp > 0.42 ? shoutPose.rightHand : 'idle',
  };
}
