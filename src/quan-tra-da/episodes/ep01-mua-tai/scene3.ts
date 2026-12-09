import React from 'react';
import { hungDefinition } from '../../characters/hung';
import { lucDefinition } from '../../characters/luc';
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
import { InstallmentNotebookCloseUp } from '../../shared/props/InstallmentNotebook';
import {
  makeChuBayFanning,
  TUAN_LEFT_BASE_HAND,
  TUAN_LEFT_BASE_IK,
  TUAN_LEFT_LEG_UNCROSSED,
  TUAN_RIGHT_BASE_IK,
  TUAN_RIGHT_LEG_UNCROSSED,
} from './scene1';
import {
  HUNG_RIGHT_THIGH_HAND,
  HUNG_RIGHT_THIGH_IK,
  HUNG_SEAT_DROP,
} from './scene2';

const HUNG_PROPS = hungDefinition.baseAppearance.proportions;
const TUAN_PROPS = tuanDefinition.baseAppearance.proportions;
const LUC_PROPS = lucDefinition.baseAppearance.proportions;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

// ============================================================================
// Direction-locked hand targets for Scene 3
// - `hung` (`three_quarter_right`, facing screen-right): RIGHT arm = NEAR (+x outward, crosses in front toward table).
// - `tuan` (`three_quarter_left`, facing screen-left): LEFT arm = NEAR (screen-right side, phone held).
// - `luc` (`front`): RIGHT arm = screen-left (toward Hùng), LEFT arm = screen-right (toward Tuấn).
// ============================================================================

const HUNG_POCKET_HAND: Vec2 = { x: -34, y: 56 };
const HUNG_NOTEBOOK_CHEST_HAND: Vec2 = { x: 58, y: -14 };
const HUNG_NOTEBOOK_TABLE_HAND: Vec2 = { x: 124, y: 20 };
const HUNG_SNATCH_MID_HAND: Vec2 = { x: 42, y: 18 };

const TUAN_FLICK_HUNG_HAND: Vec2 = { x: -64, y: 12 };
const TUAN_POINT_HUNG_HAND: Vec2 = { x: -78, y: -6 };

const LUC_BASE_RIGHT_HAND: Vec2 = { x: -24, y: 74 };
const LUC_BASE_LEFT_HAND: Vec2 = { x: 24, y: 74 };
const LUC_PAGE_FLIP_START: Vec2 = { x: -42, y: 111 };
const LUC_PAGE_FLIP_PEAK: Vec2 = { x: -56, y: 97 };
const LUC_PAGE_FLIP_END: Vec2 = { x: -70, y: 109 };
const LUC_WHISPER_LEFT_HAND: Vec2 = { x: 46, y: -36 };
const LUC_SHRUG_RIGHT_HAND: Vec2 = { x: -48, y: 22 };
const LUC_SHRUG_LEFT_HAND: Vec2 = { x: 48, y: 22 };

const LUC_BASE_RIGHT_IK: ArmTarget = solveArmIkTarget(
  LUC_BASE_RIGHT_HAND,
  LUC_PROPS.armLength,
  { x: -0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'left' }
);
const LUC_BASE_LEFT_IK: ArmTarget = solveArmIkTarget(
  LUC_BASE_LEFT_HAND,
  LUC_PROPS.armLength,
  { x: 0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'right' }
);

function solveHungRightIk(
  shotId: string,
  frame: number,
  handPos: Vec2,
  allowTorsoProximity = true,
  crossBody = false
): ArmTarget {
  return solveCollisionSafeArmIk(
    'right',
    handPos,
    crossBody ? { x: 0.35, y: 1.0 } : { x: -0.35, y: 1.0 },
    {
      shotId,
      frame,
      characterId: 'hung',
      view: 'three_quarter_right',
      proportions: HUNG_PROPS,
      allowTorsoProximity,
    },
    crossBody ? { minElbowY: 8 } : { minElbowY: 8, keepElbowSide: 'left' }
  ).target;
}

function solveTuanLeftIk(
  shotId: string,
  frame: number,
  handPos: Vec2
): ArmTarget {
  return solveCollisionSafeArmIk(
    'left',
    handPos,
    { x: 0.35, y: 1.0 },
    {
      shotId,
      frame,
      characterId: 'tuan',
      view: 'three_quarter_left',
      proportions: TUAN_PROPS,
      allowTorsoProximity: true,
      otherArmTarget: TUAN_RIGHT_BASE_IK,
    },
    { minElbowY: 0, keepElbowSide: 'right' }
  ).target;
}

function solveLucArmIk(
  shotId: string,
  frame: number,
  side: 'left' | 'right',
  handPos: Vec2,
  otherArmTarget?: ArmTarget
): ArmTarget {
  return solveCollisionSafeArmIk(
    side,
    handPos,
    { x: side === 'left' ? 0.45 : -0.45, y: 1.0 },
    {
      shotId,
      frame,
      characterId: 'luc',
      view: 'front',
      proportions: LUC_PROPS,
      allowTorsoProximity: true,
      otherArmTarget,
    },
    { minElbowY: 8, keepElbowSide: side === 'left' ? 'right' : 'left' }
  ).target;
}

const POWER_CUT_OFFSET_SEC = 0.6;

/**
 * Episode 1 — Scene 3 ("Sổ trả góp 22 năm", shots S19–S27).
 * Covers `ep01_b17 start` (66.72s) through `ep01_b22 pauseEnd` (93.91s).
 */
export const EP01_SCENE3_SHOTS: readonly Shot[] = [
  // --------------------------------------------------------------------------
  // S19: b17 start -> b17 pauseEnd | MCU tuan
  // Provoking smirk; chin juts toward screen-left (Hùng); at `atKeyword(b17, "đi")`
  // small flick of his LEFT hand (phone still held) toward screen-left, then ease back.
  // --------------------------------------------------------------------------
  {
    id: 'S19',
    scene: 'scene3',
    start: { beat: 'ep01_b17', at: 'start' },
    end: { beat: 'ep01_b17', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      hung: {
        mood: 'weary self-important',
        gesture: 'lean_back_feet_up',
        seatDropOverride: HUNG_SEAT_DROP,
        holdingSeeds: false,
        crackSeeds: false,
        notebookState: 'pocket',
        rightArmTarget: HUNG_RIGHT_THIGH_IK,
        handGesture: 'idle',
        bodyLeanOffset: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        squashYOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      luc: {
        mood: 'curious',
        gesture: 'sit_low_stool',
        rightArmTarget: LUC_BASE_RIGHT_IK,
        leftArmTarget: LUC_BASE_LEFT_IK,
        handGesture: 'idle',
        leftHandGesture: 'idle',
        bodyLeanOffset: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        squashYOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      tuan: (ctx) => {
        const flickAt = ctx.atKeyword('ep01_b17', 'đi');
        const shotEndSec = ctx.timeSec - ctx.shotTimeSec + ctx.shotDurationSec;

        let leftHandPos: Vec2 = TUAN_LEFT_BASE_HAND;
        let leftHandGesture: 'hold' | 'open' = 'hold';
        if (ctx.timeSec >= flickAt) {
          const flickOutEnd = flickAt + 0.18;
          const holdEnd = flickAt + 0.34;
          if (ctx.timeSec < flickOutEnd) {
            leftHandPos = evalHandArc(
              TUAN_LEFT_BASE_HAND,
              TUAN_FLICK_HUNG_HAND,
              (ctx.timeSec - flickAt) / 0.18,
              { x: 0, y: -14 }
            );
            leftHandGesture = 'open';
          } else if (ctx.timeSec < holdEnd) {
            leftHandPos = TUAN_FLICK_HUNG_HAND;
            leftHandGesture = 'open';
          } else {
            const retDur = Math.max(0.15, shotEndSec - holdEnd);
            leftHandPos = evalHandArc(
              TUAN_FLICK_HUNG_HAND,
              TUAN_LEFT_BASE_HAND,
              (ctx.timeSec - holdEnd) / retDur,
              { x: 0, y: -10 }
            );
            leftHandGesture = 'hold';
          }
        }

        return {
          mood: 'provoking',
          gesture: 'sit_low_stool',
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          phoneSide: 'back',
          phoneOnTable: false,
          scarfMode: 'front',
          devilDistort: 0,
          bodyLeanOffset: -8,
          headPitchOffset: -5,
          headTiltOffset: -4,
          eyeLookX: -0.65,
          eyeLookY: 0.05,
          squashYOffset: 0,
          freezePose: false,
          showSweatDrop: false,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftArmTarget: solveTuanLeftIk('S19', ctx.frame, leftHandPos),
          leftHandGesture,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S20: b18 start -> b18 end | MS hung
  // Big sigh at beat start (shoulders rise 0.4 s, drop 0.4 s); at `atKeyword(b18, "Mày tưởng")`
  // small head shake; at `atKeyword(b18, "trả góp")` right hand reaches back to right back
  // pocket, pulls out notebook (0.5 s), raises it to chest height facing screen-right/camera.
  // --------------------------------------------------------------------------
  {
    id: 'S20',
    scene: 'scene3',
    start: { beat: 'ep01_b18', at: 'start' },
    end: { beat: 'ep01_b18', at: 'end' },
    framing: { preset: 'MS', target: 'hung' },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      tuan: {
        mood: 'provoking',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'hold',
        phoneSide: 'back',
        headPitchOffset: 0,
        headTiltOffset: 0,
        eyeLookX: -0.55,
        eyeLookY: 0,
        squashYOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      hung: (ctx) => {
        const t = ctx.shotTimeSec;
        const shakeAt = ctx.atKeyword('ep01_b18', 'Mày tưởng');
        const pullAt = ctx.atKeyword('ep01_b18', 'trả góp');

        // Big sigh: shoulders rise 0.4 s (+0.04 squashY ≈ 8px), drop 0.4 s
        let squashYOffset = 0;
        if (t < 0.4) {
          squashYOffset = 0.04 * easeInOutCubic(t / 0.4);
        } else if (t < 0.8) {
          squashYOffset = 0.04 * (1 - easeInOutCubic((t - 0.4) / 0.4));
        }

        // Small head shake at "Mày tưởng"
        let headTiltOffset = 0;
        if (ctx.timeSec >= shakeAt && ctx.timeSec < shakeAt + 0.55) {
          const st = (ctx.timeSec - shakeAt) / 0.55;
          headTiltOffset = Math.sin(st * Math.PI * 3) * 6 * (1 - st);
        }

        // Pull notebook from right back pocket and raise to chest height
        let rightHandPos: Vec2 = HUNG_RIGHT_THIGH_HAND;
        let notebookState: 'pocket' | 'held' = 'pocket';
        let handGesture: 'idle' | 'hold' = 'idle';

        if (ctx.timeSec >= pullAt) {
          const dt = ctx.timeSec - pullAt;
          if (dt < 0.25) {
            rightHandPos = evalHandArc(
              HUNG_RIGHT_THIGH_HAND,
              HUNG_POCKET_HAND,
              dt / 0.25,
              { x: 0, y: 14 }
            );
            notebookState = 'pocket';
            handGesture = 'hold';
          } else if (dt < 0.5) {
            rightHandPos = evalHandArc(
              HUNG_POCKET_HAND,
              HUNG_NOTEBOOK_CHEST_HAND,
              (dt - 0.25) / 0.25,
              { x: 0, y: -22 }
            );
            notebookState = 'held';
            handGesture = 'hold';
          } else {
            rightHandPos = HUNG_NOTEBOOK_CHEST_HAND;
            notebookState = 'held';
            handGesture = 'hold';
          }
        }

        return {
          mood: 'weary self-important',
          gesture: 'lean_back_feet_up',
          seatDropOverride: HUNG_SEAT_DROP,
          holdingSeeds: false,
          crackSeeds: false,
          notebookState,
          squashYOffset,
          headTiltOffset,
          headPitchOffset: t < 0.4 ? -3 * easeInOutCubic(t / 0.4) : 0,
          eyeLookX: 0.65,
          eyeLookY: 0,
          rightArmTarget: solveHungRightIk('S20', ctx.frame, rightHandPos),
          handGesture,
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S21: b18 end -> b18 pauseEnd (2.7 s) | INSERT
  // Close-up of the crumpled notebook (`InstallmentNotebookCloseUp`): 3 handwritten
  // lines write-on (~0.5 s each, last with underline scribble), gentle page wobble.
  // --------------------------------------------------------------------------
  {
    id: 'S21',
    scene: 'scene3',
    start: { beat: 'ep01_b18', at: 'end' },
    end: { beat: 'ep01_b18', at: 'pauseEnd' },
    framing: {
      preset: 'INSERT',
      render: (ctx) => {
        const writeProgress = clamp01(ctx.shotTimeSec / 1.85);
        const wobbleX = Math.sin(ctx.shotTimeSec * 2.1) * 4;
        const wobbleY = Math.cos(ctx.shotTimeSec * 1.7) * 5;
        const wobbleDeg = Math.sin(ctx.shotTimeSec * 1.4) * 0.75;
        return React.createElement(
          'g',
          {
            transform: `translate(${wobbleX}, ${wobbleY}) rotate(${wobbleDeg}, 540, 960)`,
          },
          React.createElement(InstallmentNotebookCloseUp, {
            progress: writeProgress,
          })
        );
      },
    },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      tuan: {
        // Off-screen during S21 insert: puts phone face down on his edge of the tabletop;
        // new base pose from S22 onward (empty left hand on left knee, right hand on right thigh, legs uncrossed)
        mood: 'speechless',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
        phoneOnTable: true,
        scarfMode: 'front',
        devilDistort: 0,
        bodyLeanOffset: -8,
        headPitchOffset: 0,
        headTiltOffset: 0,
        squashYOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      hung: (ctx) => ({
        mood: 'weary self-important',
        gesture: 'lean_back_feet_up',
        seatDropOverride: HUNG_SEAT_DROP,
        holdingSeeds: false,
        notebookState: 'held',
        rightArmTarget: solveHungRightIk(
          'S21',
          ctx.frame,
          HUNG_NOTEBOOK_CHEST_HAND
        ),
        handGesture: 'hold',
      }),
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
    },
  },

  // --------------------------------------------------------------------------
  // S22: b19 start -> b19 pauseEnd | MCU tuan
  // First 0.5 s frozen `speechless` (dot eyes); then bursts into mocking laugh
  // (shoulders bouncing); at `atKeyword(b19, "bao giờ")` left index finger
  // (phone still held) points toward screen-left at Hùng; ease back to base.
  // --------------------------------------------------------------------------
  {
    id: 'S22',
    scene: 'scene3',
    start: { beat: 'ep01_b19', at: 'start' },
    end: { beat: 'ep01_b19', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      tuan: (ctx) => {
        const t = ctx.shotTimeSec;
        const isFrozen = t < 0.5;
        const laughT = Math.max(0, t - 0.5);
        const pointAt = ctx.atKeyword('ep01_b19', 'bao giờ');
        const shotStartSec = ctx.timeSec - ctx.shotTimeSec;
        const shotEndSec = shotStartSec + ctx.shotDurationSec;
        const beatEndSec = shotEndSec - 0.4; // b19 pauseAfterSec = 0.4
        const returnStart = Math.max(pointAt + 0.65, shotEndSec - 0.35);

        // Seated laugh motion (pelvis locked on stool):
        // - 5 Hz shoulder shake (+/- 0.032 squashY ≈ +/- 5.8px in frame scale)
        // - Upper torso rock +/- 2 deg
        // - Envelope: 1.0 for first 0.6 s of laugh, decaying to 0.30 by beat end
        let envelope = 0;
        if (!isFrozen) {
          if (laughT <= 0.6) {
            envelope = 1;
          } else {
            const decaySpan = Math.max(0.2, beatEndSec - (shotStartSec + 1.1));
            const decayU = clamp01((laughT - 0.6) / decaySpan);
            envelope = lerp(1.0, 0.3, decayU);
          }
          if (ctx.timeSec >= pointAt) {
            const pointReduce = clamp01((ctx.timeSec - pointAt) / 0.25);
            envelope *= lerp(1, 0.35, pointReduce);
          }
          if (ctx.timeSec >= shotEndSec - 0.25) {
            envelope *= 1 - clamp01((ctx.timeSec - (shotEndSec - 0.25)) / 0.25);
          }
        }

        const shakeWave = isFrozen ? 0 : Math.sin(2 * Math.PI * 5 * laughT);
        const squashYOffset = 0.032 * envelope * shakeWave;
        const bodyLeanOffset = -8 + 2.0 * envelope * shakeWave;

        // Head tilts back ~12 deg over 0.25 s at laugh start, bobs +/- 3 deg in sync,
        // and comes forward toward Hùng at "bao giờ".
        let headPitchOffset = 0;
        let headTiltOffset = 0;
        if (!isFrozen) {
          const tiltBack = -12 * easeInOutCubic(laughT / 0.25);
          const forwardAtPoint =
            ctx.timeSec >= pointAt
              ? easeInOutCubic((ctx.timeSec - pointAt) / 0.25)
              : 0;
          const basePitch = lerp(tiltBack, -2, forwardAtPoint);
          headPitchOffset = basePitch + 3.0 * envelope * shakeWave;
          headTiltOffset = lerp(4, -2, forwardAtPoint);
        }

        let leftHandPos: Vec2 = TUAN_LEFT_BASE_HAND;
        let leftHandGesture: 'idle' | 'point' = 'idle';
        if (ctx.timeSec >= pointAt) {
          const pointOutEnd = pointAt + 0.2;
          if (ctx.timeSec < pointOutEnd) {
            leftHandPos = evalHandArc(
              TUAN_LEFT_BASE_HAND,
              TUAN_POINT_HUNG_HAND,
              (ctx.timeSec - pointAt) / 0.2,
              { x: 0, y: -18 }
            );
            leftHandGesture = 'point';
          } else if (ctx.timeSec < returnStart) {
            leftHandPos = TUAN_POINT_HUNG_HAND;
            leftHandGesture = 'point';
          } else {
            const retDur = Math.max(0.15, shotEndSec - returnStart);
            leftHandPos = evalHandArc(
              TUAN_POINT_HUNG_HAND,
              TUAN_LEFT_BASE_HAND,
              (ctx.timeSec - returnStart) / retDur,
              { x: 0, y: -12 }
            );
            leftHandGesture = 'idle';
          }
        }

        return {
          mood: isFrozen ? 'speechless' : 'mocking',
          gesture: 'sit_low_stool',
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          phoneSide: 'hidden',
          phoneOnTable: true,
          freezePose: isFrozen,
          showSweatDrop: false,
          bodyLeanOffset,
          squashYOffset,
          headPitchOffset,
          headTiltOffset,
          eyeLookX: -0.65,
          eyeLookY: 0,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftArmTarget: solveTuanLeftIk('S22', ctx.frame, leftHandPos),
          leftHandGesture,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S23: b20 start -> b20 pauseEnd | TWO_SHOT ['hung', 'luc']
  // Hùng holds open notebook out over table's screen-left part with RIGHT hand;
  // Lực leans forward over table, flips one page with RIGHT hand (screen-left,
  // above tabletop via clip), then whispers with raised LEFT hand at side of mouth.
  // --------------------------------------------------------------------------
  {
    id: 'S23',
    scene: 'scene3',
    start: { beat: 'ep01_b20', at: 'start' },
    end: { beat: 'ep01_b20', at: 'pauseEnd' },
    framing: { preset: 'TWO_SHOT', targets: ['hung', 'luc'] },
    camera: { zoom: 1.38 },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      tuan: {
        mood: 'mocking',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
        phoneOnTable: true,
        scarfMode: 'front',
        squashYOffset: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      hung: (ctx) => {
        const reachT = easeInOutCubic(ctx.shotTimeSec / 0.25);
        const noAt = ctx.atKeyword('ep01_b20', 'nợ');
        const isAwkward = ctx.timeSec >= noAt;
        const rightHandPos: Vec2 = {
          x: lerp(HUNG_NOTEBOOK_CHEST_HAND.x, HUNG_NOTEBOOK_TABLE_HAND.x, reachT),
          y: lerp(HUNG_NOTEBOOK_CHEST_HAND.y, HUNG_NOTEBOOK_TABLE_HAND.y, reachT),
        };
        return {
          mood: isAwkward ? 'awkward annoyed' : 'smug calm',
          gesture: 'lean_back_feet_up',
          seatDropOverride: HUNG_SEAT_DROP,
          holdingSeeds: false,
          notebookState: 'held',
          bodyLeanOffset: lerp(0, 16, reachT),
          squashYOffset: 0,
          headPitchOffset: isAwkward ? 2 : -6,
          headTiltOffset: 0,
          blinkOverride: isAwkward ? undefined : 0.32,
          eyeLookX: 0.4,
          eyeLookY: isAwkward ? 0.1 : 0.25,
          rightArmTarget: solveHungRightIk('S23', ctx.frame, rightHandPos, true, true),
          handGesture: 'hold',
          freezePose: false,
          showSweatDrop: false,
        };
      },
      luc: (ctx) => {
        const t = ctx.shotTimeSec;
        const dur = ctx.shotDurationSec;

        // Right hand (screen-left) reaches notebook page (0.0 -> 0.25 s), flips one page (0.25 -> 0.65 s = 0.4 s), then returns
        let rightHandPos: Vec2 = LUC_BASE_RIGHT_HAND;
        let rightGesture: 'idle' | 'open' = 'idle';
        if (t < 0.25) {
          rightHandPos = evalHandArc(
            LUC_BASE_RIGHT_HAND,
            LUC_PAGE_FLIP_START,
            t / 0.25,
            { x: 0, y: -14 }
          );
          rightGesture = 'open';
        } else if (t < 0.45) {
          rightHandPos = evalHandArc(
            LUC_PAGE_FLIP_START,
            LUC_PAGE_FLIP_PEAK,
            (t - 0.25) / 0.2,
            { x: 0, y: -10 }
          );
          rightGesture = 'open';
        } else if (t < 0.65) {
          rightHandPos = evalHandArc(
            LUC_PAGE_FLIP_PEAK,
            LUC_PAGE_FLIP_END,
            (t - 0.45) / 0.2,
            { x: 0, y: -8 }
          );
          rightGesture = 'open';
        } else if (t < 0.95) {
          rightHandPos = evalHandArc(
            LUC_PAGE_FLIP_END,
            LUC_BASE_RIGHT_HAND,
            (t - 0.65) / 0.3,
            { x: 0, y: -8 }
          );
          rightGesture = 'idle';
        }

        // Left hand (screen-right) rises to side of mouth to whisper toward Tuấn (0.85 s -> end)
        let leftHandPos: Vec2 = LUC_BASE_LEFT_HAND;
        let leftGesture: 'idle' | 'open' = 'idle';
        if (t >= 0.85) {
          const wt = t - 0.85;
          const returnAt = Math.max(1.3, dur - 0.3);
          if (wt < 0.22) {
            leftHandPos = evalHandArc(
              LUC_BASE_LEFT_HAND,
              LUC_WHISPER_LEFT_HAND,
              wt / 0.22,
              { x: 0, y: -12 }
            );
            leftGesture = 'open';
          } else if (t < returnAt) {
            leftHandPos = LUC_WHISPER_LEFT_HAND;
            leftGesture = 'open';
          } else {
            leftHandPos = evalHandArc(
              LUC_WHISPER_LEFT_HAND,
              LUC_BASE_LEFT_HAND,
              (t - returnAt) / Math.max(0.15, dur - returnAt),
              { x: 0, y: -8 }
            );
            leftGesture = 'idle';
          }
        }

        const isLeaningToPage = t < 0.85;
        const leanBlend = t < 0.2 ? easeInOutCubic(t / 0.2) : t < 0.7 ? 1 : 1 - easeInOutCubic((t - 0.7) / 0.25);
        const rightArmTarget = solveLucArmIk('S23', ctx.frame, 'right', rightHandPos);
        const leftArmTarget = solveLucArmIk(
          'S23',
          ctx.frame,
          'left',
          leftHandPos,
          rightArmTarget
        );

        return {
          mood: 'whisper',
          gesture: 'sit_low_stool',
          bodyLeanOffset: -6 * leanBlend,
          headPitchOffset: isLeaningToPage ? 12 : 6,
          headTiltOffset: t >= 0.85 ? 6 : 0,
          squashYOffset: -0.05 * leanBlend,
          eyeLookX: t >= 0.85 ? 0.7 : -0.45,
          eyeLookY: t >= 0.85 ? 0 : 0.35,
          rightArmTarget,
          handGesture: rightGesture,
          leftArmTarget,
          leftHandGesture: leftGesture,
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S24: b21 start -> b21 end | MCU hung
  // Snatches notebook back with right hand (0.2 s), shoves into right back pocket
  // (0.4 s -> pocket), settles back, cold stare at Tuấn; at `atKeyword(b21, "Man United")`
  // chin lifts toward Tuấn.
  // --------------------------------------------------------------------------
  {
    id: 'S24',
    scene: 'scene3',
    start: { beat: 'ep01_b21', at: 'start' },
    end: { beat: 'ep01_b21', at: 'end' },
    framing: { preset: 'MCU', target: 'hung' },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      luc: {
        mood: 'nervous',
        gesture: 'sit_low_stool',
        rightArmTarget: LUC_BASE_RIGHT_IK,
        leftArmTarget: LUC_BASE_LEFT_IK,
        handGesture: 'idle',
        leftHandGesture: 'idle',
        bodyLeanOffset: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        squashYOffset: 0,
        eyeLookX: 0.4,
        eyeLookY: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      tuan: {
        // Off-screen: phone already face down on tabletop from S21
        mood: 'speechless',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
        phoneOnTable: true,
        scarfMode: 'front',
        devilDistort: 0,
        bodyLeanOffset: -8,
        headPitchOffset: 0,
        headTiltOffset: 0,
        squashYOffset: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      hung: (ctx) => {
        const t = ctx.shotTimeSec;
        const muAt = ctx.atKeyword('ep01_b21', 'Man United');

        let rightHandPos: Vec2 = HUNG_RIGHT_THIGH_HAND;
        let notebookState: 'pocket' | 'held' = 'pocket';
        let handGesture: 'idle' | 'hold' = 'idle';

        if (t < 0.2) {
          rightHandPos = evalHandArc(
            HUNG_NOTEBOOK_TABLE_HAND,
            HUNG_SNATCH_MID_HAND,
            t / 0.2,
            { x: 0, y: -12 }
          );
          notebookState = 'held';
          handGesture = 'hold';
        } else if (t < 0.6) {
          const shoveT = (t - 0.2) / 0.4;
          rightHandPos = evalHandArc(
            HUNG_SNATCH_MID_HAND,
            HUNG_POCKET_HAND,
            shoveT,
            { x: 0, y: 16 }
          );
          notebookState = shoveT < 0.75 ? 'held' : 'pocket';
          handGesture = 'hold';
        } else if (t < 0.95) {
          rightHandPos = evalHandArc(
            HUNG_POCKET_HAND,
            HUNG_RIGHT_THIGH_HAND,
            (t - 0.6) / 0.35,
            { x: 0, y: 10 }
          );
          notebookState = 'pocket';
          handGesture = 'idle';
        }

        const leanBackT = easeInOutCubic(t / 0.35);
        const chinLiftT =
          ctx.timeSec >= muAt
            ? easeInOutCubic((ctx.timeSec - muAt) / 0.25)
            : 0;

        return {
          mood: 'cold counterattack',
          gesture: 'lean_back_feet_up',
          seatDropOverride: HUNG_SEAT_DROP,
          holdingSeeds: false,
          notebookState,
          bodyLeanOffset: lerp(16, 0, leanBackT),
          headPitchOffset: lerp(2, -10, chinLiftT),
          headTiltOffset: 0,
          blinkOverride: undefined,
          eyeLookX: 0.75,
          eyeLookY: 0,
          rightArmTarget: solveHungRightIk('S24', ctx.frame, rightHandPos, true, t < 0.25),
          handGesture,
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S25: b21 end -> b21 pauseEnd (1.5 s) | Custom close shot (head to belt, head ~22% H, quickZoom)
  // Frozen `speechless` (no idle motion); scarf stays around neck with both ends
  // moved back over shoulders so `devil_face_print` is unobstructed; no phone,
  // left hand on left knee, right hand on right thigh; `devil_face_print` `distort` 0 -> 1
  // over 0.3 s. Audio cue: `glass_shatter` at S25 start.
  // --------------------------------------------------------------------------
  {
    id: 'S25',
    scene: 'scene3',
    start: { beat: 'ep01_b21', at: 'end' },
    end: { beat: 'ep01_b21', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan', quickZoom: true },
    camera: { zoom: 3.1, y: 120 },
    lighting: 'day',
    fanSpinning: true,
    cues: [{ id: 'glass_shatter', at: { beat: 'ep01_b21', at: 'end' } }],
    performances: {
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      tuan: (ctx) => ({
        mood: 'speechless',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
        phoneOnTable: true,
        scarfMode: 'back',
        devilDistort: easeInOutCubic(ctx.shotTimeSec / 0.3),
        freezePose: true,
        showSweatDrop: false,
        bodyLeanOffset: -8,
        headPitchOffset: 0,
        headTiltOffset: 0,
        eyeLookX: -0.7,
        eyeLookY: 0,
        squashYOffset: 0,
      }),
    },
  },

  // --------------------------------------------------------------------------
  // S26: b22 start -> b22 end | TWO_SHOT ['luc', 'tuan']
  // Lực starts "Ừ đ…"; at `b22 start + 0.3 s` Tuấn turns head toward Lực
  // (screen-left and up) and glares (`glare`); Lực freezes with sweat drop,
  // then small shrug on "…không biết". Tuấn's scarf back to normal.
  // --------------------------------------------------------------------------
  {
    id: 'S26',
    scene: 'scene3',
    start: { beat: 'ep01_b22', at: 'start' },
    end: { beat: 'ep01_b22', at: 'end' },
    framing: { preset: 'TWO_SHOT', targets: ['luc', 'tuan'] },
    lighting: 'day',
    fanSpinning: true,
    performances: {
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
      tuan: (ctx) => {
        const glareT = easeInOutCubic((ctx.shotTimeSec - 0.3) / 0.22);
        const isGlares = ctx.shotTimeSec >= 0.3;
        return {
          mood: isGlares ? 'glare' : 'speechless',
          gesture: 'sit_low_stool',
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          leftArmTarget: TUAN_LEFT_BASE_IK,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture: 'idle',
          handGesture: 'idle',
          phoneSide: 'hidden',
          phoneOnTable: true,
          scarfMode: 'front',
          devilDistort: 0,
          freezePose: !isGlares,
          showSweatDrop: false,
          headPitchOffset: lerp(0, -8, glareT),
          headTiltOffset: lerp(0, -6, glareT),
          eyeLookX: -0.75,
          eyeLookY: lerp(0, -0.22, glareT),
          squashYOffset: 0,
        };
      },
      luc: (ctx) => {
        const t = ctx.shotTimeSec;
        const shrugAt = ctx.atKeyword('ep01_b22', 'không biết');
        const isShrugging = ctx.timeSec >= shrugAt;
        const isFrozen = t >= 0.3 && !isShrugging;

        let shrugT = 0;
        let rightHandPos = LUC_BASE_RIGHT_HAND;
        let leftHandPos = LUC_BASE_LEFT_HAND;
        let handGesture: 'idle' | 'open' = 'idle';

        if (isShrugging) {
          const dt = ctx.timeSec - shrugAt;
          const dur = 0.55;
          const u = clamp01(dt / dur);
          shrugT = Math.sin(u * Math.PI);
          const armBlend =
            u < 0.45
              ? easeInOutCubic(u / 0.45)
              : 1 - easeInOutCubic((u - 0.45) / 0.55);
          rightHandPos = {
            x: lerp(LUC_BASE_RIGHT_HAND.x, LUC_SHRUG_RIGHT_HAND.x, armBlend),
            y: lerp(LUC_BASE_RIGHT_HAND.y, LUC_SHRUG_RIGHT_HAND.y, armBlend),
          };
          leftHandPos = {
            x: lerp(LUC_BASE_LEFT_HAND.x, LUC_SHRUG_LEFT_HAND.x, armBlend),
            y: lerp(LUC_BASE_LEFT_HAND.y, LUC_SHRUG_LEFT_HAND.y, armBlend),
          };
          handGesture = 'open';
        }

        const rightArmTarget = solveLucArmIk('S26', ctx.frame, 'right', rightHandPos);
        const leftArmTarget = solveLucArmIk(
          'S26',
          ctx.frame,
          'left',
          leftHandPos,
          rightArmTarget
        );

        return {
          mood: 'nervous',
          gesture: 'sit_low_stool',
          freezePose: isFrozen,
          showSweatDrop: t >= 0.3,
          squashYOffset: 0.045 * shrugT,
          headPitchOffset: 2,
          headTiltOffset: 4 * shrugT,
          eyeLookX: 0.6,
          eyeLookY: 0.1,
          rightArmTarget,
          leftArmTarget,
          handGesture,
          leftHandGesture: handGesture,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S27: b22 end -> b22 pauseEnd (2.0 s) | WS
  // Awkward silence (`speechless` for Hùng, Tuấn, Lực); at shot start + 0.6 s
  // power cut (`lighting: 'power_off'`, `tvOff: true`, `fanSpinning: false`,
  // audio cue `power_off`). Chú Bảy keeps fanning.
  // --------------------------------------------------------------------------
  {
    id: 'S27',
    scene: 'scene3',
    start: { beat: 'ep01_b22', at: 'end' },
    end: { beat: 'ep01_b22', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    lighting: (ctx) =>
      ctx.shotTimeSec >= POWER_CUT_OFFSET_SEC ? 'power_off' : 'day',
    tvOff: (ctx) => ctx.shotTimeSec >= POWER_CUT_OFFSET_SEC,
    fanSpinning: (ctx) => ctx.shotTimeSec < POWER_CUT_OFFSET_SEC,
    fanStopFrame: (ctx) =>
      ctx.shotTimeSec >= POWER_CUT_OFFSET_SEC
        ? Math.round(
            (ctx.timeSec - ctx.shotTimeSec + POWER_CUT_OFFSET_SEC) * ctx.fps
          )
        : undefined,
    cues: [
      {
        id: 'power_off',
        at: { beat: 'ep01_b22', at: 'end', offsetSec: POWER_CUT_OFFSET_SEC },
      },
    ],
    performances: {
      hung: {
        mood: 'speechless',
        gesture: 'lean_back_feet_up',
        seatDropOverride: HUNG_SEAT_DROP,
        holdingSeeds: false,
        notebookState: 'pocket',
        rightArmTarget: HUNG_RIGHT_THIGH_IK,
        handGesture: 'idle',
        headPitchOffset: 0,
        headTiltOffset: 0,
        eyeLookX: 0.4,
        eyeLookY: 0,
        freezePose: true,
        showSweatDrop: true,
      },
      tuan: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
        rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
        leftArmTarget: TUAN_LEFT_BASE_IK,
        rightArmTarget: TUAN_RIGHT_BASE_IK,
        leftHandGesture: 'idle',
        handGesture: 'idle',
        phoneSide: 'hidden',
        phoneOnTable: true,
        scarfMode: 'front',
        devilDistort: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        eyeLookX: -0.5,
        eyeLookY: 0,
        freezePose: true,
        showSweatDrop: true,
      },
      luc: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        rightArmTarget: LUC_BASE_RIGHT_IK,
        leftArmTarget: LUC_BASE_LEFT_IK,
        handGesture: 'idle',
        leftHandGesture: 'idle',
        squashYOffset: 0,
        headPitchOffset: 0,
        headTiltOffset: 0,
        eyeLookX: 0,
        eyeLookY: 0,
        freezePose: true,
        showSweatDrop: true,
      },
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1, { mood: 'deadpan' }),
        freezePose: false,
        showSweatDrop: false,
      }),
    },
  },
];
