import React from 'react';
import { staticFile } from 'remotion';
import { hungDefinition } from '../../characters/hung';
import {
  clamp01,
  easeInOutCubic,
  solveCollisionSafeArmIk,
  type ArmTarget,
  type Shot,
  type Vec2,
} from '../../shared/shots';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { HEIGHT, WIDTH } from '../../series.config';
import { EP01_END_CARD_DURATION_SEC } from './script';

const HUNG_PROPS = hungDefinition.baseAppearance.proportions;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

// ============================================================================
// Direction-locked hand targets for Tag (`hung` in `front` view):
// - RIGHT arm = screen-left (-x): holds phone at right ear.
// - LEFT arm = screen-right (+x): cupped beside mouth for secretive whisper.
// ============================================================================

const HUNG_TAG_RIGHT_EAR_HAND: Vec2 = { x: -16, y: -50 };
const HUNG_TAG_RIGHT_EAR_LOWERED: Vec2 = { x: -22, y: -34 };
const HUNG_TAG_LEFT_WHISPER_HAND: Vec2 = { x: 2, y: -28 };
const HUNG_TAG_LEFT_LAP_HAND: Vec2 = { x: -10, y: 74 };

function solveHungTagArmIk(
  shotId: string,
  frame: number,
  side: 'left' | 'right',
  handPos: Vec2,
  otherArmTarget?: ArmTarget
): ArmTarget {
  return solveCollisionSafeArmIk(
    side,
    handPos,
    { x: side === 'left' ? 0.2 : -0.25, y: 1.0 },
    {
      shotId,
      frame,
      characterId: 'hung',
      view: 'front',
      proportions: HUNG_PROPS,
      allowTorsoProximity: true,
      allowFaceTouch: true,
      otherArmTarget,
    },
    { minElbowY: 16, keepElbowSide: side === 'left' ? 'right' : 'left' }
  ).target;
}

/**
 * Episode 1 — Tag ("Alo… mua trọng tài C1 có trả góp không ạ?", shots S33–S36).
 * Covers `ep01_b27 pauseEnd` (113.04s) through `EP01_TOTAL_DURATION_SEC` (123.34s).
 */
export const EP01_TAG_SHOTS: readonly Shot[] = [
  // --------------------------------------------------------------------------
  // S33: b27 pauseEnd -> b28 start (0.8 s) | Transition
  // Fade to black (0.3 s), hold black (0.2 s), fade in (0.3 s) to night set.
  // Ambience crossfade `street_ambience` -> `night_insects` runs in AudioCues.
  // --------------------------------------------------------------------------
  {
    id: 'S33',
    scene: 'tag',
    start: { beat: 'ep01_b27', at: 'pauseEnd', offsetSec: -0.8 },
    end: { beat: 'ep01_b28', at: 'start' },
    framing: { preset: 'WS' },
    lighting: (ctx) => (ctx.shotTimeSec >= 0.4 ? 'night' : 'power_off'),
    tvOff: true,
    fanSpinning: false,
    performances: {
      hung: (ctx) => {
        const rightArmTarget = solveHungTagArmIk(
          'S33',
          ctx.frame,
          'right',
          HUNG_TAG_RIGHT_EAR_HAND
        );
        const leftArmTarget = solveHungTagArmIk(
          'S33',
          ctx.frame,
          'left',
          HUNG_TAG_LEFT_WHISPER_HAND,
          rightArmTarget
        );
        return {
          mood: 'secretive whisper',
          gesture: 'sit_low_stool',
          view: 'front',
          seatDropOverride: undefined,
          holdingSeeds: false,
          notebookState: 'pocket',
          phoneSide: 'side',
          phoneRotationDeg: -10,
          phoneGlow: true,
          squashYOffset: 0.025,
          headPitchOffset: 5,
          rightArmTarget,
          leftArmTarget,
          handGesture: 'hold',
          rightHandGripMode: 'grip_palm_open',
          leftHandGesture: 'hold',
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
    overlays: [
      (ctx) => {
        const t = ctx.shotTimeSec;
        let blackOpacity = 0;
        if (t < 0.3) {
          blackOpacity = easeInOutCubic(t / 0.3);
        } else if (t < 0.5) {
          blackOpacity = 1;
        } else {
          blackOpacity = 1 - easeInOutCubic((t - 0.5) / 0.3);
        }
        return React.createElement('rect', {
          key: 's33-fade-black',
          x: 0,
          y: 0,
          width: WIDTH,
          height: HEIGHT,
          fill: '#000000',
          opacity: blackOpacity,
        });
      },
    ],
  },

  // --------------------------------------------------------------------------
  // S34: b28 start -> b28 pauseEnd | CU hung (front view)
  // Phone at RIGHT ear (screen-left); LEFT hand cupped beside mouth (screen-right);
  // eyes glance left & right suspiciously; shoulders hunched; #CFE8FF phone glow.
  // --------------------------------------------------------------------------
  {
    id: 'S34',
    scene: 'tag',
    start: { beat: 'ep01_b28', at: 'start' },
    end: { beat: 'ep01_b28', at: 'pauseEnd' },
    framing: { preset: 'CU', target: 'hung' },
    lighting: 'night',
    tvOff: true,
    fanSpinning: false,
    performances: {
      hung: (ctx) => {
        const rightArmTarget = solveHungTagArmIk(
          'S34',
          ctx.frame,
          'right',
          HUNG_TAG_RIGHT_EAR_HAND
        );
        const leftArmTarget = solveHungTagArmIk(
          'S34',
          ctx.frame,
          'left',
          HUNG_TAG_LEFT_WHISPER_HAND,
          rightArmTarget
        );
        // Brief single glance left then right during the line
        const u = clamp01(ctx.shotTimeSec / Math.max(0.5, ctx.shotDurationSec));
        let eyeLookX = 0;
        if (u < 0.35) {
          eyeLookX = lerp(0, -0.65, easeInOutCubic(u / 0.35));
        } else if (u < 0.72) {
          eyeLookX = lerp(-0.65, 0.65, easeInOutCubic((u - 0.35) / 0.37));
        } else {
          eyeLookX = lerp(0.65, 0, easeInOutCubic((u - 0.72) / 0.28));
        }

        return {
          mood: 'secretive whisper',
          gesture: 'sit_low_stool',
          view: 'front',
          seatDropOverride: undefined,
          holdingSeeds: false,
          notebookState: 'pocket',
          phoneSide: 'side',
          phoneRotationDeg: -10,
          phoneGlow: true,
          squashYOffset: 0.025,
          headPitchOffset: 5,
          headTiltOffset: 0,
          eyeLookX,
          eyeLookY: 0,
          rightArmTarget,
          leftArmTarget,
          handGesture: 'hold',
          rightHandGripMode: 'grip_palm_open',
          leftHandGesture: 'hold',
          freezePose: false,
          showSweatDrop: false,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S35: b29 start -> b29 pauseEnd | CU hung (front view)
  // Listens (mouth closed, no lip-sync; `tong_dai` speaks off-screen).
  // At `atKeyword(b29, "không có cúp")` switches to `speechless` (dot eyes)
  // and phone slowly lowers from his ear by ~10 deg over the pause.
  // --------------------------------------------------------------------------
  {
    id: 'S35',
    scene: 'tag',
    start: { beat: 'ep01_b29', at: 'start' },
    end: { beat: 'ep01_b29', at: 'pauseEnd' },
    framing: { preset: 'CU', target: 'hung' },
    lighting: 'night',
    tvOff: true,
    fanSpinning: false,
    performances: {
      hung: (ctx) => {
        const speechlessAt = ctx.atKeyword('ep01_b29', 'không có cúp');
        const isSpeechless = ctx.timeSec >= speechlessAt;
        const lowerU = isSpeechless
          ? easeInOutCubic((ctx.timeSec - speechlessAt) / 0.8)
          : 0;

        const rightHandPos: Vec2 = {
          x: lerp(HUNG_TAG_RIGHT_EAR_HAND.x, HUNG_TAG_RIGHT_EAR_LOWERED.x, lowerU),
          y: lerp(HUNG_TAG_RIGHT_EAR_HAND.y, HUNG_TAG_RIGHT_EAR_LOWERED.y, lowerU),
        };
        const rightArmTarget = solveHungTagArmIk(
          'S35',
          ctx.frame,
          'right',
          rightHandPos
        );
        // Left hand lowers to his lap at the start of S35 (0.0 -> 0.35 s)
        const lapT = easeInOutCubic(ctx.shotTimeSec / 0.35);
        const leftHandPos: Vec2 = {
          x: lerp(HUNG_TAG_LEFT_WHISPER_HAND.x, HUNG_TAG_LEFT_LAP_HAND.x, lapT),
          y: lerp(HUNG_TAG_LEFT_WHISPER_HAND.y, HUNG_TAG_LEFT_LAP_HAND.y, lapT),
        };
        const leftArmTarget = solveHungTagArmIk(
          'S35',
          ctx.frame,
          'left',
          leftHandPos,
          rightArmTarget
        );

        return {
          mood: isSpeechless ? 'speechless' : 'secretive whisper',
          gesture: 'sit_low_stool',
          view: 'front',
          seatDropOverride: undefined,
          holdingSeeds: false,
          notebookState: 'pocket',
          phoneSide: 'side',
          phoneRotationDeg: lerp(-10, -20, lowerU),
          phoneGlow: true,
          squashYOffset: isSpeechless ? 0 : 0.025,
          headPitchOffset: isSpeechless ? 2 : 5,
          headTiltOffset: 0,
          eyeLookX: isSpeechless ? 0 : -0.35,
          eyeLookY: 0,
          rightArmTarget,
          leftArmTarget,
          handGesture: 'hold',
          rightHandGripMode: 'grip_palm_open',
          leftHandGesture: ctx.shotTimeSec < 0.25 ? 'hold' : 'idle',
          freezePose: isSpeechless,
          showSweatDrop: isSpeechless,
        };
      },
    },
  },

  // --------------------------------------------------------------------------
  // S36: b29 pauseEnd -> end (1.5 s) | Full black end card
  // "Phim hư cấu, mang tính giải trí." white @ 60% opacity, ~32 px,
  // slightly above bottom 20% safe zone; fade in 0.2 s.
  // --------------------------------------------------------------------------
  {
    id: 'S36',
    scene: 'tag',
    start: { beat: 'ep01_b29', at: 'pauseEnd' },
    end: {
      beat: 'ep01_b29',
      at: 'pauseEnd',
      offsetSec: EP01_END_CARD_DURATION_SEC,
    },
    framing: { preset: 'WS' },
    lighting: 'night',
    tvOff: true,
    fanSpinning: false,
    overlays: [
      (ctx) => {
        const fadeIn = clamp01(ctx.shotTimeSec / 0.2);
        const textOpacity = 0.6 * fadeIn;
        const logoSize = 340;
        return React.createElement(
          'g',
          { key: 's36-end-card' },
          React.createElement('rect', {
            x: 0,
            y: 0,
            width: WIDTH,
            height: HEIGHT,
            fill: '#000000',
          }),
          React.createElement('image', {
            href: staticFile('quan-tra-da/logo.png'),
            x: (WIDTH - logoSize) * 0.5,
            y: (HEIGHT - logoSize) * 0.5,
            width: logoSize,
            height: logoSize,
            opacity: fadeIn,
          }),
          React.createElement(
            'text',
            {
              x: WIDTH * 0.5,
              y: 1460,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 32,
              fontWeight: 500,
              fill: '#FFFFFF',
              opacity: textOpacity,
            },
            'Phim hư cấu, mang tính giải trí.'
          )
        );
      },
    ],
  },
];
