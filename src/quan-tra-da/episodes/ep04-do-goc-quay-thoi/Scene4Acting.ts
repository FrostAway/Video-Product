import { solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { computeLocomotionPose } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import { chuBayDefinition, chuBayOutfits, minhDefinition, minhOutfits } from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS } from '../../series.config';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';
import { EP04_CHU_BAY_COUNTER, EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST } from './poses';
import { SCENE3_COUNTER_PROPS } from './Scene3Acting';
import { noteGrip, PAYMENT_NOTE, type PaymentNotePose } from './Scene4Table';
import { EP04_PAYMENT } from './staging';
import {
  EP04_BEATS, EP04_RESOLVED_SHOTS, SCENE4_CUES as cue, SCENE4_NOTE_CONTACT,
} from './timeline';

type Side = 'left' | 'right';
type Point = { x: number; y: number };
type Pose = CastComponentProps & { x: number; y: number; scale: number; view: NonNullable<CastComponentProps['view']> };
type Speech = Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'>;
const beat = (number: number) => EP04_BEATS[number - 1];
const shot = (number: number) => EP04_RESOLVED_SHOTS[number - 1];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const point = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ease = (t: number, a: number, b: number) => {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const hold = (t: number, start: number, peak: number, release: number, end: number) =>
  ease(t, start, peak) * (1 - ease(t, release, end));
const sole = 14;
const counter = buildCastState(chuBayDefinition, chuBayOutfits, EP04_CHU_BAY_COUNTER);
const minhRest = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST);
const minhKneeHand = minhRest.worldSockets.leftPalm;

export const S42_FOOTFALLS = [6, 13] as const;
export const S41_LEDGER_PICKUP = 30;
export const S52_REVEAL = 11;
export const S52_TUAN_LAUGH = 15;

function targetArm(
  definition: CharacterDefinition, outfits: Record<'default', OutfitSpec>, pose: Pose,
  side: Side, target: Point, wrist: number, elbowPoint?: Point,
) {
  const wristOverride = side === 'left' ? { leftWristRotationOverride: wrist } : { rightWristRotationOverride: wrist };
  const cast = buildCastState(definition, outfits, { ...pose, ...wristOverride });
  const solved = solveWorldArmTarget(cast.appearance, cast.performance, pose, side,
    target, naturalElbowBend(pose.view, side, 0.44), { palmInset: 0 });
  const value = elbowPoint ? { ...solved, elbowPoint } : solved;
  return side === 'left' ? { ...wristOverride, leftArmTarget: value } : { ...wristOverride, rightArmTarget: value };
}

function chuBayFeet(pose: Pose, left: Point, right: Point, bend: number) {
  const { appearance, performance } = buildCastState(chuBayDefinition, chuBayOutfits, pose);
  const foot = (side: Side, goal: Point) =>
    solveWorldLegTarget(appearance, performance, pose, side, goal, { soleOffsetY: sole, kneeBend: bend });
  return { leftLegTarget: foot('left', left), rightLegTarget: foot('right', right) };
}

const counterFoot = (side: Side) => {
  const ankle = counter.worldSockets[side === 'left' ? 'leftAnkle' : 'rightAnkle'];
  return { x: ankle.x, y: ankle.y + sole * EP04_CHU_BAY_COUNTER.scale };
};

export function counterDeparture(frame: number) {
  const age = frame - shot(41).startFrame;
  const time = frame / FPS;
  const settingFan = ease(age, 14, 25);
  const release = ease(age, 25, 33);
  const reach = ease(age, 20, S41_LEDGER_PICKUP);
  const lifting = ease(age, S41_LEDGER_PICKUP, 45);
  const rise = ease(age, 34, 58);
  const base: Pose = {
    ...EP04_CHU_BAY_COUNTER,
    y: EP04_CHU_BAY_COUNTER.y - 40 * rise,
    bodyLeanOffset: 8 * Math.sin(Math.PI * rise) - 2 * rise,
    eyeLookX: 0.26 * reach, eyeLookY: 0.4 * reach - 0.41 * rise,
    headPitchOffset: 6 * reach - 7 * rise,
    handGesture: age < 25 ? 'hold' : 'open',
    leftHandGesture: reach > 0.7 ? 'hold' : 'open',
  };
  const fan = point(point(counter.worldSockets.rightPalm, SCENE3_COUNTER_PROPS.fan, settingFan),
    { x: 755, y: 928 }, release);
  const ledgerHold = { x: 807, y: base.y - 82 };
  const ledger = point(point(counter.worldSockets.leftPalm, SCENE3_COUNTER_PROPS.ledger, reach), ledgerHold, lifting);
  // As the ledger rises past shoulder height, keep the elbow down instead of switching IK branches.
  const ledgerElbow = point(EP04_CHU_BAY_COUNTER.leftArmTarget.elbowPoint, { x: 23, y: 38 }, reach);
  const pose: Pose = {
    ...base,
    ...(rise > 0 ? chuBayFeet(base, counterFoot('left'), counterFoot('right'), mix(0.70, 0.22, rise)) : {}),
    ...(settingFan > 0 ? targetArm(chuBayDefinition, chuBayOutfits, base, 'right', fan, -8) : {}),
    ...(reach > 0 ? targetArm(chuBayDefinition, chuBayOutfits, base, 'left', ledger, -57, ledgerElbow) : {}),
    leftHandGripMode: 'grip_back',
  };
  return {
    pose, fanResting: age >= 25, fanFlatten: mix(1, 0.26, settingFan),
    fanRotation: mix(-12 + 7 * Math.sin(time * 3.7), -86, settingFan),
    ledgerTaken: age >= S41_LEDGER_PICKUP, ledgerLift: lifting,
  };
}

function chuBayActing(frame: number): Pose {
  const t = frame / FPS;
  const arrivalAge = frame - shot(42).startFrame;
  const settle = ease(arrivalAge, 0, 15);
  const stepWeight = 1 - settle;
  const depthY = EP04_PAYMENT.groundY - 15.5 * stepWeight;
  const counterDepthY = EP04_PAYMENT.counterApproach[0].y;
  const scale = mix(EP04_CHU_BAY_COUNTER.scale, EP04_PAYMENT.standing.scale,
    (depthY - counterDepthY) / (EP04_PAYMENT.groundY - counterDepthY));
  const sizeRatio = scale / EP04_CHU_BAY_COUNTER.scale;
  const view = EP04_PAYMENT.standing.view;
  const { turnX, isBack } = resolveViewParameters(view);
  const step = computeLocomotionPose('walk', arrivalAge, FPS, turnX, isBack, counter.appearance.proportions, undefined, 0.25);
  const review = hold(t, cue.ledger - 0.15, cue.ledger + 0.24, cue.total - 0.20, cue.total + 0.18);
  const down = hold(t, cue.missing - 0.26, cue.missing + 0.08, beat(27).endSec - 0.42, beat(27).endSec + 0.19);
  const inspection = hold(frame, shot(46).startFrame, shot(46).startFrame + 15, shot(49).startFrame + 1, shot(49).startFrame + 36);
  const side = mix(-1, 1, ease(frame, shot(47).startFrame, shot(47).startFrame + 16)) * inspection;
  const puzzlement = hold(t, cue.angle - 0.10, cue.angle + 0.16, cue.certainty - 0.14, cue.certainty + 0.18);
  const photoshop = hold(t, cue.photoshop - 0.11, cue.photoshop + 0.12, cue.add - 0.17, cue.zero + 0.20);
  const one = hold(t, cue.zero - 0.15, cue.zero + 0.12, beat(30).endSec - 0.03, beat(30).endSec + 0.43);
  const pose: Pose = {
    ...EP04_PAYMENT.standing, scale, gesture: 'idle', seatDropOverride: 0,
    x: EP04_PAYMENT.standing.x + 14 * stepWeight + 4 * inspection + 5 * side,
    y: depthY - EP04_PAYMENT.groundToHip * scale
      + (19.5 * stepWeight + step.bounceY * stepWeight * 0.09 + 24 * inspection) * sizeRatio,
    emotion: inspection > 0.18 ? 'suspicious' : 'neutral',
    eyeLookX: -0.45 - 0.19 * inspection,
    eyeLookY: 0.39 + 0.32 * review + 0.44 * down + 0.51 * inspection,
    headPitchOffset: 14 + 12 * review + 18 * down + 25 * inspection,
    headTiltOffset: -5 * side + 5 * photoshop,
    bodyLeanOffset: -4 - 13 * inspection + 4 * side,
    browAsymmetry: 3 * puzzlement + 2 * photoshop,
    leftHandGripMode: 'grip_back',
    leftHandGesture: 'hold',
    handGesture: review > 0.29 || one > 0.33 ? 'point' : 'idle',
  };
  const grounded = (side: Side, start: number, end: number) => {
    const contact = EP04_PAYMENT.footTargets[side];
    const swing = ease(arrivalAge, start, end);
    return { x: contact.x + (side === 'right' ? 18 : 22) * (1 - swing),
      y: contact.y - (side === 'right' ? 10 : 21) * (1 - swing) - 6 * Math.sin(swing * Math.PI) };
  };
  // Keep the notebook in the clear lane between the two seated silhouettes as the grip rises.
  const ledger = { x: pose.x - (47 + 17 * review), y: pose.y - (16 + 31 * review) * sizeRatio };
  const task = Math.max(review, one);
  const gesture = point({ x: pose.x + 16 * sizeRatio, y: pose.y - 4 * sizeRatio },
    review > one ? { x: ledger.x + 12, y: ledger.y - 10 } : { x: pose.x - 22 * sizeRatio, y: pose.y - 60 * sizeRatio }, task);
  return {
    ...pose,
    ...chuBayFeet(pose, grounded('left', 6, S42_FOOTFALLS[1]), grounded('right', 0, S42_FOOTFALLS[0]), 0.28),
    ...targetArm(chuBayDefinition, chuBayOutfits, pose, 'left', ledger, -12),
    ...targetArm(chuBayDefinition, chuBayOutfits, pose, 'right', gesture, mix(15, -60, task)),
  };
}

function minhActing(frame: number, t: number, speech: Speech) {
  const age = frame - shot(43).startFrame;
  const reachPocket = ease(t, beat(26).endSec - 0.66, beat(26).endSec - 0.42);
  const draw = ease(t, beat(26).endSec - 0.42, beat(26).endSec - 0.035);
  const sending = ease(age, 0, SCENE4_NOTE_CONTACT);
  const releasing = ease(age, SCENE4_NOTE_CONTACT + 3, 34);
  const collect = hold(t, cue.address - 0.12, cue.address + 0.16, beat(26).endSec - 0.7, beat(26).endSec - 0.36);
  const ask = hold(t, cue.hesitant - 0.14, cue.hesitant + 0.26, cue.anotherAngle, beat(28).endSec + 0.24);
  const suggest = hold(t, cue.suggest - 0.19, cue.suggest + 0.19, cue.anotherAngle - 0.11, beat(28).endSec + 0.16);
  const shame = hold(frame, shot(50).startFrame, shot(50).startFrame + 10, shot(52).startFrame, shot(52).startFrame + 8);
  const stun = frame >= shot(52).startFrame;
  const cast: Pose = {
    ...EP04_MINH_REST, ...speech,
    emotion: stun ? 'speechless' : ask > 0.58 && suggest > 0.25 ? 'soft_smile' : 'worried_soft',
    eyeLookX: stun ? 0.12 : 0.38 + 0.28 * collect - 0.50 * suggest + 0.17 * shame,
    eyeLookY: -0.30 * collect - 0.21 * ask + 0.35 * suggest + 0.12 * shame,
    headPitchOffset: -4 * collect + 5 * ask + 5 * shame,
    headTiltOffset: 3 * ask - 3 * shame,
    bodyLeanOffset: -2 * ask + 2 * suggest,
    showSweatDrop: shame > 0.61,
  };
  let note: PaymentNotePose | undefined = age >= SCENE4_NOTE_CONTACT ? PAYMENT_NOTE : undefined;
  const picking = reachPocket > 0 && age < 34;
  const pocket = { x: EP04_MINH_REST.x + 38, y: EP04_MINH_REST.y + 114 };
  if (picking) {
    const withdrawn = point(pocket, { x: 614, y: 1176 }, draw);
    const grip = noteGrip(PAYMENT_NOTE);
    const contact = { x: PAYMENT_NOTE.x + grip.x, y: PAYMENT_NOTE.y + grip.y };
    const palm = point(point(point(minhKneeHand, withdrawn, reachPocket), contact, sending), minhKneeHand, releasing);
    const wrist = mix(mix(-45, 1, sending), minhKneeHand.rotation, releasing);
    const pose: Pose = { ...cast, ...targetArm(minhDefinition, minhOutfits, cast, 'left', palm, wrist),
      leftHandGesture: 'idle' };
    if (draw > 0.2 && !note) {
      const actual = buildCastState(minhDefinition, minhOutfits, pose).worldSockets.leftPalm;
      const plane = { ...PAYMENT_NOTE, rotation: mix(-21, PAYMENT_NOTE.rotation, sending),
        yaw: mix(-16, PAYMENT_NOTE.yaw, sending), pitch: mix(14, PAYMENT_NOTE.pitch, sending) };
      const offset = noteGrip(plane);
      note = { ...plane, x: actual.x - offset.x, y: actual.y - offset.y };
    }
    return { pose, note, overTable: draw > 0.55 };
  }
  if (suggest > 0) {
    return { pose: { ...cast,
      ...targetArm(minhDefinition, minhOutfits, cast, 'left', point(minhKneeHand, { x: 613, y: 1174 }, suggest), -20),
      leftHandGesture: 'plea_open' as const }, note, overTable: false };
  }
  return { pose: cast, note, overTable: false };
}

export function scene4Performance(frame: number, speech: (speaker: 'minh') => Speech) {
  const t = frame / FPS;
  const minh = minhActing(frame, t, speech('minh'));
  const laughAt = (shot(52).startFrame + S52_REVEAL) / FPS;
  const laughFade = shot(53).startFrame / FPS;
  const hungLaugh = hold(t, laughAt, laughAt + 0.18, laughFade - 0.12, laughFade + 0.43);
  const tuanLaugh = hold(t, laughAt + 0.08, laughAt + 0.27, laughFade + 0.06, laughFade + 0.56);
  const nod = hold(t, cue.agree - 0.12, cue.agree + 0.10, cue.agree + 0.15, cue.agree + 0.34);
  const amused = frame >= shot(52).startFrame + S52_REVEAL;
  const laugh = (intensity: number, phase: number, scale: number, restLean: number) => {
    if (intensity <= 0.10) return { emotion: amused ? 'smug' as const : 'neutral' as const };
    const pulse = Math.sin((t - laughAt) * 2 * Math.PI * (4 + phase)) * intensity;
    return { emotion: 'laugh' as const, headTiltOffset: -5 * intensity * scale, headPitchOffset: -7 * intensity - 2 * pulse,
      bodyLeanOffset: restLean + 1.5 * scale * pulse,
      mouthParams: { open: 0.31 + 0.18 * pulse, width: 0.66, press: 0.05, round: 0.08, teeth: 0.30, tongue: 0, tuck: 0 } };
  };
  return {
    chuBay: chuBayActing(frame), minh,
    hung: { ...EP04_HUNG_REST, ...laugh(hungLaugh, 0.4, 0.72, 0), eyeLookX: 0.52 },
    tuan: { ...EP04_TUAN_REST, ...laugh(tuanLaugh, 0, 1.1, EP04_TUAN_REST.bodyLeanOffset), eyeLookX: -0.56 },
    luc: { ...EP04_LUC_REST, emotion: 'sleepy_heavy' as const, headPitchOffset: 9 + 6 * nod, eyeLookX: 0.37 + 0.13 * nod },
  };
}

export type Scene4Performance = ReturnType<typeof scene4Performance>;
export type CounterDeparture = ReturnType<typeof counterDeparture>;
