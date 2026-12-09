import React from 'react';
import { resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  chuBayDefinition,
  lucDefinition,
  tuanLegacyDefinition as tuanDefinition,
} from '../../characters';
import {
  clamp01,
  createAtKeyword,
  easeInOutCubic,
} from '../../shared/shots';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { EP02_END_CARD_DURATION_SEC, EPISODE } from './dialogue';
import {
  armEnvelope01,
  type Ep02CharPerf,
  type Ep02SceneShot,
  lerpArmTarget,
  resolveSeatedArmLayer,
} from './scene1_2';

const kw = createAtKeyword(EPISODE.beats);

const beatStart = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.startSec ?? 0;
const beatEnd = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.endSec ?? 0;

// ---------------------------------------------------------------------------
// Keyframe timestamps for Scene 4 + Scene 5 + Ending (S15–S27)
// ---------------------------------------------------------------------------
const B13_START = beatStart('ep02_b13'); // 48.333

const B14_START = beatStart('ep02_b14'); // 50.8
const B14_PHUT_BA_MUOI = kw('ep02_b14', 'phút ba mươi');

const B16_U_DUNG = kw('ep02_b16', 'ừ đúng');
const B16_END = beatEnd('ep02_b16'); // 58.833

const B17_START = beatStart('ep02_b17'); // 59.633
const B17_MAY_NO = kw('ep02_b17', 'mày nợ');
const B17_MAY_NO_OFF = Number((B17_MAY_NO - B17_START).toFixed(3));
const B17_BON_MUOI_1 = kw('ep02_b17', 'bốn mươi nghìn', 0);
const B17_BON_MUOI_2 = kw('ep02_b17', 'bốn mươi nghìn', 1);
const B17_HAI_MOT = kw('ep02_b17', 'hai mươi mốt nghìn');
const B17_TIEN_BO = kw('ep02_b17', 'Tiến bộ đấy');
const B17_TIEN_BO_OFF = Number((B17_TIEN_BO - B17_START).toFixed(3));
const B17_VAN_LA_NO = kw('ep02_b17', 'vẫn là nợ');
const B17_END = beatEnd('ep02_b17'); // 68.367

const B18_START = beatStart('ep02_b18'); // 69.167
const B18_MU_THANG = kw('ep02_b18', 'MU thắng');
const B18_TRA_HET = kw('ep02_b18', 'trả hết');
const B18_END = beatEnd('ep02_b18'); // 72.267

const B19_START = beatStart('ep02_b19'); // 72.567
const B19_END = beatEnd('ep02_b19'); // 74.367

const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

/**
 * Computes a 2-bone polar-arc arm target around the shoulder so rotating 180 deg
 * between `point_up` and `idle` preserves exact upper-arm & forearm lengths.
 */
function arcArmTarget(
  armLength: number,
  shoulderDegFromDown: number,
  elbowFlexDeg: number,
  elbowBend: number
) {
  const l1 = armLength * 0.48;
  const l2 = armLength * 0.52;
  const t1 = (shoulderDegFromDown * Math.PI) / 180;
  const t2 = ((shoulderDegFromDown + elbowFlexDeg) * Math.PI) / 180;
  const ex = Math.sin(t1) * l1;
  const ey = Math.cos(t1) * l1;
  return {
    x: ex + Math.sin(t2) * l2,
    y: ey + Math.cos(t2) * l2,
    elbowBend,
    elbowPoint: { x: ex, y: ey },
  };
}

function pulse01(t: number, startSec: number, durSec: number): number {
  if (t < startSec || t > startSec + durSec) return 0;
  return Math.sin(((t - startSec) / durSec) * Math.PI);
}

// ---------------------------------------------------------------------------
// Pre-resolved arm layers (keeping seated/squatting base poses intact)
// ---------------------------------------------------------------------------
const LUC_SHOW_OFF_ARMS = resolveSeatedArmLayer(
  lucDefinition,
  'front',
  'show_off_shirt'
);
const LUC_SIT_IDLE_RIGHT_ARM = LUC_SHOW_OFF_ARMS.idlePose.rightArmTarget;

const TUAN_VIEW = resolveViewParameters('three_quarter_left');
const TUAN_IDLE_POSE = resolvePoseForView(
  'idle',
  TUAN_VIEW.turnX,
  tuanDefinition.baseAppearance.proportions,
  TUAN_VIEW.isBack,
  tuanDefinition.baseAppearance.accessories
);
const TUAN_CHEST_POSE = resolvePoseForView(
  'hand_on_chest',
  TUAN_VIEW.turnX,
  tuanDefinition.baseAppearance.proportions,
  TUAN_VIEW.isBack,
  tuanDefinition.baseAppearance.accessories,
  { side: 'left' }
);
const TUAN_POINT_UP_POSE = resolvePoseForView(
  'point_up',
  TUAN_VIEW.turnX,
  tuanDefinition.baseAppearance.proportions,
  TUAN_VIEW.isBack,
  tuanDefinition.baseAppearance.accessories,
  { side: 'right' }
);

const CHU_BAY_VIEW = resolveViewParameters('front');
const CHU_BAY_SQUAT_POSE = resolvePoseForView(
  'squat',
  CHU_BAY_VIEW.turnX,
  chuBayDefinition.baseAppearance.proportions,
  CHU_BAY_VIEW.isBack,
  chuBayDefinition.baseAppearance.accessories
);

const TUAN_BASE_IDLE: Ep02CharPerf = {
  view: 'three_quarter_left',
  gesture: 'idle',
  xOffset: 0,
  scarfSway: 0,
  scarfBehindShoulders: false,
  bodyLeanOffset: 0,
  headPitchOffset: 0,
  headTiltOffset: 0,
  squashYOffset: 0,
  eyeLookX: 0,
  eyeLookY: 0,
  phoneInLeftHand: false,
  phoneSide: 'hidden',
  holdingMarker: false,
  markerOnTable: true,
  devilDistort: 0,
  leftArmTarget: undefined,
  rightArmTarget: undefined,
  handGesture: undefined,
  leftHandGesture: undefined,
};

/** Exports S21 red pen marks (underline #1, underline #2, circle "21.000đ") for `Ep02.tsx`. */
export function getS21RedMarks(timeSec: number) {
  return [
    {
      type: 'underline' as const,
      lineIndex: 0,
      progress: clamp01((timeSec - B17_BON_MUOI_1) / 0.4),
    },
    {
      type: 'underline' as const,
      lineIndex: 1,
      progress: clamp01((timeSec - B17_BON_MUOI_2) / 0.4),
    },
    {
      type: 'circle' as const,
      lineIndex: 2,
      progress: clamp01((timeSec - B17_HAI_MOT) / 0.4),
    },
  ];
}

/**
 * Scene 4 + Scene 5 + Ending (Shots S15–S27) for Episode 2 ("Tiến bộ").
 */
export const EP02_SCENE4_5_SHOTS: readonly Ep02SceneShot[] = [
  // S15 | b13 | MCU tuan, quick whip-pan into shot (~6 frames motion blur), CHAR-RIGHT points at Lực
  {
    id: 'S15',
    scene: 'ep02_s4',
    start: { beat: 'ep02_b13', at: 'start' },
    end: { beat: 'ep02_b13', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    camera: (ctx) => {
      const whip = 1 - clamp01(ctx.shotFrame / 6);
      return {
        zoom: 1.8,
        x: -25 + whip * 220,
        y: 85,
      };
    },
    motionBlurX: (ctx) => (1 - clamp01(ctx.shotFrame / 6)) * 18,
    lighting: 'day',
    fanSpinning: true,
    cues: [{ id: 'swoosh', at: { beat: 'ep02_b13', at: 'start' } }],
    ep02Perfs: {
      ong_sau: {
        gesture: 'sit_low_stool',
        radioInHand: false,
        leftArmTarget: undefined,
        rightArmTarget: undefined,
        handGesture: undefined,
        leftHandGesture: undefined,
        headTiltOffset: 0,
        mood: 'disapproving',
      },
      khai: {
        gesture: 'sit_low_stool',
        rightArmTarget: undefined,
        handGesture: undefined,
        headPitchOffset: 0,
        jewelryGlint: 0,
        mood: 'smug neutral',
      },
      tuan: (ctx) => {
        const blend = clamp01(ctx.shotTimeSec / 0.16);
        const pointTarget = {
          x: -92,
          y: 10,
          elbowBend: -0.22,
          elbowPoint: { x: -34, y: 34 },
        };
        return {
          ...TUAN_BASE_IDLE,
          mood: 'accusing',
          eyeLookX: -0.82,
          headTiltOffset: -6,
          rightArmTarget: lerpArmTarget(
            TUAN_IDLE_POSE.rightArmTarget,
            pointTarget,
            blend
          ),
          handGesture: blend > 0.2 ? 'point' : undefined,
        };
      },
    },
  },

  // S16 | b14 | MS luc — sleepy honest, nod on "Ừ đúng", CHAR-RIGHT hooks & pulls middle collar ~6 px on "phút ba mươi"
  {
    id: 'S16',
    scene: 'ep02_s4',
    start: { beat: 'ep02_b14', at: 'start' },
    end: { beat: 'ep02_b14', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'luc' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: { ...TUAN_BASE_IDLE },
      luc: (ctx) => {
        const t = ctx.timeSec;
        const nod = pulse01(t, B14_START + 0.05, 0.42) * 10;
        const pullBlend = armEnvelope01(
          t,
          B14_PHUT_BA_MUOI,
          B14_PHUT_BA_MUOI + 0.8,
          0.16
        );
        const hookTarget = {
          x: 4,
          y: 16,
          elbowBend: -0.78,
          elbowPoint: { x: -46, y: 46 },
        };
        return {
          gesture: 'sit_low_stool',
          mood: 'sleepy honest',
          headPitchOffset: nod,
          collarPullPx: 6 * pullBlend,
          rightArmTarget: lerpArmTarget(
            LUC_SIT_IDLE_RIGHT_ARM,
            hookTarget,
            pullBlend
          ),
          handGesture: pullBlend > 0.2 ? 'point' : undefined,
        };
      },
    },
  },

  // S17 | b15 | CU tuan — suspicious, narrowed eyes, head tilt ~10°, slight lean toward SCREEN-LEFT
  {
    id: 'S17',
    scene: 'ep02_s4',
    start: { beat: 'ep02_b15', at: 'start' },
    end: { beat: 'ep02_b15', at: 'pauseEnd' },
    framing: { preset: 'CU', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      luc: {
        gesture: 'sit_low_stool',
        collarPullPx: 0,
        rightArmTarget: undefined,
        handGesture: undefined,
        headPitchOffset: 0,
      },
      tuan: {
        ...TUAN_BASE_IDLE,
        mood: 'suspicious',
        eyeLookX: -0.75,
        headTiltOffset: -10,
        bodyLeanOffset: -7,
      },
    },
  },

  // S18 | b16 | MS luc — hesitates, then show_off_shirt (arm-only on sit_low_stool, raised above tabletop)
  {
    id: 'S18',
    scene: 'ep02_s4',
    start: { beat: 'ep02_b16', at: 'start' },
    end: { beat: 'ep02_b16', at: 'end' },
    framing: { preset: 'MS', target: 'luc' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: { ...TUAN_BASE_IDLE },
      luc: (ctx) => {
        const t = ctx.timeSec;
        const isProud = t >= B16_U_DUNG;
        const pullBlend = isProud ? clamp01((t - B16_U_DUNG) / 0.2) : 0;

        // Raised grip point (~torsoHeight * 0.56 = 77) pulling outward so hands stay visible above tabletop
        const leftPullTarget = {
          x: 42,
          y: 74,
          elbowBend: -0.45,
          elbowPoint: { x: 46, y: 42 },
        };
        const rightPullTarget = {
          x: -42,
          y: 74,
          elbowBend: 0.45,
          elbowPoint: { x: -46, y: 42 },
        };

        return {
          gesture: 'sit_low_stool',
          mood: isProud ? 'innocent proud' : 'sleepy honest',
          blushIntensity: isProud ? 0.55 * pullBlend : 0,
          eyeLookX: isProud ? 0 : 0.72,
          eyeLookY: isProud ? 0 : -0.55,
          leftArmTarget: lerpArmTarget(
            LUC_SHOW_OFF_ARMS.idlePose.leftArmTarget,
            leftPullTarget,
            pullBlend
          ),
          rightArmTarget: lerpArmTarget(
            LUC_SHOW_OFF_ARMS.idlePose.rightArmTarget,
            rightPullTarget,
            pullBlend
          ),
          leftHandGesture: pullBlend > 0.2 ? 'hold' : undefined,
          handGesture: pullBlend > 0.2 ? 'hold' : undefined,
        };
      },
    },
  },

  // S19 | pause(b16) 0.8s | WS master — all heads turn to Tuấn; Tuấn speechless; Chú Bảy lays fan down
  {
    id: 'S19',
    scene: 'ep02_s4',
    start: { beat: 'ep02_b16', at: 'end' },
    end: { beat: 'ep02_b16', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      hung: (ctx) => ({
        mood: 'mocking',
        eyeLookX: 0.85 * clamp01(ctx.shotTimeSec / 0.2),
        headTiltOffset: 4 * clamp01(ctx.shotTimeSec / 0.2),
      }),
      minh: (ctx) => ({
        gesture: 'sit_low_stool',
        leftArmTarget: undefined,
        rightArmTarget: undefined,
        handGesture: undefined,
        leftHandGesture: undefined,
        scarfModeOverride: 'neck',
        blushIntensity: 0,
        bodyLeanOffset: 0,
        mood: 'amused',
        eyeLookX: 0.85 * clamp01(ctx.shotTimeSec / 0.2),
      }),
      khai: (ctx) => ({
        mood: 'smug neutral',
        eyeLookX: -0.85 * clamp01(ctx.shotTimeSec / 0.2),
      }),
      ong_sau: (ctx) => ({
        mood: 'disapproving',
        eyeLookX: 0.85 * clamp01(ctx.shotTimeSec / 0.2),
      }),
      luc: (ctx) => ({
        gesture: 'sit_low_stool',
        mood: 'innocent proud',
        blushIntensity: 0.55,
        eyeLookX: 0.75 * clamp01(ctx.shotTimeSec / 0.2),
        eyeLookY: 0,
        leftArmTarget: undefined,
        rightArmTarget: undefined,
        leftHandGesture: undefined,
        handGesture: undefined,
      }),
      tuan: {
        ...TUAN_BASE_IDLE,
        mood: 'speechless',
      },
      chu_bay: (ctx) => {
        const layBlend = clamp01(ctx.shotTimeSec / 0.25);
        const layDownTarget = {
          x: -18,
          y: 38,
          elbowBend: -0.45,
          elbowPoint: { x: -34, y: 26 },
        };
        return {
          gesture: 'squat',
          fanInHand: layBlend < 0.75,
          fanAngleDeg: 14 * (1 - layBlend),
          rightArmTarget:
            layBlend < 1
              ? lerpArmTarget(
                  layDownTarget,
                  CHU_BAY_SQUAT_POSE.rightArmTarget,
                  clamp01((ctx.shotTimeSec - 0.25) / 0.2)
                )
              : undefined,
          mood: 'deadpan',
          eyeLookX: -0.25,
          eyeLookY: 0.45,
        };
      },
    },
  },

  // S20 | b17 (start -> "lần trước nữa") | MCU chu_bay — lifts DebtLedger & slams flat on counter, 4-frame shake
  {
    id: 'S20',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b17', at: 'start' },
    end: { beat: 'ep02_b17', at: 'start', offsetSec: B17_MAY_NO_OFF },
    framing: { preset: 'MCU', target: 'chu_bay' },
    camera: (ctx) => {
      const shaking = ctx.shotFrame >= 4 && ctx.shotFrame <= 7;
      const sx = shaking ? (ctx.shotFrame % 2 === 0 ? 11 : -11) : 0;
      const sy = shaking ? (ctx.shotFrame % 2 === 0 ? -8 : 8) : 0;
      return {
        zoom: 1.92,
        x: 195 + sx,
        y: -155 + sy,
      };
    },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'book_slam',
        at: { beat: 'ep02_b17', at: 'start', offsetSec: 0.14 },
      },
    ],
    ep02Perfs: {
      hung: { eyeLookX: 0, headTiltOffset: 0 },
      minh: { eyeLookX: 0 },
      khai: { eyeLookX: 0 },
      ong_sau: { eyeLookX: 0 },
      luc: { eyeLookX: 0, blushIntensity: 0, mood: 'sleepy agreeing' },
      chu_bay: (ctx) => {
        const st = ctx.shotTimeSec;
        const holdingLedger = st < 0.14;
        // Lift high above counter edge (y=-26), then slam down to counter (y=8) at 0.14s, then settle
        let leftArmTarget: Ep02CharPerf['leftArmTarget'] =
          CHU_BAY_SQUAT_POSE.leftArmTarget;
        if (st < 0.1) {
          const liftP = clamp01(st / 0.08);
          leftArmTarget = {
            x: 12,
            y: lerp(8, -28, liftP),
            elbowBend: 0.55,
            elbowPoint: { x: 42, y: 14 },
          };
        } else if (st <= 0.14) {
          const slamP = clamp01((st - 0.1) / 0.04);
          leftArmTarget = {
            x: 12,
            y: lerp(-28, 6, slamP),
            elbowBend: 0.45,
            elbowPoint: { x: 42, y: 20 },
          };
        } else if (st <= 0.34) {
          leftArmTarget = lerpArmTarget(
            {
              x: 12,
              y: 6,
              elbowBend: 0.45,
              elbowPoint: { x: 42, y: 20 },
            },
            CHU_BAY_SQUAT_POSE.leftArmTarget,
            clamp01((st - 0.14) / 0.2)
          );
        }

        return {
          gesture: 'squat',
          fanInHand: false,
          ledgerInHand: holdingLedger,
          leftArmTarget,
          leftHandGesture: holdingLedger ? 'hold' : undefined,
          mood: 'deadpan',
          eyeLookX: -0.25,
          eyeLookY: 0.8,
          headPitchOffset: 8,
        };
      },
    },
  },

  // S21 | b17 ("mày nợ bốn mươi nghìn" -> "hai mươi mốt nghìn") | INSERT open notebook page
  {
    id: 'S21',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b17', at: 'start', offsetSec: B17_MAY_NO_OFF },
    end: { beat: 'ep02_b17', at: 'start', offsetSec: B17_TIEN_BO_OFF },
    framing: { preset: 'INSERT', render: () => null },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'pen_scratch',
        at: {
          beat: 'ep02_b17',
          at: 'start',
          offsetSec: Math.max(0, B17_BON_MUOI_1 - B17_START),
        },
      },
      {
        id: 'pen_scratch',
        at: {
          beat: 'ep02_b17',
          at: 'start',
          offsetSec: Math.max(0, B17_BON_MUOI_2 - B17_START),
        },
      },
      {
        id: 'pen_scratch',
        at: {
          beat: 'ep02_b17',
          at: 'start',
          offsetSec: Math.max(0, B17_HAI_MOT - B17_START),
        },
      },
    ],
    ep02Perfs: {
      chu_bay: {
        gesture: 'squat',
        fanInHand: false,
        ledgerInHand: false,
      },
    },
  },

  // S22 | b17 ("Tiến bộ đấy" -> end) | MCU chu_bay — nod on "Tiến bộ đấy", CHAR-RIGHT taps notebook twice on "vẫn là nợ"
  {
    id: 'S22',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b17', at: 'start', offsetSec: B17_TIEN_BO_OFF },
    end: { beat: 'ep02_b17', at: 'end' },
    framing: { preset: 'MCU', target: 'chu_bay' },
    camera: { zoom: 1.92, x: 195, y: -155 },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      chu_bay: (ctx) => {
        const t = ctx.timeSec;
        const nod = pulse01(t, B17_TIEN_BO, 0.45) * 8;
        const tapDur = 0.56;
        const tapBlend = armEnvelope01(
          t,
          B17_VAN_LA_NO,
          Math.min(B17_END, B17_VAN_LA_NO + tapDur + 0.15),
          0.14
        );
        const tapPulse =
          t >= B17_VAN_LA_NO && t <= B17_VAN_LA_NO + tapDur
            ? Math.abs(Math.sin(((t - B17_VAN_LA_NO) / tapDur) * Math.PI * 2))
            : 0;
        // Tap notebook clearly above counter top edge
        const tapTarget = {
          x: -2,
          y: 2 + tapPulse * 10,
          elbowBend: -0.5,
          elbowPoint: { x: -38, y: 24 },
        };

        return {
          gesture: 'squat',
          fanInHand: false,
          ledgerInHand: false,
          mood: 'deadpan',
          eyeLookX: -0.25,
          eyeLookY: 0.7,
          headPitchOffset: nod,
          rightArmTarget: lerpArmTarget(
            CHU_BAY_SQUAT_POSE.rightArmTarget,
            tapTarget,
            tapBlend
          ),
          handGesture: tapBlend > 0.2 ? 'point' : undefined,
        };
      },
    },
  },

  // S23 | pause(b17) 0.8s | Close shot of Tuấn (head ~22% frame height), fast zoom-in, scarf behind shoulders, devilDistort 0->1
  {
    id: 'S23',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b17', at: 'end' },
    end: { beat: 'ep02_b17', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'tuan' },
    camera: (ctx) => {
      const p = 1 - Math.pow(1 - ctx.shotProgress, 3);
      return {
        zoom: 1.9 + 0.4 * p,
        x: -10,
        y: 55,
      };
    },
    lighting: 'day',
    fanSpinning: true,
    cues: [{ id: 'glass_shatter', at: { beat: 'ep02_b17', at: 'end' } }],
    ep02Perfs: {
      chu_bay: {
        rightArmTarget: undefined,
        handGesture: undefined,
        headPitchOffset: 0,
      },
      tuan: (ctx) => ({
        ...TUAN_BASE_IDLE,
        mood: 'speechless',
        scarfBehindShoulders: true,
        devilDistort: clamp01(ctx.shotTimeSec / 0.3),
      }),
    },
  },

  // S24 | b18 | MS tuan — CHAR-LEFT hand_on_chest (stays on chest through "MU thắng", pats on "trả hết", lowers 0.3s); CHAR-RIGHT point_up on "MU thắng"
  {
    id: 'S24',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b18', at: 'start' },
    end: { beat: 'ep02_b18', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: (ctx) => {
        const t = ctx.timeSec;
        // Left arm: blend onto chest at beat start, hold through "MU thắng", pat once on "trả hết", lower over 0.3s
        const chestIn = clamp01((t - B18_START) / 0.16);
        const chestOut =
          t >= B18_TRA_HET + 0.22
            ? 1 - clamp01((t - (B18_TRA_HET + 0.22)) / 0.3)
            : 1;
        const chestBlend = Math.min(chestIn, chestOut);
        const patOffset = pulse01(t, B18_TRA_HET, 0.22) * 5;
        const chestTarget = TUAN_CHEST_POSE.leftArmTarget
          ? {
              ...TUAN_CHEST_POSE.leftArmTarget,
              x: TUAN_CHEST_POSE.leftArmTarget.x - patOffset,
            }
          : undefined;

        // Right arm: polar-arc rotation between idle (-10°/-8°) and point_up (-125°/-45°) so forearm never stretches
        const pointIn =
          t >= B18_MU_THANG ? clamp01((t - B18_MU_THANG) / 0.18) : 0;
        const pointOut =
          t >= B18_END ? 1 - clamp01((t - B18_END) / 0.3) : 1;
        const pointBlend = Math.min(pointIn, pointOut);
        const tuanArmLen = tuanDefinition.baseAppearance.proportions.armLength;
        const rightArmArc =
          pointBlend > 0.001
            ? arcArmTarget(
                tuanArmLen,
                lerp(-10, -125, pointBlend),
                lerp(-8, -45, pointBlend),
                -0.32
              )
            : undefined;

        return {
          ...TUAN_BASE_IDLE,
          mood: 'defiant',
          scarfBehindShoulders: false,
          devilDistort: 0,
          leftArmTarget: lerpArmTarget(
            TUAN_IDLE_POSE.leftArmTarget,
            chestTarget,
            chestBlend
          ),
          leftHandGesture: chestBlend > 0.2 ? 'open' : undefined,
          rightArmTarget: rightArmArc,
          handGesture: pointBlend > 0.2 ? 'point' : undefined,
        };
      },
    },
  },

  // S25 | b19 | MCU chu_bay — does not look up, picks fan up & fans ~2 strokes/s
  {
    id: 'S25',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b19', at: 'start' },
    end: { beat: 'ep02_b19', at: 'end' },
    framing: { preset: 'MCU', target: 'chu_bay' },
    camera: { zoom: 1.92, x: 195, y: -155 },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: { ...TUAN_BASE_IDLE },
      chu_bay: (ctx) => ({
        gesture: 'fan_self_up',
        fanInHand: true,
        fanAngleDeg: 14 + Math.sin(ctx.timeSec * Math.PI * 4) * 18,
        rightArmTarget: undefined,
        leftArmTarget: undefined,
        handGesture: undefined,
        leftHandGesture: undefined,
        headPitchOffset: 0,
        mood: 'deadpan',
        eyeLookX: 0,
        eyeLookY: 0.25,
      }),
    },
  },

  // S26 | pause(b19) 2.5s | WS master -> 0.3s normal motion, then freeze + title card + comedic_sting
  {
    id: 'S26',
    scene: 'ep02_s5',
    start: { beat: 'ep02_b19', at: 'end' },
    end: { beat: 'ep02_b19', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'comedic_sting',
        at: { beat: 'ep02_b19', at: 'end', offsetSec: 0.3 },
      },
    ],
    ep02Perfs: {
      chu_bay: (ctx) => ({
        gesture: 'fan_self_up',
        fanInHand: true,
        fanAngleDeg: 14 + Math.sin(ctx.timeSec * Math.PI * 4) * 18,
        mood: 'deadpan',
        eyeLookY: 0.25,
      }),
    },
    overlays: [
      (ctx) => {
        if (ctx.shotTimeSec < 0.3) return null;
        const u = clamp01((ctx.shotTimeSec - 0.3) / 0.2);
        const scale =
          u < 0.72
            ? lerp(0.8, 1.05, easeInOutCubic(u / 0.72))
            : lerp(1.05, 1.0, easeInOutCubic((u - 0.72) / 0.28));
        return React.createElement(
          'g',
          {
            key: 'ep02-s26-title-card',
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
              y: -8,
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
            '10 TRẬN CHƯA THẮNG.'
          ),
          React.createElement(
            'text',
            {
              x: 0,
              y: 38,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 30,
              fontWeight: 900,
              fill: '#FFFFFF',
              stroke: '#1E1A18',
              strokeWidth: 7,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            'HẸN THỨ BẢY.'
          )
        );
      },
    ],
  },

  // S27 | end card (1.5s) | full black + centered logo.png + disclaimer
  {
    id: 'S27',
    scene: 'ep02_end',
    start: { beat: 'ep02_b19', at: 'pauseEnd' },
    end: {
      beat: 'ep02_b19',
      at: 'pauseEnd',
      offsetSec: EP02_END_CARD_DURATION_SEC,
    },
    framing: { preset: 'WS' },
    lighting: 'day',
    fanSpinning: false,
    overlays: [renderEpisodeEndCard],
  },
];
