import React from 'react';
import {
  chuBayDefinition,
  hungDefinition,
  lucDefinition,
  tuanLegacyDefinition as tuanDefinition,
} from '../../characters';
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
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import {
  CHU_BAY_LEFT_ON_COUNTER,
  CHU_BAY_RIGHT_ON_COUNTER,
  makeChuBayFanning,
  TUAN_LEFT_BASE_IK,
  TUAN_LEFT_LEG_UNCROSSED,
  TUAN_RIGHT_BASE_IK,
  TUAN_RIGHT_LEG_UNCROSSED,
} from './scene1';
import { HUNG_RIGHT_THIGH_IK, HUNG_SEAT_DROP } from './scene2';

const CHU_BAY_ARM_LEN = chuBayDefinition.baseAppearance.proportions.armLength;
const LUC_PROPS = lucDefinition.baseAppearance.proportions;
const TUAN_PROPS = tuanDefinition.baseAppearance.proportions;
const HUNG_END_PAUSE_B27_OFFSET = 1.15; // b27 duration = 110.54 - 109.39 = 1.15s

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

// ============================================================================
// Direction-locked hand targets for Scene 4
// - `chu_bay` (`front`): RIGHT = screen-left, LEFT = screen-right.
// - `luc` (`front`): RIGHT = screen-left, LEFT = screen-right.
// - `hung` (`three_quarter_right`): RIGHT = NEAR (screen-left side of torso).
// - `tuan` (`three_quarter_left`, temporarily `front` in S29): LEFT = screen-right, RIGHT = screen-left.
// ============================================================================

const CHU_BAY_FAN_RAISED_HAND: Vec2 = { x: -48, y: -8 };
const CHU_BAY_COUNTER_RIGHT_HAND: Vec2 = { x: -34, y: 42 };

const LUC_BASE_RIGHT_HAND: Vec2 = { x: -24, y: 74 };
const LUC_BASE_LEFT_HAND: Vec2 = { x: 24, y: 74 };
const LUC_RAISE_HAND: Vec2 = { x: -34, y: -115 };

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

const TUAN_FRONT_LEFT_IK: ArmTarget = solveArmIkTarget(
  { x: 24, y: 74 },
  TUAN_PROPS.armLength,
  { x: 0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'right' }
);
const TUAN_FRONT_RIGHT_IK: ArmTarget = solveArmIkTarget(
  { x: -24, y: 74 },
  TUAN_PROPS.armLength,
  { x: -0.45, y: 1.0 },
  { minElbowY: 8, keepElbowSide: 'left' }
);

/**
 * Episode 1 — Scene 4 ("Cúp điện", shots S28–S32).
 * Covers `ep01_b23 start` (93.91s) through `ep01_b27 pauseEnd` (113.04s).
 * Power cut from S27 persists throughout: `lighting: 'power_off'`, `tvOff: true`, `fanSpinning: false`.
 */
export const EP01_SCENE4_SHOTS: readonly Shot[] = [
  // --------------------------------------------------------------------------
  // S28: b23 start -> b23 pauseEnd | MS chu_bay
  // Keeps fanning with right hand (~1.5 cycles/s), eyes half-closed, unbothered.
  // --------------------------------------------------------------------------
  {
    id: 'S28',
    scene: 'scene4',
    start: { beat: 'ep01_b23', at: 'start' },
    end: { beat: 'ep01_b23', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'chu_bay' },
    lighting: 'power_off',
    tvOff: true,
    fanSpinning: false,
    performances: {
      hung: {
        mood: 'speechless',
        gesture: 'lean_back_feet_up',
        view: hungDefinition.id ? 'three_quarter_right' : 'three_quarter_right',
        seatDropOverride: HUNG_SEAT_DROP,
        holdingSeeds: false,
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
      tuan: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        view: 'three_quarter_left',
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
      luc: {
        mood: 'curious',
        gesture: 'sit_low_stool',
        view: 'front',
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
        ...makeChuBayFanning(ctx.timeSec, 1.5, { mood: 'deadpan' }),
        blinkOverride: 0.38,
        headPitchOffset: 0,
        eyeLookX: 0,
        eyeLookY: 0,
        freezePose: false,
        showSweatDrop: false,
      }),
    },
  },

  // --------------------------------------------------------------------------
  // S29: b24a start -> b24b pauseEnd | TWO_SHOT ['hung', 'tuan']
  // Both turn toward the counter (upper screen-right) in sync at beat start (0.3 s).
  // Tuấn switches to `front` masked by a 3-frame startle pop on shoulders.
  // Both mouths lip-sync (simultaneous beats b24a/b24b).
  // --------------------------------------------------------------------------
  {
    id: 'S29',
    scene: 'scene4',
    start: { beat: 'ep01_b24a', at: 'start' },
    end: { beat: 'ep01_b24b', at: 'pauseEnd' },
    framing: { preset: 'TWO_SHOT', targets: ['hung', 'tuan'] },
    lighting: 'power_off',
    tvOff: true,
    fanSpinning: false,
    performances: {
      chu_bay: (ctx) => ({
        ...makeChuBayFanning(ctx.timeSec, 1.5, { mood: 'deadpan' }),
        blinkOverride: 0.38,
        freezePose: false,
        showSweatDrop: false,
      }),
      hung: (ctx) => {
        const turnT = easeInOutCubic(ctx.shotTimeSec / 0.3);
        return {
          mood: 'curious',
          gesture: 'lean_back_feet_up',
          view: 'three_quarter_right',
          seatDropOverride: HUNG_SEAT_DROP,
          holdingSeeds: false,
          notebookState: 'pocket',
          rightArmTarget: HUNG_RIGHT_THIGH_IK,
          handGesture: 'idle',
          headPitchOffset: lerp(0, -15, turnT),
          headTiltOffset: 0,
          eyeLookX: 0.7,
          eyeLookY: -0.45,
          freezePose: false,
          showSweatDrop: false,
        };
      },
      tuan: (ctx) => {
        const turnT = easeInOutCubic(ctx.shotTimeSec / 0.3);
        // Quick 3-frame shoulder pop masks the discrete view switch (`three_quarter_left` -> `front`)
        const isStartlePop = ctx.shotTimeSec < 0.1;
        return {
          mood: 'curious',
          gesture: 'sit_low_stool',
          view: 'front',
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          leftArmTarget: TUAN_FRONT_LEFT_IK,
          rightArmTarget: TUAN_FRONT_RIGHT_IK,
          leftHandGesture: 'idle',
          handGesture: 'idle',
          phoneSide: 'hidden',
          phoneOnTable: true,
          scarfMode: 'front',
          squashYOffset: isStartlePop ? 0.045 : 0,
          bodyLeanOffset: lerp(0, 8, turnT),
          headPitchOffset: lerp(0, -12, turnT),
          headTiltOffset: lerp(0, 10, turnT),
          eyeLookX: 0.75,
          eyeLookY: -0.45,
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S30: b25 start -> b25 pauseEnd | MCU chu_bay
  // At beat start stops fanning and lowers fan onto counter with right hand (0.4 s);
  // looks over top of low glasses toward screen-left/down (`deadpan`).
  // During 1.5 s pause after line: everyone still; `crickets` cue at b25 end.
  // --------------------------------------------------------------------------
  {
    id: 'S30',
    scene: 'scene4',
    start: { beat: 'ep01_b25', at: 'start' },
    end: { beat: 'ep01_b25', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'chu_bay' },
    lighting: 'power_off',
    tvOff: true,
    fanSpinning: false,
    cues: [{ id: 'crickets', at: { beat: 'ep01_b25', at: 'end' } }],
    performances: {
      // At `atKeyword(b25, "Cúp điện")`: Tuấn, Hùng, Lực react with surprise + 6px shoulder startle,
      // then soften into a blank speechless stare during the 1.5 s crickets pause.
      tuan: (ctx) => {
        const cupDienAt = ctx.atKeyword('ep01_b25', 'Cúp điện');
        const pauseStartSec = ctx.shotDurationSec - 1.5;
        const isPause = ctx.shotTimeSec >= pauseStartSec;
        const isSurprised = !isPause && ctx.timeSec >= cupDienAt;
        const dt = Math.max(0, ctx.timeSec - cupDienAt);
        const startleEnv =
          ctx.timeSec >= cupDienAt && dt < 0.3
            ? Math.sin(clamp01(dt / 0.3) * Math.PI)
            : 0;
        const pullBackT =
          ctx.timeSec >= cupDienAt ? easeInOutCubic(dt / 0.15) : 0;

        return {
          mood: isPause
            ? 'speechless'
            : isSurprised
              ? 'surprised'
              : 'curious',
          gesture: 'sit_low_stool',
          view: 'three_quarter_left',
          leftLegTarget: TUAN_LEFT_LEG_UNCROSSED,
          rightLegTarget: TUAN_RIGHT_LEG_UNCROSSED,
          leftArmTarget: TUAN_LEFT_BASE_IK,
          rightArmTarget: TUAN_RIGHT_BASE_IK,
          leftHandGesture: 'idle',
          handGesture: 'idle',
          phoneSide: 'hidden',
          phoneOnTable: true,
          bodyLeanOffset: -8,
          headPitchOffset: isPause ? -2 : isSurprised ? lerp(0, -5, pullBackT) : 0,
          headTiltOffset: 0,
          squashYOffset: 0.032 * startleEnv,
          eyeLookX: -0.25,
          eyeLookY: -0.2,
          blinkOverride: isSurprised ? 0 : undefined,
          freezePose: isPause,
          showSweatDrop: false,
        };
      },
      hung: (ctx) => {
        const cupDienAt = ctx.atKeyword('ep01_b25', 'Cúp điện');
        const pauseStartSec = ctx.shotDurationSec - 1.5;
        const isPause = ctx.shotTimeSec >= pauseStartSec;
        const isSurprised = !isPause && ctx.timeSec >= cupDienAt;
        const dt = Math.max(0, ctx.timeSec - cupDienAt);
        const startleEnv =
          ctx.timeSec >= cupDienAt && dt < 0.3
            ? Math.sin(clamp01(dt / 0.3) * Math.PI)
            : 0;
        const pullBackT =
          ctx.timeSec >= cupDienAt ? easeInOutCubic(dt / 0.15) : 0;

        return {
          mood: isPause
            ? 'speechless'
            : isSurprised
              ? 'surprised'
              : 'curious',
          gesture: 'lean_back_feet_up',
          view: 'three_quarter_right',
          seatDropOverride: HUNG_SEAT_DROP,
          rightArmTarget: HUNG_RIGHT_THIGH_IK,
          headPitchOffset: isPause ? -2 : isSurprised ? lerp(0, -5, pullBackT) : 0,
          squashYOffset: 0.032 * startleEnv,
          eyeLookX: 0.45,
          eyeLookY: -0.2,
          blinkOverride: isSurprised ? 0 : undefined,
          freezePose: isPause,
          showSweatDrop: false,
        };
      },
      luc: (ctx) => {
        const cupDienAt = ctx.atKeyword('ep01_b25', 'Cúp điện');
        const pauseStartSec = ctx.shotDurationSec - 1.5;
        const isPause = ctx.shotTimeSec >= pauseStartSec;
        const isSurprised = !isPause && ctx.timeSec >= cupDienAt;
        const dt = Math.max(0, ctx.timeSec - cupDienAt);
        const startleEnv =
          ctx.timeSec >= cupDienAt && dt < 0.3
            ? Math.sin(clamp01(dt / 0.3) * Math.PI)
            : 0;
        const pullBackT =
          ctx.timeSec >= cupDienAt ? easeInOutCubic(dt / 0.15) : 0;

        return {
          mood: isPause
            ? 'speechless'
            : isSurprised
              ? 'surprised'
              : 'curious',
          gesture: 'sit_low_stool',
          view: 'front',
          rightArmTarget: LUC_BASE_RIGHT_IK,
          leftArmTarget: LUC_BASE_LEFT_IK,
          handGesture: 'idle',
          leftHandGesture: 'idle',
          headPitchOffset: isPause ? -2 : isSurprised ? lerp(0, -5, pullBackT) : 0,
          squashYOffset: 0.032 * startleEnv,
          eyeLookX: 0.15,
          eyeLookY: -0.2,
          blinkOverride: isSurprised ? 0 : undefined,
          freezePose: isPause,
          showSweatDrop: false,
        };
      },
      chu_bay: (ctx) => {
        const t = ctx.shotTimeSec;
        const pauseStartSec = ctx.shotDurationSec - 1.5; // b25 pauseAfterSec = 1.5
        const isPause = t >= pauseStartSec;
        const lowerT = clamp01(t / 0.4);
        const fanOnCounter = t >= 0.4;

        const rightHandPos = evalHandArc(
          CHU_BAY_FAN_RAISED_HAND,
          CHU_BAY_COUNTER_RIGHT_HAND,
          lowerT,
          { x: -8, y: 12 }
        );
        const rightArmTarget = fanOnCounter
          ? CHU_BAY_RIGHT_ON_COUNTER
          : solveArmIkTarget(
              rightHandPos,
              CHU_BAY_ARM_LEN,
              { x: -0.45, y: 1.0 },
              { minElbowY: 8, keepElbowSide: 'left' }
            );

        return {
          mood: 'deadpan',
          gesture: 'squat',
          holdingFan: !fanOnCounter,
          fanOnCounter,
          fanRotationDeg: lerp(14, 72, lowerT),
          rightArmTarget,
          leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
          handGesture: fanOnCounter ? 'idle' : 'hold',
          leftHandGesture: 'idle',
          headPitchOffset: lerp(0, 8, lowerT),
          eyeLookX: -0.45,
          eyeLookY: -0.65, // looking over the top edge of his low glasses
          blinkOverride: 0,
          freezePose: isPause,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S31: b26 start -> b26 pauseEnd | MS luc
  // Raises his RIGHT hand (screen-left) straight up like a student asking a question
  // (arm above tabletop via clip rule); eyes wide and shining.
  // --------------------------------------------------------------------------
  {
    id: 'S31',
    scene: 'scene4',
    start: { beat: 'ep01_b26', at: 'start' },
    end: { beat: 'ep01_b26', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'luc' },
    lighting: 'power_off',
    tvOff: true,
    fanSpinning: false,
    performances: {
      tuan: {
        mood: 'speechless',
        gesture: 'sit_low_stool',
        view: 'three_quarter_left',
        freezePose: true,
        showSweatDrop: false,
      },
      hung: {
        mood: 'speechless',
        gesture: 'lean_back_feet_up',
        view: 'three_quarter_right',
        seatDropOverride: HUNG_SEAT_DROP,
        freezePose: true,
        showSweatDrop: false,
      },
      chu_bay: {
        mood: 'deadpan',
        gesture: 'squat',
        holdingFan: false,
        fanOnCounter: true,
        rightArmTarget: CHU_BAY_RIGHT_ON_COUNTER,
        leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
        handGesture: 'idle',
        leftHandGesture: 'idle',
        headPitchOffset: 6,
        eyeLookX: -0.45,
        eyeLookY: -0.5,
        blinkOverride: 0,
        freezePose: false,
        showSweatDrop: false,
      },
      luc: (ctx) => {
        const t = ctx.shotTimeSec;
        const raiseT = clamp01(t / 0.35);
        const rightHandPos = evalHandArc(
          LUC_BASE_RIGHT_HAND,
          LUC_RAISE_HAND,
          raiseT,
          { x: -16, y: 0 }
        );
        const rightArmTarget = solveCollisionSafeArmIk(
          'right',
          rightHandPos,
          { x: -0.4, y: 1.0 },
          {
            shotId: 'S31',
            frame: ctx.frame,
            characterId: 'luc',
            view: 'front',
            proportions: LUC_PROPS,
            allowTorsoProximity: true,
            allowFaceTouch: true,
          },
          { minElbowY: -90, keepElbowSide: 'left' }
        ).target;

        return {
          mood: t < 0.2 ? 'speechless' : 'innocent awed',
          gesture: 'sit_low_stool',
          view: 'front',
          rightArmTarget,
          leftArmTarget: LUC_BASE_LEFT_IK,
          handGesture: 'open',
          leftHandGesture: 'idle',
          headPitchOffset: lerp(0, -4, raiseT),
          headTiltOffset: 0,
          squashYOffset: 0,
          eyeLookX: 0.25,
          eyeLookY: -0.25,
          blinkOverride: 0,
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S32: b27 start -> b27 pauseEnd | MCU chu_bay -> freeze
  // On "Ừ đúng": single slow nod (10 deg down and back, 0.5 s) with faint proud smile.
  // At b27 end: freezePose + SVG title card pops in (0.2 s scale 0.8 -> 1.0 overshoot).
  // --------------------------------------------------------------------------
  {
    id: 'S32',
    scene: 'scene4',
    start: { beat: 'ep01_b27', at: 'start' },
    end: { beat: 'ep01_b27', at: 'pauseEnd', offsetSec: -0.8 },
    framing: { preset: 'MCU', target: 'chu_bay' },
    lighting: 'power_off',
    tvOff: true,
    fanSpinning: false,
    performances: {
      luc: {
        mood: 'innocent awed',
        gesture: 'sit_low_stool',
        rightArmTarget: LUC_BASE_RIGHT_IK,
        leftArmTarget: LUC_BASE_LEFT_IK,
        handGesture: 'idle',
        leftHandGesture: 'idle',
        freezePose: true,
      },
      chu_bay: (ctx) => {
        const t = ctx.shotTimeSec;
        const isFrozen = t >= HUNG_END_PAUSE_B27_OFFSET;
        const nodPhase = clamp01(t / 0.5);
        const nodDeg = t < 0.5 ? 10 * Math.sin(nodPhase * Math.PI) : 0;
        return {
          mood: 'proud deadpan',
          gesture: 'squat',
          holdingFan: false,
          fanOnCounter: true,
          rightArmTarget: CHU_BAY_RIGHT_ON_COUNTER,
          leftArmTarget: CHU_BAY_LEFT_ON_COUNTER,
          handGesture: 'idle',
          leftHandGesture: 'idle',
          headPitchOffset: nodDeg,
          eyeLookX: -0.25,
          eyeLookY: 0.05,
          blinkOverride: 0,
          freezePose: isFrozen,
          showSweatDrop: false,
        };
      },
    },
    overlays: [
      (ctx) => {
        const popT = ctx.shotTimeSec - HUNG_END_PAUSE_B27_OFFSET;
        if (popT < 0) return null;

        // 0.2s scale 0.8 -> 1.0 with slight overshoot (peaks at 1.05 around u=0.72)
        const u = clamp01(popT / 0.2);
        const scale =
          u < 0.72
            ? lerp(0.8, 1.05, easeInOutCubic(u / 0.72))
            : lerp(1.05, 1.0, easeInOutCubic((u - 0.72) / 0.28));

        return React.createElement(
          'g',
          {
            key: 's32-title-card',
            transform: `translate(490, 440) scale(${scale}) rotate(-4)`,
          },
          React.createElement('rect', {
            x: -360,
            y: -66,
            width: 720,
            height: 132,
            rx: 14,
            fill: '#C0392B',
            stroke: '#1E1A18',
            strokeWidth: 7,
          }),
          React.createElement(
            'text',
            {
              x: 0,
              y: -10,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 36,
              fontWeight: 900,
              fill: '#FFFFFF',
              stroke: '#1E1A18',
              strokeWidth: 8,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            'CHÚ BẢY – VUA DANH HIỆU'
          ),
          React.createElement(
            'text',
            {
              x: 0,
              y: 36,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 26,
              fontWeight: 900,
              fill: '#FFFFFF',
              stroke: '#1E1A18',
              strokeWidth: 7,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            '(CÚP ĐIỆN)'
          )
        );
      },
    ],
  },
];
