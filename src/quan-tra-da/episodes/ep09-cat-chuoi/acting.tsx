/**
 * ep09 acting: one pure function per character returning their cast props (and custom slots) for a frame.
 * Prompt C/D drive cameras on top of these; nothing here touches the viewBox.
 */
import React from 'react';
import {
  computeLocomotionPose,
  computeSlamTable,
  computeThighSlap,
  getLocomotionCycleDistance,
} from '@pinla/character-kit/presets/poses';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import type { EmotionType } from '@pinla/character-kit/types';
import { bacTaiDefinition, bacTaiOutfits } from '../../characters/bacTai';
import { chuBayDefinition, chuBayOutfits } from '../../characters/chuBay';
import { hungDefinition, hungOutfits } from '../../characters/hung';
import { lucDefinition, lucOutfits } from '../../characters/luc';
import { tuanDefinition, tuanOutfits } from '../../characters/tuan';
import { cuongDefinition, cuongOutfits } from '../../shared/characters/cuong';
import { phongDefinition, phongOutfits } from '../../shared/characters/phong';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { HandFan } from '../../shared/props/HandFan';
import {
  arm,
  idleLegs,
  seatedY,
  SOLE_BELOW_ANKLE,
  sockets,
  standingY,
  standToSit,
  state,
  worldArm,
  type Actor,
  type CastProps,
  type CastView,
} from './cast';
import { AT } from './anchors';
import {
  BeltRing,
  CollarPriceTag,
  CrownBadge,
  CuongKeychain,
  EyeBags,
  PaleOverlay,
  PooledTears,
  ShoulderShirt,
} from './props';
import { naturalElbowPole } from '../../shared/shots/armIk';
import { EP09_STAGING, EP_ENTER_RIGHT, EP_PEEK_LEFT, lucEp09Outfit } from './staging';

/** Hand (x, y) and elbow (ex, ey), shoulder-relative rig units, CHAR-RIGHT side. */
type Pose = { x: number; y: number; ex: number; ey: number };
type ArmTarget = NonNullable<CastProps['leftArmTarget']>;

/** Blend two arm targets; the elbow pole is kept when both ends have one. */
const blendArm = (a: ArmTarget, b: ArmTarget, p: number): ArmTarget => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
  elbowBend: (a.elbowBend ?? 0) + ((b.elbowBend ?? 0) - (a.elbowBend ?? 0)) * p,
  elbowPoint:
    a.elbowPoint && b.elbowPoint
      ? {
          x: a.elbowPoint.x + (b.elbowPoint.x - a.elbowPoint.x) * p,
          y: a.elbowPoint.y + (b.elbowPoint.y - a.elbowPoint.y) * p,
        }
      : (b.elbowPoint ?? a.elbowPoint),
});

export const ACTORS = {
  hung: { def: hungDefinition, outfits: hungOutfits },
  cuong: { def: cuongDefinition, outfits: cuongOutfits },
  luc: { def: lucDefinition, outfits: lucOutfits },
  phong: { def: phongDefinition, outfits: phongOutfits },
  tuan: { def: tuanDefinition, outfits: tuanOutfits },
  chu_bay: { def: chuBayDefinition, outfits: chuBayOutfits },
  bac_tai: { def: bacTaiDefinition, outfits: bacTaiOutfits },
} satisfies Record<string, Actor>;

export interface ActContext {
  /** Shot number 1–35. */
  num: number;
  scene: 1 | 2;
  /** Seconds since the shot started, and the shot length. */
  t: number;
  dur: number;
  timeSec: number;
  /** Slowed / frozen clock (SLOWMO, FREEZE): for oscillations, hair and pose travel. */
  perfSec: number;
  /** `perfSec` since the shot started. */
  perfT: number;
  /** Whether the character is mid-line. */
  speaking: boolean;
  /** Moments resolved from the timeline. */
  hayAtSec: number;
  poofAtSec: number;
}

const st = EP09_STAGING.characters;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 → 1 over [from, from + length] seconds. */
const ramp = (t: number, from: number, length: number) => clamp01((t - from) / length);
const pick = (table: Partial<Record<number, EmotionType>>, num: number, fallback: EmotionType): EmotionType =>
  table[num] ?? fallback;

/** A walk cycle locked to the ground covered (`worldDist` px), so the feet do not skate. */
const walkPose = (actor: Actor, view: CastView, scale: number, worldDist: number, distanceTotal: number) => {
  const turnX = view === 'three_quarter_right' ? 0.5 : view === 'three_quarter_left' ? -0.5 : 0;
  const { proportions, accessories } = actor.def.baseAppearance;
  const cycle = getLocomotionCycleDistance('walk', proportions, turnX);
  // Stretch the stride slightly so a whole number of half-cycles ends feet-together on the mark.
  const halves = Math.max(1, Math.round((distanceTotal / scale / cycle) * 2));
  const travelled = (worldDist / distanceTotal) * (halves / 2) * cycle;
  return computeLocomotionPose('walk', 0, 30, turnX, false, proportions, accessories, 0, travelled);
};

/* ======================================================================== Hùng */

const HUNG_EMOTION: Partial<Record<number, EmotionType>> = {
  1: 'provoking',
  3: 'frozen_smile',
  4: 'defiant_desperate',
  5: 'frozen_smile',
  6: 'surprised',
  8: 'defiant_desperate',
  11: 'suspicious',
  13: 'defiant_desperate',
  14: 'defiant_desperate',
  15: 'forced_laugh',
  17: 'frozen_smile',
  18: 'frozen_smile',
  19: 'forced_laugh',
  20: 'laugh',
  24: 'speechless',
  25: 'speechless',
  26: 'speechless',
  27: 'tired_monday',
  28: 'tired_monday',
  29: 'forced_laugh',
  30: 'tired_monday',
  31: 'tired_monday',
  32: 'forced_laugh',
  33: 'hurt_pouty',
  34: 'hurt_pouty',
  35: 'hurt_pouty',
};

/** S04 jump-down length. */
const JUMP_SEC = 0.35;
/** Where he lands, beside the chair, before dropping onto it. */
const LAND_X = st.hung.x + 52;

/** Hùng's seated poses (three_quarter_right, CHAR-RIGHT = near hand). */
export const hungPoses = {
  slamTable: (progress: number) =>
    computeSlamTable(progress, {
      side: 'left',
      seated: true,
      turnX: 0.5,
      proportions: hungDefinition.baseAppearance.proportions,
    }),
  thighSlap: (progress: number) =>
    computeThighSlap(progress, { side: 'right', turnX: 0.5, proportions: hungDefinition.baseAppearance.proportions }),
  raisedFist: (timeSec: number): Partial<CastProps> => ({
    rightArmTarget: arm(ACTORS.hung, 'three_quarter_right', 'right', 48, -42 + Math.sin(timeSec * 14) * 6),
    handGesture: 'fist',
  }),
  holdGlass: (): Partial<CastProps> => ({
    rightArmTarget: arm(ACTORS.hung, 'three_quarter_right', 'right', 52, 46),
    leftArmTarget: arm(ACTORS.hung, 'three_quarter_right', 'left', 16, 46),
    handGesture: 'hold',
    leftHandGesture: 'hold',
  }),
  toast: (p: number): Partial<CastProps> => ({
    rightArmTarget: arm(ACTORS.hung, 'three_quarter_right', 'right', lerp(52, 74, p), lerp(46, -22, p)),
    leftArmTarget: arm(ACTORS.hung, 'three_quarter_right', 'left', 16, lerp(46, 62, p)),
    handGesture: 'hold',
    leftHandGesture: 'idle',
  }),
};

export interface HungAct {
  props: CastProps;
  /** Standing on the seat or mid-jump (S01–S04). */
  onFeet: boolean;
  /** Chair wobble (deg, around the seat) and landing slide (px). */
  chair: { wobbleDeg: number; dx: number };
  /** S01–S03: the statistics sheet in his hand(s), drawn by the stage over his arms. */
  sheet?: { released: number; sag: number };
  /** Which hand(s) carry the scene-2 tea glass. */
  glass?: 'both' | 'right';
}

/**
 * S01–S03: standing on the red chair (front view: CHAR-RIGHT = SCREEN-LEFT). He holds the statistics sheet
 * by its two top corners at chin height, elbows out to the sides and below the shoulders.
 * Elbows are explicit: the hands sit close to the shoulders, where the IK pole would raise them.
 */
const hungOnChair = (ctx: ActContext, base: Partial<CastProps>): Pick<HungAct, 'props' | 'sheet'> => {
  const { num, t, timeSec } = ctx;
  const actor = ACTORS.hung;
  const { x, seatY, scale } = st.hung;
  const point = num === 1 ? ramp(timeSec, ctx.hayAtSec, 0.18) : 0;
  /** After the line the CHAR-RIGHT arm drops to his side; the sheet stays in the CHAR-LEFT hand. */
  const rest = num === 2 ? ramp(t, 0, 0.3) : num > 2 ? 1 : 0;
  const released = num === 1 ? point : 1;
  const sag = num === 3 ? ramp(t, 0, 0.5) : 0;

  // Shoulder-relative targets (the kit puts the wrist there; the palm reaches the corner just beyond).
  const mix = (a: Pose, b: Pose, p: number): Pose => ({
    x: lerp(a.x, b.x, p),
    y: lerp(a.y, b.y, p),
    ex: lerp(a.ex, b.ex, p),
    ey: lerp(a.ey, b.ey, p),
  });
  const hold: Pose = { x: -24, y: 2, ex: -52, ey: 36 };
  const chin: Pose = { x: -24, y: -18, ex: -52, ey: 24 };
  const raised: Pose = { x: -34, y: -58, ex: -55, ey: 6 };
  const hanging: Pose = { x: -14, y: 112, ex: -22, ey: 59 };
  const reading = num === 1 ? chin : hold;
  const r = num === 1 ? mix(chin, raised, point) : mix(raised, hanging, rest);
  const target = (p: Pose, side: 1 | -1) => ({
    x: p.x * side,
    y: p.y,
    elbowBend: 0,
    elbowPoint: { x: p.ex * side, y: p.ey },
  });
  const legs = idleLegs(actor, 'front', scale);
  return {
    sheet: { released, sag },
    props: {
      ...base,
      x,
      y: standingY(actor, seatY, scale, 'front'),
      scale,
      view: 'front',
      gesture: 'idle',
      headTiltOffset: -3,
      rightArmTarget: target(r, 1),
      leftArmTarget: target(reading, -1),
      handGesture: point > 0.5 ? 'point' : num === 1 ? 'hold' : 'idle',
      leftHandGesture: 'hold',
      // Legs slightly apart.
      performanceOverride: {
        leftLegTarget: { ...legs.leftLegTarget, x: legs.leftLegTarget.x + 7 },
        rightLegTarget: { ...legs.rightLegTarget, x: legs.rightLegTarget.x - 7 },
      },
    },
  };
};

export const hungAct = (ctx: ActContext): HungAct => {
  const { num, scene, t, dur, timeSec } = ctx;
  const actor = ACTORS.hung;
  const { x, seatY, scale, view } = st.hung;
  const base: Partial<CastProps> = {
    emotion: pick(HUNG_EMOTION, num, 'smug'),
    tshirtPrint: { component: <CannonPrint />, scale: 0.9, wear: 0.25 },
  };
  const still = { wobbleDeg: 0, dx: 0 };

  if (num <= 3) {
    return {
      ...hungOnChair(ctx, base),
      onFeet: true,
      chair: { wobbleDeg: ctx.speaking ? Math.sin(timeSec * 17) : 0, dx: 0 },
    };
  }

  const seatRootY = seatedY(actor, seatY, scale, view);
  const chair = { wobbleDeg: 0, dx: -4 };
  const seated: CastProps = { ...base, x: x + chair.dx, y: seatRootY, scale, view, gesture: 'sit_low_stool' };

  /* S04: knee bend → hop to the floor beside the chair → drop onto it, turning to three-quarter mid-hop. */
  if (num === 4 && t < JUMP_SEC) {
    const p = t / JUMP_SEC;
    const soles = sockets(actor, seated);
    const floorY = Math.max(soles.leftAnkle!.y, soles.rightAnkle!.y) + SOLE_BELOW_ANKLE * scale;
    const fromY = standingY(actor, seatY, scale, 'front');
    if (p < 0.2) {
      const crouch = Math.sin((p / 0.2) * Math.PI);
      return {
        props: { ...base, scale, x, y: fromY + crouch * 10, view: 'front', gesture: 'idle', squashYOffset: -0.07 * crouch },
        onFeet: true,
        chair: still,
      };
    }
    if (p < 0.72) {
      const q = (p - 0.2) / 0.52;
      const hopView: CastView = q < 0.5 ? 'front' : view;
      return {
        props: {
          ...base,
          scale,
          x: lerp(x, LAND_X, q),
          y: lerp(fromY, standingY(actor, floorY, scale, view), q) - Math.sin(q * Math.PI) * 64,
          view: hopView,
          gesture: 'idle',
        },
        onFeet: true,
        chair: still,
      };
    }
    const q = (p - 0.72) / 0.28;
    const blend = standToSit(actor, view, scale, standingY(actor, floorY, scale, view), seatRootY, q);
    return {
      props: {
        ...base,
        scale,
        x: lerp(LAND_X, x + chair.dx, q),
        y: blend.y,
        view,
        gesture: 'idle',
        performanceOverride: blend.performanceOverride,
      },
      onFeet: true,
      chair: { wobbleDeg: 0, dx: chair.dx * q },
    };
  }

  const face = { r: hungDefinition.baseAppearance.proportions.headRadius, turnX: 0.5 };
  const props: CastProps = {
    ...seated,
    customSlots:
      num === 24 || scene === 2
        ? {
            ears: (
              <>
                {num === 24 && (
                  <g opacity={ramp(t, 0, 4 / 30)}>
                    <PaleOverlay {...face} />
                  </g>
                )}
                {scene === 2 && <EyeBags {...face} />}
                {(num === 29 || num >= 32) && <PooledTears {...face} timeSec={timeSec} />}
              </>
            ),
          }
        : undefined,
  };
  /*
   * A kit pose override (slam table, thigh slap) seats the hips higher than `sit_low_stool`: re-seat them on the stool top.
   */
  const withSeat = (p: CastProps): CastProps => {
    if (!p.poseOverride) return p;
    const sit = sockets(actor, { ...p, poseOverride: undefined }).leftAnkle;
    const posed = sockets(actor, p).leftAnkle;
    // The override's legs hang from higher hips: drop the whole body by the ankle difference.
    return sit && posed ? { ...p, y: (p.y ?? 0) + (sit.y - posed.y) } : p;
  };
  const done = (extra: Partial<CastProps>, glass?: HungAct['glass']): HungAct => ({
    props: withSeat({ ...props, ...extra }),
    onFeet: false,
    chair,
    glass,
  });

  /* S04: one light fist tap on "bất bại" (hit ≈ 0.65 s). */
  if (num === 4 && t < 1.05) return done({ poseOverride: hungPoses.slamTable(ramp(t, 0.35, 0.5)), leftHandGesture: 'fist' });
  /* S08: snaps his head toward Cường (SCREEN-RIGHT). */
  if (num === 8) return done({ headTiltOffset: 9 * ramp(t, 0.35, 0.12), eyeLookX: ramp(t, 0.35, 0.1) });
  /* S13: the slam lands on the first syllable (progress 0.6 = contact). */
  if (num === 13) return done({ poseOverride: hungPoses.slamTable(ramp(t, AT.slam - ctx.timeSec + t - 0.24, 0.4)) });
  /* S14: fist raised to face height, chest out. */
  if (num === 14) {
    return done({
      rightArmTarget: arm(actor, view, 'right', 36, -40 + Math.sin(timeSec * 14) * 5),
      handGesture: 'fist',
      headPitchOffset: -6,
    });
  }
  /* S15: the fist sinks slowly. */
  if (num === 15) {
    const p = ramp(t, 0.15, dur - 0.2);
    return done({
      rightArmTarget: blendArm(arm(actor, view, 'right', 36, -40), arm(actor, view, 'right', 40, 62), p),
      handGesture: 'fist',
    });
  }
  /* S20: laughing and rocking, two thigh slaps. */
  if (num === 20) {
    const rock = Math.sin(ctx.perfT * Math.PI * 8);
    return done({
      poseOverride: hungPoses.thighSlap((t % 0.25) / 0.25),
      bodyLeanOffset: rock * 6,
      headTiltOffset: rock * 5,
    });
  }
  /* S24: gulp (a small head bob), sweat. */
  if (num === 24) {
    const gulp = Math.sin(ramp(t, 0.15, 0.25) * Math.PI);
    return done({ headPitchOffset: gulp * 11, performanceOverride: { sweat: { level: 1, timeSec } } });
  }

  if (scene === 2) {
    // Hunched over the tea glass held at his chest in both hands.
    /* S29: lifts his eyes from the glass toward Cường (SCREEN-RIGHT). */
    const lookUp = num === 29 ? ramp(t, 0.35, 0.5) : num === 30 || num === 31 ? 1 : 0;
    /* S29 "cắt được chuỗi hòa": toast to chin height, then down. */
    /*
     * S33: head and torso ~18° toward SCREEN-LEFT onto Tuấn's shoulder; the hips stay on the seat.
     * He stays there through S34, then sits up straight in S35.
     */
    const lean = num === 33 ? ramp(t, 0, 0.4) : num === 34 ? 1 : 0;
    const upright = num === 35;
    /* S34 "[sniffles]": one small bob of the head (≈ 2 px). */
    const sniff = num === 34 ? Math.sin(ramp(timeSec, AT.sniff, 0.3) * Math.PI) : 0;
    const toast =
      num === 29 ? ramp(timeSec, AT.catDuoc, 0.35) * (1 - ramp(timeSec, AT.catDuoc + 0.95, 0.35)) : 0;
    /* Blending the two solved poses swings the elbows down under the glass instead of flipping the IK branch. */
    const glassArm = (side: 'left' | 'right') => {
      const length = hungDefinition.baseAppearance.proportions.armLength;
      const solved = (hand: { x: number; y: number }): ArmTarget => ({
        ...hand,
        elbowBend: 0.55,
        elbowPoint: naturalElbowPole(hand, length, view, side),
      });
      return blendArm(
        solved(side === 'right' ? { x: 52, y: 46 } : { x: 16, y: 46 }),
        solved(side === 'right' ? { x: 62, y: -8 } : { x: 36, y: -8 }),
        toast
      );
    };
    return done(
      {
        rightArmTarget: glassArm('right'),
        leftArmTarget: glassArm('left'),
        handGesture: 'hold',
        leftHandGesture: 'hold',
        bodyLeanOffset: upright ? 0 : lerp(8, -18, lean),
        headTiltOffset: upright ? 0 : -7 * lean,
        headPitchOffset: upright
          ? 0
          : (lean > 0 ? lerp(10, 2, lean) : lerp(12, -2, lookUp) - 5 * toast) + SNIFF_PITCH * sniff,
        eyeLookX: upright ? 0 : lookUp * (1 - lean),
        eyeLookY: upright ? 0 : 0.9 * (1 - lookUp) * (1 - lean),
      },
      'both'
    );
  }

  return done({});
};

/* ======================================================================== Lực */

const LUC_EMOTION: Partial<Record<number, EmotionType>> = {
  6: 'neutral_proud',
  7: 'neutral_proud',
  12: 'happy_bright',
  15: 'flat',
  16: 'squint',
  17: 'squint',
  18: 'smug',
  23: 'excited_gossip',
  24: 'smug',
  30: 'excited_gossip',
  33: 'smug',
  34: 'smug',
  35: 'laugh',
};

/** S06 real-time milestones (seconds into the shot). */
export const S06_SEC = { hem: 0.15, pull: 0.25, overhead: 0.65, down: 1.1 };
export const POOF_SEC = 0.4;
/** The outer layer comes off at this point of the poof. */
export const POOF_SWAP = 0.4;

export const CIRCLE_SEC = { from: 0.35, to: 1.45 };
/** S12 circle drawn with the CHAR-RIGHT index finger (shoulder-relative rig units). */
export const circleHand = (t: number) => {
  const a = -Math.PI / 2 + ramp(t, CIRCLE_SEC.from, CIRCLE_SEC.to - CIRCLE_SEC.from) * Math.PI * 2;
  return { x: -26 + Math.cos(a) * 30, y: 2 + Math.sin(a) * 30 };
};

export const CHOP_SEC = { raise: 0.45, hit: 0.6 };
/** Chop clock: the arm is up as "Cắt" starts. */
export const chopTime = (timeSec: number) => timeSec - (AT.catMotPhat - CHOP_SEC.raise + 0.05);
/** S30 vertical chop: raise, then cut down. */
export const chopHand = (t: number) => {
  const up = ramp(t, 0.1, CHOP_SEC.raise - 0.1);
  const down = ramp(t, CHOP_SEC.raise, CHOP_SEC.hit - CHOP_SEC.raise);
  return { x: lerp(lerp(-10, -34, up), 16, down), y: lerp(lerp(70, -46, up), 62, down) };
};

/**
 * The S30 chop arm. The hand passes close to the shoulder on the way up, so the elbow is not re-solved per frame:
 * it travels between three solved elbows (start, raised, end), all out to the side and below the shoulder.
 */
export const chopArm = (since: number): ArmTarget => {
  const hand = chopHand(since);
  const length = lucDefinition.baseAppearance.proportions.armLength;
  /* CHAR-RIGHT in front view: outward = SCREEN-LEFT, so take the solution with the smaller x. */
  const elbowAt = ({ x, y }: { x: number; y: number }) => {
    const d = Math.hypot(x, y);
    const h = Math.sqrt(Math.max(0, (length / 2) ** 2 - (d / 2) ** 2)) / d;
    const one = { x: x / 2 - y * h, y: y / 2 + x * h };
    const two = { x: x / 2 + y * h, y: y / 2 - x * h };
    return one.x < two.x ? one : two;
  };
  const start = elbowAt(chopHand(0));
  const raised = elbowAt(chopHand(CHOP_SEC.raise));
  const end = elbowAt(chopHand(CHOP_SEC.hit));
  const up = ramp(since, 0.1, CHOP_SEC.raise - 0.1);
  const down = ramp(since, CHOP_SEC.raise, CHOP_SEC.hit - CHOP_SEC.raise);
  return {
    ...hand,
    elbowBend: 0.55,
    elbowPoint: {
      x: lerp(lerp(start.x, raised.x, up), end.x, down),
      y: lerp(lerp(start.y, raised.y, up), end.y, down),
    },
  };
};

/** Lực's props with his CHAR-RIGHT hand at a shoulder-relative point: used to sample motion trails. */
export const withRightHand = (props: CastProps, hand: { x: number; y: number }): CastProps => ({
  ...props,
  rightArmTarget: arm(ACTORS.luc, 'front', 'right', hand.x, hand.y),
});

const smooth = (p: number) => p * p * (3 - 2 * p);

/** Rest-of-body facts the shirt pull needs (rig units): arm length and the hem point seen from each shoulder. */
const hemFrom = (side: 'left' | 'right') => {
  const { appearance, performance } = state(ACTORS.luc, {
    view: EP_ENTER_RIGHT.view,
    scale: st.luc.scale,
    gesture: 'idle',
  });
  const rig = computeCharacterRig(appearance, performance);
  const shoulder = side === 'left' ? rig.leftShoulder : rig.rightShoulder;
  const hip = side === 'left' ? rig.leftHip : rig.rightHip;
  const out = side === 'left' ? 1 : -1;
  return { length: appearance.proportions.armLength, x: hip.x + out * 9 - shoulder.x, y: hip.y - 18 - shoulder.y };
};

/**
 * One arm of the shirt pull: `p` 0 = gripping the hem at the hip, 1 = as high as the arm reaches (his arms are
 * short for the head: the hands end beside its top). The hand travels an arc round the shoulder on its own side;
 * upper arm and forearm always keep their natural length. The far (CHAR-RIGHT) arm opens wider so the head
 * does not hide its hand.
 */
const shirtPull = (side: 'left' | 'right', p: number): ArmTarget => {
  const out = side === 'left' ? 1 : -1;
  const hem = hemFrom(side);
  const half = hem.length / 2;
  const from = Math.atan2(hem.x * out, hem.y);
  const reach0 = Math.min(hem.length * 0.97, Math.hypot(hem.x, hem.y));
  const bend0 = Math.sqrt(half * half - (reach0 / 2) ** 2);
  const angle = lerp(from, ((side === 'left' ? 165 : 148) * Math.PI) / 180, p);
  /* Signed elbow offset: outward at the hip, straight through ~50°, then below / outside on the way up. */
  const deg = (angle * 180) / Math.PI;
  const start = (from * 180) / Math.PI;
  const bend =
    deg < 50
      ? lerp(bend0, 0, clamp01((deg - start) / Math.max(1, 50 - start)))
      : -lerp(0, hem.length * 0.22, clamp01((deg - 50) / 40)) * (1 - 0.7 * clamp01((deg - 100) / 45));
  const reach = 2 * Math.sqrt(half * half - bend * bend) * 0.995;
  const hand = { x: out * reach * Math.sin(angle), y: reach * Math.cos(angle) };
  return {
    ...hand,
    elbowBend: 0,
    elbowPoint: {
      x: hand.x / 2 + out * Math.cos(angle) * bend,
      y: hand.y / 2 - Math.sin(angle) * bend,
    },
  };
};

/** A low hand beside the body with the elbow solved outward, so neither arm segment stretches. */
const hanging = (side: 'left' | 'right', hand: { x: number; y: number }): ArmTarget => {
  const out = side === 'left' ? 1 : -1;
  const length = lucDefinition.baseAppearance.proportions.armLength;
  const d = Math.hypot(hand.x, hand.y);
  const k = Math.min(1, (length * 0.995) / Math.max(1, d));
  const x = hand.x * k;
  const y = hand.y * k;
  const bend = Math.sqrt(Math.max(0, (length / 2) ** 2 - ((d * k) / 2) ** 2));
  return {
    x,
    y,
    elbowBend: 0,
    elbowPoint: { x: x / 2 + ((out * y) / (d * k)) * bend, y: y / 2 - ((out * x) / (d * k)) * bend },
  };
};

export const lucAct = (ctx: ActContext): { props: CastProps; standing: boolean } => {
  const { num, t, timeSec } = ctx;
  const actor = ACTORS.luc;
  const standing = num === 6 || num === 7;
  const view: CastView = standing ? EP_ENTER_RIGHT.view : st.luc.view;
  const scale = st.luc.scale;
  const poof = clamp01((timeSec - ctx.poofAtSec) / POOF_SEC);
  const outerOn = timeSec < ctx.poofAtSec + POOF_SEC * POOF_SWAP;
  /* S06: one step in from SCREEN-RIGHT. */
  const stepIn = num === 6 ? ramp(t, 0, S06_SEC.pull) : 1;
  const tagSwing = Math.sin(timeSec * 3) * 3;

  const props: CastProps = {
    ...(standing
      ? {
          x: lerp(EP_ENTER_RIGHT.x + 46, EP_ENTER_RIGHT.x, stepIn),
          y: standingY(actor, EP_ENTER_RIGHT.footY, scale, view) - Math.sin(stepIn * Math.PI) * 14,
          gesture: 'idle' as const,
        }
      : { x: st.luc.x, y: seatedY(actor, st.luc.seatY, scale, view), gesture: 'sit_low_stool' as const }),
    view,
    scale,
    emotion: pick(LUC_EMOTION, num, 'sleepy_heavy'),
    outfit: { ...lucEp09Outfit(outerOn), layeredTeePoofProgress: poof },
    customSlots: {
      torsoFront: (
        <>
          {!outerOn && <CrownBadge />}
          {!outerOn && <CollarPriceTag swingDeg={tagSwing} />}
          {num >= 8 && <ShoulderShirt shoulderWidth={lucDefinition.baseAppearance.proportions.shoulderWidth} />}
        </>
      ),
    },
  };
  const done = (extra: Partial<CastProps>) => ({ props: { ...props, ...extra }, standing });
  const open = { fingersUp: 4 as const, spread: 1 };
  /** CHAR-RIGHT palm patting the shirt (front view: the chest, SCREEN-LEFT of centre). The elbow stays fixed out to the side; only the forearm swings. */
  const patRight = (): ArmTarget => {
    const pat = Math.abs(Math.sin(timeSec * 9)) * 12;
    const length = lucDefinition.baseAppearance.proportions.armLength;
    const rest = { x: 4, y: 42 };
    const d = Math.hypot(rest.x, rest.y);
    const h = Math.sqrt(Math.max(0, (length / 2) ** 2 - (d / 2) ** 2)) / d;
    /* Fixed elbow: the solution outward of the body (smaller x for the CHAR-RIGHT arm in front view). */
    const elbowPoint = { x: rest.x / 2 - rest.y * h, y: rest.y / 2 + rest.x * h };
    return { ...arm(actor, 'front', 'right', 10 - pat, 42), elbowBend: 0, elbowPoint };
  };

  /* S06: grab the red hem at the hips, pull it up over the head, then bring the arms down. */
  if (num === 6) {
    const idle = state(actor, { view, scale, gesture: 'idle' }).performance;
    const grab = smooth(ramp(t, 0.02, S06_SEC.hem - 0.02));
    const pull = smooth(ramp(t, S06_SEC.pull, S06_SEC.overhead - S06_SEC.pull));
    const lower = smooth(ramp(t, S06_SEC.overhead + 0.05, S06_SEC.down - S06_SEC.overhead - 0.05));
    const settle = ramp(t, S06_SEC.down - 0.08, 0.14);
    const armAt = (side: 'left' | 'right') => {
      const rest = side === 'left' ? idle.leftArmTarget : idle.rightArmTarget;
      const pulled = shirtPull(side, pull * (1 - lower));
      const between = (a: ArmTarget, b: ArmTarget, p: number) =>
        hanging(side, { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) });
      if (grab < 1) return between(rest, pulled, grab);
      return settle <= 0 ? pulled : between(pulled, rest, settle);
    };
    const gripping = grab > 0.6 && t < S06_SEC.overhead + 0.05;
    return done({
      rightArmTarget: armAt('right'),
      leftArmTarget: armAt('left'),
      handGesture: gripping ? 'fist' : 'idle',
      leftHandGesture: gripping ? 'fist' : 'idle',
      headPitchOffset: -9 * ramp(t, S06_SEC.pull, 0.3),
    });
  }
  /* S07: at rest through the ramp and freeze, then a chest pat with the CHAR-LEFT hand (near) and nods. */
  if (num === 7) {
    const idle = state(actor, { view, scale, gesture: 'idle' }).performance;
    const since = timeSec - AT.lucLine;
    if (since < 0) return done({ headPitchOffset: -9 });
    const collar = sockets(actor, props).collar;
    const pat = Math.abs(Math.sin(since * 9)) * 14;
    const chest = worldArm(actor, props, 'left', { x: collar.x + pat * 0.8, y: collar.y + 42 * scale });
    return done({
      leftArmTarget: blendArm(hanging('left', idle.leftArmTarget), chest, ramp(since, 0, 0.2)),
      leftHandGesture: 'open',
      headPitchOffset: -8 + Math.abs(Math.sin(since * 4)) * 10,
    });
  }
  /* S12: leans in and draws a circle ("zero"). */
  if (num === 12) {
    const lean = { headPitchOffset: 7 * ramp(t, 0, 0.3) };
    if (t < CIRCLE_SEC.from - 0.15) return done(lean);
    return done({ ...withRightHand(props, circleHand(t)), handGesture: 'point', ...lean });
  }
  /* S15: head toward Hùng (SCREEN-LEFT). */
  if (num === 15) {
    const turn = ramp(t, 0, 4 / 30);
    return done({ headTiltOffset: -9 * turn, eyeLookX: -turn });
  }
  /* S16–S17: eyes up toward Phong (SCREEN-LEFT). */
  if (num === 16 || num === 17) return done({ eyeLookX: -1, eyeLookY: -0.8 });
  /* S18: pats the white shirt; on "mười lăm" both hands open, then one. */
  if (num === 18) {
    const count = timeSec - AT.muoiLam;
    if (count < 0) return done({ rightArmTarget: patRight(), handGesture: 'open' });
    const both: Partial<CastProps> =
      count < 0.5
        ? { leftArmTarget: arm(actor, 'front', 'left', 30, 4), leftHandGesture: 'count_fingers', leftHandCountFingers: open }
        : {};
    return done({
      rightArmTarget: arm(actor, 'front', 'right', -30, 4),
      handGesture: 'count_fingers',
      rightHandCountFingers: open,
      ...both,
    });
  }
  /* S23: two strong nods, then points at Hùng (SCREEN-LEFT) with the CHAR-RIGHT index finger. */
  if (num === 23) {
    const nod = t < 0.9 ? Math.abs(Math.sin((t / 0.45) * Math.PI)) : 0;
    const point = ramp(t, 0.9, 0.18);
    return done({
      headPitchOffset: nod * 16,
      ...(point > 0
        ? {
            rightArmTarget: blendArm(arm(actor, 'front', 'right', -20, 60), arm(actor, 'front', 'right', -86, 12), point),
            handGesture: 'point' as const,
          }
        : {}),
    });
  }
  /* S30: vertical chop with the CHAR-RIGHT hand on "Cắt một phát". */
  if (num === 30) {
    const since = chopTime(timeSec);
    if (since <= 0) return done({});
    const rest = state(actor, { view, scale, gesture: 'sit_low_stool' }).performance.rightArmTarget;
    return done({ rightArmTarget: blendArm(rest, chopArm(since), ramp(since, 0, 0.2)), handGesture: 'open' });
  }
  return done({});
};

/* ======================================================================== Cường */

const CUONG_EMOTION: Partial<Record<number, EmotionType>> = {
  2: 'flat',
  4: 'smug',
  5: 'smug',
  8: 'mocking',
  9: 'smug',
  14: 'flat',
  15: 'flat',
  18: 'mocking',
  22: 'soft_smile',
  27: 'soft_smile',
  28: 'soft_smile',
  29: 'smug',
  30: 'smug',
  33: 'smug',
  34: 'smug',
  35: 'laugh',
};

export const cuongAct = (ctx: ActContext): CastProps => {
  const { num, scene, t, timeSec } = ctx;
  const actor = ACTORS.cuong;
  const { scale, x, seatY, view } = st.cuong;
  /** S02 "Hay hơn thật": the eyes slide toward Hùng. S05 "thắng.": the big grin. */
  const aside = num === 2 ? ramp(timeSec, AT.hay2, 0.2) : 0;
  const grin = num === 5 && timeSec >= AT.thang;
  const emotion = aside > 0.5 ? 'mocking' : grin ? 'cheeky' : pick(CUONG_EMOTION, num, 'neutral_proud');
  const { shoulderWidth, torsoHeight } = cuongDefinition.baseAppearance.proportions;
  const belt = `translate(${-shoulderWidth * 0.26} ${torsoHeight * 0.96})`;

  if (scene === 2) {
    // Two steps in from SCREEN-RIGHT, arms crossed, then searching: SCREEN-RIGHT, then SCREEN-LEFT.
    const side = EP_ENTER_RIGHT.view;
    const crossed = state(actor, { view: side, scale, gesture: 'arms_crossed' }).performance;
    const stride =
      getLocomotionCycleDistance('walk', cuongDefinition.baseAppearance.proportions, -0.5) * scale;
    const walked = num === 28 ? ramp(t, 0, 0.95) : 1;
    const walking = walked < 1;
    const gait = walkPose(actor, side, scale, walked * stride, stride);
    const seen = num === 28 ? t : 10;
    const look = num === 28 ? ramp(seen, 0.95, 0.15) - 2 * ramp(seen, 1.65, 0.2) : -0.6;
    return {
      x: EP_ENTER_RIGHT.x + (1 - walked) * stride,
      y: standingY(actor, EP_ENTER_RIGHT.footY, scale, side) + (walking ? gait.bounceY * scale : 0),
      view: side,
      scale,
      gesture: 'arms_crossed',
      ...(walking
        ? {
            poseOverride: {
              ...gait.pose,
              leftArmTarget: crossed.leftArmTarget,
              rightArmTarget: crossed.rightArmTarget,
              leftHand: crossed.leftHand,
              rightHand: crossed.rightHand,
            },
          }
        : {}),
      emotion: num === 28 ? (timeSec >= AT.hopBao ? 'mocking' : 'soft_smile') : emotion,
      eyeLookX: look,
      headTiltOffset: look * 9,
      customSlots: {
        torsoFront: (
          <g transform={belt}>
            <CuongKeychain scale={0.55} timeSec={ctx.perfSec} />
          </g>
        ),
      },
    };
  }

  /* S02: a sip of tea (CHAR-LEFT, near) before he speaks. */
  const sip = num === 2 ? ramp(t, 0.05, 0.3) * (1 - ramp(t, 0.7, 0.28)) : 0;
  const look: Partial<CastProps> =
    num === 2
      ? { eyeLookX: lerp(0.5, -1, aside) }
      : num === 5
        ? { performanceOverride: { browAsymmetry: timeSec >= AT.bat && !grin ? 7 : 0 } }
        : num === 8
          ? { headTiltOffset: 13 * ramp(t, 0.1, 0.12) * (1 - 0.4 * ramp(t, 0.6, 0.3)) }
          : num === 15
            ? { headTiltOffset: -9 * ramp(t, 0, 4 / 30), eyeLookX: -ramp(t, 0, 4 / 30) }
            : {};
  return {
    x,
    y: seatedY(actor, seatY, scale, view),
    view,
    scale,
    gesture: 'sit_low_stool',
    emotion,
    // CHAR-LEFT (near): tea glass. CHAR-RIGHT (far): keychain + tissue.
    leftArmTarget: blendArm(arm(actor, view, 'left', -40, 52), arm(actor, view, 'left', -34, -22), sip),
    ...look,
    rightArmTarget: arm(actor, view, 'right', -52, 58),
    leftHandGesture: 'hold',
    handGesture: 'hold',
    customSlots: {
      rightHand: (
        <CuongKeychain
          timeSec={ctx.perfSec}
          wipePhase={(ctx.perfSec / 0.5) % 1}
        />
      ),
      torsoFront: (
        <g transform={belt}>
          <BeltRing />
        </g>
      ),
    },
  };
};

/* ======================================================================== Phong */

const PHONG_EMOTION: Partial<Record<number, EmotionType>> = {
  10: 'smug',
  11: 'mocking',
  15: 'flat',
  16: 'squint',
  17: 'smug',
  18: 'frozen_smile',
  19: 'wistful_sad',
  31: 'mocking',
  33: 'relaxed_closed',
};

type Hand = 'open' | 'two' | 'one' | 'fist';
const HAND: Record<Hand, Partial<CastProps>> = {
  open: { handGesture: 'count_fingers', rightHandCountFingers: { fingersUp: 4, spread: 1 } },
  two: { handGesture: 'count_fingers', rightHandCountFingers: { fingersUp: 2, spread: 1 } },
  one: { handGesture: 'count_fingers', rightHandCountFingers: { fingersUp: 1 } },
  fist: { handGesture: 'fist' },
};
/** S11: two fingers → fist held out toward SCREEN-RIGHT → slow open (empty). */
export const S11_OPEN_SEC = 0.75;

/** S10: open hand on "mười lăm cúp", two fingers by the cheek on "Chelsea hai". S19: 2 → 1 → 0 (real time). */
const phongHand = (num: number, t: number, timeSec: number): Hand | undefined => {
  if (num === 10) {
    if (timeSec >= AT.chelsea) return 'two';
    return timeSec >= AT.muoiLamCup && timeSec < AT.muoiLamCup + 0.8 ? 'open' : undefined;
  }
  if (num === 11) return t < 0.3 ? 'two' : t < S11_OPEN_SEC ? 'fist' : 'open';
  if (num === 17 || num === 18) return 'two';
  if (num === 31) return timeSec >= AT.duCup && timeSec < AT.phongEnd ? 'two' : undefined;
  if (num === 19) return t < 0.275 ? 'two' : t < 0.525 ? 'one' : 'fist';
  return undefined;
};

/** `slide` 0..1 is the peek-out from behind the fan. */
export const phongAct = (ctx: ActContext, slide: number): CastProps => {
  const { num, scene, t, perfSec } = ctx;
  const actor = ACTORS.phong;
  const view = EP_PEEK_LEFT.view;
  /* S31: one sip before he speaks. */
  const sip = num === 31 ? ramp(t, 0.25, 0.22) * (1 - ramp(t, 0.6, 0.2)) : 0;
  /* S19 / S31: slides back behind the fan and drops out of sight. */
  const hide = num === 19 ? ramp(t, 0.72, 0.15) : num === 31 ? ramp(ctx.timeSec, AT.phongEnd + 0.1, 0.15) : 0;
  const enough = num === 31 && ctx.timeSec >= AT.duCup;
  const lean = num === 31 ? ramp(ctx.timeSec, AT.coPhaiKhoe, 0.2) : 0;
  const out = slide * (1 - hide);
  const peekTilt = EP_PEEK_LEFT.peekTiltDeg * out;
  const pose: CastProps = { view, scale: EP_PEEK_LEFT.scale, gesture: 'idle', headTiltOffset: peekTilt - 12 * sip };
  // The face is anchored without the sip tilt, so the body does not shift with it.
  const face = sockets(actor, { ...pose, headTiltOffset: peekTilt, x: 0, y: 0 }).faceCenter;
  const hand = phongHand(num, t, ctx.timeSec);
  const held = num === 11 ? ramp(t, 0.3, 0.25) : 0;
  const look: Partial<CastProps> =
    num === 15
      ? { eyeLookX: 1, eyeLookY: 0.6 }
      : num === 16
        ? { eyeLookX: 1, eyeLookY: 0.8 }
        : num === 17
          ? { headPitchOffset: -9 }
          : lean > 0
            ? { headPitchOffset: -12 * lean }
            : {};
  return {
    ...pose,
    x: EP_PEEK_LEFT.headX + EP_PEEK_LEFT.peekDx * out - 130 * hide - face.x,
    y: EP_PEEK_LEFT.headY + 230 * hide - face.y,
    emotion: sip > 0.5 || enough ? 'relaxed_closed' : num === 31 ? 'smug' : pick(PHONG_EMOTION, num, 'smug_neutral'),
    // The fan blows his spikes toward SCREEN-RIGHT.
    secondary: { hairSway: 0.55 + 0.35 * Math.sin(perfSec * 19) },
    ...look,
    ...(hand
      ? { rightArmTarget: blendArm(arm(actor, view, 'right', 54, -46), arm(actor, view, 'right', 86, -22), held), ...HAND[hand] }
      : {}),
    ...(scene === 2
      ? {
          // CHAR-LEFT (far): the tea glass, up to his mouth for the sip.
          leftArmTarget: arm(actor, view, 'left', lerp(46, 22, sip), lerp(-34, -50, sip)),
          leftHandGesture: 'hold' as const,
        }
      : {}),
  };
};

/* ======================================================================== Tuấn */

const WALK_SEC = 0.4;
const TUAN_FROM_X = -150;
/** S34 sniff: head pitch offset that moves the face ≈ 2 px. */
const SNIFF_PITCH = 3;
/** S35: his jaw drops; the hand stays on Hùng's shoulder. */
export const JAW_DROP_SEC = 0.1;
/** The kit's `surprised` face with the mouth opened as far as it goes. */
const JAW_OPEN = { open: 1, width: 0.45, round: 0.75, teeth: 0, tongue: 0.4, press: 0, tuck: 0 };

/** Seconds into S32 at which the two pats land. */
export const PAT_SEC = [1.05, 1.45] as const;

/** Hùng's shoulder on the SCREEN-LEFT side (the one next to Tuấn), in world px, with his lean. */
const nearShoulder = (hungProps: CastProps) => {
  const { appearance, performance } = state(ACTORS.hung, hungProps);
  const rig = computeCharacterRig(appearance, performance);
  const s = rig.leftShoulder.x < rig.rightShoulder.x ? rig.leftShoulder : rig.rightShoulder;
  const k = hungProps.scale ?? 1;
  return { x: (hungProps.x ?? 0) + s.x * k, y: (hungProps.y ?? 0) + (s.y + (performance.seatDrop ?? 0)) * k };
};

/**
 * S32: walks in from the SCREEN-LEFT edge, sits, pats Hùng's near shoulder twice with the CHAR-RIGHT hand and
 * leaves it there; the CHAR-LEFT hand stays at rest on his thigh.
 */
export const tuanAct = (ctx: ActContext, hungProps: CastProps): CastProps => {
  const { num, t } = ctx;
  const actor = ACTORS.tuan;
  const { x, seatY, scale, view } = st.tuan;
  /** Seconds since S32 began (S33 on is long after the gesture has settled). */
  const s = num >= 33 ? t + 10 : t;
  const dropped = num === 35 && t >= JAW_DROP_SEC;
  const move = ramp(s, 0, WALK_SEC);
  const seatRootY = seatedY(actor, seatY, scale, view);
  const soles = sockets(actor, { view, scale, gesture: 'sit_low_stool', x: 0, y: seatRootY });
  const floorY = Math.max(soles.leftAnkle!.y, soles.rightAnkle!.y) + SOLE_BELOW_ANKLE * scale;
  const sit = ramp(move, 0.65, 0.35);
  const standY = standingY(actor, floorY, scale, view);
  const blend = standToSit(actor, view, scale, standY, seatRootY, sit);
  const arrive = ramp(move, 0, 0.7);
  const walking = arrive < 1;
  const gait = walkPose(actor, view, scale, arrive * (x - TUAN_FROM_X), x - TUAN_FROM_X);
  const props: CastProps = {
    x: lerp(TUAN_FROM_X, x, arrive),
    y: walking ? standY + gait.bounceY * scale : blend.y,
    scale,
    view,
    gesture: 'idle',
    ...(walking ? { poseOverride: gait.pose } : { performanceOverride: blend.performanceOverride }),
    emotion: dropped ? 'surprised' : 'longing_gaze',
    // Eyes turn down toward Hùng (SCREEN-RIGHT).
    ...(dropped ? { mouthParams: JAW_OPEN, eyeLookX: 1, eyeLookY: 0.8 } : {}),
    tshirtPrint: { component: <DevilFacePrint />, wear: 0.5 },
  };
  const reach = ramp(s, 0.45, 0.25);
  if (reach <= 0) return props;
  const first = PAT_SEC[0] - 0.4;
  const pats = s > first && s < PAT_SEC[1] ? Math.abs(Math.sin(((s - first) / 0.4) * Math.PI)) * 16 : 0;
  const shoulder = nearShoulder(hungProps);
  const rest = sockets(actor, props).rightPalm;
  const target = { x: lerp(rest.x, shoulder.x, reach), y: lerp(rest.y, shoulder.y - 4 - pats, reach) };
  return { ...props, rightArmTarget: worldArm(actor, props, 'right', target), handGesture: 'open' };
};

/* ======================================================================== Chú Bảy, Bác Tài */

/** Fans himself; in S25 puts the fan down and reaches up for the shutter with the CHAR-LEFT hand. */
export const chuBayAct = (ctx: ActContext): CastProps => {
  const { num, t } = ctx;
  const timeSec = ctx.perfSec;
  const actor = ACTORS.chu_bay;
  const base: CastProps = { ...st.chu_bay, emotion: 'tired_monday' };
  /* S25: the fan goes down and the arm reaches up from the word "cãi". */
  const down = num === 25 ? ramp(ctx.timeSec, AT.cai, 0.2) : num > 25 ? 1 : 0;
  const up = num === 25 ? ramp(ctx.timeSec, AT.cai + 0.15, 0.3) : num > 25 ? 1 : 0;
  const turn = num === 15 ? ramp(t, 0, 4 / 30) : 0;
  const wave = Math.sin(timeSec * 7) * (1 - down);
  const fanHand = { x: lerp(-64 + wave * 5, -30, down), y: lerp(-24 + wave * 7, 90, down) };
  const props: CastProps = {
    ...base,
    ...(turn > 0 ? { emotion: 'flat' as const, headTiltOffset: -9 * turn, eyeLookX: -turn } : {}),
    y: (base.y ?? 0) - 6 * up,
    rightArmTarget:
      down > 0
        ? arm(actor, 'front', 'right', fanHand.x, fanHand.y)
        : { ...st.chu_bay.rightArmTarget, ...fanHand },
    handGesture: 'hold',
    customSlots: down < 0.6 ? { rightHand: <HandFan rotationDeg={-18 + wave * 22} /> } : undefined,
  };
  if (up <= 0) return props;
  const palm = sockets(actor, props).leftPalm;
  const target = { x: palm.x + 20 * up, y: lerp(palm.y, 0, up) };
  return { ...props, leftArmTarget: worldArm(actor, props, 'left', target, true), leftHandGesture: 'open' };
};

/** S22: pops up into his ep07 peek, pushes the CHAR-LEFT hand on "tông thủng", chin on "lưới nhà anh". */
export const bacTaiAct = (ctx: ActContext): CastProps => {
  const actor = ACTORS.bac_tai;
  const spot = st.bac_tai;
  const pop = ramp(ctx.t, 0, 0.2);
  const pose: CastProps = {
    view: spot.view,
    scale: spot.scale,
    rotation: spot.rotation,
    headTiltOffset: spot.headTiltOffset,
    gesture: 'idle',
    emotion: 'flat',
  };
  const face = sockets(actor, { ...pose, x: 0, y: 0 }).faceCenter;
  const rise = (1 - pop) * (1 - pop) * 240;
  const props: CastProps = { ...pose, x: spot.faceTargetX - face.x, y: spot.faceTargetY - face.y + rise };
  const push = ramp(ctx.timeSec, AT.tong, 0.18) * (1 - ramp(ctx.timeSec, AT.tong + 0.6, 0.35));
  const jerk = ramp(ctx.timeSec, AT.luoi, 0.12) * (1 - ramp(ctx.timeSec, AT.luoi + 0.7, 0.3));
  const target = { x: spot.faceTargetX - 92 - push * 62, y: spot.faceTargetY + 34 + rise };
  return {
    ...props,
    headTiltOffset: (spot.headTiltOffset ?? 0) + 12 * jerk,
    performanceOverride: { browAngleOffset: -5 },
    leftArmTarget: worldArm(actor, props, 'left', target),
    leftHandGesture: 'palm_push',
  };
};
