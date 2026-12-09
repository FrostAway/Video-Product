import { solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { computeLocomotionPose } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, HEAD_TURNAROUND_GUIDES, resolveViewParameters } from '@pinla/character-kit/rigMath';
import { hungDefinition, hungOutfits, minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS, WIDTH } from '../../series.config';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';
import { EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST } from './poses';
import { EP04_STAGING } from './staging';
import { episodePhoneGrip } from './FootballGraphics';
import { EP04_BEATS, EP04_RESOLVED_SHOTS, SCENE2_CUES as cue } from './timeline';

type Point = { x: number; y: number };
type Side = 'left' | 'right';
type Pose = CastComponentProps & { x: number; y: number; scale: number; view: NonNullable<CastComponentProps['view']> };
type Speech = Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'>;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number, from: number, to: number) => {
  const p = clamp((t - from) / (to - from));
  return p * p * (3 - 2 * p);
};
const hold = (t: number, from: number, peak: number, release: number, settle: number) =>
  ease(t, from, peak) * (1 - ease(t, release, settle));

const b = (index: number) => EP04_BEATS[index - 1];
const shotStart = (id: number) => EP04_RESOLVED_SHOTS[id - 1].startFrame;
const glassRest = EP04_STAGING.glasses.find(({ id }) => id === 'minh')!;
const glassHeight = 42 * 0.9 * glassRest.scale;
const glassGrip = { x: 12, y: -glassHeight * 0.48 };
const minhRest = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST);
const hungRest = buildCastState(hungDefinition, hungOutfits, EP04_HUNG_REST);
const tuanRest = buildCastState(tuanDefinition, tuanOutfits, EP04_TUAN_REST);

export const SCENE2_GLASS_CONTACT_OFFSET = 40;
export const SCENE2_STEPS = [5, 13, 21, 29, 36, 43] as const;
export const SCENE2_LAUGH_OFFSET = 10;

function aim(definition: CharacterDefinition, outfits: Record<'default', OutfitSpec>,
  pose: Pose, side: Side, point: Point, wrist: number, bend = 0.43) {
  const wristProp = side === 'left' ? { leftWristRotationOverride: wrist } : { rightWristRotationOverride: wrist };
  const cast = buildCastState(definition, outfits, { ...pose, ...wristProp });
  const target = solveWorldArmTarget(cast.appearance, cast.performance, pose, side,
    point, naturalElbowBend(pose.view, side, bend), { palmInset: 0 });
  return side === 'left' ? { ...wristProp, leftArmTarget: target } : { ...wristProp, rightArmTarget: target };
}

function minhGlassTarget(pose: Pose, palm: Point, wrist: number) {
  const cast = buildCastState(minhDefinition, minhOutfits, { ...pose, leftWristRotationOverride: wrist });
  return solveWorldArmTarget(cast.appearance, cast.performance, pose, 'left', palm,
    naturalElbowBend(pose.view, 'left', 0.43), { palmInset: 0 });
}

function leftElbowOffset(performance: typeof minhRest.performance) {
  const { start, control } = computeCharacterRig(minhRest.appearance, performance).leftArm;
  return { x: control.x - start.x, y: control.y - start.y };
}

const glassContactPalm = { x: glassRest.x + glassGrip.x, y: glassRest.y + glassGrip.y };
const tabletopElbow = leftElbowOffset({ ...minhRest.performance,
  leftArmTarget: minhGlassTarget(EP04_MINH_REST, glassContactPalm, 0) });
const restElbow = leftElbowOffset(minhRest.performance);
const sippingElbow = { x: 12, y: 25 };

function teaGlassArm(pose: Pose, palm: Point, wrist: number, lower: number, release: number) {
  const target = minhGlassTarget(pose, palm, wrist);
  // For this front-view sip, foreshorten the upper arm toward the camera and keep the elbow below the shoulder.
  // Follow one continuous elbow path to the tabletop and back to the knee while preserving the solved palm.
  return { leftWristRotationOverride: wrist, leftArmTarget: { ...target,
    elbowPoint: between(between(sippingElbow, tabletopElbow, lower), restElbow, release),
  } };
}

type Footfall = { frame: number; point: Point; takeoff?: number };
function footAt(age: number, contacts: readonly Footfall[]) {
  let point = contacts[0].point;
  for (const next of contacts.slice(1)) {
    const phase = ease(age, next.takeoff!, next.frame);
    if (phase < 1) return { x: mix(point.x, next.point.x, phase),
      y: mix(point.y, next.point.y, phase) - 17 * Math.sin(Math.PI * phase) };
    point = next.point;
  }
  return point;
}

const tuanX = EP04_TUAN_REST.x;
const soleOffset = 14;
const seatFoot = (side: Side) => {
  const ankle = tuanRest.worldSockets[side === 'left' ? 'leftAnkle' : 'rightAnkle'];
  return { x: ankle.x, y: ankle.y + soleOffset * EP04_TUAN_REST.scale };
};
const floor = (seatFoot('left').y + seatFoot('right').y) / 2 + 22;
const entry = { x: WIDTH + 124, y: EP04_TUAN_REST.y, scale: EP04_TUAN_REST.scale, view: EP04_TUAN_REST.view, gesture: 'idle', seatDropOverride: 0 } as const;
const standing = buildCastState(tuanDefinition, tuanOutfits, entry);
const standAnkleY = (standing.worldSockets.leftAnkle.y + standing.worldSockets.rightAnkle.y) / 2;
const standY = entry.y + floor - standAnkleY - soleOffset * entry.scale + 5;
const sitY = EP04_TUAN_REST.y + (tuanRest.performance.seatDrop ?? 0) * entry.scale;
const entryView = resolveViewParameters(entry.view);
const entryTravel = [
  { frame: 0, x: entry.x }, { frame: 8, x: 1095 }, { frame: 16, x: 995 }, { frame: 24, x: 907 },
  { frame: 30, x: 858 }, { frame: 36, x: 821 }, { frame: 43, x: 795 }, { frame: 62, x: tuanX },
] as const;
const steps: Record<Side, readonly Footfall[]> = {
  right: [
    { frame: 0, point: { x: entry.x + 15, y: floor - 6 } },
    { takeoff: 0, frame: SCENE2_STEPS[0], point: { x: 1075, y: floor - 6 } },
    { takeoff: 14, frame: SCENE2_STEPS[2], point: { x: 910, y: floor - 6 } },
    { takeoff: 30, frame: SCENE2_STEPS[4], point: { x: 753, y: floor - 12 } },
    { takeoff: 44, frame: 53, point: seatFoot('right') },
  ],
  left: [
    { frame: 0, point: { x: entry.x - 28, y: floor + 4 } },
    { takeoff: 6, frame: SCENE2_STEPS[1], point: { x: 997, y: floor + 4 } },
    { takeoff: 22, frame: SCENE2_STEPS[3], point: { x: 830, y: floor + 4 } },
    { takeoff: 37, frame: SCENE2_STEPS[5], point: seatFoot('left') },
  ],
};

export function tuanEntranceX(age: number) {
  for (let i = 1; i < entryTravel.length; i++) {
    const a = entryTravel[i - 1];
    const z = entryTravel[i];
    if (age <= z.frame) {
      const fraction = clamp((age - a.frame) / (z.frame - a.frame));
      return mix(a.x, z.x, i === entryTravel.length - 1 ? 1 - (1 - fraction) ** 2 : fraction);
    }
  }
  return tuanX;
}

function tuanActing(frame: number, t: number): Pose {
  const age = frame - shotStart(16);
  const mock = hold(t, cue.photoshop - 0.12, cue.photoshop + 0.13, b(13).endSec + 0.08, b(14).startSec);
  const show = hold(t, cue.greet, cue.greet + 0.55, b(11).endSec + 0.34, b(12).startSec - 0.1);
  const present = Math.max(show, hold(t, b(13).startSec - 0.16, b(13).startSec + 0.26, cue.photoshop + 0.12, b(14).startSec));
  const laughAt = shotStart(26) / FPS + SCENE2_LAUGH_OFFSET / FPS;
  const laugh = hold(t, laughAt - 0.04, laughAt + 0.13, laughAt + 0.81, shotStart(27) / FPS - 0.08);
  const chuckle = Math.sin((t - laughAt) * 2 * Math.PI * 3.6) * laugh;
  const wait = hold(t, b(15).endSec, b(15).endSec + 0.5, b(16).startSec, b(16).startSec + 0.15);
  const rest = {
    ...EP04_TUAN_REST, emotion: laugh > 0.12 ? 'laugh' : mock > 0.18 ? 'smug' : show > 0.2 ? 'excited_gossip' : 'cold_pro',
    eyeLookX: -0.58 - 0.16 * wait, eyeLookY: -0.13,
    bodyLeanOffset: 5 - 3 * mock - 4 * chuckle,
    headPitchOffset: 2 * mock - 8 * laugh - 2 * chuckle,
    browAsymmetry: 6 * mock,
    mouthParams: laugh > 0.12 ? { open: 0.32 + 0.19 * chuckle, width: 0.71, press: 0, round: 0.12, teeth: 0.28, tongue: 0, tuck: 0 } : undefined,
  } satisfies Pose;

  if (age < 0) return rest;
  const seated = ease(age, 43, 62);
  const stepping = 1 - ease(age, 29, 43);
  let props: Pose = rest;

  if (age < 62) {
    const gait = computeLocomotionPose('run', age, FPS, entryView.turnX, entryView.isBack,
      standing.appearance.proportions, undefined, 0.20, undefined, FPS / (16 * 1.75));
    props = {
      ...rest, ...entry, x: tuanEntranceX(age),
      y: mix(standY + 0.35 * stepping * gait.bounceY, sitY, seated),
      bodyLeanOffset: mix(-6 * stepping - 9 * Math.sin(Math.PI * seated), rest.bodyLeanOffset, seated),
      emotion: 'excited_gossip',
    };
    const cast = buildCastState(tuanDefinition, tuanOutfits, props);
    const leg = (side: Side) => {
      const key = side === 'left' ? 'leftLegTarget' : 'rightLegTarget';
      return solveWorldLegTarget(cast.appearance, cast.performance, props, side, footAt(age, steps[side]), {
        kneeBend: mix(gait.pose[key]?.kneeBend ?? 0.25, tuanRest.performance[key]?.kneeBend ?? 0.45, seated),
        soleOffsetY: soleOffset,
      });
    };
    const lowPalm = { x: props.x + 21 + 0.48 * (gait.pose.rightArmTarget?.x ?? 0) * stepping, y: props.y + 30 };
    const kneePalm = tuanRest.worldSockets.rightPalm;
    props = {
      ...props, leftLegTarget: leg('left'), rightLegTarget: leg('right'),
      ...aim(tuanDefinition, tuanOutfits, props, 'right', between(lowPalm, kneePalm, seated), mix(22, kneePalm.rotation, seated)),
    };
  }
  const base = tuanRest.worldSockets.leftPalm;
  const walkGrip = { x: props.x - 29, y: props.y + 17 };
  const grip = age < 62 ? between(walkGrip, base, seated) : base;
  const presentation = { x: grip.x - 30, y: grip.y - 39 - 13 * seated };
  const hand = between(grip, presentation, present);
  const wrist = mix(age < 62 ? mix(4, base.rotation, seated) : base.rotation, 20, present);
  return {
    ...props, ...aim(tuanDefinition, tuanOutfits, props, 'left', hand, wrist),
    leftHandGesture: 'hold',
  };
}

function minhActing(frame: number, t: number, speech: Speech) {
  const nextDayAge = (frame - shotStart(15)) / FPS;
  const sip = hold(nextDayAge, 0.06, 0.42, 0.62, 0.96);
  const react = (frame - shotStart(18)) / FPS;
  const contactAge = SCENE2_GLASS_CONTACT_OFFSET / FPS;
  const lower = ease(react, 0.8, contactAge);
  const release = ease(react, contactAge, 1.72);
  const lookPhone = hold(react, 0.38, 0.64, 1.35, 2);
  const recoil = hold(react, 0, 0.13, 0.33, 0.50);
  const scarfAge = (frame - shotStart(22)) / FPS;
  const scarf = hold(scarfAge, 0.19, 0.46, 0.52, 0.79);
  const explain = hold(t, cue.reasonable - 0.25, cue.reasonable + 0.46, b(15).endSec, b(15).endSec + 0.27);
  const excuse = hold(t, cue.excuse - 0.17, cue.excuse + 0.28, b(15).endSec - 0.01, b(15).endSec + 0.29);
  const hesitate = hold(t, b(15).startSec - 0.08, cue.hesitate, cue.hesitate + 0.33, cue.reasonable + 0.45);
  const silence = hold(t, b(15).endSec + 0.35, b(15).endSec + 0.72, b(16).startSec, b(16).startSec + 0.26);
  const avoidLaugh = ease(frame, shotStart(26) + 12, shotStart(26) + 27);
  const comfortable = frame < shotStart(18);
  const pose: Pose = {
    ...EP04_MINH_REST, ...speech,
    emotion: comfortable || (react >= 0 && react < 0.04) ? 'gentle_patient'
      : recoil > 0.25 ? 'surprised'
      : excuse > 0.23 ? 'soft_smile'
      : explain > 0.33 && hesitate < 0.45 ? 'cold_pro'
      : 'worried_soft',
    headPitchOffset: comfortable ? -4 * sip : 3 + 5 * hesitate - 6 * explain + 3 * silence,
    headTiltOffset: -3 * hold(react, 0.5, 0.8, 1.2, 1.9) + 3 * avoidLaugh,
    eyeLookX: comfortable ? 0.10 : (scarfAge >= 0 && scarfAge < 0.8 ? mix(-0.55, 0.26, ease(scarfAge, 0.27, 0.50))
      : 0.56 * lookPhone + 0.25 * explain - 0.27 * silence + 0.41 * (1 - avoidLaugh) * ease(frame, shotStart(26), shotStart(26) + 8) - 0.53 * avoidLaugh),
    eyeLookY: 0.24 * sip + 0.35 * hesitate + 0.38 * avoidLaugh,
    browAsymmetry: 6 * lookPhone + 4 * hesitate + 3 * excuse,
    bodyLeanOffset: -2 * recoil - 3 * hesitate + 4 * explain,
    squashYOffset: -0.015 * recoil - 0.021 * excuse,
  };

  const face = buildCastState(minhDefinition, minhOutfits, pose).worldSockets.faceCenter;
  const lipHeight = (HEAD_TURNAROUND_GUIDES.mouthCenterY - HEAD_TURNAROUND_GUIDES.faceCenterOffsetY)
    * minhRest.appearance.proportions.headRadius * pose.scale;
  const drinking = { x: face.x + 9, y: face.y + lipHeight + glassHeight + 4 - 4 * sip };
  const glass = between(drinking, glassRest, lower);
  const relaxed = minhRest.worldSockets.leftPalm;
  const holding = { x: glass.x + glassGrip.x, y: glass.y + glassGrip.y };
  const path = between(holding, relaxed, release);
  const wrist = mix(0, relaxed.rotation, release);
  const left = release < 1 ? teaGlassArm(pose, path, wrist, lower, release) : {};
  const rightRest = minhRest.worldSockets.rightPalm;
  let right = {};
  if (scarf > 0) {
    const rig = computeCharacterRig(minhRest.appearance, minhRest.performance);
    const collar = { x: pose.x + (rig.chest.x - 11) * pose.scale,
      y: pose.y + (rig.chest.y - 9 + (minhRest.performance.seatDrop ?? 0)) * pose.scale };
    right = { ...aim(minhDefinition, minhOutfits, pose, 'right', between(rightRest, collar, scarf), -18), handGesture: 'idle' };
  } else if (explain > 0 || excuse > 0) {
    const open = Math.max(explain, excuse);
    right = { ...aim(minhDefinition, minhOutfits, pose, 'right',
      between(rightRest, { x: 523 - 10 * excuse, y: 1125 - 8 * excuse }, open), mix(rightRest.rotation, 156, open)),
      handGesture: open > 0.24 ? 'plea_open' : 'idle' };
  }
  const props = {
    ...pose, ...left, ...right,
    leftHandGesture: release < 0.08 ? 'hold' as const : release < 0.45 ? 'open' as const : 'idle' as const,
  };
  // Held glass follows the real solved palm. The base stays on the tabletop once contact is made.
  const palm = buildCastState(minhDefinition, minhOutfits, props).worldSockets.leftPalm;
  return { props, glass: lower < 1 ? { ...glassRest, x: palm.x - glassGrip.x, y: palm.y - glassGrip.y } : glassRest,
    overTable: release < 1 };
}

export function scene2Performance(frame: number, speech: (speaker: 'minh') => Speech) {
  const t = frame / FPS;
  const minh = minhActing(frame, t, speech('minh'));
  const tease = hold(t, cue.innocent - 0.08, cue.innocent + 0.12, cue.innocent + 0.35, cue.perspective);
  const smirk = hold(t, cue.perspective, cue.perspective + 0.2, b(12).endSec, b(13).startSec);
  const anticipate = hold(t, b(15).endSec + 0.99, b(16).startSec + 0.18, b(16).startSec + 0.4, cue.ownTeam - 0.1);
  const chest = hold(t, cue.ownTeam - 0.16, cue.ownTeam + 0.19, cue.question - 0.10, cue.question + 0.18);
  const tilt = hold(t, cue.question - 0.1, cue.question + 0.20, b(16).endSec + 0.2, b(16).endSec + 0.75);
  const groupLook = hold(t, b(15).endSec + 0.28, b(15).endSec + 0.58, b(16).startSec, b(16).startSec + 0.5);
  const nod = hold(t, cue.agree - 0.13, cue.agree + 0.1, cue.agree + 0.15, cue.agree + 0.34);
  const hung: Pose = {
    ...EP04_HUNG_REST, emotion: smirk > 0.23 || tilt > 0.3 ? 'smug' : 'neutral',
    eyeLookX: 0.34 + 0.28 * Math.max(tease, anticipate, groupLook, tilt),
    browAsymmetry: 7 * tease + 8 * anticipate + 3 * tilt,
    headTiltOffset: 3 * tease - 5 * tilt,
    bodyLeanOffset: 5 * anticipate,
  };
  const palm = hungRest.worldSockets.leftPalm;
  const yaw = ease(t, cue.greet + 0.11, cue.greet + 0.62)
    * (1 - ease(t, b(11).endSec + 0.25, b(12).startSec));
  const showAgain = hold(t, b(13).startSec - 0.12, b(13).startSec + 0.28, cue.photoshop + 0.18, b(14).startSec);
  const presentation = Math.max(yaw, showAgain);
  const { gripMode, ...phone } = episodePhoneGrip(Math.cos(Math.PI * presentation));
  const tuan = { ...tuanActing(frame, t), leftHandGripMode: gripMode };

  return {
    minh: minh.props, tuan,
    hung: chest > 0 ? { ...hung, ...aim(hungDefinition, hungOutfits, hung, 'left',
      between(palm, { x: palm.x - 19, y: palm.y - 33 }, chest), 155),
      leftHandGesture: chest > 0.24 ? 'idle' as const : 'idle' as const } : hung,
    luc: { ...EP04_LUC_REST, emotion: 'sleepy_heavy' as const, headPitchOffset: 9 + 6 * nod,
      eyeLookX: 0.15 + 0.43 * hold(t, b(14).startSec - 0.1, cue.agree + 0.1, b(14).endSec, b(15).startSec) + 0.29 * groupLook },
    showTuan: frame >= shotStart(16), minhGlass: minh.glass, overTable: minh.overTable,
    ...phone, phoneRotation: mix(-25, 3, presentation),
    fanRotation: -12 + 7 * Math.sin(t * 3.7),
  };
}

export type Scene2Performance = ReturnType<typeof scene2Performance>;
