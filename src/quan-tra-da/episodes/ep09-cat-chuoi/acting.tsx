/**
 * ep09 acting: one pure function per character returning their cast props (and custom slots) for a frame.
 * Prompt C/D drive cameras on top of these; nothing here touches the viewBox.
 */
import React from 'react';
import { computeSlamTable, computeThighSlap } from '@pinla/character-kit/presets/poses';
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
import {
  BeltRing,
  CollarPriceTag,
  CrownBadge,
  CuongKeychain,
  EyeBags,
  PaleOverlay,
  PooledTears,
  SHEET_W,
  ShoulderShirt,
  StatisticsSheet,
} from './props';
import { EP09_STAGING, EP_ENTER_RIGHT, EP_PEEK_LEFT, lucEp09Outfit } from './staging';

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
  /** Shot number 1–33. */
  num: number;
  scene: 1 | 2;
  /** Seconds since the shot started, and the shot length. */
  t: number;
  dur: number;
  timeSec: number;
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

/* ======================================================================== Hùng */

const HUNG_EMOTION: Partial<Record<number, EmotionType>> = {
  3: 'frozen_smile',
  4: 'defiant_desperate',
  5: 'frozen_smile',
  6: 'surprised',
  11: 'suspicious',
  13: 'provoking',
  14: 'provoking',
  15: 'provoking',
  17: 'frozen_smile',
  18: 'frozen_smile',
  19: 'forced_laugh',
  20: 'laugh',
  21: 'laugh',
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
};

/** S04 jump-down length. */
const JUMP_SEC = 0.35;
/** Where he lands, beside the chair, before dropping onto it. */
const LAND_X = st.hung.x + 52;

/** Hùng's seated poses (three_quarter_right, CHAR-RIGHT = near hand). */
export const hungPoses = {
  slamTable: (progress: number) =>
    computeSlamTable(progress, {
      side: 'right',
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
  /** Which hand(s) carry the scene-2 tea glass. */
  glass?: 'both' | 'right';
}

/** S01–S03: standing on the red chair, statistics sheet in hand (front view: CHAR-RIGHT = SCREEN-LEFT). */
const hungOnChair = (ctx: ActContext, base: Partial<CastProps>): CastProps => {
  const { num, t, timeSec } = ctx;
  const actor = ACTORS.hung;
  const { x, seatY, scale } = st.hung;
  const point = num === 1 ? ramp(timeSec, ctx.hayAtSec, 0.18) : 0;
  const sag = num === 3 ? ramp(t, 0, 0.5) : 0;
  const chestY = 55;
  const half = SHEET_W / 2 - 4;
  const shoulder = hungDefinition.baseAppearance.proportions.shoulderWidth / 2;
  const holdY = chestY + sag * 14;
  // Shoulder-relative targets: the CHAR-RIGHT shoulder is at -shoulder, the CHAR-LEFT at +shoulder.
  const right = { x: lerp(shoulder - half, -26, point), y: lerp(holdY, -62, point) };
  const legs = idleLegs(actor, 'front', scale);
  return {
    ...base,
    x,
    y: standingY(actor, seatY, scale, 'front'),
    scale,
    view: 'front',
    gesture: 'idle',
    headTiltOffset: -3,
    rightArmTarget: arm(actor, 'front', 'right', right.x, right.y),
    leftArmTarget: arm(actor, 'front', 'left', half - shoulder, holdY),
    handGesture: point > 0.5 ? 'point' : 'hold',
    leftHandGesture: 'hold',
    // Legs slightly apart.
    performanceOverride: {
      leftLegTarget: { ...legs.leftLegTarget, x: legs.leftLegTarget.x + 7 },
      rightLegTarget: { ...legs.rightLegTarget, x: legs.rightLegTarget.x - 7 },
    },
    customSlots: {
      // Once the other hand lets go, the sheet hangs from the CHAR-LEFT one.
      torsoFront: (
        <g transform={`translate(0 ${chestY + 4}) rotate(${-point * 12} ${half} 0)`}>
          <StatisticsSheet sag={sag} />
        </g>
      ),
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
      props: hungOnChair(ctx, base),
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
                {num === 24 && <PaleOverlay {...face} />}
                {scene === 2 && <EyeBags {...face} />}
                {(num === 29 || num >= 32) && <PooledTears {...face} timeSec={timeSec} />}
              </>
            ),
          }
        : undefined,
  };
  const done = (extra: Partial<CastProps>, glass?: HungAct['glass']): HungAct => ({
    props: { ...props, ...extra },
    onFeet: false,
    chair,
    glass,
  });

  if (num === 13) return done({ poseOverride: hungPoses.slamTable(ramp(t, 0.05, 0.6)) });
  if (num === 14) return done(hungPoses.raisedFist(timeSec));
  if (num === 20) return done({ poseOverride: hungPoses.thighSlap((t % 0.5) / 0.5) });
  if (num === 24) return done({ performanceOverride: { sweat: { level: 1, timeSec } } });

  if (scene === 2) {
    // Hunched over a tea glass; S29 raises it like a toast, S32–S33 lean 18° onto Tuấn's shoulder.
    if (num === 29) {
      const toast = ramp(t, 0.15, 0.3) * (1 - ramp(t, dur - 1.2, 0.4));
      if (toast > 0) return done({ ...hungPoses.toast(toast), headPitchOffset: 4 }, 'right');
    }
    const lean = num === 32 ? ramp(t, 0.45, 0.5) : num === 33 ? 1 : 0;
    return done(
      {
        ...hungPoses.holdGlass(),
        bodyLeanOffset: lerp(8, -18, lean),
        headTiltOffset: -7 * lean,
        headPitchOffset: lerp(10, 2, lean),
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
  18: 'squint',
  23: 'excited_gossip',
  24: 'smug',
  30: 'excited_gossip',
};

export const POOF_SEC = 0.4;
/** The outer layer comes off at this point of the poof. */
const POOF_SWAP = 0.4;

export const CIRCLE_SEC = { from: 0.35, to: 1.45 };
/** S12 circle drawn with the CHAR-RIGHT index finger (shoulder-relative rig units). */
export const circleHand = (t: number) => {
  const a = -Math.PI / 2 + ramp(t, CIRCLE_SEC.from, CIRCLE_SEC.to - CIRCLE_SEC.from) * Math.PI * 2;
  return { x: -26 + Math.cos(a) * 30, y: 2 + Math.sin(a) * 30 };
};

export const CHOP_SEC = { raise: 0.45, hit: 0.6 };
/** S30 vertical chop: raise, then cut down. */
export const chopHand = (t: number) => {
  const up = ramp(t, 0.1, CHOP_SEC.raise - 0.1);
  const down = ramp(t, CHOP_SEC.raise, CHOP_SEC.hit - CHOP_SEC.raise);
  return { x: lerp(lerp(-10, -34, up), 16, down), y: lerp(lerp(70, -46, up), 62, down) };
};

/** Lực's props with his CHAR-RIGHT hand at a shoulder-relative point: used to sample motion trails. */
export const withRightHand = (props: CastProps, hand: { x: number; y: number }): CastProps => ({
  ...props,
  rightArmTarget: arm(ACTORS.luc, 'front', 'right', hand.x, hand.y),
});

export const lucAct = (ctx: ActContext): { props: CastProps; standing: boolean } => {
  const { num, t, timeSec } = ctx;
  const actor = ACTORS.luc;
  const standing = num === 6 || num === 7;
  const view: CastView = standing ? EP_ENTER_RIGHT.view : st.luc.view;
  const scale = st.luc.scale;
  const poof = clamp01((timeSec - ctx.poofAtSec) / POOF_SEC);
  const outerOn = timeSec < ctx.poofAtSec + POOF_SEC * POOF_SWAP;

  const props: CastProps = {
    ...(standing
      ? { x: EP_ENTER_RIGHT.x, y: standingY(actor, EP_ENTER_RIGHT.footY, scale, view), gesture: 'idle' as const }
      : { x: st.luc.x, y: seatedY(actor, st.luc.seatY, scale, view), gesture: 'sit_low_stool' as const }),
    view,
    scale,
    emotion: pick(LUC_EMOTION, num, 'sleepy_heavy'),
    outfit: { ...lucEp09Outfit(outerOn), layeredTeePoofProgress: poof },
    customSlots: {
      torsoFront: (
        <>
          {!outerOn && <CrownBadge />}
          {!outerOn && <CollarPriceTag swingDeg={Math.sin(timeSec * 3) * 3} />}
          {num >= 8 && <ShoulderShirt shoulderWidth={lucDefinition.baseAppearance.proportions.shoulderWidth} />}
        </>
      ),
    },
  };
  const done = (extra: Partial<CastProps>) => ({ props: { ...props, ...extra }, standing });

  /* S06: both arms up (the kit's hop_celebrate arms) to throw the shirt off, chin raised. */
  if (num === 6) {
    if (timeSec >= ctx.poofAtSec + POOF_SEC) return done({ headPitchOffset: -9 });
    const cheer = state(actor, { view, scale, gesture: 'hop_celebrate' }).performance;
    return done({
      rightArmTarget: cheer.rightArmTarget,
      leftArmTarget: cheer.leftArmTarget,
      handGesture: 'open',
      leftHandGesture: 'open',
      headPitchOffset: -9,
    });
  }
  /* S07: chest pat with the CHAR-RIGHT hand, hero chin. */
  if (num === 7) {
    const collar = sockets(actor, props).collar;
    const pat = Math.abs(Math.sin(t * 9)) * 14;
    const target = { x: collar.x - pat * 0.8, y: collar.y + 42 * scale };
    return done({ headPitchOffset: -8, rightArmTarget: worldArm(actor, props, 'right', target), handGesture: 'open' });
  }
  /* S09: sleepy agreeing nod. */
  if (num === 9) return done({ headPitchOffset: Math.abs(Math.sin(t * 5)) * 9 });
  if (num === 12 && t >= CIRCLE_SEC.from - 0.15) {
    return done({ ...withRightHand(props, circleHand(t)), handGesture: 'point' });
  }
  /* S18: both hands open, then only one. */
  if (num === 18) {
    const open = { fingersUp: 4 as const, spread: 1 };
    const both: Partial<CastProps> =
      t < ctx.dur * 0.55
        ? { leftArmTarget: arm(actor, 'front', 'left', 30, 4), leftHandGesture: 'count_fingers', leftHandCountFingers: open }
        : {};
    return done({
      rightArmTarget: arm(actor, 'front', 'right', -30, 4),
      handGesture: 'count_fingers',
      rightHandCountFingers: open,
      ...both,
    });
  }
  /* S23: two strong nods, pointing at Hùng (SCREEN-LEFT) with the CHAR-RIGHT index finger. */
  if (num === 23) {
    const nod = t < 0.9 ? Math.abs(Math.sin((t / 0.45) * Math.PI)) : 0;
    return done({ headPitchOffset: nod * 16, rightArmTarget: arm(actor, 'front', 'right', -86, 12), handGesture: 'point' });
  }
  if (num === 30) return done({ ...withRightHand(props, chopHand(t)), handGesture: 'open' });
  return done({});
};

/* ======================================================================== Cường */

const CUONG_EMOTION: Partial<Record<number, EmotionType>> = {
  2: 'flat',
  4: 'smug',
  5: 'mocking',
  8: 'cheeky',
  9: 'smug',
  14: 'flat',
  18: 'mocking',
  22: 'soft_smile',
  27: 'soft_smile',
  28: 'soft_smile',
  29: 'smug',
  30: 'smug',
  33: 'cheeky',
};

/** S21 white sparkle, seconds into the shot. */
const SPARKLE = { from: 0.4, length: 0.3 };

export const cuongAct = (ctx: ActContext): CastProps => {
  const { num, scene, t, timeSec } = ctx;
  const actor = ACTORS.cuong;
  const { scale, x, seatY, view } = st.cuong;
  const emotion = pick(CUONG_EMOTION, num, 'neutral_proud');
  const { shoulderWidth, torsoHeight } = cuongDefinition.baseAppearance.proportions;
  const belt = `translate(${-shoulderWidth * 0.26} ${torsoHeight * 0.96})`;

  if (scene === 2) {
    // Standing, arms crossed, looking around; the keychain is back on his belt loop.
    const look = Math.sin(timeSec * 2.2);
    return {
      x: EP_ENTER_RIGHT.x,
      y: standingY(actor, EP_ENTER_RIGHT.footY, scale, EP_ENTER_RIGHT.view),
      view: EP_ENTER_RIGHT.view,
      scale,
      gesture: 'arms_crossed',
      emotion,
      eyeLookX: look,
      headTiltOffset: look * 9,
      customSlots: {
        torsoFront: (
          <g transform={belt}>
            <CuongKeychain scale={0.55} timeSec={timeSec} />
          </g>
        ),
      },
    };
  }

  const lift = num === 21 ? ramp(t, 0.05, 0.3) : 0;
  return {
    x,
    y: seatedY(actor, seatY, scale, view),
    view,
    scale,
    gesture: 'sit_low_stool',
    emotion,
    // CHAR-LEFT (near): tea glass. CHAR-RIGHT (far): keychain + tissue, lifted clear of his face in S21.
    leftArmTarget: arm(actor, view, 'left', -40, 52),
    rightArmTarget: arm(actor, view, 'right', lerp(-52, -98, lift), lerp(58, -40, lift)),
    leftHandGesture: 'hold',
    handGesture: 'hold',
    customSlots: {
      rightHand: (
        <CuongKeychain
          timeSec={timeSec}
          wipePhase={num === 21 ? undefined : (timeSec / 0.5) % 1}
          sparkle={num === 21 ? (t - SPARKLE.from) / SPARKLE.length : 0}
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
  15: 'squint',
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
/** S11: open → two fingers (his signature) → fist → slow open. */
export const S11_OPEN_SEC = 0.95;

const phongHand = (num: number, t: number): Hand | undefined => {
  if (num === 10) return 'open';
  if (num === 11) return t < 0.35 ? 'open' : t < 0.65 ? 'two' : t < S11_OPEN_SEC ? 'fist' : 'open';
  if (num === 17 || num === 18) return 'two';
  if (num === 19) return t < 0.25 ? 'two' : t < 0.5 ? 'one' : 'fist';
  return undefined;
};

/** `slide` 0..1 is the peek-out from behind the fan. */
export const phongAct = (ctx: ActContext, slide: number): CastProps => {
  const { num, scene, t, dur, timeSec } = ctx;
  const actor = ACTORS.phong;
  const view = EP_PEEK_LEFT.view;
  const sip = num === 31 ? ramp(t, dur - 0.85, 0.3) : 0;
  const peekTilt = EP_PEEK_LEFT.peekTiltDeg * slide;
  const pose: CastProps = { view, scale: EP_PEEK_LEFT.scale, gesture: 'idle', headTiltOffset: peekTilt - 12 * sip };
  // The face is anchored without the sip tilt, so the body does not shift with it.
  const face = sockets(actor, { ...pose, headTiltOffset: peekTilt, x: 0, y: 0 }).faceCenter;
  const hand = phongHand(num, t);
  return {
    ...pose,
    x: EP_PEEK_LEFT.headX + EP_PEEK_LEFT.peekDx * slide - face.x,
    y: EP_PEEK_LEFT.headY - face.y,
    emotion: sip > 0.5 ? 'relaxed_closed' : pick(PHONG_EMOTION, num, 'smug_neutral'),
    // The fan blows his spikes toward SCREEN-RIGHT.
    secondary: { hairSway: 0.55 + 0.35 * Math.sin(timeSec * 19) },
    ...(hand ? { rightArmTarget: arm(actor, view, 'right', 54, -46), ...HAND[hand] } : {}),
    ...(scene === 2
      ? {
          leftArmTarget: arm(actor, view, 'left', lerp(46, 22, sip), lerp(-34, -50, sip)),
          leftHandGesture: 'hold' as const,
        }
      : {}),
  };
};

/* ======================================================================== Tuấn */

const WALK_SEC = 0.4;

/** S32: walks in from the SCREEN-LEFT edge, sits, pats Hùng's shoulder twice and leaves the hand there. */
export const tuanAct = (ctx: ActContext, hungProps: CastProps): CastProps => {
  const { num, t } = ctx;
  const actor = ACTORS.tuan;
  const { x, seatY, scale, view } = st.tuan;
  /** Seconds since S32 began (S33 is long after the gesture has settled). */
  const s = num === 33 ? t + 10 : t;
  const walk = ramp(s, 0, WALK_SEC);
  const seatRootY = seatedY(actor, seatY, scale, view);
  const soles = sockets(actor, { view, scale, gesture: 'sit_low_stool', x: 0, y: seatRootY });
  const floorY = Math.max(soles.leftAnkle!.y, soles.rightAnkle!.y) + SOLE_BELOW_ANKLE * scale;
  const sit = ramp(walk, 0.65, 0.35);
  const blend = standToSit(actor, view, scale, standingY(actor, floorY, scale, view), seatRootY, sit);
  const props: CastProps = {
    x: lerp(-150, x, ramp(walk, 0, 0.8)),
    y: blend.y - Math.abs(Math.sin(walk * Math.PI * 3)) * 8 * (1 - sit),
    scale,
    view,
    gesture: 'idle',
    performanceOverride: blend.performanceOverride,
    emotion: 'longing_gaze',
    tshirtPrint: { component: <DevilFacePrint />, wear: 0.5 },
  };
  const reach = ramp(s, 0.45, 0.2);
  if (reach <= 0) return props;
  const pats = s > 0.65 && s < 1.45 ? Math.abs(Math.sin(((s - 0.65) / 0.4) * Math.PI)) * 16 : 0;
  const collar = sockets(ACTORS.hung, hungProps).collar;
  const rest = sockets(actor, props).leftPalm;
  const target = { x: lerp(rest.x, collar.x + 26, reach), y: lerp(rest.y, collar.y + 22 - pats, reach) };
  return { ...props, leftArmTarget: worldArm(actor, props, 'left', target), leftHandGesture: 'open' };
};

/* ======================================================================== Chú Bảy, Bác Tài */

/** Fans himself; in S25 puts the fan down and reaches up for the shutter with the CHAR-LEFT hand. */
export const chuBayAct = (ctx: ActContext): CastProps => {
  const { num, t, timeSec } = ctx;
  const actor = ACTORS.chu_bay;
  const base: CastProps = { ...st.chu_bay, emotion: 'tired_monday' };
  const down = num === 25 ? ramp(t, 0, 0.35) : num > 25 ? 1 : 0;
  const up = num === 25 ? ramp(t, 0.35, 0.4) : num > 25 ? 1 : 0;
  const wave = Math.sin(timeSec * 7) * (1 - down);
  const fanHand = { x: lerp(-64 + wave * 5, -30, down), y: lerp(-24 + wave * 7, 90, down) };
  const props: CastProps = {
    ...base,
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

/** S22 peek (ep07), with a short forward push of the CHAR-LEFT hand toward SCREEN-LEFT. */
export const bacTaiAct = (ctx: ActContext): CastProps => {
  const actor = ACTORS.bac_tai;
  const spot = st.bac_tai;
  const pose: CastProps = {
    view: spot.view,
    scale: spot.scale,
    rotation: spot.rotation,
    headTiltOffset: spot.headTiltOffset,
    gesture: 'idle',
    emotion: 'flat',
  };
  const face = sockets(actor, { ...pose, x: 0, y: 0 }).faceCenter;
  const props: CastProps = { ...pose, x: spot.faceTargetX - face.x, y: spot.faceTargetY - face.y };
  const push = ramp(ctx.t, 1.6, 0.18) * (1 - ramp(ctx.t, 2.2, 0.35));
  const target = { x: spot.faceTargetX - 92 - push * 62, y: spot.faceTargetY + 34 };
  return { ...props, leftArmTarget: worldArm(actor, props, 'left', target), leftHandGesture: 'palm_push' };
};
