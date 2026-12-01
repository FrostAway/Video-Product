/**
 * Keyed acting for Huy and Mai.
 *
 *   const a = act(frame, keys, { appearance, view });
 *   <Huy ... poseConfig={a.pose} emotion={a.emotion} performance={a.face} gaze={a.gaze} />
 *
 * - Bodies blend with blendFullPose(): like the kit's blendPoses, but it also interpolates the fields
 *   blendPoses drops (fk, kneePoint, elbowPoint, wrist/ankle overrides, seatDrop) and can overshoot.
 * - Faces: until KR-02 exists, emotions only switch on frames where the change is hidden, via
 *   switchEmotion() (a forced blink, a head turn, or a cut). Continuous fields (blush, tears, brows,
 *   gaze, mouthParams) tween. Keep all emotion switching inside switchEmotion() so KR-02 can replace it.
 * - Key times are SHOT-LOCAL frames that must come from timeline.ts (beat(n, 'key')), never literals.
 */
import { resolvePoseForView, type PoseConfig, type PosePresetName } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { CharacterAppearance, CharacterPerformance, CharacterView, EmotionType } from '@pinla/character-kit/types';
import type { MouthParams } from '@pinla/character-kit/lipsync';
import { Easing } from 'remotion';

export type Ease = (t: number) => number;
export const EASE: Record<'linear' | 'inOut' | 'out' | 'in' | 'soft', Ease> = {
  linear: (t) => t,
  inOut: Easing.inOut(Easing.cubic),
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  soft: Easing.inOut(Easing.sin),
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpOpt = (a: number | undefined, b: number | undefined, t: number) =>
  a === undefined && b === undefined ? undefined : lerp(a ?? 0, b ?? 0, t);
const lerpPt = (a?: { x: number; y: number }, b?: { x: number; y: number }, t = 0) =>
  !a && !b ? undefined : { x: lerp(a?.x ?? b!.x, b?.x ?? a!.x, t), y: lerp(a?.y ?? b!.y, b?.y ?? a!.y, t) };

type ArmT = PoseConfig['leftArmTarget'] & { elbowPoint?: { x: number; y: number } };

const lerpArm = (a: ArmT, b: ArmT, t: number): ArmT => {
  const fk =
    a.fk || b.fk
      ? {
          shoulderDegFromDown: lerp(a.fk?.shoulderDegFromDown ?? 0, b.fk?.shoulderDegFromDown ?? 0, t),
          elbowFlexDeg: lerp(a.fk?.elbowFlexDeg ?? 0, b.fk?.elbowFlexDeg ?? 0, t),
          upperRatio: lerpOpt(a.fk?.upperRatio, b.fk?.upperRatio, t),
          forearmRatio: lerpOpt(a.fk?.forearmRatio, b.fk?.forearmRatio, t),
        }
      : undefined;
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    elbowBend: lerp(a.elbowBend, b.elbowBend, t),
    // FK only while either side uses it (snap at the end where it is absent)
    ...(fk && (t < 0.98 ? true : Boolean(b.fk)) ? { fk } : {}),
    ...(a.elbowPoint || b.elbowPoint ? { elbowPoint: lerpPt(a.elbowPoint, b.elbowPoint, t) } : {}),
  };
};

const lerpLeg = (a: PoseConfig['leftLegTarget'], b: PoseConfig['leftLegTarget'], t: number): PoseConfig['leftLegTarget'] => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  kneeBend: lerp(a.kneeBend, b.kneeBend, t),
  ...(a.ankleAngle !== undefined || b.ankleAngle !== undefined ? { ankleAngle: lerpOpt(a.ankleAngle, b.ankleAngle, t) } : {}),
  ...(a.kneePoint || b.kneePoint ? { kneePoint: lerpPt(a.kneePoint, b.kneePoint, t) } : {}),
});

/** Full-field pose blend. `t` may leave 0..1 (anticipation / overshoot); gestures switch at 0.5. */
export function blendFullPose(a: PoseConfig, b: PoseConfig, t: number): PoseConfig {
  return {
    bodyLean: lerp(a.bodyLean, b.bodyLean, t),
    squashY: lerp(a.squashY, b.squashY, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    faceDownHead: t < 0.5 ? a.faceDownHead : b.faceDownHead,
    leftArmTarget: lerpArm(a.leftArmTarget, b.leftArmTarget, t),
    rightArmTarget: lerpArm(a.rightArmTarget, b.rightArmTarget, t),
    leftLegTarget: lerpLeg(a.leftLegTarget, b.leftLegTarget, t),
    rightLegTarget: lerpLeg(a.rightLegTarget, b.rightLegTarget, t),
    leftHand: t < 0.5 ? a.leftHand : b.leftHand,
    rightHand: t < 0.5 ? a.rightHand : b.rightHand,
    leftWristRotationOverride: lerpOpt(a.leftWristRotationOverride, b.leftWristRotationOverride, t),
    rightWristRotationOverride: lerpOpt(a.rightWristRotationOverride, b.rightWristRotationOverride, t),
    seatDrop: lerpOpt(a.seatDrop, b.seatDrop, Math.max(0, Math.min(1, t))),
  };
}

/**
 * Anticipation + overshoot timing curve. Returns progress for `f` frames into a move of `dur` frames:
 * a small dip (−amount) over the first `antic` frames, the move, an overshoot (+amount) and a `settle`-frame settle.
 */
export function anticipateOvershoot(f: number, dur: number, opts: { antic?: number; settle?: number; amount?: number } = {}): number {
  const { antic = 3, settle = 4, amount = 0.06 } = opts;
  if (f <= 0) return 0;
  if (f < antic) return -amount * Math.sin((f / antic) * Math.PI * 0.5);
  const moveLen = Math.max(1, dur - antic - settle);
  const m = f - antic;
  if (m < moveLen) {
    const t = EASE.inOut(m / moveLen);
    return lerp(-amount, 1 + amount, t);
  }
  const s = Math.min(1, (m - moveLen) / settle);
  return lerp(1 + amount, 1, EASE.out(s));
}

export type EmotionSwitchMode = 'blink' | 'turn' | 'cut';

/**
 * The ONE place where an emotion changes (replace with KR-02 smooth blending later).
 * - 'blink': force a 5-frame blink centred on `at` and switch on the closed frame.
 * - 'turn' / 'cut': switch exactly at `at` (caller guarantees the face is turned away / it is a cut).
 * Returns the emotion to render and an optional blink to merge (life.ts takes the max).
 */
export function switchEmotion(frame: number, at: number, from: EmotionType, to: EmotionType, mode: EmotionSwitchMode = 'blink'): { emotion: EmotionType; blinkOverride?: number } {
  if (from === to) return { emotion: to };
  if (mode !== 'blink') return { emotion: frame < at ? from : to };
  const f = frame - (at - 2); // 5 frames: at−2 … at+2
  const blink = f >= 0 && f <= 4 ? Math.sin(((f + 0.5) / 5) * Math.PI) : 0;
  return { emotion: frame < at ? from : to, ...(blink > 0 ? { blinkOverride: Math.max(blink, frame === at ? 1 : 0) } : {}) };
}

export interface FaceFields {
  blushIntensity?: number;
  tearLevel?: number;
  browAngleOffset?: number;
  mouthParams?: MouthParams;
  mouthCurveOverride?: number;
}

export interface ActKey extends FaceFields {
  /** Shot-local frame (from beat(n, 'key')). */
  at: number;
  pose?: PosePresetName | PoseConfig;
  emotion?: EmotionType;
  emotionSwitch?: EmotionSwitchMode;
  gaze?: { x: number; y: number };
  /** Frames to blend INTO this key (default 10). */
  blend?: number;
  ease?: Ease;
  /** Use anticipation + overshoot on this move. */
  snappy?: boolean;
}

export interface ActContext {
  appearance: Pick<CharacterAppearance, 'proportions' | 'accessories'>;
  view: CharacterView;
  customTurnX?: number;
}

export interface ActResult {
  pose: PoseConfig;
  emotion: EmotionType;
  gaze?: { x: number; y: number };
  /** Face continuous fields + blink to spread into the performance. */
  face: Partial<CharacterPerformance>;
}

const resolveKeyPose = (p: PosePresetName | PoseConfig, ctx: ActContext): PoseConfig => {
  if (typeof p !== 'string') return p;
  const { turnX, isBack } = resolveViewParameters(ctx.view, ctx.customTurnX);
  return resolvePoseForView(p, turnX, ctx.appearance.proportions, isBack, ctx.appearance.accessories);
};

const mixMouth = (a?: MouthParams, b?: MouthParams, t = 0): MouthParams | undefined => {
  if (!a && !b) return undefined;
  const z: MouthParams = { open: 0, width: 0.4, round: 0, teeth: 0, tongue: 0, press: 0, tuck: 0 };
  const A = a ?? z;
  const B = b ?? z;
  return {
    open: lerp(A.open, B.open, t),
    width: lerp(A.width, B.width, t),
    round: lerp(A.round, B.round, t),
    teeth: lerp(A.teeth, B.teeth, t),
    tongue: lerp(A.tongue, B.tongue, t),
    press: lerp(A.press, B.press, t),
    tuck: lerp(A.tuck, B.tuck, t),
  };
};

/** Evaluate keyed acting at a shot-local frame. Keys must be sorted by `at`; the first key needs a pose and emotion. */
export function act(frame: number, keys: readonly ActKey[], ctx: ActContext): ActResult {
  if (keys.length === 0) throw new Error('[acting] act() needs at least one key');
  // Accumulate the "settled" state of every key up to the current one.
  let prevPose = resolveKeyPose(keys[0].pose ?? 'idle', ctx);
  let prevEmotion: EmotionType = keys[0].emotion ?? 'neutral';
  let prevGaze = keys[0].gaze;
  let prevFace: FaceFields = keys[0];
  let pose = prevPose;
  let emotion = prevEmotion;
  let gaze = prevGaze;
  let face: Partial<CharacterPerformance> = { ...pickFace(prevFace) };

  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (frame < k.at) break;
    const blend = Math.max(1, k.blend ?? 10);
    const f = frame - k.at;
    const raw = Math.min(1, f / blend);
    const t = k.snappy ? anticipateOvershoot(f, blend + 7) : (k.ease ?? EASE.inOut)(raw);
    const targetPose = k.pose ? resolveKeyPose(k.pose, ctx) : prevPose;
    pose = blendFullPose(prevPose, targetPose, t);
    const sw = k.emotion ? switchEmotion(frame, k.at, prevEmotion, k.emotion, k.emotionSwitch ?? 'blink') : { emotion: prevEmotion };
    emotion = sw.emotion;
    gaze = k.gaze ? lerpPt(prevGaze, k.gaze, EASE.out(raw)) : prevGaze;
    const tf = Math.max(0, Math.min(1, t));
    face = {
      blushIntensity: lerpOpt(prevFace.blushIntensity, k.blushIntensity ?? prevFace.blushIntensity, tf),
      tearLevel: lerpOpt(prevFace.tearLevel, k.tearLevel ?? prevFace.tearLevel, tf),
      browAngleOffset: lerpOpt(prevFace.browAngleOffset, k.browAngleOffset ?? prevFace.browAngleOffset, tf),
      mouthCurveOverride: lerpOpt(prevFace.mouthCurveOverride, k.mouthCurveOverride ?? prevFace.mouthCurveOverride, tf),
      mouthParams: mixMouth(prevFace.mouthParams, k.mouthParams ?? prevFace.mouthParams, tf),
      ...(sw.blinkOverride !== undefined ? { blinkOverride: sw.blinkOverride } : {}),
    };
    // settled state for the next key
    prevPose = targetPose;
    prevEmotion = k.emotion ?? prevEmotion;
    prevGaze = k.gaze ?? prevGaze;
    prevFace = {
      blushIntensity: k.blushIntensity ?? prevFace.blushIntensity,
      tearLevel: k.tearLevel ?? prevFace.tearLevel,
      browAngleOffset: k.browAngleOffset ?? prevFace.browAngleOffset,
      mouthCurveOverride: k.mouthCurveOverride ?? prevFace.mouthCurveOverride,
      mouthParams: k.mouthParams ?? prevFace.mouthParams,
    };
  }
  // strip undefined
  Object.keys(face).forEach((key) => (face as Record<string, unknown>)[key] === undefined && delete (face as Record<string, unknown>)[key]);
  return { pose, emotion, gaze, face };
}

const pickFace = (k: FaceFields): Partial<CharacterPerformance> => ({
  ...(k.blushIntensity !== undefined ? { blushIntensity: k.blushIntensity } : {}),
  ...(k.tearLevel !== undefined ? { tearLevel: k.tearLevel } : {}),
  ...(k.browAngleOffset !== undefined ? { browAngleOffset: k.browAngleOffset } : {}),
  ...(k.mouthCurveOverride !== undefined ? { mouthCurveOverride: k.mouthCurveOverride } : {}),
  ...(k.mouthParams ? { mouthParams: k.mouthParams } : {}),
});
