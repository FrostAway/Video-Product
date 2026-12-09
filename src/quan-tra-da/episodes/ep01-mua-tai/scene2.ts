import type { CharacterPerformance } from '@pinla/character-kit/types';
import { hungDefinition } from '../../characters/hung';
import { tuanLegacyDefinition as tuanDefinition } from '../../characters/tuan';
import {
  clamp01,
  easeInOutCubic,
  evalHandArc,
  solveArmIkTarget,
  solveCollisionSafeArmIk,
  type ArmTarget,
  type Shot,
  type Vec2,
} from '../../shared/shots';
import {
  makeChuBayFanning,
  TUAN_LEFT_BASE_HAND,
  TUAN_LEFT_BASE_IK,
  TUAN_LEFT_LEG_UNCROSSED,
  TUAN_RIGHT_BASE_IK,
  TUAN_RIGHT_LEG_UNCROSSED,
} from './scene1';

const HUNG_PROPS = hungDefinition.baseAppearance.proportions;
const HUNG_ARM_LEN = HUNG_PROPS.armLength;
const HUNG_LEG_LEN = HUNG_PROPS.legLength;
export const HUNG_SEAT_DROP = HUNG_LEG_LEN * 0.35; // 53.2px in character space -> locks hips to red stool seat top
const TUAN_PROPS = tuanDefinition.baseAppearance.proportions;
const TUAN_ARM_LEN = TUAN_PROPS.armLength;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/** Hùng S17 planted low-stool legs (three_quarter_right, feet flat on pavement, hips locked at HUNG_SEAT_DROP). */
const HUNG_LEFT_LEG_PLANTED: CharacterPerformance['leftLegTarget'] = {
  x: HUNG_LEG_LEN * 0.34,
  y: HUNG_LEG_LEN * 0.42,
  kneeBend: 0,
  ankleAngle: 0,
  kneePoint: { x: HUNG_LEG_LEN * 0.4, y: -HUNG_LEG_LEN * 0.22 },
};
const HUNG_RIGHT_LEG_PLANTED: CharacterPerformance['rightLegTarget'] = {
  x: HUNG_LEG_LEN * 0.42,
  y: HUNG_LEG_LEN * 0.44,
  kneeBend: 0,
  ankleAngle: 0,
  kneePoint: { x: HUNG_LEG_LEN * 0.46, y: -HUNG_LEG_LEN * 0.14 },
};
const HUNG_LEFT_LEG_FEET_UP: CharacterPerformance['leftLegTarget'] = {
  x: HUNG_LEG_LEN * 0.1,
  y: HUNG_LEG_LEN * 0.1,
  kneeBend: 0,
  ankleAngle: -60,
  kneePoint: { x: HUNG_LEG_LEN * 0.08, y: HUNG_LEG_LEN * 0.02 },
};
const HUNG_RIGHT_LEG_FEET_UP: CharacterPerformance['rightLegTarget'] = {
  x: -HUNG_LEG_LEN * 0.1,
  y: HUNG_LEG_LEN * 0.1,
  kneeBend: 0,
  ankleAngle: -60,
  kneePoint: { x: -HUNG_LEG_LEN * 0.08, y: HUNG_LEG_LEN * 0.02 },
};

function lerpLeg(
  a: CharacterPerformance['leftLegTarget'],
  b: CharacterPerformance['leftLegTarget'],
  t: number
): CharacterPerformance['leftLegTarget'] {
  const k = easeInOutCubic(t);
  return {
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k),
    kneeBend: lerp(a.kneeBend, b.kneeBend, k),
    ankleAngle: lerp(a.ankleAngle ?? 0, b.ankleAngle ?? 0, k),
    kneePoint:
      a.kneePoint && b.kneePoint
        ? {
            x: lerp(a.kneePoint.x, b.kneePoint.x, k),
            y: lerp(a.kneePoint.y, b.kneePoint.y, k),
          }
        : b.kneePoint,
  };
}

// ============================================================================
// Direction-locked hand targets for Scene 2
// - `hung` (`three_quarter_right`, facing screen-right): RIGHT arm/leg = NEAR (+x outward).
// - `tuan` (`three_quarter_left`, facing screen-left): LEFT arm/leg = NEAR (+x outward).
// ============================================================================

/** Hùng empty right hand resting on his right thigh (new base from S13 onward). */
export const HUNG_RIGHT_THIGH_HAND: Vec2 = { x: 24, y: 74 };
export const HUNG_RIGHT_THIGH_IK: ArmTarget = solveArmIkTarget(
  HUNG_RIGHT_THIGH_HAND,
  HUNG_ARM_LEN,
  { x: -0.35, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'left' }
);

/** Hùng S13: brushes seed shells off right palm (two short flicks). */
const HUNG_BRUSH_CENTER: Vec2 = { x: 54, y: 30 };

/** Hùng S15: counting fingers (1 -> 2) then palm-up toward Tuấn (screen-right). */
const HUNG_COUNT_HAND: Vec2 = { x: 56, y: -42 };
const HUNG_PALM_UP_HAND: Vec2 = { x: 74, y: -10 };

/** Hùng S17: after table_slap_down, right index points toward Tuấn (screen-right). */
const HUNG_SLAP_FLAT_HAND: Vec2 = { x: 84, y: 42 };
const HUNG_POINT_TUAN_HAND: Vec2 = { x: 112, y: 12 };
/** Hùng S17: far (left) arm tucked back slightly toward the torso instead of dangling over the footrest. */
const HUNG_FAR_LEFT_TUCKED: ArmTarget = {
  x: -12,
  y: 64,
  elbowBend: 0,
  elbowPoint: { x: 10, y: 48 },
};

/** Tuấn S11: left hand (phone still held) points toward Hùng (screen-left), then flicks up ("lên trời"). */
const TUAN_POINT_HUNG_HAND: Vec2 = { x: -78, y: -6 };
const TUAN_FLICK_UP_HAND: Vec2 = { x: 60, y: -64 }; // screen-right side of head, clear of face

/**
 * Episode 1 — Scene 2 ("V-League & Cúp AFC", shots S11–S18).
 * Covers `ep01_b09 start` (36.52s) through `ep01_b16 pauseEnd` (66.72s).
 */
export const EP01_SCENE2_SHOTS: readonly Shot[] = [
  // --------------------------------------------------------------------------
  // S11: b09 start -> b09 pauseEnd | MCU tuan
  // Smirk; at `atKeyword(b09, "C1")`: left index finger (phone still held) points
  // toward screen-left (Hùng); at `atKeyword(b09, "lên trời")`: left hand flicks
  // up in an arc like a ball sailing over the bar, eyes follow it up; ease back
  // to base by pauseEnd.
  // --------------------------------------------------------------------------
  {
    id: 'S11',
    scene: 'scene2',
    start: { beat: 'ep01_b09', at: 'start' },
    end: { beat: 'ep01_b09', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      hung: {
        mood: 'smug',
        gesture: 'lean_back_feet_up',
        freezePose: false,
        showSweatDrop: false,
        holdingSeeds: true,
        crackSeeds: false,
      },
      luc: {
        mood: 'eager',
        gesture: 'sit_low_stool',
        freezePose: false,
        showSweatDrop: false,
        headPitchOffset: 0,
        headTiltOffset: 0,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      tuan: (ctx) => {
        const c1At = ctx.atKeyword('ep01_b09', 'C1');
        const skyAt = ctx.atKeyword('ep01_b09', 'lên trời');
        const returnStart = skyAt + 0.55;
        const returnEnd = ctx.timeSec - ctx.shotTimeSec + ctx.shotDurationSec;

        let leftHandPos: Vec2 = TUAN_LEFT_BASE_HAND;
        let leftHandGesture: 'idle' | 'point' = 'idle';
        let eyeLookX = -0.3;
        let eyeLookY = 0;
        let headPitchOffset = -1;

        if (ctx.timeSec >= c1At && ctx.timeSec < skyAt) {
          const t = clamp01((ctx.timeSec - c1At) / 0.2);
          leftHandPos = evalHandArc(
            TUAN_LEFT_BASE_HAND,
            TUAN_POINT_HUNG_HAND,
            t,
            { x: -16, y: 12 }
          );
          leftHandGesture = t > 0.35 ? 'point' : 'idle';
          eyeLookX = -0.55;
        } else if (ctx.timeSec >= skyAt && ctx.timeSec < returnStart) {
          const t = clamp01((ctx.timeSec - skyAt) / 0.25);
          leftHandPos = evalHandArc(
            TUAN_POINT_HUNG_HAND,
            TUAN_FLICK_UP_HAND,
            t,
            { x: 46, y: -24 }
          );
          leftHandGesture = 'point';
          eyeLookX = lerp(-0.35, 0.48, easeInOutCubic(t));
          eyeLookY = lerp(0, -0.78, easeInOutCubic(t));
          headPitchOffset = lerp(-1, -8, easeInOutCubic(t));
        } else if (ctx.timeSec >= returnStart) {
          const dur = Math.max(0.25, returnEnd - returnStart);
          const t = clamp01((ctx.timeSec - returnStart) / dur);
          leftHandPos = evalHandArc(
            TUAN_FLICK_UP_HAND,
            TUAN_LEFT_BASE_HAND,
            t,
            { x: 24, y: 10 }
          );
          leftHandGesture = t < 0.45 ? 'point' : 'idle';
          eyeLookX = lerp(0.48, -0.25, easeInOutCubic(t));
          eyeLookY = lerp(-0.78, 0, easeInOutCubic(t));
          headPitchOffset = lerp(-8, -1, easeInOutCubic(t));
        }

        const leftArm = solveCollisionSafeArmIk(
          'left',
          leftHandPos,
          { x: 0.35, y: 1.0 },
          {
            shotId: 'S11',
            frame: ctx.frame,
            characterId: 'tuan',
            view: 'three_quarter_left',
            proportions: TUAN_PROPS,
            allowTorsoProximity: true,
            otherArmTarget: TUAN_RIGHT_BASE_IK,
          },
          { minElbowY: 0 }
        ).target;

        return {
          mood: 'mocking triumphant',
          gesture: 'sit_low_stool',
          freezePose: false,
          showSweatDrop: false,
          farArmOverFarLeg: false,
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          bodyLeanOffset: -5,
          headPitchOffset,
          headTiltOffset: 0,
          browAsymmetry: 0,
          eyeLookX,
          eyeLookY,
          leftArmTarget: leftArm,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture,
          handGesture: 'idle',
          leftHandGripMode: 'auto',
          phoneSide: 'hidden',
          devilDistort: 0,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S12: b10 start -> b10 pauseEnd | MS luc
  // Two quick strong nods (head pitch 15°, 0.25 s each).
  // --------------------------------------------------------------------------
  {
    id: 'S12',
    scene: 'scene2',
    start: { beat: 'ep01_b10', at: 'start' },
    end: { beat: 'ep01_b10', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'luc' },
    performances: {
      tuan: {
        mood: 'mocking triumphant',
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'hold',
        headPitchOffset: -1,
        eyeLookX: -0.25,
        eyeLookY: 0,
      },
      luc: (ctx) => {
        // Two 0.25s nods (0..0.25s and 0.25..0.50s), 15° pitch down & back
        const nodWindow = ctx.shotTimeSec < 0.5;
        const nodPhase = nodWindow
          ? Math.sin(((ctx.shotTimeSec % 0.25) / 0.25) * Math.PI)
          : 0;
        return {
          mood: 'eager',
          gesture: 'sit_low_stool',
          headPitchOffset: nodPhase * 15,
          headTiltOffset: 0,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S13: b11 start -> b11 pauseEnd | MCU hung
  // At beat start: brushes seed shells off his RIGHT palm (screen-near side)
  // with two short flicks, a few `seed_shells` fall to the ground, then the
  // right hand rests on his right thigh (new base, no more seeds);
  // gaze drifts up toward screen-right, far away.
  // --------------------------------------------------------------------------
  {
    id: 'S13',
    scene: 'scene2',
    start: { beat: 'ep01_b11', at: 'start' },
    end: { beat: 'ep01_b11', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'hung' },
    performances: {
      hung: (ctx) => {
        const brushEnd = 0.72;
        const settleEnd = 1.02;
        let rightArm: ArmTarget;

        if (ctx.shotTimeSec < brushEnd) {
          // Two quick outward palm flicks
          const flick = Math.sin((ctx.shotTimeSec / brushEnd) * Math.PI * 4);
          const pos: Vec2 = {
            x: HUNG_BRUSH_CENTER.x + flick * 18,
            y: HUNG_BRUSH_CENTER.y - Math.abs(flick) * 8,
          };
          rightArm = solveCollisionSafeArmIk(
            'right',
            pos,
            { x: -0.35, y: 1.0 },
            {
              shotId: 'S13',
              frame: ctx.frame,
              characterId: 'hung',
              view: 'three_quarter_right',
              proportions: HUNG_PROPS,
              allowTorsoProximity: true,
            },
            { minElbowY: 4, keepElbowSide: 'left' }
          ).target;
        } else if (ctx.shotTimeSec < settleEnd) {
          const t = (ctx.shotTimeSec - brushEnd) / (settleEnd - brushEnd);
          const pos = evalHandArc(
            HUNG_BRUSH_CENTER,
            HUNG_RIGHT_THIGH_HAND,
            t,
            { x: -10, y: 10 }
          );
          rightArm = solveArmIkTarget(
            pos,
            HUNG_ARM_LEN,
            { x: -0.35, y: 1.0 },
            { minElbowY: 8, keepElbowSide: 'left' }
          );
        } else {
          rightArm = HUNG_RIGHT_THIGH_IK;
        }

        const gazeT = easeInOutCubic((ctx.shotTimeSec - 0.5) / 0.8);
        return {
          mood: 'philosophical calm',
          gesture: 'lean_back_feet_up',
          holdingSeeds: false,
          crackSeeds: ctx.shotTimeSec >= 0.05 && ctx.shotTimeSec < 0.85,
          seedCrackStartSec: ctx.timeSec - ctx.shotTimeSec + 0.05,
          rightArmTarget: rightArm,
          handGesture: ctx.shotTimeSec < brushEnd ? 'open' : 'idle',
          headPitchOffset: lerp(-2, -5, gazeT),
          eyeLookX: lerp(0.15, 0.72, gazeT),
          eyeLookY: lerp(0, -0.58, gazeT),
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S14: b12 start -> b12 pauseEnd | CU tuan
  // Freezes, one eyebrow raised, head tilts ~10° (top of head toward screen-right).
  // --------------------------------------------------------------------------
  {
    id: 'S14',
    scene: 'scene2',
    start: { beat: 'ep01_b12', at: 'start' },
    end: { beat: 'ep01_b12', at: 'pauseEnd' },
    framing: { preset: 'CU', target: 'tuan' },
    performances: {
      hung: {
        rightArmTarget: HUNG_RIGHT_THIGH_IK,
        handGesture: 'idle',
        holdingSeeds: false,
        crackSeeds: false,
      },
      tuan: {
        mood: 'confused',
        gesture: 'sit_low_stool',
        freezePose: true,
        browAsymmetry: 6,
        // Top of head tilted ~10° toward screen-right
        headTiltOffset: 10,
        headPitchOffset: -2,
        eyeLookX: -0.45,
        eyeLookY: -0.05,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
      },
    },
  },

  // --------------------------------------------------------------------------
  // S15: b13 start -> b13 pauseEnd | MCU hung
  // At `atKeyword(b13, "Chưa")`: raises his RIGHT hand, index finger up (1);
  // at `atKeyword(b13, "AFC")`: adds middle finger (2); hold until "Mày thấy",
  // then hand opens palm-up toward screen-right (toward Tuấn) as if to say "see?".
  // --------------------------------------------------------------------------
  {
    id: 'S15',
    scene: 'scene2',
    start: { beat: 'ep01_b13', at: 'start' },
    end: { beat: 'ep01_b13', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'hung' },
    performances: {
      tuan: {
        freezePose: false,
        browAsymmetry: 0,
        headTiltOffset: 0,
      },
      hung: (ctx) => {
        const chuaAt = ctx.atKeyword('ep01_b13', 'Chưa');
        const afcAt = ctx.atKeyword('ep01_b13', 'AFC');
        const mayThayAt = ctx.atKeyword('ep01_b13', 'Mày thấy');
        const shotEndSec = ctx.timeSec - ctx.shotTimeSec + ctx.shotDurationSec;
        const easeBackStart = shotEndSec - 0.3;

        let handPos: Vec2 = HUNG_RIGHT_THIGH_HAND;
        let handGesture: 'idle' | 'point' | 'reach' = 'idle';

        if (ctx.timeSec >= chuaAt && ctx.timeSec < mayThayAt) {
          const raiseT = clamp01((ctx.timeSec - chuaAt) / 0.2);
          handPos = evalHandArc(
            HUNG_RIGHT_THIGH_HAND,
            HUNG_COUNT_HAND,
            raiseT,
            { x: 16, y: -12 }
          );
          handGesture = ctx.timeSec >= afcAt ? 'reach' : 'point';
        } else if (ctx.timeSec >= mayThayAt && ctx.timeSec < easeBackStart) {
          const openT = clamp01((ctx.timeSec - mayThayAt) / 0.22);
          handPos = evalHandArc(
            HUNG_COUNT_HAND,
            HUNG_PALM_UP_HAND,
            openT,
            { x: 14, y: 6 }
          );
          handGesture = 'reach';
        } else if (ctx.timeSec >= easeBackStart) {
          const retT = clamp01(
            (ctx.timeSec - easeBackStart) / Math.max(0.15, shotEndSec - easeBackStart)
          );
          handPos = evalHandArc(
            HUNG_PALM_UP_HAND,
            HUNG_RIGHT_THIGH_HAND,
            retT,
            { x: 12, y: 12 }
          );
          handGesture = retT > 0.65 ? 'idle' : 'reach';
        }

        const rightArm = solveCollisionSafeArmIk(
          'right',
          handPos,
          { x: -0.45, y: 1.0 },
          {
            shotId: 'S15',
            frame: ctx.frame,
            characterId: 'hung',
            view: 'three_quarter_right',
            proportions: HUNG_PROPS,
            allowTorsoProximity: ctx.timeSec < chuaAt || ctx.timeSec >= easeBackStart,
          },
          { minElbowY: 0 }
        ).target;

        return {
          mood: 'matter-of-fact',
          gesture: 'lean_back_feet_up',
          holdingSeeds: false,
          crackSeeds: false,
          rightArmTarget: rightArm,
          handGesture,
          headPitchOffset: -2,
          eyeLookX: 0.25,
          eyeLookY: 0,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S16: b14 start -> b14 end | MS tuan
  // Hesitates: left hand slowly lowers phone to left knee, shoulders drop,
  // eyes glance down toward screen-left.
  // --------------------------------------------------------------------------
  {
    id: 'S16',
    scene: 'scene2',
    start: { beat: 'ep01_b14', at: 'start' },
    end: { beat: 'ep01_b14', at: 'end' },
    framing: { preset: 'MS', target: 'tuan' },
    performances: {
      hung: {
        rightArmTarget: HUNG_RIGHT_THIGH_IK,
        handGesture: 'idle',
      },
      tuan: (ctx) => {
        const t = easeInOutCubic(ctx.shotProgress);
        const leftHandPos = evalHandArc(
          { x: -26, y: 54 },
          TUAN_LEFT_BASE_HAND,
          t,
          { x: -4, y: 4 }
        );
        return {
          mood: 'hesitant',
          gesture: 'sit_low_stool',
          bodyLeanOffset: lerp(-4, 2, t),
          headPitchOffset: lerp(0, 7, t),
          eyeLookX: lerp(-0.2, -0.58, t),
          eyeLookY: lerp(0, 0.65, t),
          leftArmTarget: solveArmIkTarget(
            leftHandPos,
            TUAN_ARM_LEN,
            { x: 0.45, y: 1.0 },
            { minElbowY: 8, keepElbowSide: 'right' }
          ),
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture: 'hold',
          phoneSide: 'back',
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S17: b14 end -> b15 pauseEnd | WS (master)
  // - During 0.6s pause before b15: `hung` lifts feet off footrest, sits up
  //   leaning forward on low stool, raises RIGHT hand (`table_slap_raise`).
  // - At b15 start + 0.05s ("ĐẤY"): `table_slap_down` with right hand near
  //   his edge of table; cue `table_slap`; glasses jump 12px (2 small bounces);
  //   camera shake 6 frames (±8px); `tuan` startles & leans back ~8° for 0.4s;
  //   `luc` blinks hard with small jolt.
  // - Right hand stays flat on table; at `atKeyword(b15, "châu Âu")`: right
  //   index finger points toward screen-right (toward `tuan`).
  // - `chu_bay` keeps fanning.
  // --------------------------------------------------------------------------
  {
    id: 'S17',
    scene: 'scene2',
    start: { beat: 'ep01_b14', at: 'end' },
    end: { beat: 'ep01_b15', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    cues: [
      {
        id: 'table_slap',
        at: { beat: 'ep01_b15', at: 'start', offsetSec: 0.05 },
      },
    ],
    camera: (ctx) => {
      // Impact occurs at shotTimeSec = 0.6 + 0.05 = 0.65s; shake for 6 frames (0.2s)
      const sinceImpact = ctx.shotTimeSec - 0.65;
      const shakeFrame = Math.floor(sinceImpact * ctx.fps);
      if (sinceImpact < 0 || shakeFrame >= 6) {
        return {};
      }
      const decay = 1 - shakeFrame / 6;
      const sx = (shakeFrame % 2 === 0 ? 1 : -1) * 8 * decay;
      const sy = ((shakeFrame + 1) % 2 === 0 ? 1 : -1) * 6 * decay;
      return { x: sx, y: sy };
    },
    tableGlassJump: (ctx) => {
      const sinceImpact = ctx.shotTimeSec - 0.65;
      if (sinceImpact < 0 || sinceImpact > 0.6) return 0;
      // Peak 12px at impact, settling with 2 small bounces
      const p = sinceImpact / 0.6;
      return Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 12;
    },
    performances: {
      hung: (ctx) => {
        const impactAt = 0.65; // 0.60s pause + 0.05s ("ĐẤY")
        const chauAuAt = ctx.atKeyword('ep01_b15', 'châu Âu');
        const leanT = easeInOutCubic(ctx.shotTimeSec / 0.28);
        const bodyLeanOffset = lerp(0, 20, leanT);
        const legPlantT = clamp01(ctx.shotTimeSec / 0.25);
        const leftLegTarget = lerpLeg(
          HUNG_LEFT_LEG_FEET_UP,
          HUNG_LEFT_LEG_PLANTED,
          legPlantT
        );
        const rightLegTarget = lerpLeg(
          HUNG_RIGHT_LEG_FEET_UP,
          HUNG_RIGHT_LEG_PLANTED,
          legPlantT
        );

        if (ctx.shotTimeSec < impactAt) {
          return {
            mood: 'loud triumphant',
            gesture: 'table_slap_raise',
            bodyLeanOffset,
            seatDropOverride: HUNG_SEAT_DROP,
            leftLegTarget,
            rightLegTarget,
            leftArmTarget: HUNG_FAR_LEFT_TUCKED,
            leftHandGesture: 'idle',
            holdingSeeds: false,
            crackSeeds: false,
            rightArmTarget: undefined,
            handGesture: 'open',
            headPitchOffset: -4,
            eyeLookX: 0.4,
            eyeLookY: 0,
          };
        }

        if (ctx.timeSec < chauAuAt) {
          return {
            mood: 'loud triumphant',
            gesture: 'table_slap_down',
            bodyLeanOffset: 20,
            seatDropOverride: HUNG_SEAT_DROP,
            leftLegTarget: HUNG_LEFT_LEG_PLANTED,
            rightLegTarget: HUNG_RIGHT_LEG_PLANTED,
            leftArmTarget: HUNG_FAR_LEFT_TUCKED,
            leftHandGesture: 'idle',
            holdingSeeds: false,
            crackSeeds: false,
            rightArmTarget: undefined,
            handGesture: 'open',
            headPitchOffset: -4,
            eyeLookX: 0.5,
            eyeLookY: 0,
          };
        }

        // At "châu Âu": right index finger points toward screen-right (toward Tuấn)
        const pointT = clamp01((ctx.timeSec - chauAuAt) / 0.22);
        const rightPos = evalHandArc(
          HUNG_SLAP_FLAT_HAND,
          HUNG_POINT_TUAN_HAND,
          pointT,
          { x: 10, y: -14 }
        );
        return {
          mood: 'loud triumphant',
          gesture: 'table_slap_down',
          bodyLeanOffset: 20,
          seatDropOverride: HUNG_SEAT_DROP,
          leftLegTarget: HUNG_LEFT_LEG_PLANTED,
          rightLegTarget: HUNG_RIGHT_LEG_PLANTED,
          leftArmTarget: HUNG_FAR_LEFT_TUCKED,
          leftHandGesture: 'idle',
          holdingSeeds: false,
          crackSeeds: false,
          rightArmTarget: solveCollisionSafeArmIk(
            'right',
            rightPos,
            { x: -0.3, y: 1.0 },
            {
              shotId: 'S17',
              frame: ctx.frame,
              characterId: 'hung',
              view: 'three_quarter_right',
              proportions: HUNG_PROPS,
            },
            { minElbowY: 0, keepElbowSide: 'left' }
          ).target,
          handGesture: pointT > 0.25 ? 'point' : 'open',
          headPitchOffset: -3,
          eyeLookX: 0.55,
          eyeLookY: 0,
        };
      },
      tuan: (ctx) => {
        const sinceImpact = ctx.shotTimeSec - 0.65;
        const startled = sinceImpact >= 0 && sinceImpact < 0.4;
        const jolt = startled
          ? Math.sin((sinceImpact / 0.4) * Math.PI) * 8
          : 0;
        return {
          mood: startled ? 'startled' : 'hesitant',
          gesture: 'sit_low_stool',
          bodyLeanOffset: 1 + jolt,
          headPitchOffset: startled ? -4 : 4,
          eyeLookX: -0.55,
          eyeLookY: startled ? 0 : 0.35,
          leftArmTarget: TUAN_LEFT_BASE_IK,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture: 'hold',
          phoneSide: 'back',
        };
      },
      luc: (ctx) => {
        const sinceImpact = ctx.shotTimeSec - 0.65;
        const startled = sinceImpact >= 0 && sinceImpact < 0.35;
        const hardBlink = sinceImpact >= 0 && sinceImpact < 0.16 ? 1 : undefined;
        return {
          mood: startled ? 'startled' : 'nervous',
          gesture: 'sit_low_stool',
          blinkOverride: hardBlink,
          headPitchOffset: startled ? -5 : 0,
        };
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
    },
  },

  // --------------------------------------------------------------------------
  // S18: b16 start -> b16 pauseEnd | TWO_SHOT luc, tuan
  // - `luc` starts "Ừ đ…"; at b16 start + 0.3s `tuan` turns his head toward
  //   `luc` (screen-left and up) and glares.
  // - `luc` freezes mid-word with sweat drop, then small head shake on "…không".
  // - Off-screen: `hung` eases back into `lean_back_feet_up` (right hand to
  //   right thigh) over 0.8s so Scene 3 starts in his base pose.
  // --------------------------------------------------------------------------
  {
    id: 'S18',
    scene: 'scene2',
    start: { beat: 'ep01_b16', at: 'start' },
    end: { beat: 'ep01_b16', at: 'pauseEnd' },
    framing: { preset: 'TWO_SHOT', targets: ['luc', 'tuan'] },
    performances: {
      tuan: (ctx) => {
        const turnT = easeInOutCubic((ctx.shotTimeSec - 0.3) / 0.25);
        return {
          mood: ctx.shotTimeSec >= 0.3 ? 'glare' : 'hesitant',
          gesture: 'sit_low_stool',
          bodyLeanOffset: lerp(1, -3, turnT),
          // Turns head toward Lực (screen-left and up)
          headPitchOffset: lerp(2, -7, turnT),
          headTiltOffset: lerp(0, -4, turnT),
          eyeLookX: lerp(-0.3, -0.78, turnT),
          eyeLookY: lerp(0.2, -0.25, turnT),
          leftArmTarget: TUAN_LEFT_BASE_IK,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
        };
      },
      luc: (ctx) => {
        const khongAt = ctx.atKeyword('ep01_b16', 'không');
        const freezeStart = 0.45;
        const isFrozen =
          ctx.shotTimeSec >= freezeStart && ctx.timeSec < khongAt;

        let headTiltOffset = 0;
        if (ctx.timeSec >= khongAt && ctx.timeSec < khongAt + 0.55) {
          const st = (ctx.timeSec - khongAt) / 0.55;
          headTiltOffset = Math.sin(st * Math.PI * 3) * 6 * (1 - st);
        }

        return {
          mood: 'nervous',
          gesture: 'sit_low_stool',
          freezePose: isFrozen,
          showSweatDrop: ctx.shotTimeSec >= freezeStart,
          blinkOverride: undefined,
          headPitchOffset: 0,
          headTiltOffset,
          eyeLookX: ctx.shotTimeSec >= freezeStart ? 0.55 : 0,
          eyeLookY: 0,
        };
      },
      // Off-screen continuity: Hùng eases back into `lean_back_feet_up` over 0.8s
      hung: (ctx) => {
        const backT = clamp01(ctx.shotTimeSec / 0.8);
        return {
          mood: 'smug',
          gesture: 'lean_back_feet_up',
          bodyLeanOffset: lerp(20, 0, easeInOutCubic(backT)),
          seatDropOverride: HUNG_SEAT_DROP,
          leftLegTarget:
            backT >= 1
              ? undefined
              : lerpLeg(HUNG_LEFT_LEG_PLANTED, HUNG_LEFT_LEG_FEET_UP, backT),
          rightLegTarget:
            backT >= 1
              ? undefined
              : lerpLeg(HUNG_RIGHT_LEG_PLANTED, HUNG_RIGHT_LEG_FEET_UP, backT),
          holdingSeeds: false,
          crackSeeds: false,
          leftArmTarget: undefined,
          rightArmTarget: HUNG_RIGHT_THIGH_IK,
          handGesture: 'idle',
          headPitchOffset: -2,
          eyeLookX: lerp(0.5, 0.15, easeInOutCubic(backT)),
        };
      },
    },
  },
];
