import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import {
  chuBayDefinition, chuBayOutfits, hungDefinition, hungOutfits,
  lucDefinition, lucOutfits, minhDefinition, minhOutfits, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS } from '../../series.config';
import { getLowTableSurface } from '../../sets/tra_da_stall/LowTable';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';
import {
  EP04_CHU_BAY_COUNTER, EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST,
} from './poses';
import { EP04_STAGING } from './staging';
import { episodePhoneGrip } from './FootballGraphics';
import { EP04_BEATS, EP04_RESOLVED_SHOTS, SCENE1_CUES as cue, SCENE1_SLAP_FRAME } from './timeline';

type Side = 'left' | 'right';
type Point = { x: number; y: number };
type ArmTarget = NonNullable<CastComponentProps['leftArmTarget']>;
type StagePose = CastComponentProps & { x: number; y: number; scale: number; view: NonNullable<CastComponentProps['view']> };
export type Scene1Cast = 'hung' | 'tuan' | 'minh' | 'luc' | 'chu_bay';
type Speech = Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'>;

export const SCENE1_BASE_CAST = {
  hung: [hungDefinition, hungOutfits, EP04_HUNG_REST],
  tuan: [tuanDefinition, tuanOutfits, EP04_TUAN_REST],
  minh: [minhDefinition, minhOutfits, EP04_MINH_REST],
  luc: [lucDefinition, lucOutfits, EP04_LUC_REST],
  chu_bay: [chuBayDefinition, chuBayOutfits, EP04_CHU_BAY_COUNTER],
} as const;

const phoneRest = buildCastState(tuanDefinition, tuanOutfits, EP04_TUAN_REST).worldSockets.leftPalm;
const seedRest = buildCastState(hungDefinition, hungOutfits, EP04_HUNG_REST).worldSockets.rightPalm;
const minhHands = buildCastState(minhDefinition, minhOutfits, EP04_MINH_REST).worldSockets;
const b = (index: number) => EP04_BEATS[index - 1];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPoint = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ramp = (t: number, from: number, to: number) => {
  const p = clamp((t - from) / (to - from));
  return p * p * (3 - 2 * p);
};
const hold = (t: number, from: number, peak: number, release: number, settle: number) =>
  ramp(t, from, peak) * (1 - ramp(t, release, settle));
const flashBlink = (t: number, at: number) => hold(t, at, at + 0.037, at + 0.065, at + 0.14);
const HIT = SCENE1_SLAP_FRAME / FPS;
const TABLE = getLowTableSurface(EP04_STAGING.table.x, EP04_STAGING.table.y, EP04_STAGING.table.scale);
export const SCENE1_SLAP_PALM = { x: 612, y: TABLE.topY - 10 };
const phoneHeldUp = { x: 682, y: 1203 };
const phonePointShot = EP04_RESOLVED_SHOTS[4];

function aimPalm(
  definition: CharacterDefinition, outfits: Record<'default', OutfitSpec>, pose: StagePose,
  side: Side, palm: Point, wristDeg: number, bend = 0.43,
): ArmTarget {
  const wristOverride = side === 'left' ? { leftWristRotationOverride: wristDeg } : { rightWristRotationOverride: wristDeg };
  const { appearance, performance } = buildCastState(definition, outfits, { ...pose, ...wristOverride });
  return solveWorldArmTarget(appearance, performance, pose, side, palm,
    naturalElbowBend(pose.view, side, bend), { palmInset: 0 });
}

function minhActing(t: number, speech: Speech): CastComponentProps {
  const challenge = hold(t, cue.challenge - 0.13, cue.challenge + 0.13, cue.challenge + 0.38, cue.photoshop - 0.25);
  const photoshop = hold(t, cue.photoshop - 0.22, cue.photoshop + 0.12, b(3).endSec, b(4).startSec);
  const liftChin = hold(t, cue.angle - 0.22, cue.angle + 0.07, cue.angle + 0.55, b(5).endSec);
  const lecture = hold(t, cue.lecture - 0.23, cue.lecture + 0.1, cue.wholeBall - 0.34, cue.wholeBall - 0.04);
  const ball = hold(t, cue.wholeBall - 0.27, cue.wholeBall + 0.13, cue.wholeBall + 0.76, cue.touchline - 0.12);
  const indicate = hold(t, cue.touchline - 0.19, cue.touchline + 0.05, cue.touchline + 0.29, cue.dismiss - 0.13);
  const dismiss = hold(t, cue.dismiss - 0.17, cue.dismiss + 0.1, b(7).endSec - 0.13, b(8).startSec - 0.05);
  const point = hold(t, cue.pointHung - 0.22, cue.pointHung + 0.12, cue.pointHung + 0.8, cue.redirect - 0.06);
  const rightGaze = ramp(t, cue.redirect - 0.17, cue.redirect + 0.08);
  const emphasis = hold(t, cue.emphatic - 0.22, cue.emphatic + 0.08, b(9).endSec, HIT);
  const windup = hold(t, b(9).endSec, HIT - 0.17, HIT - 0.14, HIT);
  const strike = hold(t, HIT - 0.14, HIT, HIT + 0.105, HIT + 0.66);
  const anticipating = t >= b(9).endSec && t < HIT;
  const resolvedEmotion = t >= HIT && t < b(10).endSec ? 'angry'
    : anticipating ? 'surprised'
      : t >= b(9).startSec && t < HIT ? (emphasis > 0.38 ? 'gritted_defiant' : 'suspicious')
        : t >= b(7).startSec && t < b(8).startSec ? 'cold_pro'
          : t >= b(5).startSec && t < b(6).startSec ? 'smug'
            : t >= b(3).startSec && t < b(4).startSec ? (photoshop > 0.25 ? 'suspicious' : 'surprised')
              : 'neutral';
  const lookX = t >= b(9).startSec && t < b(10).endSec
    ? mix(-0.65, 0.36, rightGaze)
    : t >= b(3).startSec - 0.14 && t < b(8).startSec ? 0.36 : -0.12;
  const performance: StagePose = {
    ...EP04_MINH_REST, ...speech,
    emotion: resolvedEmotion,
    eyeLookX: lookX,
    eyeLookY: 0.13 * photoshop,
    browAsymmetry: 5 * challenge - 5 * photoshop + 7 * liftChin + 3 * lecture - 6 * emphasis - 4 * windup,
    bodyLeanOffset: 4 * challenge + 6 * photoshop + 5 * liftChin - 3 * lecture + 4 * point - 4 * windup + 10 * strike,
    headPitchOffset: -2 - 9 * liftChin - 4 * lecture + 5 * indicate + 5 * strike,
    squashYOffset: 0.027 * windup + 0.012 * emphasis,
    blinkOverride: flashBlink(t, b(3).endSec + 0.04) || flashBlink(t, b(7).endSec + 0.14) || undefined,
  };
  let left: Point = minhHands.leftPalm;
  let right: Point = minhHands.rightPalm;
  let leftWrist = minhHands.leftPalm.rotation;
  let rightWrist = minhHands.rightPalm.rotation;
  let leftHandGesture: CastComponentProps['leftHandGesture'] = 'idle';
  let handGesture: CastComponentProps['handGesture'] = 'idle';
  const lift = (side: Side, target: Point, angle: number, amount: number, hand: CastComponentProps['handGesture']) => {
    if (amount <= 0) return;
    if (side === 'left') {
      left = lerpPoint(left, target, amount);
      leftWrist = mix(leftWrist, angle, amount);
      if (amount > 0.2) leftHandGesture = hand;
    } else {
      right = lerpPoint(right, target, amount);
      rightWrist = mix(rightWrist, angle, amount);
      if (amount > 0.2) handGesture = hand;
    }
  };
  lift('left', { x: 652, y: 1105 }, -40, challenge, 'plea_open');
  lift('left', { x: 678, y: 1142 }, 15, photoshop, 'point');
  lift('left', { x: 615, y: 1043 }, -86, lecture, 'point');
  lift('left', { x: 626, y: 1110 }, 153, ball, 'open');
  lift('right', { x: 514, y: 1110 }, 24, ball, 'open');
  lift('left', { x: 674, y: 1164 }, 24, indicate, 'point');
  lift('left', { x: 690, y: 1110 }, -20, dismiss, 'open');
  // Keep the gesture toward Hùng in the clear corridor below Lực's head and outside his reach.
  lift('right', { x: 503, y: 1104 }, 179, point, 'point');
  // Use the kit's table-slap hand shape while keeping Minh's seated leg pose.
  lift('left', { x: 654, y: 1060 }, -65, windup, 'typing_palm_down');
  // The downward trajectory remains above the surface until the aligned contact frame.
  if (t >= HIT - 0.14 && t < HIT) {
    const descent = ramp(t, HIT - 0.14, HIT);
    left = lerpPoint({ x: 654, y: 1060 }, SCENE1_SLAP_PALM, descent);
    leftWrist = mix(-65, -3, descent);
    leftHandGesture = 'typing_palm_down';
  } else {
    lift('left', SCENE1_SLAP_PALM, -3, strike, 'typing_palm_down');
  }
  return {
    ...performance, leftHandGesture, handGesture,
    leftWristRotationOverride: leftWrist, rightWristRotationOverride: rightWrist,
    leftArmTarget: aimPalm(minhDefinition, minhOutfits, performance, 'left', left, leftWrist),
    rightArmTarget: aimPalm(minhDefinition, minhOutfits, performance, 'right', right, rightWrist),
  };
}

function hungActing(t: number, impact: number): CastComponentProps {
  const teasing = hold(t, b(2).startSec - 0.13, b(2).startSec + 0.26, b(2).endSec, b(3).startSec);
  const eyebrow = hold(t, cue.quiet - 0.14, cue.quiet + 0.12, cue.teasing + 0.15, b(3).startSec);
  const sarcasm = hold(t, cue.sarcasm - 0.08, cue.sarcasm + 0.16, b(8).endSec, b(9).startSec);
  const seedLift = hold(t, b(2).startSec - 0.36, b(2).startSec - 0.1, b(2).startSec, b(2).startSec + 0.48);
  const props = {
    ...EP04_HUNG_REST, eyeLookX: 0.26 + 0.48 * Math.max(teasing, sarcasm),
    browAsymmetry: 6 * eyebrow + 7 * sarcasm + 2 * impact,
    headTiltOffset: 3 * teasing - 4 * sarcasm,
    blinkOverride: flashBlink(t, HIT + 0.045) || flashBlink(t, 9.27) || undefined,
  };
  return seedLift > 0
    ? { ...props, rightArmTarget: aimPalm(hungDefinition, hungOutfits, props, 'right',
      lerpPoint(seedRest, { x: seedRest.x + 12, y: seedRest.y - 31 }, seedLift), 15),
      rightWristRotationOverride: 15 }
    : props;
}

function tuanActing(t: number, impact: number) {
  const present = hold(t, cue.showPhone, cue.showPhone + 0.49, b(4).endSec - 0.02, b(5).startSec + 0.9);
  const point = hold(t, cue.line - 0.23, cue.line + 0.04, cue.line + 0.35, b(4).endSec + 0.08);
  const { gripMode, ...phone } = episodePhoneGrip(Math.cos(Math.PI * present));
  const props = {
    ...EP04_TUAN_REST, emotion: (point > 0.3 ? 'angry' : present > 0 ? 'suspicious' : 'cold_pro') as CastComponentProps['emotion'],
    farArmOverFarLeg: t >= phonePointShot.startFrame / FPS && t < phonePointShot.endFrame / FPS ? false : undefined,
    bodyLeanOffset: 5 - 5 * present + 7 * impact,
    eyeLookX: -0.62 + 0.23 * point,
    eyeLookY: 0.48 * hold(t, cue.line - 0.28, cue.line - 0.04, cue.line + 0.15, cue.line + 0.56),
    headPitchOffset: 4 * point - 6 * impact,
    blinkOverride: flashBlink(t, HIT + 0.08) || flashBlink(t, 14.72) || undefined,
  };
  const palm = lerpPoint(phoneRest, phoneHeldUp, present);
  let cast: CastComponentProps = props;
  if (present > 0) {
    const angle = mix(phoneRest.rotation, 163, present);
    cast = { ...props, leftArmTarget: aimPalm(tuanDefinition, tuanOutfits, props, 'left', palm, angle),
      leftWristRotationOverride: angle, leftHandGripMode: gripMode };
  }
  if (point > 0) {
    const restingCast = buildCastState(tuanDefinition, tuanOutfits, props);
    const rest = restingCast.worldSockets.rightPalm;
    const { start, control } = computeCharacterRig(restingCast.appearance, restingCast.performance).rightArm;
    const restElbow = { x: control.x - start.x, y: control.y - start.y };
    // The right index reaches the right bezel, outside the screen instead of passing through it.
    const pointTarget = { x: palm.x + 44, y: palm.y - 26 };
    const angle = mix(rest.rotation, 177, point);
    const reach = aimPalm(tuanDefinition, tuanOutfits, props, 'right', lerpPoint(rest, pointTarget, point), angle);
    // Keep the elbow outside and below the shoulder as the wrist passes it in projection.
    cast = { ...cast, rightArmTarget: { ...reach, elbowPoint: lerpPoint(restElbow, { x: -16, y: 27 }, point) },
      rightWristRotationOverride: angle, handGesture: point > 0.22 ? 'point' : 'idle' };
  }
  return { cast, ...phone, phoneRotation: mix(-25, 3, present) };
}

export function scene1Performance(t: number, speech: (id: Scene1Cast) => Speech) {
  const impact = hold(t, HIT, HIT + 0.08, HIT + 0.14, HIT + 0.55);
  const fanReaction = hold(t, HIT + 0.035, HIT + 0.17, HIT + 0.26, b(10).endSec + 0.52);
  const fanLook = hold(t, HIT + 0.09, HIT + 0.26, b(10).endSec + 1.28, b(10).endSec + 1.8);
  const nod = hold(t, cue.agree - 0.13, cue.agree + 0.1, cue.agree + 0.15, cue.agree + 0.34);
  const tuan = tuanActing(t, impact);
  const age = t - HIT;
  return {
    minh: minhActing(t, speech('minh')),
    hung: hungActing(t, impact),
    tuan: tuan.cast,
    luc: {
      ...EP04_LUC_REST, emotion: 'sleepy_heavy' as const,
      headPitchOffset: 9 + 6 * nod - 8 * impact,
      eyeLookX: 0.48 * hold(t, b(6).startSec + 0.15, b(6).startSec + 0.35, b(6).endSec, b(7).startSec + 0.2),
      browAsymmetry: 2 * impact, blinkOverride: flashBlink(t, HIT + 0.115) || undefined,
    },
    chuBay: {
      ...EP04_CHU_BAY_COUNTER,
      emotion: (fanReaction > 0.3 ? 'surprised' : fanLook > 0.1 ? 'tired_monday' : 'neutral') as CastComponentProps['emotion'],
      headTiltOffset: -5 * fanReaction, headPitchOffset: -6 * fanReaction + 4 * fanLook,
      bodyLeanOffset: 3 * fanReaction, eyeLookX: -0.46 * fanLook, eyeLookY: 0.38 * fanLook,
      blinkOverride: flashBlink(t, HIT + 0.20) || undefined,
    },
    fanRotation: -12 + 10 * fanReaction,
    phoneScreen: tuan.phoneScreen,
    phoneWidth: tuan.phoneWidth,
    phoneRotation: tuan.phoneRotation,
    phoneOffsetY: tuan.phoneOffsetY,
    overTable: t >= HIT - 0.14 && t < HIT + 0.67,
    glassJump: age > 0 && age < 0.28 ? Math.abs(Math.sin(age * 37)) * (1 - age / 0.28) * 2.3 : 0,
  };
}

export type Scene1Performance = ReturnType<typeof scene1Performance>;
