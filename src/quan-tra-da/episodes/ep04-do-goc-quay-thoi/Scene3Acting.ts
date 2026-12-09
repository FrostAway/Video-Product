import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import {
  chuBayDefinition, chuBayOutfits, hungDefinition, hungOutfits,
  minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS } from '../../series.config';
import { TRA_DA_STALL_ANCHORS } from '../../sets/tra_da_stall/anchors';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';
import { EP04_CHU_BAY_COUNTER, EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST } from './poses';
import { EP04_BEATS, EP04_RESOLVED_SHOTS, SCENE3_CUES as cue } from './timeline';

type Point = { x: number; y: number };
type Side = 'left' | 'right';
type Pose = CastComponentProps & { x: number; y: number; scale: number; view: NonNullable<CastComponentProps['view']> };
type Speech = Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'>;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ease = (t: number, a: number, b: number) => {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const hold = (t: number, start: number, peak: number, release: number, end: number) =>
  ease(t, start, peak) * (1 - ease(t, release, end));
const beat = (index: number) => EP04_BEATS[index - 1];
const shot = (index: number) => EP04_RESOLVED_SHOTS[index - 1];

const minhRest = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST).worldSockets;
const hungRest = buildCastState(hungDefinition, hungOutfits, EP04_HUNG_REST).worldSockets;
const tuanRestCast = buildCastState(tuanDefinition, tuanOutfits, EP04_TUAN_REST);
const tuanRest = tuanRestCast.worldSockets;
const tuanRestArm = computeCharacterRig(tuanRestCast.appearance, tuanRestCast.performance).rightArm;
const tuanRestElbow = {
  x: tuanRestArm.control.x - tuanRestArm.start.x,
  y: tuanRestArm.control.y - tuanRestArm.start.y,
};
const chuBayRest = buildCastState(chuBayDefinition, chuBayOutfits, EP04_CHU_BAY_COUNTER).worldSockets;
const counterY = TRA_DA_STALL_ANCHORS.counter_top.y;
export const SCENE3_COUNTER_PROPS = {
  fan: { x: 731, y: counterY - 4 },
  ledger: { x: 820, y: counterY - 4 },
} as const;

function aim(definition: CharacterDefinition, outfits: Record<'default', OutfitSpec>, pose: Pose,
  side: Side, point: Point, wrist: number) {
  const wristProp = side === 'left' ? { leftWristRotationOverride: wrist } : { rightWristRotationOverride: wrist };
  const cast = buildCastState(definition, outfits, { ...pose, ...wristProp });
  const target = solveWorldArmTarget(cast.appearance, cast.performance, pose, side,
    point, naturalElbowBend(pose.view, side, 0.43), { palmInset: 0 });
  return side === 'left' ? { ...wristProp, leftArmTarget: target } : { ...wristProp, rightArmTarget: target };
}

function minhActing(t: number, speech: Speech): CastComponentProps {
  const recover = ease(t, shot(27).startFrame / FPS, cue.counter + 0.35);
  const point = hold(t, cue.counter - 0.06, cue.counter + 0.23, cue.year - 0.40, cue.year + 0.32);
  const year = hold(t, beat(19).startSec + 0.08, cue.answer + 0.06, beat(19).endSec - 0.10, beat(19).endSec + 0.25);
  const grand = hold(t, cue.history - 0.19, cue.history + 0.35, beat(23).endSec + 0.36, beat(24).startSec + 0.85);
  const emphasize = hold(t, cue.emphasize - 0.08, cue.emphasize + 0.14, cue.remember - 0.06, cue.remember + 0.15);
  const settle = hold(t, shot(41).startFrame / FPS, shot(41).startFrame / FPS + 0.16,
    shot(41).endFrame / FPS - 0.48, shot(41).endFrame / FPS + 0.1);
  const stunned = t >= shot(41).startFrame / FPS + 1 / FPS;
  const pose: Pose = {
    ...EP04_MINH_REST, ...speech,
    emotion: stunned ? 'speechless' : t >= beat(23).startSec ? 'cold_pro' : recover > 0.44 ? 'gritted_defiant' : 'worried_soft',
    eyeLookX: stunned ? -0.12 : mix(0.12, -0.58, recover) + 0.24 * grand,
    eyeLookY: -0.26 * grand,
    headPitchOffset: mix(3, -5, recover) - 3 * year - 8 * grand + 5 * emphasize + 4 * settle,
    headTiltOffset: mix(3, 0, recover) - 2 * settle,
    browAsymmetry: 3 * point + 3 * year + 2 * grand,
    bodyLeanOffset: -3 * grand + 3 * point,
    squashYOffset: -0.020 * grand + 0.010 * settle,
  };
  if (point > 0) {
    return { ...pose, ...aim(minhDefinition, minhOutfits, pose, 'right',
      between(minhRest.rightPalm, { x: 503, y: 1089 }, point), mix(minhRest.rightPalm.rotation, -116, point)),
    handGesture: point > 0.24 ? 'point' : 'idle' };
  }
  if (grand > 0) {
    return { ...pose, ...aim(minhDefinition, minhOutfits, pose, 'left',
      between(minhRest.leftPalm, { x: 585, y: 1101 }, grand), mix(minhRest.leftPalm.rotation, -82, grand)),
    leftHandGesture: 'open' };
  }
  return pose;
}

function hungActing(t: number): CastComponentProps {
  const reaction = t - shot(29).startFrame / FPS;
  const inquiry = hold(t, cue.ask - 0.26, cue.ask + 0.10, beat(18).endSec, beat(19).startSec + 0.20);
  const stare = ease(reaction, 0.19, 0.49);
  const turn = ease(reaction, 0.46, 0.79);
  const blinkAge = t - shot(32).startFrame / FPS;
  const smirk = ease(blinkAge, 0.6, 0.83);
  const sympathy = hold(t, cue.desperate - 0.08, cue.desperate + 0.17, cue.draw - 0.01, cue.oldYear - 0.17);
  const draw = hold(t, cue.draw - 0.08, cue.draw + 0.28, cue.draw + 0.37, cue.oldYear - 0.08);
  const emphasis = hold(t, cue.oldYear - 0.19, cue.oldYear + 0.23, cue.settle, beat(20).endSec + 0.41);
  const dismiss = hold(t, cue.stop - 0.13, cue.stop + 0.03, cue.stop + 0.21, cue.sarcasm + 0.22);
  const seed = hold(reaction, -0.25, -0.02, 0.21, 0.65);
  const chew = hold(reaction, -0.06, 0.045, 0.07, 0.18);
  const pose: Pose = {
    ...EP04_HUNG_REST,
    emotion: dismiss > 0.42 ? 'squint' : smirk > 0.38 ? 'smug' : turn > 0.23 ? 'suspicious' : 'neutral',
    eyeLookX: 0.14 + 0.49 * stare + 0.19 * emphasis,
    headTiltOffset: 3 * turn + 2 * inquiry - 5 * sympathy + 5 * dismiss,
    headPitchOffset: -3 * inquiry - 3 * emphasis + 4 * dismiss,
    browAsymmetry: 6 * turn + 6 * sympathy + 2 * smirk,
    blinkOverride: hold(blinkAge, 0.35, 0.47, 0.50, 0.61) || undefined,
    ...(chew > 0 ? { mouthParams: { open: 0.09 * chew, width: 0.40, press: 1 - 0.6 * chew,
      round: 0, teeth: 0, tongue: 0, tuck: 0 } } : {}),
  };
  if (seed > 0) {
    return { ...pose, ...aim(hungDefinition, hungOutfits, pose, 'right',
      between(hungRest.rightPalm, { x: hungRest.faceCenter.x + 24, y: hungRest.faceCenter.y + 40 }, seed), -20) };
  }
  const measure = Math.max(sympathy, draw);
  if (dismiss > 0 || measure > 0) {
    const target = dismiss > 0 ? { x: 292, y: 1205 } : { x: 274 + 22 * draw, y: 1260 - 12 * draw };
    const wrist = dismiss > 0 ? -59 : -15;
    return { ...pose, ...aim(hungDefinition, hungOutfits, pose, 'left',
      between(hungRest.leftPalm, target, Math.max(dismiss, measure * 0.8)), mix(hungRest.leftPalm.rotation, wrist, Math.max(dismiss, measure))),
    leftHandGesture: dismiss > 0.22 ? 'palm_push' : measure > 0.32 ? 'plea_open' : 'idle' };
  }
  return pose;
}

function tuanActing(t: number): CastComponentProps {
  const tease = hold(t, beat(21).startSec + 0.08, cue.tease + 0.10, cue.archaeology - 0.06, beat(21).endSec + 0.18);
  const eager = hold(t, beat(24).startSec + 0.05, cue.agree + 0.09, cue.agree + 0.22, cue.nostalgic + 0.38);
  const nostalgia = hold(t, cue.nostalgic - 0.12, cue.alex, shot(41).startFrame / FPS, shot(41).startFrame / FPS + 0.13);
  const shock = hold(t, shot(41).startFrame / FPS, shot(41).startFrame / FPS + 0.14,
    shot(41).endFrame / FPS - 0.45, shot(41).endFrame / FPS + 0.06);
  const stunned = t >= shot(41).startFrame / FPS + 1 / FPS;
  const agreementShot = t >= shot(38).startFrame / FPS && t < shot(40).startFrame / FPS;
  const pose: Pose = {
    ...EP04_TUAN_REST,
    // The tucked-knee preset can lift the far arm above the shirt.
    farArmOverFarLeg: agreementShot || (t >= shot(33).startFrame / FPS && t < shot(35).startFrame / FPS) ? false : undefined,
    emotion: stunned ? 'speechless' : nostalgia > 0.22 ? 'dreamy' : eager > 0.15 ? 'happy_bright' : 'smug',
    eyeLookX: -0.54 + 0.21 * nostalgia,
    eyeLookY: -0.54 * nostalgia,
    headTiltOffset: 2 * tease - 6 * nostalgia + 3 * shock,
    headPitchOffset: 5 * eager - 9 * nostalgia + 3 * shock,
    browAsymmetry: 5 * tease + 3 * eager,
    bodyLeanOffset: 5 - 4 * eager,
  };
  if (agreementShot && eager > 0) {
    // 211° is the same grip as -149°, reached along the short arc from the resting hand.
    const wrist = mix(tuanRest.rightPalm.rotation, 211, eager);
    const palm = between(tuanRest.rightPalm, { x: 710, y: 1235 - 60 * eager }, eager);
    const cast = buildCastState(tuanDefinition, tuanOutfits, { ...pose, rightWristRotationOverride: wrist });
    const target = solveWorldArmTarget(cast.appearance, cast.performance, pose, 'right', palm,
      naturalElbowBend(pose.view, 'right', 0.43), { palmInset: 0 });
    return { ...pose, rightWristRotationOverride: wrist,
      // Keep the elbow outside the torso and blend all the way back to its seated position.
      rightArmTarget: { ...target, elbowPoint: between(tuanRestElbow, { x: -22, y: 29 }, eager) },
      handGesture: eager > 0.26 ? 'open' : 'idle',
    };
  }
  if (tease <= 0) return pose;
  return { ...pose,
    ...aim(tuanDefinition, tuanOutfits, pose, 'right', between(tuanRest.rightPalm,
      { x: 710 - 12 * tease, y: 1235 }, tease), mix(tuanRest.rightPalm.rotation, -149, tease)),
    handGesture: tease > 0.26 ? 'idle' : 'idle' };
}

function counterActing(frame: number, t: number) {
  const age = (frame - shot(41).startFrame) / FPS;
  const setDown = ease(age, 1.28, 1.80);
  const release = ease(age, 1.81, 2.0);
  const fanRotation = mix(-12 + 7 * Math.sin(t * 3.7), -86, setDown);
  const cast: Pose = { ...EP04_CHU_BAY_COUNTER, eyeLookX: -0.2 * setDown, eyeLookY: 0.30 * setDown };
  if (setDown <= 0) return { cast, fanResting: false, fanRotation, fanFlatten: 1 };
  const rest = SCENE3_COUNTER_PROPS.fan;
  const palm = between(between(chuBayRest.rightPalm, rest, setDown), { x: rest.x + 13, y: rest.y + 8 }, release);
  return { cast: { ...cast, ...aim(chuBayDefinition, chuBayOutfits, cast, 'right', palm, -5),
    handGesture: age < 1.80 ? 'hold' as const : 'open' as const },
    fanResting: age >= 1.8, fanRotation, fanFlatten: mix(1, 0.26, setDown) };
}

export function scene3Performance(frame: number, speech: (speaker: 'minh') => Speech) {
  const t = frame / FPS;
  const nod = hold(t, cue.nod - 0.12, cue.nod + 0.11, cue.nod + 0.16, cue.nod + 0.33);
  return {
    minh: minhActing(t, speech('minh')), hung: hungActing(t), tuan: tuanActing(t),
    luc: { ...EP04_LUC_REST, emotion: 'sleepy_heavy' as const, eyeLookX: 0.15 + 0.33 * nod, headPitchOffset: 9 + 6 * nod },
    counter: counterActing(frame, t),
  };
}

export type Scene3Performance = ReturnType<typeof scene3Performance>;
