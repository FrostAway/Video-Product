import { fromWordTimings, NEUTRAL_MOUTH, sampleMouth } from '@pinla/character-kit/lipsync';
import { applySeatDrop, solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { computeLocomotionPose, getLocomotionCycleDistance } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  chuBayDefinition, chuBayOutfits, hungDefinition, hungOutfits, minhDefinition, minhOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS } from '../../series.config';
import { lowElbowPole, naturalElbowBend, withLowElbowPole } from '../../shared/shots/armIk';
import { atKeyword } from '../../shared/shots/timing';
import type { OutfitSpec } from '../../shared/types';
import { EP04_PAYMENT } from '../ep04-do-goc-quay-thoi/staging';
import { GLASS_CONTACT_SEC, glassImpactSec, type GlassGeometry } from './Effects';
import { EP05_CAST_POSES, EP05_COUNTER_PROPS, EP05_GLASSES, EP05_TABLE_PROPS } from './MasterStage';
import { accent, armBlend, mix, negligibleImpact, plain, settle, type Arm, type EpisodeTiming } from './OpeningActing';
import { prepareScene4Acting, sampleScene4Acting } from './Scene4Acting';
import { SCENE5_S49_OFFSET, SCENE5_S50_OFFSET } from './timeline';

/**
 * Scene 5 "VAR và VAY" (S48–S58, b35–b40) acting.
 * Starts from the Scene 4 end pose. Minh (front) stands up and bumps the table with his thighs; his glass slides
 * toward the camera, tips over the front edge and breaks on the pavement. Chú Bảy sets the fan down, takes the
 * ledger, stands and walks around the right end of the counter to the table (EP04 route), then stops screen-right
 * of Lực and behind Tuấn in three_quarter_left. Hùng picks up the closed installment notebook and offers it.
 * Arm IK follows the series rule: turned views use naturalElbowBend, so both elbows bend the same way.
 */
type Point = { x: number; y: number };
type Side = 'left' | 'right';
type View = NonNullable<CastComponentProps['view']>;
type Pose = CastComponentProps & { x: number; y: number; scale: number; view: View };

const { hung, minh, chu_bay: counterPose } = EP05_CAST_POSES;
const MINH_GLASS = EP05_GLASSES.find(({ id }) => id === 'minh')!;
const point = (a: Point, b: Point, f: number) => ({ x: mix(a.x, b.x, f), y: mix(a.y, b.y, f) });
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const SOLE = 14;

// ---- Timing inside b34's pause (seconds after b34 ends) ----------------------------------------------------
/** Minh's thighs meet the table's back edge. The slide starts here. */
export const SCENE5_CONTACT = 0.9;
/** Table geometry (EP04 staging, x 495, y 1235, scale 1.3): front top edge y = 1235 + 34 × 1.3, front-leg feet y ≈ 1427. */
const TABLE_FRONT_Y = 1279;
/**
 * Minh's glass leaves toward the camera with a small screen-right drift. The lane is clear: the notebook ends at
 * x ≈ 389 and the seed plate starts at x ≈ 447; the glass base spans ±12 px.
 */
export const MINH_GLASS_FALL: GlassGeometry = {
  start: { x: MINH_GLASS.x, y: MINH_GLASS.y }, edgeX: MINH_GLASS.x, groundY: 1436, scale: MINH_GLASS.scale,
  frontEdge: { x: MINH_GLASS.x + 6, y: TABLE_FRONT_Y },
};

// ---- Chú Bảy's route (EP04_PAYMENT staging) ----------------------------------------------------------------
const COUNTER_GROUND = EP04_PAYMENT.counterApproach[0].y; // 1025
const FINAL_GROUND = EP04_PAYMENT.groundY; // 1270
const GROUND_TO_HIP = EP04_PAYMENT.groundToHip;
const FINAL_SCALE = EP04_PAYMENT.standing.scale; // 1.13
const depthScale = (groundY: number) =>
  mix(counterPose.scale, FINAL_SCALE, clamp((groundY - COUNTER_GROUND) / (FINAL_GROUND - COUNTER_GROUND)));
/** Behind-counter layer until his silhouette clears the counter's right end (x = 885). */
const COUNTER_END_X = 885;

function buildRoute(): Point[] {
  const [a, b] = EP04_PAYMENT.counterApproach;
  const [corner, ...rest] = EP04_PAYMENT.arrival;
  // Start at his counter seat; round only the turn at the screen-right end so he never cuts back past the counter.
  const before = b;
  const after = rest[0];
  const r = 46;
  const unit = (p: Point, q: Point) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    return { x: (q.x - p.x) / d, y: (q.y - p.y) / d };
  };
  const dirIn = unit(before, corner);
  const dirOut = unit(corner, after);
  const p1 = { x: corner.x - r * dirIn.x, y: corner.y - r * dirIn.y };
  const p2 = { x: corner.x + r * dirOut.x, y: corner.y + r * dirOut.y };
  const curve = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return {
      x: (1 - t) ** 2 * p1.x + 2 * (1 - t) * t * corner.x + t ** 2 * p2.x,
      y: (1 - t) ** 2 * p1.y + 2 * (1 - t) * t * corner.y + t ** 2 * p2.y,
    };
  });
  return [{ x: counterPose.x, y: a.y }, b, ...curve, ...rest];
}

function viewFor(dx: number, dy: number): View {
  const n = dx / Math.max(1e-6, Math.hypot(dx, dy));
  return n > 0.3 ? 'three_quarter_right' : n < -0.3 ? 'three_quarter_left' : 'front';
}

interface WalkSample { x: number; groundY: number; scale: number; view: View; distance: number; facing: number }

/**
 * Frame table for the walk. Speed is a trapezoid (ease in, cruise, ease out). The stride phase advances with the
 * ground distance divided by the current depth scale and the current view's cycle length, so feet do not slide and
 * the phase stays continuous when the view changes at the turn.
 */
function prepareWalk(startSec: number, endSec: number) {
  const route = buildRoute();
  const lengths = route.slice(1).map((p, i) => Math.hypot(p.x - route[i].x, p.y - route[i].y));
  const total = lengths.reduce((a, b) => a + b, 0);
  const at = (s: number) => {
    let left = clamp(s, 0, total);
    for (let i = 0; i < lengths.length; i++) {
      if (left <= lengths[i] || i === lengths.length - 1) {
        const f = lengths[i] ? left / lengths[i] : 0;
        return { ...point(route[i], route[i + 1], clamp(f)), dx: route[i + 1].x - route[i].x, dy: route[i + 1].y - route[i].y };
      }
      left -= lengths[i];
    }
    return { ...route[route.length - 1], dx: 0, dy: 1 };
  };
  const duration = endSec - startSec;
  const accel = 0.45;
  const decel = 0.55;
  const cruise = total / (duration - 0.5 * (accel + decel));
  const distance = (t: number) => {
    const u = clamp(t, 0, duration);
    if (u < accel) return 0.5 * cruise * u * u / accel;
    if (u < duration - decel) return cruise * (u - 0.5 * accel);
    const back = duration - u;
    return total - 0.5 * cruise * back * back / decel;
  };
  const proportions = buildCastState(chuBayDefinition, chuBayOutfits, counterPose).appearance.proportions;
  const frames: WalkSample[] = [];
  const footfalls: number[] = [];
  let phase = 0;
  let last = 0;
  const count = Math.ceil(duration * FPS);
  for (let i = 0; i <= count; i++) {
    const s = distance(i / FPS);
    const p = at(s);
    const view = viewFor(p.dx, p.dy);
    const { turnX, isBack } = resolveViewParameters(view);
    const scale = depthScale(p.y);
    const cycle = getLocomotionCycleDistance('walk', proportions, turnX, isBack);
    const before = phase;
    phase += (s - last) / scale / cycle;
    last = s;
    if (i > 0 && Math.floor(before * 2) !== Math.floor(phase * 2)) footfalls.push(startSec + i / FPS);
    frames.push({ x: p.x, groundY: p.y, scale, view, distance: phase * cycle, facing: Math.sign(p.dx) });
  }
  return { frames, footfalls, total, proportions, startSec, endSec, cruise };
}

// ---- Helpers ---------------------------------------------------------------------------------------------
function worldArm(def: CharacterDefinition, outfits: Record<'default', OutfitSpec>, pose: Pose, side: Side,
  target: Point, magnitude = 0.5, elbowPoint?: Point): Arm {
  const cast = buildCastState(def, outfits, pose);
  const solved = solveWorldArmTarget(cast.appearance, cast.performance, pose, side, target,
    naturalElbowBend(pose.view, side, magnitude), { palmInset: 0 });
  return elbowPoint ? { ...solved, elbowPoint } : solved;
}

type LegTarget = NonNullable<CastComponentProps['leftLegTarget']>;
const legBlend = (a: LegTarget | undefined, b: LegTarget | undefined, f: number): LegTarget | undefined => {
  if (!a || !b) return f < 0.5 ? a : b;
  return {
    x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), kneeBend: mix(a.kneeBend, b.kneeBend, f),
    ankleAngle: mix(a.ankleAngle ?? 0, b.ankleAngle ?? 0, f),
    kneePoint: f < 0.5 ? a.kneePoint : b.kneePoint,
  };
};

type Gaze = readonly [number, number];
function follow(t: number, keys: readonly (readonly [number, Gaze])[], blend = 0.16): Gaze {
  let value = keys[0][1];
  for (const [at, target] of keys.slice(1)) {
    const f = settle(t, at, at + blend);
    if (f <= 0) break;
    value = [mix(value[0], target[0], f), mix(value[1], target[1], f)];
  }
  return value;
}

const cuePlan = {
  shout: [35, 'Ê'], notOnPurpose: [36, 'cố ý'], tiny: [36, 'Tác động không đáng kể'],
  damage: [37, 'Thiệt hại'], thousand: [37, 'nghìn'], var: [38, 'VAR'],
  noVar: [39, 'VAR'], vay: [39, 'VAY'], debt: [39, 'ghi nợ'], installment: [40, 'Trả góp'], intro: [40, 'giới thiệu'],
} as const;
type CueName = keyof typeof cuePlan;

export function prepareScene5Acting(timeline: EpisodeTiming) {
  const b = timeline.beats;
  const shot = (id: string) => timeline.shots.find(({ shot: s }) => s.id === id)!;
  const cues = Object.fromEntries(Object.entries(cuePlan).map(([name, [index, phrase]]) => {
    const beat = b[index];
    const target = phrase.split(/\s+/).map(plain);
    const words = timeline.wordsByBeat.get(beat.id) ?? [];
    const i = words.findIndex((_, k) => target.every((token, j) => plain(words[k + j]?.word ?? '') === token));
    const start = i >= 0 ? words[i].startSec : atKeyword(b, beat.id, phrase);
    const end = i >= 0 ? words[i + target.length - 1].endSec : start + 0.3;
    return [name, { start, end, aligned: i >= 0 }];
  })) as Record<CueName, { start: number; end: number; aligned: boolean }>;
  const tracks = new Map(b.slice(35, 41).flatMap((beat) => {
    const words = (timeline.wordsByBeat.get(beat.id) ?? []).flatMap(({ word, startSec, endSec }) => {
      const start = Math.max(startSec, beat.startSec);
      const end = Math.min(endSec, beat.endSec);
      return end > start ? [{ word, start, end }] : [];
    });
    return words.length ? [[beat.id, fromWordTimings(words, beat.endSec)] as const] : [];
  }));
  const scene4 = prepareScene4Acting(timeline);
  const base = sampleScene4Acting(timeline.shots[49].endSec - 1e-3, scene4).cast;

  // Knee bump and glass.
  const t0 = b[34].endSec;
  const contact = t0 + SCENE5_CONTACT;
  const glassOffset = contact - GLASS_CONTACT_SEC; // episode time where the glass clock reads 0
  const impact = glassOffset + glassImpactSec(MINH_GLASS_FALL);
  const s50 = shot('S50');
  const impactFrame = Math.round(impact * FPS);
  const contactFrame = Math.round(contact * FPS);
  if (contactFrame >= shot('S49').startFrame || impactFrame < s50.startFrame || impactFrame > s50.startFrame + 3 ||
    impactFrame >= shot('S51').startFrame) {
    throw new Error(`EP05 Scene 5 order: contact ${contactFrame}, S49 ${shot('S49').startFrame}, impact ${impactFrame}, ` +
      `S50 ${s50.startFrame}–${s50.endFrame} (offsets ${SCENE5_S49_OFFSET}/${SCENE5_S50_OFFSET}).`);
  }

  // Minh seated → standing. Standing at his placement y keeps the feet on the seated foot marks.
  const seatedCast = buildCastState(minhDefinition, minhOutfits, minh);
  const seatedY = applySeatDrop(minh, seatedCast.performance).y;
  const soles = {
    left: { x: seatedCast.worldSockets.leftAnkle.x, y: seatedCast.worldSockets.leftAnkle.y + SOLE * minh.scale },
    right: { x: seatedCast.worldSockets.rightAnkle.x, y: seatedCast.worldSockets.rightAnkle.y + SOLE * minh.scale },
  };
  const standPose: Pose = { ...minh, gesture: 'idle', seatDropOverride: 0, leftArmTarget: undefined, rightArmTarget: undefined };
  const standCast = buildCastState(minhDefinition, minhOutfits, standPose);
  const hangRight = worldArm(minhDefinition, minhOutfits, standPose, 'right', standCast.worldSockets.rightPalm, 0.2);
  const hangLeft = worldArm(minhDefinition, minhOutfits, standPose, 'left', standCast.worldSockets.leftPalm, 0.2);

  // Chú Bảy: S51 counter business, then the walk; arrival 0.2 s before S54 (the ledger insert).
  const s51 = shot('S51').startSec;
  const walkStart = s51 + 1.4;
  const walkEnd = shot('S54').startSec - 0.2;
  const walk = prepareWalk(walkStart, walkEnd);
  const counterCast = buildCastState(chuBayDefinition, chuBayOutfits, counterPose);
  const counterFeet = {
    left: { x: counterCast.worldSockets.leftAnkle.x, y: counterCast.worldSockets.leftAnkle.y + SOLE * counterPose.scale },
    right: { x: counterCast.worldSockets.rightAnkle.x, y: counterCast.worldSockets.rightAnkle.y + SOLE * counterPose.scale },
  };

  // Hùng: notebook grab point on its near (screen-left) half; offer point above the table corner toward Minh.
  const notebookGrab = { x: EP05_TABLE_PROPS.notebook.x - 12, y: EP05_TABLE_PROPS.notebook.y - 4 };
  const notebookOffer = { x: 334, y: 1146 };

  return {
    timeline, cues, tracks, base, shot, t0, contact, glassOffset, impact,
    seatedY, soles, hangRight, hangLeft, walk, counterCast, counterFeet, notebookGrab, notebookOffer, s51,
  };
}

export type Scene5Prepared = ReturnType<typeof prepareScene5Acting>;

// ---- Chú Bảy ------------------------------------------------------------------------------------------------
function chuBayFeet(pose: Pose, left: Point, right: Point, kneeBend: number) {
  const { appearance, performance } = buildCastState(chuBayDefinition, chuBayOutfits, pose);
  const foot = (side: Side, goal: Point) =>
    solveWorldLegTarget(appearance, performance, pose, side, goal, { soleOffsetY: SOLE, kneeBend });
  return { leftLegTarget: foot('left', left), rightLegTarget: foot('right', right) };
}

function finalPose(): Pose {
  const { x, y, scale, view } = EP04_PAYMENT.standing;
  return { ...counterPose, gesture: 'idle', seatDropOverride: 0, x, y, scale, view: view as View,
    rightArmTarget: undefined, leftArmTarget: undefined };
}

interface ChuBayState {
  props: Pose;
  layer: 'counter' | 'floor';
  fan: { inHand: boolean; flatten: number; rotation: number };
  fanOnCounter: boolean;
  ledger: { taken: boolean; lift: number; tilt: number };
  walking: boolean;
}

function sampleChuBay(t: number, p: Scene5Prepared, speech: CastComponentProps['mouthParams']): ChuBayState {
  const { s51, walk, counterCast, counterFeet, impact, cues, timeline } = p;
  const b = timeline.beats;
  const sa = t - s51;
  const startle = accent(t, impact + 0.05, 0.1, 0.45, 0.35);
  const angry = settle(t, s51 - 0.05, s51 + 0.1);

  const settingFan = settle(sa, 0.3, 0.62);
  const release = settle(sa, 0.62, 0.78);
  const reach = settle(sa, 0.45, 0.8);
  const lifting = settle(sa, 0.8, 1.15);
  const rise = settle(sa, 0.85, 1.45);
  const fan = {
    inHand: sa < 0.62,
    flatten: mix(1, 0.26, settingFan),
    rotation: mix(-12 + 7 * Math.sin(t * 3.7) * (1 - angry), -86, settingFan),
  };
  const ledgerTaken = sa >= 0.8;

  // Counter phase (S48–S51): fanning, startle at the crash, then EP04's set-down, ledger pickup and rise.
  if (t < walk.startSec) {
    const base: Pose = {
      ...counterPose,
      y: counterPose.y - 40 * rise,
      bodyLeanOffset: 8 * Math.sin(Math.PI * rise) - 2 * rise + 4 * startle,
      emotion: angry > 0.5 ? 'angry' : startle > 0.2 ? 'surprised' : 'neutral',
      eyeLookX: mix(mix(0, -0.62, startle), -0.55, angry) + 0.26 * reach,
      eyeLookY: mix(0.45 * startle, 0.2, angry) + 0.4 * reach - 0.41 * rise,
      headPitchOffset: 6 * startle + 6 * reach - 7 * rise,
      handGesture: sa < 0.62 ? 'hold' : 'open',
      leftHandGesture: reach > 0.7 ? 'hold' : 'open',
      mouthParams: speech ?? NEUTRAL_MOUTH,
    };
    const fanPoint = point(point(counterCast.worldSockets.rightPalm, EP05_COUNTER_PROPS.fan, settingFan),
      { x: 755, y: 928 }, release);
    const ledgerHold = { x: 807, y: base.y - 82 };
    const ledger = point(point(counterCast.worldSockets.leftPalm, EP05_COUNTER_PROPS.ledger, reach), ledgerHold, lifting);
    const ledgerElbow = point(counterPose.leftArmTarget.elbowPoint, { x: 23, y: 38 }, reach);
    const props: Pose = {
      ...base,
      ...(rise > 0 ? chuBayFeet(base, counterFeet.left, counterFeet.right, mix(0.7, 0.22, rise)) : {}),
      ...(settingFan > 0 ? { rightArmTarget: worldArm(chuBayDefinition, chuBayOutfits, base, 'right', fanPoint, 0.44) } : {}),
      ...(reach > 0 ? { leftArmTarget: worldArm(chuBayDefinition, chuBayOutfits, base, 'left', ledger, 0.44, ledgerElbow) } : {}),
      leftHandGripMode: 'grip_back',
    };
    return { props, layer: 'counter', fan, fanOnCounter: sa >= 0.62, ledger: { taken: ledgerTaken, lift: lifting, tilt: -8 },
      walking: false };
  }

  // Walk (S51 end – S53), then the EP04 stop: three_quarter_left at (719, 1270), scale 1.13.
  const i = (t - walk.startSec) * FPS;
  const k = Math.min(walk.frames.length - 1, Math.max(0, Math.floor(i)));
  const k1 = Math.min(walk.frames.length - 1, k + 1);
  const f = clamp(i - k);
  const s = walk.frames[k];
  const s1 = walk.frames[k1];
  const x = mix(s.x, s1.x, f);
  const groundY = mix(s.groundY, s1.groundY, f);
  const scale = depthScale(groundY);
  const arrived = t >= walk.endSec;
  const view: View = arrived ? 'three_quarter_left' : s.view;
  const { turnX, isBack } = resolveViewParameters(view);
  const loco = computeLocomotionPose('walk', Math.round(t * FPS), FPS, turnX, isBack, walk.proportions, undefined, 0,
    mix(s.distance, s1.distance, f));
  // Hip height: from the post-rise counter stance into the walking height over the first steps (legs hidden by the counter).
  const walkHip = groundY - GROUND_TO_HIP * scale;
  const fromCounter = 1 - settle(t, walk.startSec, walk.startSec + 0.4);
  const settleIn = settle(t, walk.endSec - 0.05, walk.endSec + 0.3);
  const motion = (1 - settleIn) * (1 - 0.6 * fromCounter);
  const y = mix(walkHip, counterPose.y - 40, fromCounter) + loco.bounceY * 0.4 * scale * motion;

  const sizeRatio = scale / counterPose.scale;
  const facing = view === 'three_quarter_left' ? -1 : view === 'three_quarter_right' ? 1 : 0;
  const final = finalPose();
  // Speech-driven performance at the table (S54–S57).
  const review = accent(t, cues.damage.start - 0.15, 0.25, cues.thousand.end - cues.damage.start, 0.3);
  const shake = accent(t, cues.noVar.start - 0.1, 0.12, cues.noVar.end - cues.noVar.start, 0.2);
  const vay = accent(t, cues.vay.start - 0.18, 0.18, Math.max(0.35, cues.debt.end - cues.vay.start), 0.35);
  const debt = accent(t, cues.debt.start - 0.1, 0.18, b[39].endSec - cues.debt.start, 0.4);
  const toHung = settle(t, b[40].startSec + 0.1, b[40].startSec + 0.35);
  const walkLook: Gaze = facing === 0 ? [-0.35, 0.1] : [facing * 0.45, 0.12];
  const eyes: Gaze = arrived
    ? [mix(-0.75, -0.92, toHung), mix(0.08, 0.32, toHung) + 0.25 * review]
    : [mix(walkLook[0], -0.75, settleIn), mix(walkLook[1], 0.08, settleIn)];
  const body: Pose = {
    ...counterPose, gesture: 'idle', seatDropOverride: 0, x, y, scale, view,
    rightArmTarget: undefined, leftArmTarget: undefined,
    emotion: !arrived ? 'angry' : debt > 0.3 ? 'suspicious' : 'cold_pro',
    eyeLookX: eyes[0], eyeLookY: eyes[1],
    headPitchOffset: arrived ? 6 + 8 * review + 6 * debt - 4 * vay : 2,
    headTiltOffset: arrived ? 4 * Math.sin((t - cues.noVar.start) * 2 * Math.PI * 2.4) * shake + 3 * debt : 0,
    bodyLeanOffset: arrived ? -3 + 2 * vay : facing === 0 ? 0 : -4,
    handGesture: 'idle', leftHandGesture: 'hold', leftHandGripMode: 'grip_back',
    mouthParams: speech ?? NEUTRAL_MOUTH,
  };

  // Feet: locomotion while walking, EP04 foot marks once stopped (blended over the last step).
  const walkingLegs = { leftLegTarget: loco.pose.leftLegTarget, rightLegTarget: loco.pose.rightLegTarget };
  let legs: Pick<CastComponentProps, 'leftLegTarget' | 'rightLegTarget'> = walkingLegs;
  if (settleIn > 0) {
    const grounded = chuBayFeet({ ...body, view: 'three_quarter_left' }, EP04_PAYMENT.footTargets.left,
      EP04_PAYMENT.footTargets.right, 0.28);
    legs = {
      leftLegTarget: legBlend(walkingLegs.leftLegTarget, grounded.leftLegTarget, settleIn),
      rightLegTarget: legBlend(walkingLegs.rightLegTarget, grounded.rightLegTarget, settleIn),
    };
  }
  const pose: Pose = { ...body, ...legs };

  // Left hand carries the ledger in front of the hip. At the table it rises to chest height on "VAY".
  const ledgerWalk = { x: x + (facing === 0 ? 16 : facing * 40) * scale, y: y - 18 * scale };
  const ledgerStand = { x: final.x - 47 - 4 * vay, y: final.y - (16 + 34 * vay + 10 * review) * (FINAL_SCALE / counterPose.scale) };
  const ledger = arrived ? ledgerStand : point(ledgerWalk, ledgerStand, settleIn);
  // Right arm: walking swing, then a point at the ledger on "Thiệt hại" and "VAY".
  const task = Math.max(review, vay);
  const rightRest = { x: x - 4 * scale, y: y + 70 * scale };
  const pointAt = { x: ledger.x + 14, y: ledger.y - 6 };
  // Pointing at the ledger in front of the chest: low elbow pole on his back side (+X when facing SCREEN-LEFT),
  // so the elbow stays under the shoulder instead of lifting while the hand points down (series arm rule).
  const pointing = worldArm(chuBayDefinition, chuBayOutfits, pose, 'right', point(rightRest, pointAt, task), 0.44);
  const rightArm = arrived || settleIn > 0
    ? { ...pointing, elbowPoint: lowElbowPole(pointing, walk.proportions.armLength, 'left') }
    : loco.pose.rightArmTarget;
  return {
    props: {
      ...pose,
      leftArmTarget: worldArm(chuBayDefinition, chuBayOutfits, pose, 'left', ledger, 0.44),
      rightArmTarget: rightArm,
      handGesture: task > 0.35 ? 'point' : 'idle',
    },
    layer: x - 26 * sizeRatio > COUNTER_END_X || groundY > COUNTER_GROUND + 60 ? 'floor' : 'counter',
    fan: { ...fan, inHand: false }, fanOnCounter: true,
    ledger: { taken: true, lift: 1, tilt: -10 - 4 * vay },
    walking: !arrived,
  };
}

// ---- Sample -------------------------------------------------------------------------------------------------
export function sampleScene5Acting(t: number, prepared: Scene5Prepared) {
  const { timeline, cues, tracks, base, t0, contact, impact, seatedY, soles, hangRight, hangLeft, walk,
    notebookGrab, notebookOffer } = prepared;
  const b = timeline.beats;
  const active = b.slice(35, 41).find(({ startSec, endSec }) => t >= startSec && t < endSec);
  const speech = (speaker: string) => {
    const track = active?.speakerId === speaker ? tracks.get(active.id) : undefined;
    return track ? sampleMouth(track, t) : undefined;
  };
  const blink = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.075);

  // ---- Table bump and glass clock -------------------------------------------------------------------------
  const bump = t - contact;
  // The back edge lifts for an instant: the whole table pops up and toward the camera, then settles.
  const pulse = bump < 0 ? 0 : Math.exp(-bump / 0.07) * Math.sin(Math.min(Math.PI, bump / 0.16 * Math.PI));
  const ring = bump < 0 ? 0 : 0.35 * Math.exp(-bump / 0.12) * Math.sin(bump * 2 * Math.PI * 9);
  const tableJolt = bump < 0 || bump > 0.6 ? undefined : { x: 0.6 * pulse, y: -6 * pulse + 1.2 * ring };
  const glassTime = t - prepared.glassOffset;

  const chuBay = sampleChuBay(t, prepared, speech('chu_bay'));

  // ---- Minh: weight shift, rise into the table, startle, then standing performance ---------------------------
  const weight = settle(t, t0 + 0.05, t0 + 0.5);
  const riseRaw = settle(t, t0 + 0.4, t0 + 1.4);
  const hit = accent(t, contact - 0.02, 0.05, 0.08, 0.3);
  const rise = clamp(riseRaw - 0.07 * hit);
  const slide = accent(t, contact + 0.08, 0.15, impact - contact - 0.1, 0.35);
  const flinch = accent(t, impact - 0.02, 0.06, 0.15, 0.35);
  const plea = accent(t, b[36].startSec - 0.12, 0.22, Math.max(0.2, cues.tiny.start - b[36].startSec - 0.25), 0.25);
  const tinyStrength = accent(t, cues.tiny.start - 0.12, 0.18, Math.max(0.2, cues.tiny.end - cues.tiny.start - 0.1), 0.3);
  const protest = accent(t, b[38].startSec - 0.1, 0.15, b[38].endSec - b[38].startSec, 0.3);
  const shock = accent(t, cues.vay.start, 0.12, 0.9, 0.5);
  const s57 = b[40].startSec;

  // VAR rectangle: both open hands start together at the top center and trace the screen's outline outward.
  const varStart = cues.var.start - 0.22;
  const varTrace = clamp((t - varStart) / 0.78);
  const varOn = accent(t, varStart - 0.2, 0.2, 0.78 + 0.15, 0.35);

  const minhEyes = follow(t, [
    [-1, [0.8, 0.05]],
    [contact - 0.05, [0.05, 0.55]], // the glass on the table
    [impact - 0.1, [0.08, 0.8]], // the pavement
    [b[35].startSec + 0.1, [0.75, -0.32]], // Chú Bảy at the counter
    [b[37].startSec - 0.1, [0.7, -0.05]], // Chú Bảy at the table
    [s57 + 0.05, [-0.82, 0.32]], // Hùng
  ], 0.12);
  const cbFollow = t >= b[36].startSec && t < b[37].startSec
    ? clamp((chuBay.props.x - 420) / 330, -1, 1) * 0.85 : undefined;

  let minhCast: CastComponentProps;
  if (weight <= 0) {
    minhCast = { ...base.minh, mouthParams: NEUTRAL_MOUTH };
  } else {
    const pose: Pose = {
      ...base.minh, ...minh, gesture: 'idle', seatDropOverride: 0,
      y: mix(seatedY, minh.y, rise),
      bodyLeanOffset: 14 * weight * (1 - rise) + 6 * hit - 3 * flinch + 3 * plea,
    };
    const cast = buildCastState(minhDefinition, minhOutfits, pose);
    const foot = (side: Side) => solveWorldLegTarget(cast.appearance, cast.performance, pose, side, soles[side],
      { soleOffsetY: SOLE, kneeBend: mix(0.75, 0.05, rise) });

    // Arms: knees → hanging as he rises, startled flare as the glass goes, apologetic open palms in b36.
    const stand = settle(t, t0 + 0.35, t0 + 0.95);
    const startle = Math.max(slide, flinch);
    let right = armBlend(base.minh.rightArmTarget!, hangRight, stand);
    let left = armBlend(base.minh.leftArmTarget!, hangLeft, stand);
    right = armBlend(right, { x: hangRight.x - 14, y: hangRight.y - 26, elbowBend: naturalElbowBend('front', 'right', 0.35) }, startle);
    left = armBlend(left, { x: hangLeft.x + 14, y: hangLeft.y - 26, elbowBend: naturalElbowBend('front', 'left', 0.35) }, startle);
    const pleaRight: Arm = { x: hangRight.x + 16, y: hangRight.y - 58, elbowBend: naturalElbowBend('front', 'right', 0.55), elbowPoint: { x: -30, y: 58 } };
    const pleaLeft: Arm = { x: hangLeft.x - 16, y: hangLeft.y - 58, elbowBend: naturalElbowBend('front', 'left', 0.55), elbowPoint: { x: 30, y: 58 } };
    right = armBlend(right, pleaRight, plea);
    left = armBlend(left, pleaLeft, Math.max(plea, 0.5 * tinyStrength));

    // S53: the S10 "tác động không đáng kể" pinch, re-solved from the standing shoulder (same shoulder-relative target).
    const impactGesture = negligibleImpact(tinyStrength, right);
    right = impactGesture.rightArmTarget!;

    // S55: VAR rectangle. Shoulder-relative targets: body center is +27 units from the right shoulder.
    if (varOn > 0) {
      const top = 32;
      const bottom = 78;
      const wide = 46;
      const narrow = 13;
      const xOut = varTrace < 0.6 ? mix(narrow, wide, clamp(varTrace / 0.3)) : mix(wide, narrow, clamp((varTrace - 0.6) / 0.4));
      const yNow = mix(top, bottom, clamp((varTrace - 0.3) / 0.3));
      // Explicit outward-and-down elbow poles keep both elbows below the shoulders while the hands pass chest height.
      const shape = (side: Side): Arm => {
        const s = side === 'right' ? -1 : 1;
        return { x: -s * 27 + s * xOut, y: yNow, elbowBend: naturalElbowBend('front', side, 0.6),
          elbowPoint: { x: s * 42, y: 62 } };
      };
      const withPole = (arm: Arm, side: Side): Arm =>
        arm.elbowPoint ? arm : { ...arm, elbowPoint: { x: side === 'right' ? -26 : 26, y: 64 } };
      right = armBlend(withPole(right, 'right'), shape('right'), varOn);
      left = armBlend(withPole(left, 'left'), shape('left'), varOn);
    }
    const emotion = t < contact ? 'gritted_defiant' : t < impact ? 'surprised'
      : t < b[36].startSec ? 'awkward_sweat' : t < cues.tiny.start ? 'worried_soft'
      : t < b[37].startSec ? 'gritted_defiant' : t < b[38].startSec ? 'surprised'
      : t < b[39].startSec ? 'gritted_defiant' : t < s57 ? (shock > 0.2 ? 'speechless' : 'suspicious') : 'suspicious';
    const eyes: Gaze = cbFollow !== undefined ? [cbFollow, -0.1] : minhEyes;
    minhCast = {
      ...pose,
      leftLegTarget: foot('left'), rightLegTarget: foot('right'),
      emotion,
      showSweatDrop: t >= impact && t < b[36].startSec + 0.6,
      rightArmTarget: right, leftArmTarget: left,
      handGesture: varOn > 0.3 ? 'open' : tinyStrength > 0.32 ? 'pinch' : plea > 0.3 ? 'plea_open' : startle > 0.4 ? 'open' : 'idle',
      leftHandGesture: varOn > 0.3 ? 'open' : plea > 0.3 || tinyStrength > 0.3 ? 'plea_open' : startle > 0.4 ? 'open' : 'idle',
      eyeLookX: eyes[0],
      eyeLookY: eyes[1],
      headPitchOffset: -2 + 9 * slide + 6 * flinch - 4 * protest + 3 * settle(t, s57, s57 + 0.3),
      headTiltOffset: -2 * plea + 3 * protest + 2 * shock,
      squashYOffset: -0.02 * flinch,
      mouthParams: speech('minh') ?? NEUTRAL_MOUTH,
      blinkOverride: Math.max(blink(impact + 0.25), blink(b[37].endSec + 0.2)),
    };
  }

  // ---- Lực and Tuấn: eyes and small reactions only -------------------------------------------------------------
  const crash = accent(t, impact, 0.06, 0.4, 0.4);
  const lucEyes = follow(t, [
    [-1, [-0.35, 0.03]],
    [contact, [-0.2, 0.45]],
    [impact, [-0.12, 0.7]],
    [b[35].startSec + 0.15, [0.6, -0.3]],
    [b[36].startSec, [-0.45, -0.1]],
    [b[37].startSec, [0.65, -0.05]],
    [b[38].startSec, [-0.45, -0.1]],
    [b[39].startSec, [0.65, -0.05]],
    [s57, [-0.6, 0.15]],
  ]);
  const lucCast: CastComponentProps = {
    ...base.luc,
    emotion: crash > 0.3 ? 'surprised' : 'sleepy_heavy',
    eyeLookX: lucEyes[0], eyeLookY: lucEyes[1],
    headPitchOffset: 8 + 4 * crash,
    mouthParams: NEUTRAL_MOUTH,
    blinkOverride: Math.max(blink(impact + 0.5), blink(b[38].endSec)),
  };
  const laugh = Math.max(accent(t, cues.vay.start + 0.1, 0.2, 0.9, 0.5), accent(t, cues.intro.start, 0.2, 1, 0.5),
    accent(t, cues.tiny.start + 0.3, 0.2, 0.6, 0.4));
  const tuanEyes = follow(t, [
    [-1, [-0.45, -0.3]],
    [contact, [-0.5, 0.25]],
    [impact, [-0.45, 0.55]],
    [b[35].startSec + 0.2, [-0.6, -0.3]],
    [s57, [-0.88, 0.05]],
  ]);
  const tuanCast: CastComponentProps = {
    ...base.tuan,
    emotion: laugh > 0.2 ? 'smug' : crash > 0.3 ? 'surprised' : 'cold_pro',
    eyeLookX: tuanEyes[0], eyeLookY: tuanEyes[1],
    headPitchOffset: 2 * laugh,
    headTiltOffset: -2.5 * laugh,
    squashYOffset: -0.014 * laugh * Math.sin(t * 2 * Math.PI * 4.2),
    mouthParams: { ...NEUTRAL_MOUTH, press: 0.7 * Math.min(1, laugh * 1.5) },
  };

  // ---- Hùng: watches, then picks up the closed notebook and holds it out toward Minh ----------------------------
  const reach = settle(t, s57 - 0.35, s57 + 0.05);
  const grabbed = t >= s57 + 0.05;
  const offer = settle(t, s57 + 0.1, s57 + 0.6);
  const lean = 12 * reach * (1 - offer) + 3 * offer;
  const hungPose: Pose = { ...hung, ...base.hung, bodyLeanOffset: (base.hung.bodyLeanOffset ?? 0) + lean } as Pose;
  let hungArm = base.hung.rightArmTarget!;
  if (reach > 0) {
    // Hùng faces SCREEN-RIGHT: his back side is −X, i.e. the 'right' (outward −X) branch of lowElbowPole.
    const hungArmLength = buildCastState(hungDefinition, hungOutfits, hungPose).appearance.proportions.armLength;
    hungArm = withLowElbowPole(hungArm, hungArmLength, 'right');
    // Reaching FORWARD (+X, in front of the body) in a turned view: the elbow must be free to travel forward of
    // the shoulder, so lift the front-view inward clamp. Equal upper/forearm lengths keep the arm proportional.
    const forwardPole = (arm: Arm): Arm => ({ ...arm, elbowPoint: lowElbowPole(arm, hungArmLength, 'right', { maxInward: Infinity }) });
    const grab = forwardPole(worldArm(hungDefinition, hungOutfits, hungPose, 'right', notebookGrab, 0.6));
    const out = forwardPole(worldArm(hungDefinition, hungOutfits, hungPose, 'right', notebookOffer, 0.6));
    hungArm = armBlend(armBlend(hungArm, grab, reach), out, offer);
  }
  const hungEyes = follow(t, [
    [-1, [0.84, -0.2]],
    [impact - 0.05, [0.62, 0.5]],
    [b[35].startSec + 0.2, [0.84, -0.25]],
    [s57 - 0.4, [0.55, 0.45]], // the notebook
    [s57 + 0.25, [0.84, -0.25]], // back to Minh
  ]);
  const hungCast: CastComponentProps = {
    ...base.hung,
    emotion: t >= s57 - 0.4 ? 'soft_smile' : crash > 0.3 ? 'surprised' : 'smug',
    rightArmTarget: hungArm,
    handGesture: grabbed || reach > 0.85 ? 'hold' : 'idle',
    rightHandGripMode: grabbed ? 'grip_back' : undefined,
    bodyLeanOffset: hungPose.bodyLeanOffset,
    eyeLookX: hungEyes[0], eyeLookY: hungEyes[1],
    headPitchOffset: 2 - 3 * offer + 3 * reach * (1 - offer),
    headTiltOffset: 2.5 * offer,
    browAsymmetry: 2.5 * offer,
    mouthParams: speech('hung') ?? NEUTRAL_MOUTH,
  };

  return {
    cast: { hung: hungCast, minh: minhCast, luc: lucCast, tuan: tuanCast, chu_bay: chuBay.props },
    chuBay, active, cues, tableJolt, glassTime,
    notebook: { grabbed, lift: offer },
    walk,
  };
}
