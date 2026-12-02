/**
 * Two-character contact for Huy and Mai, composed from kit sockets + IK (the kit has no coupling).
 *
 * Every helper takes the BUILT characters (buildHuy / buildMai → { appearance, performance, transform })
 * and returns `performance` patches to pass back as the wrappers' `performance` prop.
 * Directions are frame-left / frame-right; anatomical sides are only used internally for the kit.
 *
 * Layering for hugs (the arm of B must wrap over A):
 *   <Mai renderLayer="behind_desk" …/>  // B: body + background arm
 *   <Huy …/>                            // A: everything
 *   <Mai renderLayer="near_arm_front" …/> // B: foreground arm over A
 */
import { getCharacterWorldSockets, solveWorldArmTarget, type CharacterWorldTransform } from '@pinla/character-kit/interaction';
import type { CharacterAppearance, CharacterPerformance } from '@pinla/character-kit/types';

export interface Built {
  appearance: CharacterAppearance;
  performance: CharacterPerformance;
  transform: CharacterWorldTransform;
}

type Patch = Partial<CharacterPerformance>;
type Arm = CharacterPerformance['leftArmTarget'];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArm = (a: Arm, b: Arm, t: number): Arm => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  elbowBend: lerp(a.elbowBend, b.elbowBend, t),
  ...(b.elbowPoint ? { elbowPoint: { x: lerp(a.elbowPoint?.x ?? b.elbowPoint.x, b.elbowPoint.x, t), y: lerp(a.elbowPoint?.y ?? b.elbowPoint.y, b.elbowPoint.y, t) } } : {}),
});
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const turnOf = (c: Built) => c.performance.customTurnX ?? (c.performance.view.includes('left') ? -1 : c.performance.view.includes('right') ? 1 : 0);
/** Kit's near-camera arm for a turned character: facing frame-right → right arm, facing frame-left → left arm. */
const nearArm = (c: Built): 'left' | 'right' => (turnOf(c) >= 0 ? 'right' : 'left');
const other = (s: 'left' | 'right'): 'left' | 'right' => (s === 'left' ? 'right' : 'left');
const armKey = (s: 'left' | 'right'): 'leftArmTarget' | 'rightArmTarget' => (s === 'left' ? 'leftArmTarget' : 'rightArmTarget');
const handKey = (s: 'left' | 'right'): 'leftHand' | 'rightHand' => (s === 'left' ? 'leftHand' : 'rightHand');

/** Points on `partner`'s back, seen from `self`: high (over the shoulder blade) and low (waist). */
const backPoints = (self: Built, partner: Built) => {
  const sk = getCharacterWorldSockets(partner.appearance, partner.performance, partner.transform);
  const s = partner.transform.scale ?? 1;
  const toward = Math.sign(partner.transform.x - self.transform.x) || 1; // partner's back is beyond its centre
  const half = partner.appearance.proportions.shoulderWidth * 0.5 * s;
  const T = partner.appearance.proportions.torsoHeight * s;
  return {
    high: { x: sk.collar.x + toward * half * 0.55, y: sk.collar.y + T * 0.16 },
    low: { x: sk.collar.x + toward * half * 0.35, y: sk.collar.y + T * 0.5 },
  };
};

const embrace = (self: Built, partner: Built, t: number): Patch => {
  const pts = backPoints(self, partner);
  const near = nearArm(self);
  const far = other(near);
  const nearT = solveWorldArmTarget(self.appearance, self.performance, self.transform, near, pts.high, 0.5);
  const farT = solveWorldArmTarget(self.appearance, self.performance, self.transform, far, pts.low, 0.45);
  const dir = Math.sign(partner.transform.x - self.transform.x) || 1;
  return {
    [armKey(near)]: lerpArm(self.performance[armKey(near)], nearT, t),
    [armKey(far)]: lerpArm(self.performance[armKey(far)], farT, t),
    [handKey(near)]: t > 0.5 ? 'open' : self.performance[handKey(near)],
    [handKey(far)]: t > 0.5 ? 'open' : self.performance[handKey(far)],
    bodyLean: self.performance.bodyLean + dir * 5 * t,
    headTilt: self.performance.headTilt + dir * 6 * t,
  } as Patch;
};

/** Mutual hug; t 0..1 (ease it yourself). Characters should stand ~0.9 shoulder-widths apart, facing each other. */
export function hug(a: Built, b: Built, t: number): { a: Patch; b: Patch } {
  const k = clamp01(t);
  return { a: embrace(a, b, k), b: embrace(b, a, k) };
}

/**
 * `leaner` rests the head on `partner`'s shoulder. Returns patches and the x offset to add to the leaner
 * (toward the partner) so the head actually reaches the shoulder.
 */
export function headOnShoulder(leaner: Built, partner: Built, t: number): { leaner: Patch; partner: Patch; leanerDx: number } {
  const k = clamp01(t);
  const dir = Math.sign(partner.transform.x - leaner.transform.x) || 1;
  const ls = getCharacterWorldSockets(leaner.appearance, leaner.performance, leaner.transform);
  const ps = getCharacterWorldSockets(partner.appearance, partner.performance, partner.transform);
  const half = partner.appearance.proportions.shoulderWidth * 0.5 * (partner.transform.scale ?? 1);
  const shoulderX = ps.collar.x - dir * half * 0.7;
  const r = leaner.appearance.proportions.headRadius * (leaner.transform.scale ?? 1);
  const needDx = shoulderX - (ls.faceCenter.x + dir * r * 0.6);
  return {
    leaner: { headTilt: leaner.performance.headTilt + dir * 16 * k, bodyLean: leaner.performance.bodyLean + dir * 5 * k },
    partner: { headTilt: partner.performance.headTilt - dir * 4 * k },
    leanerDx: needDx * 0.5 * k,
  };
}

/**
 * Both palms flat on a glass pane at world x = glassX (shots 13–16): `left` is the frame-left character,
 * `right` the frame-right one; palms mirror each other across the glass at heights palmY (world).
 */
export function handsOnGlass(left: Built, right: Built, glassX: number, palmY: number, t = 1): { left: Patch; right: Patch } {
  const k = clamp01(t);
  const one = (c: Built, side: -1 | 1): Patch => {
    const sk = getCharacterWorldSockets(c.appearance, c.performance, c.transform);
    // the anatomical arm whose wrist is closer to the glass
    const arm: 'left' | 'right' = Math.abs(sk.leftWrist.x - glassX) < Math.abs(sk.rightWrist.x - glassX) ? 'left' : 'right';
    const target = solveWorldArmTarget(c.appearance, c.performance, c.transform, arm, { x: glassX + side * 3, y: palmY }, 0.4, { palmInset: 6 });
    return {
      [armKey(arm)]: lerpArm(c.performance[armKey(arm)], target, k),
      [handKey(arm)]: k > 0.4 ? 'palm_push' : c.performance[handKey(arm)],
    } as Patch;
  };
  return { left: one(left, -1), right: one(right, 1) };
}

export interface DrapeState {
  giver: Patch;
  /** Sweater carried folded in the giver's hands (pass `sweater={{ state: 'folded' }}`) … */
  giverHoldsFolded: boolean;
  /** … then draped on the receiver with this progress (pass `sweater={{ state: 'draped', progress }}`). */
  receiverDrape: number;
}

/**
 * Giver lifts the folded sweater (0–0.35), carries it to the receiver's shoulders (0.35–0.75), then lets it
 * settle there (0.75–1). Used for shot 37 (Huy → Mai) and, with giver = receiver, shots 7 / 22 (self-drape:
 * receiverDrape only, giver arms to the own shoulders).
 */
export function drapeSweater(giver: Built, receiver: Built, t: number): DrapeState {
  const k = clamp01(t);
  const rs = getCharacterWorldSockets(receiver.appearance, receiver.performance, receiver.transform);
  const half = receiver.appearance.proportions.shoulderWidth * 0.5 * (receiver.transform.scale ?? 1);
  const toShoulders = clamp01((k - 0.35) / 0.4);
  const release = clamp01((k - 0.75) / 0.25);
  const reach = toShoulders * (1 - release);
  const patch: Patch = {};
  if (reach > 0) {
    const lT = solveWorldArmTarget(giver.appearance, giver.performance, giver.transform, 'left', { x: rs.collar.x + half * 0.7, y: rs.collar.y + 4 }, 0.5);
    const rT = solveWorldArmTarget(giver.appearance, giver.performance, giver.transform, 'right', { x: rs.collar.x - half * 0.7, y: rs.collar.y + 4 }, 0.5);
    patch.leftArmTarget = lerpArm(giver.performance.leftArmTarget, lT, reach);
    patch.rightArmTarget = lerpArm(giver.performance.rightArmTarget, rT, reach);
    patch.leftHand = 'hold';
    patch.rightHand = 'hold';
  }
  return { giver: patch, giverHoldsFolded: k < 0.75, receiverDrape: release > 0 ? 0.35 + 0.65 * release : 0 };
}

/**
 * Put one hand (wrapper vocabulary) on a WORLD point with the kit's world IK. Returns the performance patch
 * (pass it as `performance`). frame-left hand = kit RIGHT hand except in the back view (see CastMember).
 */
export function reach(b: Built, hand: 'frameLeft' | 'frameRight', world: { x: number; y: number }, elbowBend = 0.5): Patch {
  const isBack = b.performance.view === 'back';
  const side: 'left' | 'right' = (hand === 'frameLeft') !== isBack ? 'right' : 'left';
  const t = solveWorldArmTarget(b.appearance, b.performance, b.transform, side, world, elbowBend);
  return side === 'left' ? { leftArmTarget: t } : { rightArmTarget: t };
}
