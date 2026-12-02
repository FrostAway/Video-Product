/**
 * Shared implementation behind cast/Huy.tsx and cast/Mai.tsx — the ONLY entry points to the kit.
 *
 * Vocabulary (CLAUDE.md rule 6): shots speak frame-left / frame-right only.
 * - view '3/4-frame-left' / 'profile-frame-left' = facing frame-left (kit three_quarter_left / side_left, turnX < 0).
 * - Hands: `hold.frameLeft` = the hand on the frame-left side of the body. The kit names limbs anatomically
 *   (leftShoulder sits at +x = frame-right in every non-back view), so frameLeft → kit RIGHT hand, except in
 *   the back view where they swap.
 * Placement: give `floorY` (feet on that floor) or `y` (pelvis). Seated poses get seatDrop 'auto' by default.
 */
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { recommendedSeatDrop, resolvePoseForView, type PoseConfig, type PosePresetName } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import { getCharacterWorldSockets, getLyingSockets } from '@pinla/character-kit/interaction';
import type {
  CharacterAppearance,
  CharacterCustomSlots,
  CharacterPerformance,
  CharacterRenderLayer,
  CharacterView,
  EmotionType,
  HeldProp,
  TwoHandProp,
} from '@pinla/character-kit/types';
import { applyLife, type LifeOptions } from './life';
import { SweaterFolded, sweaterDrapeSlots } from './props/YellowSweater';

export type CastView = 'front' | 'back' | '3/4-frame-left' | '3/4-frame-right' | 'profile-frame-left' | 'profile-frame-right';

export const CAST_VIEW_TO_KIT: Record<CastView, CharacterView> = {
  front: 'front',
  back: 'back',
  '3/4-frame-left': 'three_quarter_left',
  '3/4-frame-right': 'three_quarter_right',
  'profile-frame-left': 'side_left',
  'profile-frame-right': 'side_right',
};

export type SweaterOnCharacter = { state: 'draped'; progress?: number } | { state: 'folded' };

export interface CastMemberProps {
  /** Unique per on-screen instance (kit clip-path ids are keyed on it). */
  id: string;
  view?: CastView;
  /** Continuous turn −1 (facing frame-left) … +1 (facing frame-right); overrides the view's turn. */
  turn?: number;
  pose?: PosePresetName;
  /** Already-resolved pose (e.g. from acting.act()); wins over `pose`. */
  poseConfig?: PoseConfig;
  emotion?: EmotionType;
  x: number;
  /** Feet on this floor (standard standing placement). */
  floorY?: number;
  /** Pelvis y (used when floorY is not given). */
  y?: number;
  scale?: number;
  rotation?: number;
  /** 'auto' (default) = recommendedSeatDrop for seated presets when placed with floorY. */
  seatDrop?: number | 'auto';
  life?: Partial<Omit<LifeOptions, 'seed'>> | false;
  /** Frame clock for the life layer (pass the global frame to keep breathing continuous across cuts). */
  clockFrame?: number;
  /** Eye target, −1..1 (+x = frame-right, +y = down). */
  gaze?: { x: number; y: number };
  hold?: { frameLeft?: HeldProp | null; frameRight?: HeldProp | null; both?: TwoHandProp | null };
  handNodes?: { frameLeft?: React.ReactNode; frameRight?: React.ReactNode; both?: React.ReactNode };
  sweater?: SweaterOnCharacter;
  /** Final per-frame overrides (face fields from acting, mouthParams for whispers, …). */
  performance?: Partial<CharacterPerformance>;
  renderLayer?: CharacterRenderLayer;
  freezePose?: boolean;
  customSlots?: CharacterCustomSlots;
}

const SEATED: ReadonlySet<PosePresetName> = new Set<PosePresetName>([
  'sit_chair',
  'sit_typing',
  'slump_desk',
  'sit_floor',
  'sitting_lean_wall',
  'sitting_chin_rest',
  'sitting_curled_sofa',
  'sitting_floor_hug_knees',
  'sit_stairs',
]);

export interface CastInternalProps extends CastMemberProps {
  who: 'huy' | 'mai';
  look: Omit<CharacterAppearance, 'id'>;
  baseBlush?: number;
}

/** Builds appearance + performance exactly as <CastMember> renders them (use for sockets / IK / interaction). */
export function buildCast(p: CastInternalProps, frame: number, fps: number) {
  const kitView = CAST_VIEW_TO_KIT[p.view ?? 'front'];
  const { turnX, isBack } = resolveViewParameters(kitView, p.turn);
  // frame-left hand → kit right hand (non-back views); swapped from behind
  const fl: 'leftHandProp' | 'rightHandProp' = isBack ? 'leftHandProp' : 'rightHandProp';
  const fr: 'leftHandProp' | 'rightHandProp' = isBack ? 'rightHandProp' : 'leftHandProp';
  const accessories: CharacterAppearance['accessories'] = {
    ...p.look.accessories,
    ...(p.hold?.frameLeft !== undefined ? { [fl]: p.hold.frameLeft } : {}),
    ...(p.hold?.frameRight !== undefined ? { [fr]: p.hold.frameRight } : {}),
    ...(p.hold?.both !== undefined ? { twoHandProp: p.hold.both } : {}),
  };
  const appearance: CharacterAppearance = { ...p.look, id: `allf-${p.who}-${p.id}`, accessories };
  const pose = p.poseConfig ?? resolvePoseForView(p.pose ?? 'idle', turnX, appearance.proportions, isBack, accessories);
  const scale = p.scale ?? 1;
  const autoDrop = p.seatDrop === 'auto' || p.seatDrop === undefined;
  const seatDrop =
    typeof p.seatDrop === 'number'
      ? p.seatDrop
      : autoDrop && p.floorY !== undefined && !p.poseConfig && p.pose && SEATED.has(p.pose)
        ? recommendedSeatDrop(p.pose, appearance.proportions)
        : pose.seatDrop;
  let performance: CharacterPerformance = {
    ...pose,
    view: kitView,
    ...(p.turn !== undefined ? { customTurnX: p.turn } : {}),
    emotion: p.emotion ?? 'neutral',
    ...(p.baseBlush ? { blushIntensity: p.baseBlush } : {}),
    ...(seatDrop ? { seatDrop } : {}),
    ...(p.gaze ? { eyeLookX: p.gaze.x, eyeLookY: p.gaze.y } : {}),
  };
  if (p.life !== false) {
    performance = applyLife(performance, p.clockFrame ?? frame, fps, { seed: p.who, gaze: p.gaze, ...(p.life ?? {}) });
  }
  if (p.performance) {
    performance = {
      ...performance,
      ...p.performance,
      secondary: { ...performance.secondary, ...p.performance.secondary },
      blinkOverride: Math.max(performance.blinkOverride ?? 0, p.performance.blinkOverride ?? 0),
    };
  }
  const y = p.floorY !== undefined ? p.floorY - (appearance.proportions.legLength + 14) * scale : (p.y ?? 0);
  return { appearance, performance, transform: { x: p.x, y, scale, rotationDeg: p.rotation ?? 0 }, isBack };
}

export const CastMember: React.FC<CastInternalProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { appearance, performance, transform, isBack } = buildCast(p, frame, fps);

  // sweater & custom hand nodes
  let slots: CharacterCustomSlots = { ...(p.customSlots ?? {}) };
  let overlay: React.ReactNode = null;
  if (p.sweater?.state === 'draped') {
    const d = sweaterDrapeSlots(appearance, performance, { sway: performance.secondary?.scarfSway ?? 0, progress: p.sweater.progress });
    slots = {
      ...slots,
      behindBody: (
        <>
          {d.slots.behindBody}
          {slots.behindBody}
        </>
      ),
      torsoFront: (
        <>
          {slots.torsoFront}
          {d.slots.torsoFront}
        </>
      ),
    };
    overlay = d.overlay;
  } else if (p.sweater?.state === 'folded') {
    slots.twoHand = <SweaterFolded width={appearance.proportions.headRadius * 1.3} />;
  }
  if (p.handNodes) {
    const flSlot = isBack ? 'leftHand' : 'rightHand';
    const frSlot = isBack ? 'rightHand' : 'leftHand';
    if (p.handNodes.frameLeft) slots[flSlot] = p.handNodes.frameLeft;
    if (p.handNodes.frameRight) slots[frSlot] = p.handNodes.frameRight;
    if (p.handNodes.both) slots.twoHand = p.handNodes.both;
  }

  const { x, y, scale, rotationDeg } = transform;
  const drop = performance.seatDrop ?? 0;
  return (
    <g data-cast={p.who}>
      <Character
        appearance={appearance}
        performance={performance}
        x={x}
        y={y}
        scale={scale}
        rotation={rotationDeg || undefined}
        renderLayer={p.renderLayer}
        freezePose={p.freezePose}
        customSlots={slots}
      />
      {overlay && (
        <g transform={`translate(${x},${y}) rotate(${rotationDeg}) scale(${scale}) translate(0,${drop})`}>{overlay}</g>
      )}
    </g>
  );
};

/**
 * World-space bbox of a built character (feet to hair top, arms/props/hair sway included roughly).
 * Use it for craft/light character filters (they pad it by a further 20 %) and the life counter.
 */
export function castBBox(built: { appearance: CharacterAppearance; performance: CharacterPerformance; transform: { x: number; y: number; scale?: number } }) {
  const { proportions: p } = built.appearance;
  const s = built.transform.scale ?? 1;
  const drop = (built.performance.seatDrop ?? 0) * s;
  const top = built.transform.y + drop - (p.torsoHeight + p.headRadius * 2.7) * s;
  const bottom = built.transform.y + drop + (p.legLength + 20) * s;
  const half = Math.max(p.armLength * 0.95, p.headRadius * 1.7) * s;
  return { x: built.transform.x - half, y: top, w: half * 2, h: bottom - top };
}

/**
 * Everything CharacterShade needs about a built character, in world coordinates:
 * anatomy (collar, face, head radius, shoulder half-width, torso height) and the two eye catchlights.
 * Eye geometry mirrors the kit's FaceFeatures (eyes at ±0.39 R, 0.82× spacing in 3/4, pupil look offset);
 * profile and back views get no catchlights. Catchlights hide while the eyes are closed (blinkOverride).
 */
export function castLightRig(built: { appearance: CharacterAppearance; performance: CharacterPerformance; transform: { x: number; y: number; scale?: number; rotationDeg?: number } }) {
  const { appearance: a, performance: perf } = built;
  const s = built.transform.scale ?? 1;
  const sk = getCharacterWorldSockets(a, perf, built.transform);
  const R = a.proportions.headRadius * s;
  const anatomy = {
    collar: { x: sk.collar.x, y: sk.collar.y },
    faceCenter: { x: sk.faceCenter.x, y: sk.faceCenter.y },
    headRadius: R,
    shoulderHalf: (a.proportions.shoulderWidth / 2) * s,
    torsoHeight: a.proportions.torsoHeight * s,
    faceVisible: perf.view !== 'back',
  };
  const { turnX, isBack } = resolveViewParameters(perf.view ?? 'front', perf.customTurnX);
  const isProfile = Math.abs(turnX) > 0.85;
  const closed = (perf.blinkOverride ?? 0) > 0.35;
  const eyes: Array<{ x: number; y: number; r: number }> = [];
  if (!isBack && !isProfile && !closed) {
    const tq = Math.abs(turnX) > 0.15;
    const spacing = R * 0.39 * (tq ? 0.82 : 1);
    const ry = R * 0.25 * 0.87 * 0.8;
    const rot = ((sk.faceCenter.rotation ?? 0) * Math.PI) / 180;
    const lookX = Math.max(-1, Math.min(1, perf.eyeLookX ?? 0));
    const lookY = Math.max(-1, Math.min(1, perf.eyeLookY ?? 0));
    for (const side of [-1, 1]) {
      // kit: the eye at −x is the character's right eye; it is the far eye when turned frame-left
      const far = tq && ((side < 0 && turnX < -0.15) || (side > 0 && turnX > 0.15));
      const rx = R * 0.21 * 0.87 * (tq ? (far ? 0.78 : 0.92) : 1);
      const pupilR = Math.min(rx * 0.94, ry * 0.9) * 0.8;
      const ex = side * spacing * (far ? 0.9 : 1) + lookX * Math.max(1.5 * s, rx * 0.36) - pupilR * 0.28;
      const ey = R * (0.015 - 0.05) - ry * 0.12 + lookY * Math.max(1.5 * s, ry * 0.3) - pupilR * 0.14;
      eyes.push({ x: sk.faceCenter.x + ex * Math.cos(rot) - ey * Math.sin(rot), y: sk.faceCenter.y + ex * Math.sin(rot) + ey * Math.cos(rot), r: Math.max(1.1, pupilR * 0.24) });
    }
  }
  return { anatomy, eyes, sockets: sk };
}

/** KR-10: lying sockets of a built (lying) character — pillow contact, top contour, duvet line (world). */
export function castLyingSockets(built: { appearance: CharacterAppearance; performance: CharacterPerformance; transform: { x: number; y: number; scale?: number; rotationDeg?: number } }) {
  return getLyingSockets(built.appearance, built.performance, built.transform);
}

/**
 * World positions of both arm chains (shoulder → elbow → wrist) of a built character, in wrapper vocabulary
 * (frameLeft = kit right arm except in back view). Used to redraw forearms over a table top (mask) etc.
 */
export function castArmChains(built: { appearance: CharacterAppearance; performance: CharacterPerformance; transform: { x: number; y: number; scale?: number; rotationDeg?: number } }) {
  const rig = computeCharacterRig(built.appearance, built.performance);
  const s = built.transform.scale ?? 1;
  const rot = ((built.transform.rotationDeg ?? 0) * Math.PI) / 180;
  const drop = built.performance.seatDrop ?? 0;
  const w = (p: { x: number; y: number }) => {
    const lx = p.x;
    const ly = p.y + drop;
    return { x: built.transform.x + s * (lx * Math.cos(rot) - ly * Math.sin(rot)), y: built.transform.y + s * (lx * Math.sin(rot) + ly * Math.cos(rot)) };
  };
  const chain = (arm: typeof rig.leftArm) => ({
    shoulder: w(arm.start),
    elbow: w({ x: 0.25 * arm.start.x + 0.5 * arm.control.x + 0.25 * arm.end.x, y: 0.25 * arm.start.y + 0.5 * arm.control.y + 0.25 * arm.end.y }),
    wrist: w(arm.end),
  });
  const isBack = built.performance.view === 'back';
  const kitLeft = chain(rig.leftArm);
  const kitRight = chain(rig.rightArm);
  return isBack ? { frameLeft: kitLeft, frameRight: kitRight } : { frameLeft: kitRight, frameRight: kitLeft };
}
