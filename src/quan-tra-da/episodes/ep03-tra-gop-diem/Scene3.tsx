import React from 'react';
import { solveWorldArmTarget, solveWorldLegTarget, applySeatDrop } from '@pinla/character-kit/interaction';
import { resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { hungDefinition, hungOutfits } from '../../characters/hung';
import { tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters/tuan';
import type { OutfitSpec } from '../../shared/types';
import { naturalElbowBend } from '../../shared/shots/armIk';
import { buildLucEp03Outfit } from './outfits';
import { LucDrapedShirt } from './props/LucDrapedShirt';
import {
  BOOK_ON_TABLE, STAMP_ON_TABLE, notebookMarks, notebookStampPose, Scene3Notebook, WoodenStamp,
} from './props/Scene3Notebook';
import { S33_REACTION, SCENE3_CUE, type Scene3Timing } from './scene3Timing';
import { EP03_STAGING } from './staging';

type Arm = NonNullable<CastComponentProps['leftArmTarget']>;
type Point = { x: number; y: number };
type BookPose = Point & { scale: number; pitch: number; angle: number; open: number };
type StampPose = Point & { angle: number };
type HungScene = { props: CastComponentProps; book?: BookPose; stamp?: StampPose };

const HUNG = EP03_STAGING.characters.hung;
const TUAN = EP03_STAGING.characters.tuan;
const STOOL = EP03_STAGING.hungFootstool;
const CLOSE_MOUTH = {
  mouthParams: { open: 0, width: 0.42, round: 0, teeth: 0, tongue: 0, press: 0.8, tuck: 0 },
  speechCoupling: { headNodDeg: 0, browRaise: 0, breathBoost: 0, phraseEndBlink: 0, isSpeaking: false },
} satisfies CastComponentProps;
const HUNG_HUNCH = buildCastState(hungDefinition, hungOutfits, { ...HUNG, gesture: 'hunched' });
const { turnX: hungTurn } = resolveViewParameters(HUNG.view);
const leanBack = resolvePoseForView('lean_back_feet_up', hungTurn, HUNG_HUNCH.appearance.proportions);
const rightShade = resolvePoseForView('salute_shade', hungTurn, HUNG_HUNCH.appearance.proportions, false, undefined, { side: 'right' });

const HUNG_RIGHT_REST: Arm = { x: 17, y: 74, elbowBend: 0.65 };
const HUNG_LEFT_REST: Arm = { x: 30, y: 74, elbowBend: 0.55 };
const TUAN_LEFT_REST: Arm = { x: -20, y: 78, elbowBend: -0.65 };
const TUAN_RIGHT_REST: Arm = { x: -22, y: 72, elbowBend: -0.7 };
const { turnX: tuanTurn } = resolveViewParameters(TUAN.view);
const crossed = resolvePoseForView('arms_crossed', tuanTurn, tuanDefinition.baseAppearance.proportions);

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(t: number, a: number, b: number) {
  const p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}
function pulse(t: number, a: number, b: number, c: number) {
  return ease(t, a, b) * (1 - ease(t, b, c));
}
function mixPoint(a: Point, b: Point, t: number) {
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
}
function mixArm(a: Arm, b: Arm, t: number): Arm {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    ...mixPoint(a, b, t), elbowBend: mix(a.elbowBend, b.elbowBend, t),
    elbowPoint: a.elbowPoint && b.elbowPoint ? mixPoint(a.elbowPoint, b.elbowPoint, t) : undefined,
  };
}

function scene3Book(frame: number, timing: Scene3Timing, pocket: Point): BookPose | undefined {
  if (frame < timing.pickup) return undefined;
  const out = ease(frame, timing.pickup, timing.pickup + 12);
  const forward = ease(frame, timing.pickup + 8, timing.place - 10);
  const place = ease(frame, timing.place - 15, timing.place);
  const unfold = ease(frame, timing.pickup + 23, timing.place - 8);
  const close = ease(frame, timing.closeHit - 6, timing.closeHit);
  const passing = mixPoint({ x: pocket.x - 9, y: pocket.y - 11 }, { x: 195, y: 1225 }, out);
  const carried = mixPoint(passing, { x: 276, y: 1214 }, forward);
  return {
    ...mixPoint(carried, BOOK_ON_TABLE, place),
    scale: mix(0.53, BOOK_ON_TABLE.scale, out),
    pitch: mix(0.77, BOOK_ON_TABLE.pitch, place),
    angle: mix(-14, BOOK_ON_TABLE.angle, forward),
    open: unfold * (1 - close),
  };
}

function stampForWorld(frame: number, fps: number, timing: Scene3Timing): StampPose {
  if (frame < timing.place) return { ...STAMP_ON_TABLE, angle: 0 };
  const t = frame / fps;
  if (frame < timing.stamps.startFrame) {
    const raise = ease(t, SCENE3_CUE.raiseStamp - 0.34, SCENE3_CUE.raiseStamp + 0.02);
    const ready = ease(frame, timing.stamps.startFrame - 15, timing.stamps.startFrame);
    const first = notebookStampPose(timing.stamps.startFrame, timing);
    return {
      ...mixPoint(mixPoint(STAMP_ON_TABLE, { x: 309, y: 1131 }, raise), {
        x: BOOK_ON_TABLE.x + first.x * BOOK_ON_TABLE.scale,
        y: BOOK_ON_TABLE.y + (first.y * BOOK_ON_TABLE.pitch - first.lift) * BOOK_ON_TABLE.scale,
      }, ready),
      angle: -8 * raise * (1 - ready),
    };
  }
  const sample = notebookStampPose(Math.min(frame, timing.smear.endFrame - 1), timing);
  const park = ease(frame, timing.silence.startFrame + 2, timing.silence.endFrame - 2);
  const liftFromPage = 9 * Math.sin(park * Math.PI);
  return {
    ...mixPoint({
      x: BOOK_ON_TABLE.x + sample.x * BOOK_ON_TABLE.scale,
      y: BOOK_ON_TABLE.y + (sample.y * BOOK_ON_TABLE.pitch - sample.lift) * BOOK_ON_TABLE.scale,
    }, STAMP_ON_TABLE, park),
    y: mix(BOOK_ON_TABLE.y + (sample.y * BOOK_ON_TABLE.pitch - sample.lift) * BOOK_ON_TABLE.scale, STAMP_ON_TABLE.y, park) - liftFromPage,
    angle: sample.angle * (1 - park),
  };
}

export function scene3Hung(
  frame: number, fps: number, timing: Scene3Timing, outfit: OutfitSpec, spoken?: CastComponentProps
): HungScene | undefined {
  if (frame < timing.mock.startFrame) return undefined;
  if (frame >= timing.handoffEnd) {
    return { props: {}, book: { ...BOOK_ON_TABLE, open: 0 }, stamp: { ...STAMP_ON_TABLE, angle: 0 } };
  }
  const time = frame / fps;
  const sittingBack = ease(frame, timing.recover.startFrame, timing.recover.startFrame + 23);
  const leanForBook = pulse(frame, timing.retrieve.startFrame + 27, timing.place - 4, timing.stamps.startFrame + 8);
  const braceForClose = ease(frame, timing.closeHit - 13, timing.closeHit - 6) * (1 - ease(frame, timing.closeHit + 5, timing.closeHit + 23));
  const seedShot = frame >= timing.inner.startFrame && frame < timing.inner.endFrame;
  const seedLean = ease(frame, timing.inner.startFrame - 4, timing.inner.startFrame + 5) *
    (1 - ease(frame, timing.inner.endFrame - 4, timing.inner.endFrame + 6));
  const seedLift = seedShot ? pulse(frame, timing.inner.startFrame + 4, timing.inner.startFrame + 19, timing.inner.endFrame - 5) : 0;
  const stunned = frame >= timing.silence.startFrame && frame < timing.silence.endFrame;
  const lecturing = frame >= timing.retrieve.startFrame && frame < timing.stamps.startFrame;
  const answer = frame >= timing.counter.startFrame && frame < timing.counter.endFrame;
  const props: CastComponentProps = {
    ...HUNG, outfit, gesture: 'hunched', farArmOverFarLeg: false,
    seatDropOverride: HUNG_HUNCH.performance.seatDrop,
    emotion: stunned ? 'speechless' : sittingBack > 0.1 || lecturing || answer ? 'smug' : 'neutral',
    bodyLeanOffset: (leanBack.bodyLean - HUNG_HUNCH.performance.bodyLean) * sittingBack +
      Math.max(26 * leanForBook, 38 * braceForClose) + 18 * seedLean + (stunned ? 10 : 0),
    squashYOffset: ((leanBack.squashY ?? 1) - (HUNG_HUNCH.performance.squashY ?? 1)) * sittingBack,
    headTiltOffset: 3 * (1 - sittingBack) + (stunned ? -4 : 0),
    headPitchOffset: (stunned ? 12 : 0) + (answer ? -5 : 0) - (seedShot ? 8 : 0),
    eyeLookX: stunned ? 0.41 : answer ? 0.85 : seedShot ? 0.21 : 0.58,
    eyeLookY: stunned ? 0.85 : seedShot ? -0.64 : 0,
    rightArmTarget: HUNG_RIGHT_REST, leftArmTarget: HUNG_LEFT_REST,
    ...spoken,
    ...(stunned || seedShot ? CLOSE_MOUTH : undefined),
  };
  const base = buildCastState(hungDefinition, hungOutfits, props);
  const pocket = base.worldSockets.back_pocket;
  const book = scene3Book(frame, timing, pocket);
  const stamp = stampForWorld(frame, fps, timing);
  const shade = pulse(time, SCENE3_CUE.shade - 0.27, SCENE3_CUE.shade + 0.12, SCENE3_CUE.shade + 0.83);
  const solveArm = (side: 'left' | 'right', target: Point) => solveWorldArmTarget(
    base.appearance, base.performance, HUNG, side, target, naturalElbowBend(HUNG.view, side, 0.65),
    { palmInset: 8, antiChickenWing: true }
  );
  const mountFoot = (side: 'left' | 'right', end: Point, lead: number) => {
    const p = ease(frame, timing.recover.startFrame + lead, timing.recover.startFrame + lead + 19);
    const ankle = HUNG_HUNCH.worldSockets[side === 'left' ? 'leftAnkle' : 'rightAnkle'];
    const foot = mixPoint({ x: ankle.x, y: ankle.y + 14 * HUNG.scale }, end, p);
    foot.y -= 14 * Math.sin(Math.PI * p);
    return solveWorldLegTarget(base.appearance, base.performance, HUNG, side, foot, { kneeBend: 0.73, soleOffsetY: 14 });
  };
  if (frame >= timing.recover.startFrame) {
    props.leftLegTarget = mountFoot('left', { x: STOOL.x - 28, y: STOOL.y - 3 }, 1);
    props.rightLegTarget = mountFoot('right', { x: STOOL.x - 6, y: STOOL.y + 4 }, 6);
  }
  if (shade > 0 && rightShade.rightArmTarget) {
    const face = base.worldSockets.faceCenter;
    const brow = solveArm('right', { x: face.x + 23, y: face.y - 28 * HUNG.scale });
    props.rightArmTarget = mixArm(HUNG_RIGHT_REST, brow, shade);
    props.handGesture = shade > 0.48 ? rightShade.rightHand : 'idle';
    props.rightWristRotationOverride = shade > 0.48 ? rightShade.rightWristRotationOverride : undefined;
    props.eyeLookY = -0.7 * shade;
  }

  if (lecturing && frame <= timing.place + 5) {
    const drawNear = ease(frame, timing.retrieve.startFrame + 3, timing.pickup);
    const release = 1 - ease(frame, timing.place, timing.place + 6);
    const bind = book
      ? { x: book.x + mix(7, -27, book.open) * book.scale, y: book.y - 2 }
      : { x: pocket.x - 4, y: pocket.y - 13 };
    props.rightArmTarget = mixArm(props.rightArmTarget!, solveArm('right', bind), drawNear * release);
    props.handGesture = drawNear > 0.65 && release > 0.4 ? 'hold' : 'idle';
    if (book && book.open > 0 && frame < timing.place) {
      const help = pulse(frame, timing.pickup + 22, timing.place - 12, timing.place);
      props.leftArmTarget = mixArm(HUNG_LEFT_REST, solveArm('left', {
        x: book.x + 27 * book.scale, y: book.y - 4,
      }), help);
      props.leftHandGesture = help > 0.48 ? 'hold' : 'idle';
    }
  }

  if (frame >= timing.place && frame < timing.silence.endFrame) {
    const hold = ease(frame, timing.place, timing.place + 10) * (1 - ease(frame, timing.silence.endFrame - 3, timing.silence.endFrame));
    props.leftArmTarget = mixArm(HUNG_LEFT_REST, solveArm('left', { x: stamp.x - 1, y: stamp.y - 12 }), hold);
    props.leftHandGesture = hold > 0.46 ? 'hold' : 'idle';
  }
  if (book && frame >= timing.closeHit - 14 && frame <= timing.closeHit + 18) {
    const grip = ease(frame, timing.closeHit - 14, timing.closeHit - 7) * (1 - ease(frame, timing.closeHit + 3, timing.closeHit + 18));
    const panelAngle = Math.PI * book.open;
    props.rightArmTarget = mixArm(HUNG_RIGHT_REST, solveArm('right', {
      x: BOOK_ON_TABLE.x + 12 * book.scale * Math.cos(panelAngle),
      y: BOOK_ON_TABLE.y - 1 - 16 * book.scale * Math.sin(panelAngle),
    }), grip);
    props.handGesture = grip > 0.45 ? 'open' : 'idle';
  }
  if (seedShot) {
    const face = base.worldSockets.faceCenter;
    const bite = solveArm('right', { x: face.x + 16, y: face.y + 24 });
    props.rightArmTarget = mixArm(HUNG_RIGHT_REST, bite, seedLift);
    props.handGesture = 'pinch';
    if (frame < timing.inner.startFrame + 21) {
      props.customSlots = { rightHand: <ellipse data-prop="ep03-single-seed" cx={1} rx={4.2} ry={2.2} fill="#353132" stroke="#1E1A18" strokeWidth={1.2} /> };
    }
  }
  return { props, book, stamp };
}

export const Scene3TableProps: React.FC<{ state?: HungScene; frame: number; timing: Scene3Timing }> = ({ state, frame, timing }) => (
  <>
    {state?.book && (
      <g transform={`translate(${state.book.x} ${state.book.y}) rotate(${state.book.angle}) scale(${state.book.scale} ${state.book.scale * state.book.pitch})`}>
        <Scene3Notebook open={state.book.open} {...notebookMarks(frame, timing)} />
      </g>
    )}
    {state?.stamp && (
      <g transform={`translate(${state.stamp.x} ${state.stamp.y}) rotate(${state.stamp.angle}) scale(0.83)`}>
        <WoodenStamp />
      </g>
    )}
  </>
);

export function scene3Tuan(id: string, frame: number, fps: number, timing: Scene3Timing, spoken: CastComponentProps): CastComponentProps | undefined {
  const t = frame / fps;
  if (id === 'S25') {
    const point = ease(t, SCENE3_CUE.television - 0.16, SCENE3_CUE.television + 0.08) *
      (1 - ease(t, SCENE3_CUE.television + 1, SCENE3_CUE.television + 1.34));
    const beat = pulse(t, SCENE3_CUE.stands - 0.13, SCENE3_CUE.stands + 0.08, SCENE3_CUE.stands + 0.26) +
      pulse(t, SCENE3_CUE.stands + 0.23, SCENE3_CUE.stands + 0.42, SCENE3_CUE.stands + 0.68);
    const gesture = Math.max(point, beat);
    return {
      emotion: 'smug', leftArmTarget: TUAN_LEFT_REST,
      rightArmTarget: mixArm(TUAN_RIGHT_REST, { x: -95, y: -36 - 12 * beat, elbowBend: -0.62 }, gesture),
      handGesture: gesture > 0.44 ? 'point' : 'idle',
      rightWristRotationOverride: gesture > 0.44 ? -149 + 17 * beat : undefined,
      eyeLookX: -0.71 * gesture, eyeLookY: -0.62 * gesture,
    };
  }
  if (id === 'S31' || id === 'S32') {
    const close = ease(frame, timing.boast.startFrame + 3, timing.boast.startFrame + 19);
    const lower = ease(frame, timing.counter.endFrame - 13, timing.counter.endFrame - 1);
    const amount = close * (1 - lower);
    return {
      emotion: 'smug', bodyLeanOffset: 4 * amount, eyeLookX: -0.48,
      // Keep the far sleeve behind the torso while the near arm crosses in front.
      armLayerOrder: 'auto',
      farArmOverFarLeg: false,
      leftArmTarget: mixArm(TUAN_LEFT_REST, crossed.leftArmTarget ?? TUAN_LEFT_REST, amount),
      rightArmTarget: mixArm(TUAN_RIGHT_REST, crossed.rightArmTarget ?? TUAN_RIGHT_REST, amount),
      leftHandGesture: amount > 0.6 ? crossed.leftHand : 'idle',
      handGesture: amount > 0.6 ? crossed.rightHand : 'idle',
    };
  }
  if (id === 'S33') {
    const age = frame - timing.shock.startFrame;
    const collapse = pulse(age, 0, 4, S33_REACTION.holdStart);
    return {
      ...CLOSE_MOUTH,
      emotion: age < 2 ? 'smug' : age < S33_REACTION.dotEyes ? 'surprised' : 'speechless',
      eyeLookX: mix(-0.48, -0.25, ease(age, 0, S33_REACTION.holdStart)),
      headTiltOffset: 5 * collapse,
      squashYOffset: -0.035 * collapse,
      leftArmTarget: TUAN_LEFT_REST,
      rightArmTarget: TUAN_RIGHT_REST,
      blinkOverride: 0,
      freezePose: age >= S33_REACTION.holdStart,
    };
  }
  if (id === 'S34') {
    return {
      ...CLOSE_MOUTH, emotion: 'cay',
      leftArmTarget: TUAN_LEFT_REST, rightArmTarget: TUAN_RIGHT_REST, eyeLookX: -0.25,
    };
  }
  if (id === 'S35') {
    const state = { ...TUAN, gesture: 'sit_low_stool', emotion: 'gritted_defiant', ...spoken } satisfies CastComponentProps;
    const cast = buildCastState(tuanDefinition, tuanOutfits, state);
    const rig = computeCharacterRig(cast.appearance, cast.performance);
    const transform = applySeatDrop(TUAN, cast.performance);
    const thigh = mixPoint(rig.leftLeg.start, rig.leftLeg.control, 0.68);
    const tension = pulse(t, SCENE3_CUE.progress - 0.2, SCENE3_CUE.progress + 0.31, timing.progress.endSec);
    const palm = {
      x: transform.x + thigh.x * TUAN.scale + Math.sin(t * 24) * tension * 0.95,
      y: transform.y + thigh.y * TUAN.scale - 10,
    };
    return {
      emotion: 'gritted_defiant', eyeLookX: -0.55, leftHandGesture: 'fist',
      leftArmTarget: solveWorldArmTarget(cast.appearance, cast.performance, TUAN, 'left', palm, -0.68, { palmInset: 8 }),
      mouthParams: spoken.mouthParams && { ...spoken.mouthParams, open: spoken.mouthParams.open * 0.64, teeth: Math.max(0.56, spoken.mouthParams.teeth) },
    };
  }
  return undefined;
}

export function scene3Luc(frame: number, timing: Scene3Timing): CastComponentProps | undefined {
  if (frame < timing.luc.startFrame) return undefined;
  const [on, off, firmLine] = timing.clothes;
  const state = frame < on ? 'off' : frame < off ? 'on' : frame < firmLine + 2 ? 'off' : 'half';
  const poof = timing.clothes.reduce((value, hit, index) => {
    const duration = 6 - index;
    const n = frame - hit + 2;
    return n >= 0 && n < duration ? (n + 1) / (duration + 1) : value;
  }, 0);
  const nodAt = (cue: number) => ease(frame, cue - 2, cue + 4) * (1 - ease(frame, cue + 4, cue + 11));
  const firm = ease(frame, firmLine - 3, firmLine + 3) * (1 - ease(frame, timing.luc.endFrame - 6, timing.luc.endFrame));
  return {
    emotion: frame >= firmLine && frame < timing.luc.endFrame ? 'cold_pro' : 'sleepy_heavy',
    outfit: buildLucEp03Outfit(state, poof),
    headPitchOffset: 6 * (nodAt(on) + nodAt(off)) - 3 * firm,
    headTiltOffset: 3 * ease(frame, timing.half - 1, timing.half + 10),
    customSlots: state === 'off' ? { torsoFront: <LucDrapedShirt x={0} y={134} scale={0.86} /> } : undefined,
  };
}
