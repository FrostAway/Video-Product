import type { CharacterPerformance } from '@pinla/character-kit/types';
import { tuanLegacyDefinition as tuanDefinition } from '../../characters/tuan';
import {
  evalHandArc,
  evalHandToTargetGesture,
  solveArmIkTarget,
  solveCollisionSafeArmIk,
  type Shot,
  type Vec2,
} from '../../shared/shots';

type ArmTarget = CharacterPerformance['leftArmTarget'];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOut(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpArm(a: ArmTarget, b: ArmTarget, t: number): ArmTarget {
  const k = easeInOut(t);
  return {
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k),
    elbowBend: lerp(a.elbowBend, b.elbowBend, k),
    elbowPoint:
      a.elbowPoint && b.elbowPoint
        ? {
            x: lerp(a.elbowPoint.x, b.elbowPoint.x, k),
            y: lerp(a.elbowPoint.y, b.elbowPoint.y, k),
          }
        : undefined,
  };
}

// ============================================================================
// Direction-locked arm targets for Scene 1
//
// Convention:
// - "character's left/right" = character's own body side.
// - "screen-left/screen-right" = viewer's side.
// - Front view (`luc`, `chu_bay`): character's left = screen-right (+x),
//   character's right = screen-left (-x).
// - `tuan` (`three_quarter_left`, facing screen-left): character's left side
//   is nearest the camera; negative x = screen-left, positive x = screen-right.
// - `hung` (`three_quarter_right`, facing screen-right): character's right side
//   is nearest the camera; positive x = screen-right, negative x = screen-left.
// ============================================================================

/**
 * Tuấn (`three_quarter_left`, facing screen-left):
 * Direction lock:
 * - Character's LEFT arm/leg = NEAR the camera (screen-right side of torso, +x outward).
 * - Character's RIGHT arm/leg = FAR from the camera (screen-left side of torso, -x outward).
 * Base pose: seated leaning slightly forward; LEFT hand (near) holds phone on left knee;
 * RIGHT hand (far) rests on right thigh/knee behind left leg in depth. No arms-crossed pose.
 */
const TUAN_PROPS = tuanDefinition.baseAppearance.proportions;
const TUAN_ARM_LEN = TUAN_PROPS.armLength;
const TUAN_LEG_LEN = TUAN_PROPS.legLength;

/**
 * Tuấn base legs (uncrossed, whole episode):
 * Both feet flat on pavement, knees slightly apart, near (left) knee slightly closer
 * to the camera and lower on screen than the far (right) knee.
 */
export const TUAN_LEFT_LEG_UNCROSSED: CharacterPerformance['leftLegTarget'] = {
  x: -TUAN_LEG_LEN * 0.34,
  y: TUAN_LEG_LEN * 0.42,
  kneeBend: 0,
  ankleAngle: 0,
  kneePoint: { x: -TUAN_LEG_LEN * 0.4, y: -TUAN_LEG_LEN * 0.14 },
};
export const TUAN_RIGHT_LEG_UNCROSSED: CharacterPerformance['rightLegTarget'] = {
  x: -TUAN_LEG_LEN * 0.42,
  y: TUAN_LEG_LEN * 0.4,
  kneeBend: 0,
  ankleAngle: 0,
  kneePoint: { x: -TUAN_LEG_LEN * 0.46, y: -TUAN_LEG_LEN * 0.22 },
};

export const TUAN_LEFT_BASE_HAND: Vec2 = { x: -20, y: 70 }; // near hand resting phone on left knee
export const TUAN_RIGHT_BASE_HAND: Vec2 = { x: -34, y: 66 }; // far hand resting on right thigh/knee
const TUAN_LEFT_SPREAD_HAND: Vec2 = { x: 105, y: 14 }; // near (left) arm out toward screen-right (+x)
const TUAN_RIGHT_SPREAD_HAND: Vec2 = { x: -102, y: 12 }; // far (right) arm out toward screen-left (-x)
// Seated hands in front trouser pockets (elbows lowered & tucked close to torso sides,
// forearms natural length reaching to the thigh edge near the hips)
const TUAN_LEFT_POCKET_HAND: Vec2 = { x: -26, y: 76 }; // near (left) thigh edge near hip
const TUAN_RIGHT_POCKET_HAND: Vec2 = { x: -28, y: 74 }; // far (right) thigh edge near hip (occluded behind near thigh)
const TUAN_LEFT_POINT_SKY_HAND: Vec2 = { x: 64, y: -64 }; // left (near) finger up on screen-right side of head

export const TUAN_LEFT_BASE_IK: ArmTarget = solveArmIkTarget(
  TUAN_LEFT_BASE_HAND,
  TUAN_ARM_LEN,
  { x: 0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'right' }
);
export const TUAN_RIGHT_BASE_IK: ArmTarget = solveArmIkTarget(
  TUAN_RIGHT_BASE_HAND,
  TUAN_ARM_LEN,
  { x: -0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'left' }
);

/** Tuấn S01: character's left hand (near) thrusts phone toward screen-left (toward Hùng, below mouth). */
const TUAN_LEFT_THRUST_PHONE: ArmTarget = solveArmIkTarget(
  { x: -106, y: 14 },
  TUAN_ARM_LEN,
  { x: 0.15, y: 1.0 },
  { minElbowY: 12 }
);

/** Tuấn S03: spread arms on each arm's OWN side (no crossing!). */
const TUAN_LEFT_SPREAD: ArmTarget = solveArmIkTarget(
  TUAN_LEFT_SPREAD_HAND,
  TUAN_ARM_LEN,
  { x: 0.35, y: 1.0 },
  { minElbowY: 0, keepElbowSide: 'right' }
);
const TUAN_RIGHT_SPREAD: ArmTarget = solveArmIkTarget(
  TUAN_RIGHT_SPREAD_HAND,
  TUAN_ARM_LEN,
  { x: -0.35, y: 1.0 },
  { minElbowY: 0, keepElbowSide: 'left' }
);

/** Tuấn S03/S04: both hands at thigh edge near hips with elbows lowered & tucked close to torso. */
const TUAN_LEFT_POCKET: ArmTarget = {
  x: TUAN_LEFT_POCKET_HAND.x,
  y: TUAN_LEFT_POCKET_HAND.y,
  elbowBend: 0,
  elbowPoint: { x: 10, y: 54 },
};
const TUAN_RIGHT_POCKET: ArmTarget = {
  x: TUAN_RIGHT_POCKET_HAND.x,
  y: TUAN_RIGHT_POCKET_HAND.y,
  elbowBend: 0,
  elbowPoint: { x: -10, y: 54 },
};

/** Tuấn S05: character's left (near) index finger points up on screen-right side of head (never across face). */
const TUAN_LEFT_POINT_SKY: ArmTarget = solveArmIkTarget(
  TUAN_LEFT_POINT_SKY_HAND,
  TUAN_ARM_LEN,
  { x: 0.85, y: 0.55 },
  { minElbowY: 0, keepElbowSide: 'right' }
);

/**
 * Lực (front view: character's right = screen-left (-x), character's left = screen-right (+x)).
 * All S04/S05 arm targets are solved via 2-bone hand-position IK (`solveArmIkTarget`)
 * with downward-outward elbow pole hints (`minElbowY: 0`) so elbows never flare upward.
 */
const LUC_ARM_LEN = 122;
const LUC_RIGHT_BASE_HAND: Vec2 = { x: -20, y: 80 }; // hands on knees (screen-left)
const LUC_LEFT_BASE_HAND: Vec2 = { x: 20, y: 80 }; // hands on knees (screen-right)
// Spread pose: ~10° below horizontal, elbows almost straight (10–15° bend), palms down
const LUC_RIGHT_SPREAD_HAND: Vec2 = { x: -115, y: 20 }; // character's right -> screen-left
const LUC_LEFT_SPREAD_HAND: Vec2 = { x: 115, y: 20 }; // character's left -> screen-right
// Character's left side of pith helmet brim (screen-right side of helmet)
const LUC_LEFT_HELMET_BRIM: Vec2 = { x: 30, y: -56 };

const LUC_RIGHT_BASE_IK = solveArmIkTarget(
  LUC_RIGHT_BASE_HAND,
  LUC_ARM_LEN,
  { x: -0.65, y: 0.75 },
  { minElbowY: 0, keepElbowSide: 'left' }
);
const LUC_LEFT_BASE_IK = solveArmIkTarget(
  LUC_LEFT_BASE_HAND,
  LUC_ARM_LEN,
  { x: 0.65, y: 0.75 },
  { minElbowY: 0, keepElbowSide: 'right' }
);
const LUC_RIGHT_SPREAD_IK = solveArmIkTarget(
  LUC_RIGHT_SPREAD_HAND,
  LUC_ARM_LEN,
  { x: -0.25, y: 1.0 },
  { minElbowY: 0, keepElbowSide: 'left' }
);
const LUC_LEFT_SPREAD_IK = solveArmIkTarget(
  LUC_LEFT_SPREAD_HAND,
  LUC_ARM_LEN,
  { x: 0.25, y: 1.0 },
  { minElbowY: 0, keepElbowSide: 'right' }
);

/** Hùng (three_quarter_right, facing screen-right; character's right side nearest camera). */
const HUNG_ARM_LEN = 126;
const HUNG_RIGHT_REST: ArmTarget = solveArmIkTarget(
  { x: 52, y: 36 },
  HUNG_ARM_LEN,
  { x: -0.3, y: 1.0 },
  { minElbowY: 8 }
);
/** Hùng S08: character's right hand brings sunflower seed to mouth. */
const HUNG_RIGHT_TO_MOUTH: ArmTarget = solveArmIkTarget(
  { x: 38, y: -60 },
  HUNG_ARM_LEN,
  { x: 0.4, y: 1.0 },
  { minElbowY: 0 }
);

/**
 * Chú Bảy (front view: character's RIGHT hand = screen-left (-x), character's LEFT hand = screen-right (+x)).
 * Base pose: `hand_fan` in right hand (screen-left), left hand resting flat on the counter top.
 */
const CHU_BAY_ARM_LEN = 124;
export const CHU_BAY_LEFT_ON_COUNTER: ArmTarget = solveArmIkTarget(
  { x: 26, y: 24 },
  CHU_BAY_ARM_LEN,
  { x: 0.85, y: 0.5 },
  { minElbowY: 8, keepElbowSide: 'right' }
);
export const CHU_BAY_RIGHT_ON_COUNTER: ArmTarget = solveArmIkTarget(
  { x: -28, y: 24 },
  CHU_BAY_ARM_LEN,
  { x: -0.85, y: 0.5 },
  { minElbowY: 8, keepElbowSide: 'left' }
);

/**
 * Chú Bảy `pour` right-arm IK target (screen-left in front view):
 * Right hand lifted clearly ABOVE the counter top (world y ≈ 824), forward & slightly screen-left,
 * so the held teapot (tilted -45°) places its spout tip (~675, 846) ~15px directly above the glass rim (674, 861).
 */
export const CHU_BAY_RIGHT_POUR: ArmTarget = solveArmIkTarget(
  { x: -26, y: -95 },
  CHU_BAY_ARM_LEN,
  { x: -0.9, y: 0.4 },
  { minElbowY: -22, keepElbowSide: 'left' }
);

/**
 * Reusable Episode 1 fanning performance for Chú Bảy:
 * - Character's RIGHT hand (screen-left) holds `hand_fan` alternating `fan_self_up`/`fan_self_down`
 *   at `cyclesPerSec` (default ~1 cycle/s idle, ~2 cycles/s in S07) with a small wrist rotation.
 * - Character's LEFT hand (screen-right) rests flat on the counter.
 * - Head down, eyes half-closed, glasses low.
 */
export function makeChuBayFanning(
  timeSec: number,
  cyclesPerSec: number = 1,
  overrides?: { mood?: string; headPitchOffset?: number; blinkOverride?: number }
) {
  const fanUp = Math.floor(timeSec * cyclesPerSec * 2) % 2 === 0;
  return {
    mood: overrides?.mood ?? 'deadpan tired',
    gesture: (fanUp ? 'fan_self_up' : 'fan_self_down') as 'fan_self_up' | 'fan_self_down',
    headPitchOffset: overrides?.headPitchOffset ?? 11,
    eyeLookX: 0,
    eyeLookY: 0.55,
    blinkOverride: overrides?.blinkOverride ?? 0.42,
    // Character's left hand (screen-right) rests flat on the counter
    leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
    leftHandGesture: 'typing_palm_down' as const,
    // Character's right hand (screen-left) holds `hand_fan` with small wrist rotation
    handGesture: 'hold' as const,
    holdingFan: true,
    fanOnCounter: false,
    holdingTeapot: false,
    pourProgress: 0,
    fanRotationDeg: fanUp ? 16 : -22,
  };
}

/**
 * Episode 1 — Scene 1 ("Phút 97" -> "Tụi tao mua tài đấy", shots S01–S10b).
 * Covers `ep01_b01 start` (0.00s) through `ep01_b08 pauseEnd` (35.72s).
 */
export const EP01_SCENE1_SHOTS: readonly Shot[] = [
  // --------------------------------------------------------------------------
  // S01: b01 start -> b01 pauseEnd | MCU tuan, pushIn
  // Tuấn leans toward screen-left; character's left hand (nearest camera) thrusts
  // the phone toward screen-left (toward Hùng, off-frame); phone screen faces camera (PhoneReplay).
  // --------------------------------------------------------------------------
  {
    id: 'S01',
    scene: 'scene1',
    start: { beat: 'ep01_b01', at: 'start' },
    end: { beat: 'ep01_b01', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan', pushIn: true },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      tuan: (ctx) => {
        const thrustT = easeInOut(ctx.shotTimeSec / 0.35);
        return {
          mood: 'angry',
          gesture: 'sit_low_stool',
          // Lean toward screen-left (toward Hùng)
          bodyLeanOffset: lerp(-6, -13, thrustT),
          headPitchOffset: -2,
          // Uncrossed legs (both feet flat, near/left knee lower than far/right knee) + far arm strictly behind far leg & near leg
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          farArmOverFarLeg: false,
          // Character's left hand (near, screen-right side of torso) thrusts phone toward screen-left
          leftArmTarget: lerpArm(TUAN_LEFT_BASE_IK, TUAN_LEFT_THRUST_PHONE, thrustT),
          // Character's right hand (far, screen-left side) rests on right thigh/knee
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture: 'hold',
          handGesture: 'idle',
          // Palm behind phone with no shaft grip overlay, keeping the REPLAY screen 100% clean
          leftHandGripMode: 'grip_palm_open',
          phoneSide: 'screen',
          devilDistort: 0,
        };
      },
      // Establish baseline poses for off-screen characters (continuity)
      hung: {
        mood: 'smug',
        gesture: 'lean_back_feet_up',
        crackSeeds: false,
      },
      luc: {
        mood: 'sleepy agreeing',
        gesture: 'sit_low_stool',
        headPitchOffset: 0,
        hatTiltOffset: 0,
      },
      // Base pose for Chú Bảy: slow idle fanning (~1 cycle/s) with character's right hand (screen-left),
      // left hand (screen-right) resting flat on the counter.
      chu_bay: (ctx) => makeChuBayFanning(ctx.timeSec, 1),
    },
  },

  // --------------------------------------------------------------------------
  // S02: b02 start -> b02 pauseEnd | MS luc
  // One slow nod (head pitch down 12° and back).
  // --------------------------------------------------------------------------
  {
    id: 'S02',
    scene: 'scene1',
    start: { beat: 'ep01_b02', at: 'start' },
    end: { beat: 'ep01_b02', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'luc' },
    performances: {
      luc: (ctx) => {
        const nodPhase = Math.sin(clamp01(ctx.shotProgress) * Math.PI);
        return {
          mood: 'sleepy agreeing',
          gesture: 'sit_low_stool',
          headPitchOffset: nodPhase * 12,
          headTiltOffset: 0,
          hatTiltOffset: 0,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S03: b03 start -> b03 pauseEnd | MS tuan
  // Direction lock (`three_quarter_left`):
  //   - LEFT arm (near) = screen-right (+x)
  //   - RIGHT arm (far) = screen-left (-x), partly behind torso
  // 1. Base pose (left hand holds phone on left knee; right hand on right thigh).
  // 2. At `atKeyword(b03, "Tay tao")`: spread arms on their OWN sides (left -> screen-right,
  //    right -> screen-left); no arms-crossed pose.
  // 3. At `atKeyword(b03, "túi quần")`: hands into the pockets of their own side;
  //    phone goes into left trouser pocket with left hand.
  // --------------------------------------------------------------------------
  {
    id: 'S03',
    scene: 'scene1',
    start: { beat: 'ep01_b03', at: 'start' },
    end: { beat: 'ep01_b03', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'tuan' },
    performances: {
      tuan: (ctx) => {
        const spreadAt = ctx.atKeyword('ep01_b03', 'Tay tao');
        const pocketAt = ctx.atKeyword('ep01_b03', 'túi quần');

        const spreadT = clamp01((ctx.timeSec - spreadAt) / 0.26);
        const pocketT = clamp01((ctx.timeSec - pocketAt) / 0.28);

        let rightArm: ArmTarget;
        let leftArm: ArmTarget;
        let leftHandGesture: 'hold' | 'open' | 'pinch' | 'idle' = 'hold';
        let rightHandGesture: 'open' | 'idle' = 'idle';
        let phoneSide: 'back' | 'hidden' = 'back';

        if (ctx.timeSec < spreadAt) {
          // Base pose with subtle irritated emphasis (no arm crossing!)
          const pulse = Math.sin(ctx.shotTimeSec * 6) * 5;
          rightArm = solveCollisionSafeArmIk(
            'right',
            { x: TUAN_RIGHT_BASE_HAND.x - 4, y: TUAN_RIGHT_BASE_HAND.y + pulse * 0.5 },
            { x: -0.45, y: 1.0 },
            {
              shotId: 'S03',
              frame: ctx.frame,
              characterId: 'tuan',
              view: 'three_quarter_left',
              proportions: TUAN_PROPS,
              allowTorsoProximity: true,
            },
            { minElbowY: 8, keepElbowSide: 'left' }
          ).target;
          leftArm = solveCollisionSafeArmIk(
            'left',
            { x: TUAN_LEFT_BASE_HAND.x + 6, y: TUAN_LEFT_BASE_HAND.y - 4 - pulse * 0.6 },
            { x: 0.45, y: 1.0 },
            {
              shotId: 'S03',
              frame: ctx.frame,
              characterId: 'tuan',
              view: 'three_quarter_left',
              proportions: TUAN_PROPS,
              allowTorsoProximity: true,
              otherArmTarget: rightArm,
            },
            { minElbowY: 8, keepElbowSide: 'right' }
          ).target;
          leftHandGesture = 'hold';
          rightHandGesture = 'idle';
          phoneSide = 'back';
        } else if (ctx.timeSec < pocketAt) {
          // Spread wide on each arm's OWN side: left -> screen-right (+x), right -> screen-left (-x)
          const rightPos = evalHandArc(
            TUAN_RIGHT_BASE_HAND,
            TUAN_RIGHT_SPREAD_HAND,
            spreadT,
            { x: -16, y: 10 }
          );
          const leftPos = evalHandArc(
            TUAN_LEFT_BASE_HAND,
            TUAN_LEFT_SPREAD_HAND,
            spreadT,
            { x: 18, y: 10 }
          );
          rightArm = solveCollisionSafeArmIk(
            'right',
            rightPos,
            { x: -0.35, y: 1.0 },
            {
              shotId: 'S03',
              frame: ctx.frame,
              characterId: 'tuan',
              view: 'three_quarter_left',
              proportions: TUAN_PROPS,
            },
            { minElbowY: 0, keepElbowSide: 'left' }
          ).target;
          leftArm = solveCollisionSafeArmIk(
            'left',
            leftPos,
            { x: 0.35, y: 1.0 },
            {
              shotId: 'S03',
              frame: ctx.frame,
              characterId: 'tuan',
              view: 'three_quarter_left',
              proportions: TUAN_PROPS,
              otherArmTarget: rightArm,
            },
            { minElbowY: 0, keepElbowSide: 'right' }
          ).target;
          leftHandGesture = 'hold';
          rightHandGesture = 'open';
          phoneSide = 'back';
        } else {
          // Hands ease to thigh edge near hips with elbows lowered & tucked close to torso sides
          rightArm = lerpArm(TUAN_RIGHT_SPREAD, TUAN_RIGHT_POCKET, pocketT);
          leftArm = lerpArm(TUAN_LEFT_SPREAD, TUAN_LEFT_POCKET, pocketT);
          leftHandGesture = pocketT > 0.55 ? 'idle' : 'hold';
          rightHandGesture = pocketT > 0.55 ? 'idle' : 'open';
          phoneSide = pocketT > 0.55 ? 'hidden' : 'back';
        }

        return {
          mood: 'outraged mocking',
          gesture: 'sit_low_stool',
          farArmOverFarLeg: false,
          bodyLeanOffset: ctx.timeSec >= pocketAt ? -2 : -8,
          headPitchOffset: -2,
          leftArmTarget: leftArm,
          rightArmTarget: rightArm,
          leftHandGesture,
          handGesture: rightHandGesture,
          leftHandGripMode: 'auto',
          phoneSide,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S04: b04 start -> b04 pauseEnd | TWO_SHOT luc, tuan
  // Direction lock: Lực is in FRONT view:
  //   - character's LEFT arm = screen-right (+x)
  //   - character's RIGHT arm = screen-left (-x)
  // 1. At `atKeyword(b04, "tự nhiên")`: both arms rise from base pose (knees)
  //    to spread pose over 0.25s (~10° below horizontal, ~10–15° elbow bend, palms down).
  // 2. Hold spread pose.
  // 3. At `atKeyword(b04, "thế này")`: LEFT arm ONLY (screen-right) arcs to helmet brim
  //    over 0.25s, holds at brim for 0.6s (18 frames) with damped ±6° helmet wobble (0.4s)
  //    and 3° head flinch toward character's right (screen-left), then returns to spread (0.3s).
  //    RIGHT arm (screen-left) stays frozen at exact `LUC_RIGHT_SPREAD_IK` during the bump.
  // 4. At `b04 pauseEnd`: S05 seamlessly eases both arms back to base pose over 0.3s.
  // --------------------------------------------------------------------------
  {
    id: 'S04',
    scene: 'scene1',
    start: { beat: 'ep01_b04', at: 'start' },
    end: { beat: 'ep01_b04', at: 'pauseEnd' },
    framing: { preset: 'TWO_SHOT', targets: ['luc', 'tuan'] },
    performances: {
      luc: (ctx) => {
        const spreadAt = ctx.atKeyword('ep01_b04', 'tự nhiên');
        const bumpAt = ctx.atKeyword('ep01_b04', 'thế này');
        const spreadDur = 0.25;

        // 1. Character's RIGHT arm (screen-left): rises to spread at "tự nhiên", then NEVER moves during bump
        let rightArm: ArmTarget;
        if (ctx.timeSec < spreadAt) {
          rightArm = LUC_RIGHT_BASE_IK;
        } else if (ctx.timeSec < spreadAt + spreadDur) {
          const rightHandPos = evalHandArc(
            LUC_RIGHT_BASE_HAND,
            LUC_RIGHT_SPREAD_HAND,
            (ctx.timeSec - spreadAt) / spreadDur,
            { x: -16, y: 12 }
          );
          rightArm = solveArmIkTarget(
            rightHandPos,
            LUC_ARM_LEN,
            { x: -0.35, y: 1.0 },
            { minElbowY: 0, keepElbowSide: 'left' }
          );
        } else {
          // Held strictly constant during spread hold & helmet bump
          rightArm = LUC_RIGHT_SPREAD_IK;
        }

        // 2. Character's LEFT arm (screen-right): rises to spread, then ONLY left arm performs helmet bump
        let leftArm: ArmTarget;
        let hatTiltOffset = 0;
        let headTiltOffset = 0;
        let inContact = false;

        if (ctx.timeSec < spreadAt) {
          leftArm = LUC_LEFT_BASE_IK;
        } else if (ctx.timeSec < spreadAt + spreadDur) {
          const leftHandPos = evalHandArc(
            LUC_LEFT_BASE_HAND,
            LUC_LEFT_SPREAD_HAND,
            (ctx.timeSec - spreadAt) / spreadDur,
            { x: 16, y: 12 }
          );
          leftArm = solveArmIkTarget(
            leftHandPos,
            LUC_ARM_LEN,
            { x: 0.35, y: 1.0 },
            { minElbowY: 0, keepElbowSide: 'right' }
          );
        } else if (ctx.timeSec < bumpAt) {
          leftArm = LUC_LEFT_SPREAD_IK;
        } else {
          // Helmet bump gesture: 0.25s arc to brim -> 0.60s hold (18 frames) -> 0.30s return to spread
          const bump = evalHandToTargetGesture({
            from: LUC_LEFT_SPREAD_HAND,
            to: LUC_LEFT_HELMET_BRIM,
            armLength: LUC_ARM_LEN,
            poleHint: { x: 0.75, y: 1.0 }, // down & outward (screen-right)
            elapsedSec: ctx.timeSec - bumpAt,
            travelSec: 0.25,
            holdSec: 0.6,
            returnSec: 0.3,
            arcOffset: { x: 24, y: -12 },
            ikOptions: { minElbowY: 0, keepElbowSide: 'right' },
          });
          leftArm = bump.armTarget;
          inContact = bump.inContact;

          // On contact: damped ±6° helmet wobble for 0.4s + 3° head flinch toward character's right (screen-left)
          if (bump.timeSinceContactSec >= 0) {
            if (bump.timeSinceContactSec <= 0.4) {
              const wt = bump.timeSinceContactSec / 0.4;
              hatTiltOffset = Math.sin(wt * Math.PI * 4) * 6 * (1 - wt);
            }
            if (bump.timeSinceContactSec <= 0.36) {
              const ft = bump.timeSinceContactSec / 0.36;
              // Negative headTilt tilts head toward screen-left (character's right in front view)
              headTiltOffset = -3 * Math.sin(ft * Math.PI);
            }
          }
        }

        const isSpread = ctx.timeSec >= spreadAt + 0.08;
        return {
          mood: 'earnest',
          gesture: 'sit_low_stool',
          headPitchOffset: 0,
          headTiltOffset,
          hatTiltOffset,
          rightArmTarget: rightArm,
          leftArmTarget: leftArm,
          handGesture: isSpread ? 'typing_palm_down' : 'idle',
          leftHandGesture: inContact
            ? 'open'
            : isSpread
              ? 'typing_palm_down'
              : 'idle',
        };
      },
      // Continuity: Tuấn stays with hands in trouser pockets from S03
      tuan: {
        mood: 'outraged mocking',
        gesture: 'sit_low_stool',
        bodyLeanOffset: -4,
        leftArmTarget: TUAN_LEFT_POCKET,
        rightArmTarget: TUAN_RIGHT_POCKET,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
      },
    },
  },

  // --------------------------------------------------------------------------
  // S05: b05 start -> b05 pauseEnd | MCU tuan
  // At `atKeyword(b05, "cả thế giới")`: character's left index finger (nearest
  // camera in three_quarter_left) points up to the sky.
  // Continuity: Lực eases both arms from S04 spread back to base pose over 0.3s (no snap).
  // --------------------------------------------------------------------------
  {
    id: 'S05',
    scene: 'scene1',
    start: { beat: 'ep01_b05', at: 'start' },
    end: { beat: 'ep01_b05', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    performances: {
      luc: (ctx) => {
        const returnT = clamp01(ctx.shotTimeSec / 0.3);
        const rightHandPos = evalHandArc(
          LUC_RIGHT_SPREAD_HAND,
          LUC_RIGHT_BASE_HAND,
          returnT,
          { x: -16, y: 12 }
        );
        const leftHandPos = evalHandArc(
          LUC_LEFT_SPREAD_HAND,
          LUC_LEFT_BASE_HAND,
          returnT,
          { x: 16, y: 12 }
        );
        return {
          mood: 'earnest',
          gesture: 'sit_low_stool',
          headPitchOffset: 0,
          headTiltOffset: 0,
          hatTiltOffset: 0,
          rightArmTarget:
            returnT >= 1
              ? undefined
              : solveArmIkTarget(
                  rightHandPos,
                  LUC_ARM_LEN,
                  { x: -0.45, y: 1.0 },
                  { minElbowY: 0, keepElbowSide: 'left' }
                ),
          leftArmTarget:
            returnT >= 1
              ? undefined
              : solveArmIkTarget(
                  leftHandPos,
                  LUC_ARM_LEN,
                  { x: 0.45, y: 1.0 },
                  { minElbowY: 0, keepElbowSide: 'right' }
                ),
          handGesture: 'idle',
          leftHandGesture: 'idle',
        };
      },
      tuan: (ctx) => {
        const pointAt = ctx.atKeyword('ep01_b05', 'cả thế giới');
        const pointT = clamp01((ctx.timeSec - pointAt) / 0.25);
        // Right (far) hand rests calmly on his right thigh (own screen-left side, behind near leg)
        const rightArm = TUAN_RIGHT_BASE_IK;

        // Left (near) arm rises on the SCREEN-RIGHT (+x) side of his head, never across his face
        const leftHandPos =
          ctx.timeSec < pointAt
            ? TUAN_LEFT_POCKET_HAND
            : evalHandArc(
                TUAN_LEFT_POCKET_HAND,
                TUAN_LEFT_POINT_SKY_HAND,
                pointT,
                { x: 26, y: -10 }
              );
        const leftArm = solveCollisionSafeArmIk(
          'left',
          leftHandPos,
          { x: 0.85, y: 0.55 }, // elbow points down & outward (screen-right)
          {
            shotId: 'S05',
            frame: ctx.frame,
            characterId: 'tuan',
            view: 'three_quarter_left',
            proportions: TUAN_PROPS,
            otherArmTarget: rightArm,
          },
          { minElbowY: 0, keepElbowSide: 'right' }
        ).target;

        return {
          mood: 'dramatic',
          gesture: 'sit_low_stool',
          bodyLeanOffset: lerp(-4, -7, pointT),
          headPitchOffset: lerp(0, -5, pointT),
          leftArmTarget: leftArm,
          rightArmTarget: rightArm,
          leftHandGesture: pointT > 0.25 ? 'point' : 'idle',
          handGesture: 'idle',
          phoneSide: 'hidden',
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S06: b06 start -> b06 pauseEnd | MS luc
  // At `atKeyword(b06, "Chú")`: head turns up toward screen-right (toward counter / chu_bay).
  // --------------------------------------------------------------------------
  {
    id: 'S06',
    scene: 'scene1',
    start: { beat: 'ep01_b06', at: 'start' },
    end: { beat: 'ep01_b06', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'luc' },
    performances: {
      luc: (ctx) => {
        const turnAt = ctx.atKeyword('ep01_b06', 'Chú');
        const turnT = easeInOut((ctx.timeSec - turnAt) / 0.24);
        return {
          mood: 'innocent',
          gesture: 'sit_low_stool',
          hatTiltOffset: 0,
          // Head turns up toward screen-right (counter / Chú Bảy)
          headPitchOffset: lerp(0, -10, turnT),
          headTiltOffset: lerp(0, 8, turnT),
          eyeLookX: lerp(0, 0.72, turnT),
          eyeLookY: lerp(0, -0.58, turnT),
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S07: b07 start -> b07 end | MS chu_bay
  // Direction lock (front view): character's RIGHT hand (screen-left) holds `hand_fan`
  // and fans toward his face alternating `fan_self_up`/`fan_self_down` at ~2 cycles/s
  // with a small wrist rotation; fan clearly visible above counter. No chin rest.
  // Character's LEFT hand (screen-right) rests flat on the counter.
  // Head down, eyes half-closed, glasses low.
  // --------------------------------------------------------------------------
  {
    id: 'S07',
    scene: 'scene1',
    start: { beat: 'ep01_b07', at: 'start' },
    end: { beat: 'ep01_b07', at: 'end' },
    framing: { preset: 'MS', target: 'chu_bay' },
    performances: {
      chu_bay: (ctx) => makeChuBayFanning(ctx.timeSec, 2),
    },
  },

  // --------------------------------------------------------------------------
  // S08: b07 end -> b07 pauseEnd | CU hung
  // Character's right hand (nearest camera in three_quarter_right) brings a seed
  // to the mouth, crack, `seed_shells` fall. Cue: `mafia_sting` at shot start.
  // --------------------------------------------------------------------------
  {
    id: 'S08',
    scene: 'scene1',
    start: { beat: 'ep01_b07', at: 'end' },
    end: { beat: 'ep01_b07', at: 'pauseEnd' },
    framing: { preset: 'CU', target: 'hung' },
    cues: [{ id: 'mafia_sting', at: { beat: 'ep01_b07', at: 'end' } }],
    performances: {
      hung: (ctx) => {
        // 0..0.55s: bring character's right hand up to mouth; 0.55..1.15s: crack seed; 1.15..1.7s: lower hand
        const raiseT = clamp01(ctx.shotTimeSec / 0.5);
        const lowerT = clamp01((ctx.shotTimeSec - 1.15) / 0.45);
        const rightArm =
          ctx.shotTimeSec < 1.15
            ? lerpArm(HUNG_RIGHT_REST, HUNG_RIGHT_TO_MOUTH, raiseT)
            : lerpArm(HUNG_RIGHT_TO_MOUTH, HUNG_RIGHT_REST, lowerT);

        const crackStartOffset = 0.62;
        const isCracking = ctx.shotTimeSec >= crackStartOffset;

        return {
          mood: 'smug',
          gesture: 'lean_back_feet_up',
          headPitchOffset: -3,
          // Character's right hand (nearest camera in three_quarter_right) uses default kit hand shape
          rightArmTarget: rightArm,
          handGesture: 'idle',
          crackSeeds: isCracking,
          seedCrackStartSec: ctx.timeSec - ctx.shotTimeSec + crackStartOffset,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S09: b08 start -> b08 end | MCU hung, slow pushIn
  // Half-lidded eyes, chin slightly up, unbothered.
  // Off-screen continuity: Chú Bảy starts pouring at `atKeyword(b08, "mua tài")`
  // so S10b opens mid-pour with the glass already full and overflowing.
  // --------------------------------------------------------------------------
  {
    id: 'S09',
    scene: 'scene1',
    start: { beat: 'ep01_b08', at: 'start' },
    end: { beat: 'ep01_b08', at: 'end' },
    framing: { preset: 'MCU', target: 'hung', pushIn: 1.06 },
    performances: {
      hung: {
        mood: 'smug calm',
        gesture: 'lean_back_feet_up',
        // Half-lidded eyes, chin slightly up, unbothered
        blinkOverride: 0.34,
        headPitchOffset: -6,
        handGesture: 'idle',
        crackSeeds: false,
      },
      chu_bay: (ctx) => {
        const pourStart = ctx.atKeyword('ep01_b08', 'mua tài');
        if (ctx.timeSec < pourStart) {
          return makeChuBayFanning(ctx.timeSec, 1);
        }
        return {
          mood: 'deadpan',
          gesture: 'pour',
          headPitchOffset: 2,
          eyeLookX: -0.78,
          eyeLookY: 0.08,
          blinkOverride: 0,
          // Left hand (screen-right) rests flat on counter; fan placed down on counter
          leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
          leftHandGesture: 'typing_palm_down',
          // Right hand (screen-left) lifts set's teapot above counter to start pouring off-screen
          rightArmTarget: CHU_BAY_RIGHT_POUR,
          handGesture: 'hold',
          holdingFan: false,
          fanOnCounter: true,
          holdingTeapot: true,
          pourProgress: clamp01((ctx.timeSec - pourStart) / 2.0) * 0.35,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S10a: b08 end -> b08 end + 1.0 s | WS
  // Everyone freezes (no idle motion) in `speechless`. Cue: `dun_dun_dunnn` at shot start.
  // Chú Bảy is already mid-pour (started at "mua tài" in S09), staring at Hùng off-screen.
  // --------------------------------------------------------------------------
  {
    id: 'S10a',
    scene: 'scene1',
    start: { beat: 'ep01_b08', at: 'end' },
    end: { beat: 'ep01_b08', at: 'end', offsetSec: 1.0 },
    framing: { preset: 'WS' },
    cues: [{ id: 'dun_dun_dunnn', at: { beat: 'ep01_b08', at: 'end' } }],
    performances: {
      hung: {
        mood: 'speechless',
        gesture: 'lean_back_feet_up',
        freezePose: true,
        showSweatDrop: true,
        headPitchOffset: -4,
        crackSeeds: false,
      },
      tuan: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        freezePose: true,
        showSweatDrop: true,
        bodyLeanOffset: -6,
        // Continuity: left finger still raised on screen-right side of head, right hand on right thigh
        leftArmTarget: TUAN_LEFT_POINT_SKY,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'point',
        handGesture: 'idle',
        phoneSide: 'hidden',
        devilDistort: 1,
      },
      luc: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        freezePose: true,
        showSweatDrop: true,
        headPitchOffset: 0,
        headTiltOffset: 0,
      },
      chu_bay: (ctx) => ({
        mood: 'speechless',
        gesture: 'pour',
        freezePose: true,
        showSweatDrop: true,
        // Frozen stare toward screen-left (toward Hùng), NOT looking at the glass
        eyeLookX: -0.82,
        eyeLookY: 0.04,
        blinkOverride: 0,
        headPitchOffset: 0,
        headTiltOffset: -4,
        leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
        leftHandGesture: 'typing_palm_down',
        rightArmTarget: CHU_BAY_RIGHT_POUR,
        handGesture: 'hold',
        holdingFan: false,
        fanOnCounter: true,
        holdingTeapot: true,
        pourProgress: 0.35 + clamp01(ctx.shotProgress) * 0.2,
      }),
    },
  },

  // --------------------------------------------------------------------------
  // S10b: b08 end + 1.0 s -> b08 pauseEnd (~1.8 s) | MS chu_bay
  // Opens mid-pour with glass already full & overflowing.
  // Frozen `speechless` stare (dot eyes + sweat drop) toward screen-left (Hùng),
  // NOT looking at the glass. Right hand (screen-left) holds set's teapot tilted ~45°
  // above the glass mouth; left hand (screen-right) rests flat on counter.
  // Puddle spreads from glass base to counter front edge; separate drops fall off edge.
  // Cue: `pour_spill` at shot start.
  // --------------------------------------------------------------------------
  {
    id: 'S10b',
    scene: 'scene1',
    start: { beat: 'ep01_b08', at: 'end', offsetSec: 1.0 },
    end: { beat: 'ep01_b08', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'chu_bay' },
    cues: [
      {
        id: 'pour_spill',
        at: { beat: 'ep01_b08', at: 'end', offsetSec: 1.0 },
      },
    ],
    performances: {
      chu_bay: (ctx) => ({
        mood: 'speechless',
        gesture: 'pour',
        freezePose: true,
        showSweatDrop: true,
        // Frozen stare toward screen-left (toward Hùng), head turned slightly screen-left
        eyeLookX: -0.82,
        eyeLookY: 0.04,
        blinkOverride: 0,
        headPitchOffset: 0,
        headTiltOffset: -4,
        // Left hand (screen-right) rests flat on counter; fan on counter
        leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
        leftHandGesture: 'typing_palm_down',
        // Character's RIGHT hand (screen-left) holds set's teapot above glass mouth
        rightArmTarget: CHU_BAY_RIGHT_POUR,
        handGesture: 'hold',
        holdingFan: false,
        fanOnCounter: true,
        holdingTeapot: true,
        // Opens mid-pour (0.45) and spreads puddle to counter front edge (1.0)
        pourProgress: 0.45 + clamp01(ctx.shotProgress) * 0.55,
      }),
    },
  },
];
