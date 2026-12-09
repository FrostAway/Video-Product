/** Placement and IK helpers shared by the ep09 stage and acting. */
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import type { CharacterPerformance } from '@pinla/character-kit/types';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { lowElbowPole, naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';

/** Kit units from the ankle socket down to the sole. */
export const SOLE_BELOW_ANKLE = 11.6;

export type CastProps = CastComponentProps & { scale?: number };
export type Outfits = Record<string, OutfitSpec> & { default: OutfitSpec };
export type CastView = NonNullable<CastProps['view']>;
export type ArmSide = 'left' | 'right';
type Point = { x: number; y: number };

export interface Actor {
  def: CharacterDefinition;
  outfits: Outfits;
}

export const state = (actor: Actor, props: CastProps) => buildCastState(actor.def, actor.outfits, props);
export const sockets = (actor: Actor, props: CastProps) => state(actor, props).worldSockets;

/** Seated root `y`: hips on the seat top, using the kit's own seat drop for this character. */
export const seatedY = (actor: Actor, seatY: number, scale: number, view: CastView) =>
  seatY - state(actor, { view, scale, gesture: 'sit_low_stool' }).performance.seatDrop! * scale;

/** Standing root `y` whose lower sole is at `footY`. */
export const standingY = (actor: Actor, footY: number, scale: number, view: CastView) => {
  const s = sockets(actor, { view, scale, gesture: 'idle', x: 0, y: 0 });
  return footY - Math.max(s.leftAnkle!.y, s.rightAnkle!.y) - SOLE_BELOW_ANKLE * scale;
};

const armLengthOf = (actor: Actor) => actor.def.baseAppearance.proportions.armLength;

/** Elbow pole side (GEMINI.md): front view = the arm's own side; turned views = toward the character's back. */
const poleSide = (view: CastView, side: ArmSide): ArmSide => {
  if (view === 'front') return side;
  return view === 'three_quarter_right' || view === 'side_right' ? 'right' : 'left';
};

/** A raised / reaching / holding hand at shoulder-relative rig (x, y), with a low elbow pole. */
export const arm = (actor: Actor, view: CastView, side: ArmSide, x: number, y: number) => {
  const hand = { x, y };
  return {
    ...hand,
    elbowBend: view === 'front' ? (side === 'left' ? -0.55 : 0.55) : naturalElbowBend(view, side, 0.55),
    elbowPoint: lowElbowPole(hand, armLengthOf(actor), poleSide(view, side), { maxInward: Infinity }),
  };
};

/**
 * Hand aimed at a WORLD point. `straight` keeps the elbow on the shoulder–hand line (overhead reach),
 * otherwise the elbow takes the low pole.
 */
export const worldArm = (actor: Actor, props: CastProps, side: ArmSide, target: Point, straight = false) => {
  const { appearance, performance } = state(actor, props);
  const solved = solveWorldArmTarget(
    appearance,
    performance,
    { x: props.x ?? 0, y: props.y ?? 0, scale: props.scale ?? 1, rotationDeg: props.rotation },
    side,
    target,
    0,
    { palmInset: 0, antiChickenWing: false }
  );
  const len = armLengthOf(actor);
  const k = Math.min(1, (len * 0.97) / Math.max(1, Math.hypot(solved.x, solved.y)));
  const hand = { x: solved.x * k, y: solved.y * k };
  return {
    ...hand,
    elbowBend: 0,
    elbowPoint: straight
      ? { x: hand.x / 2, y: hand.y / 2 }
      : lowElbowPole(hand, len, poleSide(props.view ?? 'front', side), { maxInward: Infinity }),
  };
};

type Legs = Pick<CharacterPerformance, 'leftLegTarget' | 'rightLegTarget'>;

/** The standing (`idle`) leg targets for a view. */
export const idleLegs = (actor: Actor, view: CastView, scale: number): Legs => {
  const { leftLegTarget, rightLegTarget } = state(actor, { view, scale, gesture: 'idle' }).performance;
  return { leftLegTarget, rightLegTarget };
};

/**
 * Blend between standing (`standRootY`, feet on the floor) and sitting (`seatRootY`) in one view.
 * 0 = standing, 1 = seated. Returns the root y and the leg / seat-drop override for that frame.
 */
export const standToSit = (
  actor: Actor,
  view: CastView,
  scale: number,
  standRootY: number,
  seatRootY: number,
  p: number
): { y: number; performanceOverride: Partial<CharacterPerformance> } => {
  const t = Math.max(0, Math.min(1, p));
  const a = state(actor, { view, scale, gesture: 'idle' }).performance;
  const b = state(actor, { view, scale, gesture: 'sit_low_stool' }).performance;
  const mix = (u: number, v: number) => u + (v - u) * t;
  const leg = (key: 'leftLegTarget' | 'rightLegTarget') => ({
    x: mix(a[key].x, b[key].x),
    y: mix(a[key].y, b[key].y),
    kneeBend: mix(a[key].kneeBend, b[key].kneeBend),
    ankleAngle: mix(a[key].ankleAngle ?? 0, b[key].ankleAngle ?? 0),
    kneePoint: t > 0.5 ? b[key].kneePoint : a[key].kneePoint,
  });
  return {
    y: mix(standRootY, seatRootY),
    performanceOverride: {
      leftLegTarget: leg('leftLegTarget'),
      rightLegTarget: leg('rightLegTarget'),
      seatDrop: (b.seatDrop ?? 0) * t,
    },
  };
};
