import { khaiDefinition, ongSauDefinition } from '../../characters';
import { clamp01, createAtKeyword } from '../../shared/shots';
import { EPISODE } from './dialogue';
import {
  BOARD_LEFT_X,
  BOARD_TOP_Y,
  getActiveBoardRevealWorldPoint,
} from './props/CardboardBoard';
import {
  armEnvelope01,
  type Ep02CharPerf,
  type Ep02SceneShot,
  lerpArmTarget,
  resolveSeatedArmLayer,
  worldToTuanRightArmIk,
} from './scene1_2';

const kw = createAtKeyword(EPISODE.beats);

const beatStart = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.startSec ?? 0;
const beatEnd = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.endSec ?? 0;

// ---------------------------------------------------------------------------
// Keyframe timestamps for Scene 3 (S11–S14)
// ---------------------------------------------------------------------------
const B10_START = beatStart('ep02_b10'); // 30.4
const B10_AM_BON_1 = kw('ep02_b10', 'âm bốn', 0);
const B10_AM_BON_2 = kw('ep02_b10', 'âm bốn', 1);
const B10_AM_MOT = kw('ep02_b10', 'âm một');
const B10_CU_DA_NAY = kw('ep02_b10', 'Cứ đà này');
const B10_CU_DA_NAY_OFF = Number((B10_CU_DA_NAY - B10_START).toFixed(3));
const B10_VO_DICH = kw('ep02_b10', 'vô địch');

const B11_START = beatStart('ep02_b11'); // 39.267
const B11_END = beatEnd('ep02_b11'); // 42.3
const B11_KE_TOAN = kw('ep02_b11', 'kế toán');
const B11_CO_LY = kw('ep02_b11', 'có lý');

const B12_START = beatStart('ep02_b12'); // 42.7
const B12_THUA = kw('ep02_b12', 'thua là thua');
const B12_GI_SAT = kw('ep02_b12', 'gì sất');
const CANE_TAP_HIT_SEC = B12_THUA + 0.26;

function pulse01(t: number, startSec: number, durSec: number): number {
  if (t < startSec || t > startSec + durSec) return 0;
  return Math.sin(((t - startSec) / durSec) * Math.PI);
}

const TUAN_BASE_IDLE: Ep02CharPerf = {
  view: 'three_quarter_left',
  gesture: 'idle',
  xOffset: 0,
  scarfSway: 0,
  bodyLeanOffset: 0,
  headPitchOffset: 0,
  headTiltOffset: 0,
  squashYOffset: 0,
  eyeLookX: 0,
  phoneInLeftHand: false,
  phoneSide: 'hidden',
  holdingMarker: true,
  markerOnTable: false,
};

const KHAI_BRIEFCASE_LEFT_ARM = {
  x: 18,
  y: 96,
  elbowBend: 1,
  elbowPoint: { x: 30, y: 50 },
} as const;

const KHAI_GLASSES_ARMS = resolveSeatedArmLayer(
  khaiDefinition,
  'three_quarter_left',
  'push_glasses_up',
  'right'
);

const ONG_SAU_RADIO_ARMS = resolveSeatedArmLayer(
  ongSauDefinition,
  'three_quarter_right',
  'radio_to_ear',
  'right'
);

const ONG_SAU_CANE_ARMS = resolveSeatedArmLayer(
  ongSauDefinition,
  'three_quarter_right',
  'cane_tap',
  'left'
);

/**
 * Scene 3 (Shots S11–S14) for Episode 2 ("Tiến bộ").
 */
export const EP02_SCENE3_SHOTS: readonly Ep02SceneShot[] = [
  // S11 | b10 (start -> "âm một") | INSERT: full-frame board + Tuấn's CHAR-RIGHT hand/marker tracking each reveal
  {
    id: 'S11',
    scene: 'ep02_s3',
    start: { beat: 'ep02_b10', at: 'start' },
    end: { beat: 'ep02_b10', at: 'start', offsetSec: B10_CU_DA_NAY_OFF },
    framing: { preset: 'INSERT', render: () => null },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b10',
          at: 'start',
          offsetSec: Math.max(0, B10_AM_BON_1 - B10_START),
        },
      },
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b10',
          at: 'start',
          offsetSec: Math.max(0, B10_AM_BON_2 - B10_START),
        },
      },
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b10',
          at: 'start',
          offsetSec: Math.max(0, B10_AM_MOT - B10_START),
        },
      },
    ],
    ep02Perfs: {
      tuan: {
        ...TUAN_BASE_IDLE,
        mood: 'visionary',
      },
    },
  },

  // S12 | b10 ("Cứ đà này" -> end) | MCU tuan, slow push-in; dashed line + arrowhead, then fist_pump_up on "vô địch"
  {
    id: 'S12',
    scene: 'ep02_s3',
    start: { beat: 'ep02_b10', at: 'start', offsetSec: B10_CU_DA_NAY_OFF },
    end: { beat: 'ep02_b10', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    camera: (ctx) => ({
      zoom: 1.72 + 0.16 * ctx.shotProgress,
      x: -62,
      y: 95,
    }),
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'whoosh_rise',
        at: {
          beat: 'ep02_b10',
          at: 'start',
          offsetSec: B10_CU_DA_NAY_OFF,
        },
      },
      {
        id: 'ding',
        at: {
          beat: 'ep02_b10',
          at: 'start',
          offsetSec: Math.max(0, B10_VO_DICH - B10_START),
        },
      },
    ],
    ep02Perfs: {
      tuan: (ctx) => {
        const t = ctx.timeSec;
        const reveal = getActiveBoardRevealWorldPoint(t);
        const isFist = t >= B10_VO_DICH;
        const fistBlend = isFist ? clamp01((t - B10_VO_DICH) / 0.2) : 0;

        // Smooth 0.2s straighten up from -16 deg lean when "vô địch" hits
        const bodyLeanOffset = isFist ? -16 * (1 - fistBlend) : -16;

        // While drawing dashed line (or pausing right at arrowhead before "vô địch")
        const drawX = reveal.active ? reveal.x : BOARD_LEFT_X + 134;
        const drawY = reveal.active ? reveal.y : BOARD_TOP_Y + 132;
        const rightArmTarget = isFist
          ? undefined
          : worldToTuanRightArmIk(drawX, drawY, bodyLeanOffset);

        // Scarf ends flick up/back on "vô địch" then settle
        const scarfElapsed = t - B10_VO_DICH;
        const scarfSway =
          scarfElapsed >= 0 && scarfElapsed < 0.65
            ? Math.sin(clamp01(scarfElapsed / 0.15) * Math.PI * 0.5) *
              (1 - clamp01((scarfElapsed - 0.15) / 0.5))
            : 0;

        return {
          ...TUAN_BASE_IDLE,
          mood: 'visionary',
          eyeLookX: isFist ? 0 : -0.65,
          headTiltOffset: isFist ? -4 * (1 - fistBlend) : -4,
          bodyLeanOffset,
          gesture: isFist ? 'fist_pump_up' : 'idle',
          poseSide: isFist ? 'left' : undefined,
          rightArmTarget,
          handGesture: isFist ? 'fist' : 'hold',
          scarfSway,
        };
      },
    },
  },

  // S13 | b11 | MS khai — 2 nods, push_glasses_up (CHAR-RIGHT) keeping briefcase, jewelryGlint on "có lý"
  {
    id: 'S13',
    scene: 'ep02_s3',
    start: { beat: 'ep02_b11', at: 'start' },
    end: { beat: 'ep02_b11', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'khai' },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'bling',
        at: {
          beat: 'ep02_b11',
          at: 'start',
          offsetSec: Math.max(0, B11_CO_LY - B11_START),
        },
      },
    ],
    ep02Perfs: {
      tuan: {
        ...TUAN_BASE_IDLE,
      },
      khai: (ctx) => {
        const t = ctx.timeSec;
        const nod1 = pulse01(t, B11_START + 0.12, 0.52) * 10;
        const nod2 = pulse01(t, B11_START + 0.72, 0.52) * 10;
        const pushBlend = armEnvelope01(
          t,
          B11_KE_TOAN,
          B11_KE_TOAN + 0.85,
          0.2
        );
        const glintDur = 8 / 30;
        const jewelryGlint =
          t >= B11_CO_LY && t <= B11_CO_LY + glintDur
            ? Math.sin(((t - B11_CO_LY) / glintDur) * Math.PI)
            : 0;

        return {
          view: 'three_quarter_left',
          gesture: 'sit_low_stool',
          leftArmTarget: KHAI_BRIEFCASE_LEFT_ARM,
          rightArmTarget: lerpArmTarget(
            KHAI_GLASSES_ARMS.idlePose.rightArmTarget,
            KHAI_GLASSES_ARMS.actionPose.rightArmTarget,
            pushBlend
          ),
          handGesture:
            pushBlend > 0.25 ? KHAI_GLASSES_ARMS.actionPose.rightHand : undefined,
          mood: t <= B11_END ? 'businesslike approving' : 'smug neutral',
          headPitchOffset: nod1 + nod2,
          jewelryGlint,
        };
      },
    },
  },

  // S14 | b12 | MS ong_sau — radio_to_ear (CHAR-RIGHT), then radio returns to thighs & cane_tap (CHAR-LEFT) on "thua là thua"
  {
    id: 'S14',
    scene: 'ep02_s3',
    start: { beat: 'ep02_b12', at: 'start' },
    end: { beat: 'ep02_b12', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'ong_sau' },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'radio_static',
        at: { beat: 'ep02_b12', at: 'start', offsetSec: 0.05 },
      },
      {
        id: 'cane_tap',
        at: {
          beat: 'ep02_b12',
          at: 'start',
          offsetSec: Math.max(0, CANE_TAP_HIT_SEC - B12_START),
        },
      },
    ],
    ep02Perfs: {
      // Off-screen: Tuấn places marker on table next to SeedPlate for Scenes 4–5
      tuan: {
        ...TUAN_BASE_IDLE,
        holdingMarker: false,
        markerOnTable: true,
      },
      ong_sau: (ctx) => {
        const t = ctx.timeSec;
        const radioActive = t < B12_THUA;
        const isGiSat = t >= B12_GI_SAT;

        // 2 small head shakes on "gì sất"
        const shakeElapsed = t - B12_GI_SAT;
        const headTiltOffset =
          shakeElapsed >= 0 && shakeElapsed <= 0.42
            ? Math.sin((shakeElapsed / 0.42) * Math.PI * 4) * 5
            : 0;

        // CHAR-RIGHT arm: radio_to_ear blended ~0.2s in at S14 start and ~0.2s out ending on "thua là thua"
        const radioBlend = armEnvelope01(t, B12_START, B12_THUA, 0.2);
        const rightArmTarget = lerpArmTarget(
          ONG_SAU_RADIO_ARMS.idlePose.rightArmTarget,
          ONG_SAU_RADIO_ARMS.actionPose.rightArmTarget,
          radioBlend
        );

        // CHAR-LEFT arm: cane_tap layered onto sit_low_stool — lift ~16 px then tap down at CANE_TAP_HIT_SEC, blend back ~0.2s
        const caneBlend = armEnvelope01(
          t,
          B12_THUA,
          CANE_TAP_HIT_SEC + 0.3,
          0.2
        );
        const caneBase = lerpArmTarget(
          ONG_SAU_CANE_ARMS.idlePose.leftArmTarget,
          ONG_SAU_CANE_ARMS.actionPose.leftArmTarget,
          caneBlend
        );
        let leftArmTarget = caneBase;
        if (caneBase && t >= B12_THUA && t <= CANE_TAP_HIT_SEC + 0.1) {
          let liftDy = 0;
          if (t < CANE_TAP_HIT_SEC - 0.1) {
            liftDy = -16 * clamp01((t - B12_THUA) / 0.16);
          } else if (t <= CANE_TAP_HIT_SEC) {
            liftDy = -16 * (1 - clamp01((t - (CANE_TAP_HIT_SEC - 0.1)) / 0.1));
          }
          leftArmTarget = {
            ...caneBase,
            y: caneBase.y + liftDy,
            elbowPoint: caneBase.elbowPoint
              ? {
                  x: caneBase.elbowPoint.x,
                  y: caneBase.elbowPoint.y + liftDy * 0.5,
                }
              : undefined,
          };
        }

        return {
          gesture: 'sit_low_stool',
          radioInHand: radioActive,
          rightArmTarget,
          leftArmTarget,
          handGesture:
            radioActive && radioBlend > 0.2
              ? ONG_SAU_RADIO_ARMS.actionPose.rightHand
              : undefined,
          leftHandGesture:
            caneBlend > 0.2 ? ONG_SAU_CANE_ARMS.actionPose.leftHand : undefined,
          mood: radioActive
            ? 'listening'
            : isGiSat
              ? 'disapproving'
              : 'grumpy old man',
          headTiltOffset,
        };
      },
    },
  },
];
