import React from 'react';
import { solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { computeLocomotionPose } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { khaiDefinition, khaiOutfits } from '../../characters/khai';
import { lucDefinition, lucOutfits } from '../../characters/luc';
import { WIDTH } from '../../series.config';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { FourFingers } from './Scene1';
import { buildLucEp03Outfit } from './outfits';
import { LucDrapedShirt } from './props/LucDrapedShirt';
import { PaperworkPage } from '../../shared/props/PaperworkPage';
import { NecklaceSparkle, Scene2Briefcase } from './props/Scene2Paperwork';
import { LUC_POOF_LEAD_FRAMES, SCENE2_CUE, type Scene2Timing } from './scene2Timing';
import { EP03_STAGING } from './staging';

type Point = { x: number; y: number };
type PropPose = Point & { angle: number; scale: number };
type Arm = NonNullable<CastComponentProps['leftArmTarget']>;
type Leg = NonNullable<CastComponentProps['leftLegTarget']>;

const KHAI = EP03_STAGING.characters.khai;
const LUC = EP03_STAGING.characters.luc;
const KHAI_STANDING = { ...KHAI, gesture: 'idle', seatDropOverride: 0 } as const;
const KHAI_ENTRY_X = WIDTH + 120;
const GROUND_Y = 1310;
const KHAI_HOLD: Arm = { x: 15, y: 93, elbowBend: -0.7, elbowPoint: { x: 25, y: 51 } };
const KHAI_BRACE: Arm = { x: 13, y: 84, elbowBend: -0.7, elbowPoint: { x: 29, y: 49 } };
const KHAI_PAT: Arm = { x: -9, y: 66, elbowBend: -0.7, elbowPoint: { x: 31, y: 48 } };
const KHAI_COUNT: Arm = { x: -49, y: -59, elbowBend: -0.68 };
const KHAI_WAVE_BASE: Arm = { x: -43, y: 45, elbowBend: -0.62 };
const KHAI_WAVE: Arm = { x: -61, y: 33, elbowBend: -0.48 };
const KHAI_REST: Arm = { x: -53, y: 91, elbowBend: -0.72 };
const KHAI_IMPACT_LEAN = -29;
const KHAI_IMPACT_POSITION = { x: KHAI.x - 40, y: KHAI.y + 15 };
const TEA_GLASS = EP03_STAGING.khaiGlassOnTable;
const GLASS_SCALE = TEA_GLASS.scale * 0.9;
const GLASS_HEIGHT = 42 * GLASS_SCALE;
const OPEN_HAND_TIP = 30.5;
const LUC_SEATED = {
  ...LUC, gesture: 'sit_low_stool', emotion: 'sleepy_heavy',
  leftArmTarget: { x: 24, y: 92, elbowBend: -0.35 },
  rightArmTarget: { x: -24, y: 92, elbowBend: 0.35 },
} as const;

const clamp = (p: number) => Math.max(0, Math.min(1, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
function ease(t: number, start: number, end: number) {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
}

function pulse(t: number, start: number, peak: number, end: number) {
  return ease(t, start, peak) * (1 - ease(t, peak, end));
}

function lerpArm(a: Arm, b: Arm, p: number): Arm {
  const elbowPoint = a.elbowPoint && b.elbowPoint
    ? { x: mix(a.elbowPoint.x, b.elbowPoint.x, p), y: mix(a.elbowPoint.y, b.elbowPoint.y, p) }
    : undefined;
  return {
    x: mix(a.x, b.x, p), y: mix(a.y, b.y, p),
    elbowBend: mix(a.elbowBend ?? 0, b.elbowBend ?? 0, p), elbowPoint,
  };
}

function lerpLeg(a: Leg, b: Leg, p: number): Leg {
  return {
    x: mix(a.x, b.x, p), y: mix(a.y, b.y, p),
    kneeBend: mix(a.kneeBend ?? 0, b.kneeBend ?? 0, p),
    ankleAngle: mix(a.ankleAngle ?? 0, b.ankleAngle ?? 0, p),
  };
}

function rotated(p: Point, angle: number): Point {
  const rad = angle * Math.PI / 180;
  return { x: p.x * Math.cos(rad) - p.y * Math.sin(rad), y: p.x * Math.sin(rad) + p.y * Math.cos(rad) };
}

const KHAI_STAND_CAST = buildCastState(khaiDefinition, khaiOutfits, KHAI_STANDING);
const KHAI_SOLE_OFFSET = 14;
const KHAI_OUTFIT_ASKEW = { ...khaiOutfits.default, glassesPosition: 'askew' } as const;
const standFoot = (side: 'left' | 'right') => {
  const ankle = KHAI_STAND_CAST.worldSockets[side === 'left' ? 'leftAnkle' : 'rightAnkle'];
  return { x: ankle.x, y: ankle.y + KHAI_SOLE_OFFSET * KHAI.scale };
};

function plantedKhaiLegs(
  props: CastComponentProps & { x: number; y: number; scale: number },
  kneeBend: number,
  footTarget = standFoot,
) {
  const cast = buildCastState(khaiDefinition, khaiOutfits, props);
  const leg = (side: 'left' | 'right') => solveWorldLegTarget(
    cast.appearance, cast.performance, props, side, footTarget(side),
    { soleOffsetY: KHAI_SOLE_OFFSET, kneeBend }
  );
  return { leftLegTarget: leg('left'), rightLegTarget: leg('right') };
}

export const TEA_RIM_CONTACT = { x: TEA_GLASS.x + 16 * GLASS_SCALE, y: TEA_GLASS.y - GLASS_HEIGHT };

function rightArmAngles(arm: Arm) {
  const joint = arm.elbowPoint!;
  return {
    shoulder: Math.atan2(joint.y, joint.x),
    forearm: Math.atan2(arm.y - joint.y, arm.x - joint.x),
  };
}

const restingRig = computeCharacterRig(KHAI_STAND_CAST.appearance, {
  ...KHAI_STAND_CAST.performance, rightArmTarget: KHAI_REST,
});
const rightShoulder = restingRig.rightShoulder;
const restElbow = restingRig.rightArm.control;
const restAngles = rightArmAngles({
  ...KHAI_REST, elbowPoint: { x: restElbow.x - rightShoulder.x, y: restElbow.y - rightShoulder.y },
});
const ARM_SEGMENT = KHAI_STAND_CAST.appearance.proportions.armLength * 0.93 * 0.5;

function teaImpactAngles() {
  const c = buildCastState(khaiDefinition, khaiOutfits, { ...KHAI_STANDING, bodyLeanOffset: KHAI_IMPACT_LEAN });
  const shoulder = computeCharacterRig(c.appearance, c.performance).rightShoulder;
  // Solve shoulder -> elbow -> fingertip. After locating the elbow, the wrist
  // is one forearm length along the distal segment, with the open hand in line.
  const x = (TEA_RIM_CONTACT.x - KHAI_IMPACT_POSITION.x) / KHAI.scale - shoulder.x;
  const y = (TEA_RIM_CONTACT.y - KHAI_IMPACT_POSITION.y) / KHAI.scale - shoulder.y;
  const distance = Math.hypot(x, y);
  const distal = ARM_SEGMENT + OPEN_HAND_TIP;
  if (distance >= ARM_SEGMENT + distal || distance <= OPEN_HAND_TIP) return undefined;
  const along = (ARM_SEGMENT ** 2 - distal ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(ARM_SEGMENT ** 2 - along ** 2);
  const elbow = { x: (x * along + y * height) / distance, y: (y * along - x * height) / distance };
  return { shoulder: Math.atan2(elbow.y, elbow.x), forearm: Math.atan2(y - elbow.y, x - elbow.x) };
}

const impactAngles = teaImpactAngles();
export const HAS_TEA_CONTACT = impactAngles !== undefined;

function sweepRightArm(amount: number): Arm {
  if (!impactAngles) return KHAI_REST;
  const shoulder = mix(restAngles.shoulder, impactAngles.shoulder, amount);
  const forearm = mix(restAngles.forearm, impactAngles.forearm, amount);
  const elbowPoint = { x: ARM_SEGMENT * Math.cos(shoulder), y: ARM_SEGMENT * Math.sin(shoulder) };
  return {
    elbowPoint,
    elbowBend: 0,
    x: elbowPoint.x + ARM_SEGMENT * Math.cos(forearm),
    y: elbowPoint.y + ARM_SEGMENT * Math.sin(forearm),
  };
}

function khaiEntering(frame: number, timing: Scene2Timing): CastComponentProps {
  const { entrance, poof, boast } = timing;
  const age = frame - entrance.startFrame;
  const settleFrame = entrance.durationFrames - 2;
  const brakeFrame = 31;
  const brakeLength = settleFrame - brakeFrame;
  const walkX = (at: number) => {
    const braking = clamp((at - brakeFrame) / brakeLength);
    const traveled = Math.min(at, brakeFrame) + brakeLength * (braking - braking * braking / 2);
    return mix(KHAI_ENTRY_X, KHAI.x, traveled / (brakeFrame + brakeLength / 2));
  };
  const walkWeight = 1 - ease(age, 35, settleFrame);
  const ready = ease(frame, poof.startFrame + 1, boast.startFrame - 1);
  const leftFirst = ease(age, 0, 8), rightFirst = ease(age, 8, 17);
  const leftSecond = ease(age, 17, 26), rightLast = ease(age, 26, 35);
  const leftLast = ease(age, 35, settleFrame);
  const foot = (side: 'left' | 'right') => {
    const ground = standFoot(side);
    // The floor position stays fixed between each foot's swing intervals.
    if (side === 'right') {
      return {
        x: mix(mix(walkX(4) - 8, walkX(21) - 8, rightFirst), ground.x, rightLast),
        y: ground.y - 15 * Math.sin(Math.PI * rightFirst) - 13 * Math.sin(Math.PI * rightLast),
      };
    }
    return {
      x: mix(mix(mix(KHAI_ENTRY_X + 42, walkX(12) + 10, leftFirst), walkX(30) + 12, leftSecond), ground.x, leftLast),
      y: ground.y - 14 * Math.sin(Math.PI * leftFirst) - 15 * Math.sin(Math.PI * leftSecond) - 8 * Math.sin(Math.PI * leftLast),
    };
  };
  const armSwing = (2 * (leftFirst - rightFirst + leftSecond - rightLast + leftLast) - 1) * walkWeight;
  const props = {
    ...KHAI_STANDING,
    x: walkX(age),
    y: KHAI.y + walkWeight * (14 + 3 * Math.cos(age * Math.PI / 4.5)),
    emotion: 'smug',
    eyeLookX: mix(-0.37, -0.18, ready),
    bodyLeanOffset: -3 * walkWeight + 4 * ready,
  } satisfies CastComponentProps;
  const legs = age < settleFrame
    ? plantedKhaiLegs(props, 0.24, foot)
    : { leftLegTarget: KHAI_STAND_CAST.performance.leftLegTarget, rightLegTarget: KHAI_STAND_CAST.performance.rightLegTarget };
  return {
    ...props,
    ...legs,
    leftArmTarget: KHAI_HOLD,
    leftHandGesture: 'hold',
    rightArmTarget: lerpArm({ x: -22 - 21 * armSwing, y: 106 - 8 * armSwing, elbowBend: -0.35 }, KHAI_COUNT, ready),
    customSlots: {
      rightHand: ready > 0.6 ? <FourFingers skin={khaiDefinition.baseAppearance.colors.skin} /> : undefined,
    },
  };
}

function braceAmount(time: number) {
  return ease(time, SCENE2_CUE.lumpSum - 0.45, SCENE2_CUE.lumpSum - 0.17);
}

function standingKhai(frame: number, time: number, timing: Scene2Timing): CastComponentProps {
  const { startle, release, counter, hitGlass } = timing;
  if (frame < startle.startFrame) {
    const lowerCount = ease(time, SCENE2_CUE.fourPoints + 0.45, SCENE2_CUE.fourPoints + 0.86);
    const raiseWave = pulse(time, SCENE2_CUE.money - 0.37, SCENE2_CUE.money + 0.23, SCENE2_CUE.money + 1);
    const wave = pulse(time, SCENE2_CUE.money - 0.16, SCENE2_CUE.money + 0.23, SCENE2_CUE.money + 0.77);
    const brace = braceAmount(time);
    const pat = pulse(time, SCENE2_CUE.lumpSum - 0.15, SCENE2_CUE.sparkle, SCENE2_CUE.sparkle + 0.18);
    const hand = lerpArm(lerpArm(KHAI_HOLD, KHAI_BRACE, brace), KHAI_PAT, pat);
    const listening = frame >= counter.startFrame;
    const sparkle = pulse(time, SCENE2_CUE.sparkle - 0.035, SCENE2_CUE.sparkle + 0.06, SCENE2_CUE.sparkle + 0.22);
    return {
      ...KHAI_STANDING, emotion: 'smug', eyeLookX: listening ? -0.52 : -0.18,
      bodyLeanOffset: 4 - 3 * wave, headTiltOffset: listening ? 0 : 2 * wave,
      leftArmTarget: hand, leftHandGesture: pat > 0.25 ? 'open' : 'hold',
      rightArmTarget: lerpArm(
        lerpArm(KHAI_COUNT, KHAI_REST, lowerCount), lerpArm(KHAI_WAVE_BASE, KHAI_WAVE, wave), raiseWave
      ),
      handGesture: wave > 0.12 ? 'open' : 'idle',
      rightWristRotationOverride: wave > 0.12 ? -16 + 14 * wave : undefined,
      customSlots: {
        rightHand: lowerCount < 0.52 ? <FourFingers skin={khaiDefinition.baseAppearance.colors.skin} /> : undefined,
        torsoFront: sparkle > 0 ? <NecklaceSparkle strength={sparkle} /> : undefined,
      },
    };
  }

  const jerk = pulse(frame, startle.startFrame, release - 2, hitGlass + 1);
  const sweep = ease(frame, startle.startFrame + 1, hitGlass);
  const letGo = ease(frame, release - 2, release + 1);
  const glassesAskew = frame >= release - 2;
  const props = {
    ...KHAI_STANDING,
    x: mix(KHAI.x, KHAI_IMPACT_POSITION.x, sweep),
    y: mix(KHAI.y, KHAI_IMPACT_POSITION.y, sweep),
    outfit: glassesAskew ? KHAI_OUTFIT_ASKEW : undefined,
    emotion: 'surprised',
    mouthOverride: 'surprised_o',
    squashYOffset: 0.062 * jerk * (1 - sweep),
    bodyLeanOffset: mix(4, KHAI_IMPACT_LEAN, sweep) + 6 * jerk * (1 - sweep),
    headTiltOffset: 7 * jerk - 8 * sweep - 2 * letGo,
    eyeLookX: -0.48,
    leftArmTarget: lerpArm(KHAI_BRACE, { x: 33, y: 84, elbowBend: -0.62, elbowPoint: { x: 34, y: 49 } }, letGo),
    leftHandGesture: letGo > 0.1 ? 'open' : 'hold',
    rightArmTarget: sweepRightArm(sweep),
    handGesture: sweep > 0.1 ? 'open' : 'idle',
  } satisfies CastComponentProps;
  return { ...props, ...plantedKhaiLegs(props, 0.24) };
}

function fleeingKhai(frame: number, fps: number, timing: Scene2Timing): CastComponentProps {
  const { turnAway, run, startle } = timing;
  const pivot = ease(frame, turnAway - 1, run);
  const pushOff = ease(frame, run, run + 2);
  const runProgress = clamp((frame - run) / (startle.endFrame - 1 - run));
  const distance = 285 * runProgress ** 1.18;
  const view = frame < run ? 'front' : 'three_quarter_right';
  const { turnX, isBack } = resolveViewParameters(view);
  const { pose, bounceY } = computeLocomotionPose(
    'run', frame - run, fps, turnX, isBack, KHAI_STAND_CAST.appearance.proportions,
    undefined, 0.25, distance / KHAI.scale
  );
  const props = {
    ...KHAI_STANDING,
    view,
    x: mix(KHAI_IMPACT_POSITION.x, KHAI.x, pivot) + distance,
    y: mix(KHAI_IMPACT_POSITION.y, KHAI.y + 11, pivot) + bounceY * pushOff * 0.5,
    outfit: KHAI_OUTFIT_ASKEW,
    emotion: 'surprised',
    mouthOverride: 'surprised_o',
    bodyLeanOffset: mix(KHAI_IMPACT_LEAN, 17, pivot),
    eyeLookX: mix(-0.48, 0.82, pivot),
    handGesture: 'open',
    leftHandGesture: 'open',
  } satisfies CastComponentProps;
  const feet = pushOff < 1 ? plantedKhaiLegs(props, 0.28) : undefined;
  if (frame < run) return { ...props, ...feet };
  const blendRunLeg = (key: 'leftLegTarget' | 'rightLegTarget') =>
    feet ? lerpLeg(feet[key], pose[key]!, pushOff) : pose[key];
  return {
    ...props,
    leftArmTarget: pose.leftArmTarget, rightArmTarget: pose.rightArmTarget,
    leftLegTarget: blendRunLeg('leftLegTarget'), rightLegTarget: blendRunLeg('rightLegTarget'),
  };
}

function khaiWithTorso(props: CastComponentProps, brace: number) {
  const c = buildCastState(khaiDefinition, khaiOutfits, props);
  const rig = computeCharacterRig(c.appearance, c.performance);
  const root = { x: props.x!, y: props.y! };
  const angle = c.performance.bodyLean;
  const scale = KHAI.scale;
  const fromShoulder = rotated({ x: 7, y: 70 }, angle);
  const gripToCenter = rotated({ x: -3, y: -22 }, angle - 8);
  const palm = c.worldSockets.leftPalm;
  const casePose: PropPose = {
    x: mix(palm.x + gripToCenter.x * scale, root.x + (rig.leftShoulder.x + fromShoulder.x) * scale, brace),
    y: mix(palm.y + gripToCenter.y * scale, root.y + (rig.leftShoulder.y + fromShoulder.y) * scale, brace),
    angle: angle - 8,
    scale: 0.95 * scale,
  };
  const torso = { x: root.x + rig.chest.x * scale, y: root.y + rig.chest.y * scale, angle, scale };
  return { casePose, torso };
}

export function scene2Khai(frame: number, fps: number, timing: Scene2Timing): CastComponentProps | undefined {
  if (frame < timing.entrance.startFrame || frame >= timing.startle.endFrame) return undefined;
  const props = frame >= timing.turnAway ? fleeingKhai(frame, fps, timing)
    : frame < timing.boast.startFrame ? khaiEntering(frame, timing)
      : standingKhai(frame, frame / fps, timing);
  if (frame >= timing.release) return props;

  const { casePose, torso } = khaiWithTorso(props, braceAmount(frame / fps));
  const offset = rotated({ x: (casePose.x - torso.x) / torso.scale, y: (casePose.y - torso.y) / torso.scale }, -torso.angle);
  return {
    ...props,
    customSlots: {
      ...props.customSlots,
      torsoFront: (
        <>
          {props.customSlots?.torsoFront}
          <g data-prop="ep03-khai-case-supported" transform={`translate(${offset.x} ${offset.y}) rotate(-8) scale(0.95)`}>
            <Scene2Briefcase open={0} />
          </g>
        </>
      ),
    },
  };
}

export function scene2Hung(frame: number, fps: number, timing: Scene2Timing): CastComponentProps | undefined {
  if (frame < timing.entrance.startFrame || frame >= timing.paper.endFrame) return undefined;
  const time = frame / fps;
  const talking = frame >= timing.counter.startFrame && frame < timing.startle.startFrame;
  const knowing = ease(time, SCENE2_CUE.repeatLumpSum - 0.08, SCENE2_CUE.repeatLumpSum + 0.25);
  const question = ease(time, SCENE2_CUE.books - 0.12, SCENE2_CUE.books + 0.3);
  const notice = ease(frame, timing.entrance.startFrame, timing.boast.startFrame);
  return {
    emotion: talking ? 'smug' : 'neutral',
    rightArmTarget: { x: 17, y: 74, elbowBend: 0.65 },
    leftArmTarget: { x: 30, y: 74, elbowBend: 0.55 },
    headTiltOffset: 3 * notice + (talking ? 2.5 * knowing : 0),
    headPitchOffset: talking ? 4 * question - 2 : 0,
    browAsymmetry: talking ? 2.5 + 4.5 * knowing + 2 * question : undefined,
    eyeLookX: 0.66 * notice,
    eyeLookY: talking ? -0.16 : undefined,
  };
}

export function scene2Luc(frame: number, timing: Scene2Timing): CastComponentProps | undefined {
  if (frame < timing.poof.startFrame) return undefined;
  const puffFrame = frame - timing.poof.startFrame - LUC_POOF_LEAD_FRAMES;
  const poof = puffFrame >= 0 && puffFrame < 6 ? (puffFrame + 1) / 7 : 0;
  const shirtOff = puffFrame >= 2;
  const glance = pulse(frame, timing.poof.startFrame - 1, timing.poof.startFrame + 1, timing.poof.startFrame + 5);
  const smile = shirtOff && frame < timing.boast.startFrame + 14;
  const nod = pulse(frame, timing.hitFace + 1, timing.hitFace + 5, timing.paper.endFrame);
  return {
    ...LUC_SEATED,
    outfit: buildLucEp03Outfit(shirtOff ? 'off' : 'on', poof),
    emotion: frame >= timing.hitFace ? 'speechless' : 'sleepy_heavy',
    mouthOverride: smile ? 'smile' : undefined,
    eyeLookX: glance * 0.78,
    headTiltOffset: 3 * glance,
    headPitchOffset: 8 * nod,
    bodyLeanOffset: -2 * glance,
    customSlots: shirtOff ? { torsoFront: <LucDrapedShirt x={0} y={134} scale={0.86} /> } : undefined,
  };
}

export function droppedCasePose(frame: number, fps: number, timing: Scene2Timing) {
  const releasePose = khaiWithTorso(standingKhai(timing.release, timing.release / fps, timing), 1).casePose;
  const fall = clamp((frame - timing.release) / (timing.paper.startFrame + 3 - timing.release));
  const open = ease(frame, timing.open - 1, timing.eject + 2);
  return {
    ...releasePose,
    x: releasePose.x + 18 * fall,
    y: mix(releasePose.y, GROUND_Y - 32, fall * fall),
    angle: mix(releasePose.angle, 28, ease(fall, 0, 1)),
    open,
  };
}

function rotateAndPlace(p: PropPose) {
  return `translate(${p.x} ${p.y}) rotate(${p.angle}) scale(${p.scale})`;
}

export const Scene2DroppedCase: React.FC<{ frame: number; fps: number; timing: Scene2Timing }> = ({ frame, fps, timing }) => {
  if (frame < timing.release) return null;
  const pose = droppedCasePose(frame, fps, timing);
  return <g data-prop="ep03-khai-case-released" transform={rotateAndPlace(pose)}><Scene2Briefcase open={pose.open} /></g>;
};

const GLASS_PIVOT_LEFT = 12 * GLASS_SCALE;

export const Scene2TeaGlass: React.FC<{ frame: number; timing: Scene2Timing }> = ({ frame, timing }) => {
  const impact = timing.hitGlass;
  const tip = HAS_TEA_CONTACT ? ease(frame, impact, timing.paper.startFrame + 2) : 0;
  if (tip === 0) return <TeaGlass {...TEA_GLASS} />;

  const spillStart = impact + 2;
  const settledAt = timing.paper.startFrame + 10;
  const spill = ease(frame, spillStart, settledAt);
  const rotation = -76 * tip;
  const pivot = { x: TEA_GLASS.x - GLASS_PIVOT_LEFT, y: TEA_GLASS.y };
  const launchAngle = -76 * ease(spillStart, impact, timing.paper.startFrame + 2);
  const mouth = rotated({ x: GLASS_PIVOT_LEFT - 7, y: -GLASS_HEIGHT + 5 }, launchAngle);
  const ice = [
    { x: -56, y: 12, turn: -61, arc: 13 },
    { x: -79, y: 22, turn: 38, arc: 16 },
    { x: -39, y: 33, turn: -23, arc: 11 },
    { x: -90, y: 35, turn: 69, arc: 19 },
  ];
  return (
    <g data-prop="ep03-khai-tea-spill">
      {spill > 0 && (
        <ellipse cx={pivot.x - 37} cy={pivot.y + 17} rx={40 * spill} ry={10 * spill}
          opacity={0.78} fill="#C98A2B" />
      )}
      <g transform={`translate(${pivot.x} ${pivot.y}) rotate(${rotation})`}>
        <TeaGlass x={GLASS_PIVOT_LEFT} y={0} scale={TEA_GLASS.scale} fill={TEA_GLASS.fill * (1 - spill)} />
      </g>
      {frame >= spillStart && ice.map(({ x, y, turn, arc }, index) => {
        const travel = clamp((frame - spillStart) / (settledAt - spillStart + index));
        const positionX = pivot.x + mix(mouth.x, x, travel);
        const positionY = pivot.y + mix(mouth.y, y, travel) - arc * Math.sin(Math.PI * travel);
        return (
          <rect key={index} data-ice={index} x={-4} y={-3.5} width={8} height={7} rx={1.4}
            fill="#EAF6FB" stroke="#6589A0" strokeWidth={1.2}
            transform={`translate(${positionX} ${positionY}) rotate(${turn * travel})`} />
        );
      })}
    </g>
  );
};

function lucFaceAt(frame: number, timing: Scene2Timing) {
  return buildCastState(lucDefinition, lucOutfits, scene2Luc(frame, timing) ?? LUC_SEATED).worldSockets.faceCenter;
}

type DocumentFall = { paperSlips: number; paperRelease: number; paperRest: number };

export const Scene2Documents: React.FC<{ frame: number; fps: number; timing: Scene2Timing; fall?: DocumentFall }> = ({ frame, fps, timing, fall }) => {
  if (frame < timing.eject) return null;

  const source = droppedCasePose(timing.eject, fps, timing);
  const opening = rotated({ x: -9 * source.scale, y: -21 * source.scale }, source.angle);
  const from = { x: source.x + opening.x, y: source.y + opening.y };
  const airborne = frame < timing.hitFace;
  const face = lucFaceAt(airborne ? timing.hitFace : frame, timing);
  const fly = clamp((frame - timing.eject) / (timing.hitFace - timing.eject));
  const travel = fly ** 1.35;
  const wobble = airborne ? 0 : pulse(frame, timing.hitFace, timing.hitFace + 2, timing.hitFace + 5);
  const flyer: PropPose = {
    x: mix(from.x, face.x, travel),
    y: mix(from.y, face.y + 1, fly) - 93 * Math.sin(fly * Math.PI),
    angle: mix(-55, face.rotation - 7, fly) + 39 * Math.sin(2 * Math.PI * fly) + wobble * 7,
    scale: mix(0.46, 1.14, fly) * (1 - wobble * 0.045),
  };
  const slip = fall ? ease(frame, fall.paperSlips, fall.paperRelease) : 0;
  const dropped = fall !== undefined && frame >= fall.paperRelease;
  const drop = fall ? clamp((frame - fall.paperRelease) / (fall.paperRest - fall.paperRelease)) : 0;
  const sheet = {
    ...flyer,
    x: mix(flyer.x + 5 * slip, 526, drop),
    y: mix(flyer.y + 10 * slip, 1283, drop * (0.87 + 0.13 * drop)),
    angle: mix(flyer.angle + 14 * slip, 18, drop) + 23 * Math.sin(Math.PI * drop),
    scale: mix(flyer.scale, 0.83, drop),
  };
  const loosePages = [
    { id: 'table', x: 597, y: 1298, arc: 94, angle: -28, scale: 0.73, delay: 0 },
    { id: 'near-table', x: 796, y: 1358, arc: 57, angle: 20, scale: 0.67, delay: 1 },
    { id: 'beside-case', x: 1005, y: 1336, arc: 75, angle: -13, scale: 0.58, delay: 2 },
  ];
  return (
    <g data-prop="ep03-paperwork">
      {loosePages.map(({ id, x, y, arc, angle, scale, delay }) => {
        if (frame < timing.eject + delay) return null;
        const p = clamp((frame - timing.eject - delay) / (timing.paper.endFrame - timing.eject - 1 - delay));
        return (
          <g key={id} data-document={id} transform={rotateAndPlace({
            x: mix(from.x, x, p), y: mix(from.y, y, p) - arc * Math.sin(Math.PI * p),
            angle: angle + 72 * Math.sin(Math.PI * p),
            scale: mix(0.37, scale, p),
          })}>
            <g transform={`scale(1 ${mix(1, 0.33, ease(p, 0.62, 1))})`}><PaperworkPage /></g>
          </g>
        );
      })}
      <g data-document="marked-for-luc" data-attached={!airborne && !dropped} transform={rotateAndPlace(sheet)}>
        <g transform={`scale(1 ${1 - 0.68 * Math.min(1, slip * 0.33 + drop)})`}><PaperworkPage marked /></g>
      </g>
    </g>
  );
};
