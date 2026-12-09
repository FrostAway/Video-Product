import { computeLocomotionPose, resolvePoseForView, type PosePresetName } from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { CharacterPerformance, CharacterView, MouthShape } from '@pinla/character-kit/types';
import { buildCastState, minhDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import type { CharacterDefinition } from '../../characters/base';
import { tuanLegacyDefinition as tuanDefinition } from '../../characters/tuan';
import {
  clamp01,
  createAtKeyword,
  type CharacterPerformanceState,
  type Shot,
  type ShotRenderContext,
} from '../../shared/shots';
import { EPISODE } from './dialogue';
import {
  BOARD_LEFT_X,
  BOARD_TOP_Y,
  getActiveBoardRevealWorldPoint,
} from './props/CardboardBoard';
import { EP02_STAGING } from './staging';

const kw = createAtKeyword(EPISODE.beats);

export interface Ep02CharPerf extends CharacterPerformanceState {
  xOffset?: number;
  scarfSway?: number;
  holdingMarker?: boolean;
  phoneInLeftHand?: boolean;
  spittingShell?: boolean;
  spitStartSec?: number;
  scarfModeOverride?: 'neck' | 'handheld';
  blushIntensity?: number;
  mouthOverride?: MouthShape;
  poseSide?: 'left' | 'right';
  jewelryGlint?: number;
  radioInHand?: boolean;
  markerOnTable?: boolean;
  collarPullPx?: number;
  ledgerInHand?: boolean;
  fanInHand?: boolean;
  fanAngleDeg?: number;
  scarfBehindShoulders?: boolean;
}

export type Ep02ShotPerfs = Partial<
  Record<
    'hung' | 'tuan' | 'luc' | 'chu_bay' | 'minh' | 'khai' | 'ong_sau',
    Ep02CharPerf | ((ctx: ShotRenderContext) => Ep02CharPerf)
  >
>;

export interface Ep02SceneShot extends Shot {
  ep02Perfs?: Ep02ShotPerfs;
  /** Optional horizontal motion blur (px) during fast whip-pan (e.g. S15 first ~6 frames). */
  motionBlurX?: (ctx: ShotRenderContext) => number;
}

export type ArmTarget = NonNullable<CharacterPerformance['leftArmTarget']>;

/**
 * Resolves a seated action pose's arm targets & hand shapes while keeping `sit_low_stool`
 * as the full-body seated base (hips, legs, torso unchanged).
 */
export function resolveSeatedArmLayer(
  def: CharacterDefinition,
  view: CharacterView,
  poseName: PosePresetName,
  side?: 'left' | 'right'
) {
  const { turnX, isBack } = resolveViewParameters(view);
  const idlePose = resolvePoseForView(
    'sit_low_stool',
    turnX,
    def.baseAppearance.proportions,
    isBack,
    def.baseAppearance.accessories
  );
  const actionPose = resolvePoseForView(
    poseName,
    turnX,
    def.baseAppearance.proportions,
    isBack,
    def.baseAppearance.accessories,
    side ? { side } : undefined
  );
  return { idlePose, actionPose };
}

export function lerpArmTarget(
  from: ArmTarget | undefined,
  to: ArmTarget | undefined,
  t: number
): ArmTarget | undefined {
  if (!to) return from;
  if (!from) return to;
  const k = clamp01(t);
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    elbowBend: from.elbowBend + (to.elbowBend - from.elbowBend) * k,
    elbowPoint:
      from.elbowPoint && to.elbowPoint
        ? {
            x: from.elbowPoint.x + (to.elbowPoint.x - from.elbowPoint.x) * k,
            y: from.elbowPoint.y + (to.elbowPoint.y - from.elbowPoint.y) * k,
          }
        : (to.elbowPoint ?? from.elbowPoint),
  };
}

/** Smooth 0 -> 1 -> 0 envelope with `fadeSec` (~0.2s) ramp at start and end. */
export function armEnvelope01(
  t: number,
  startSec: number,
  endSec: number,
  fadeSec: number = 0.2
): number {
  if (t <= startSec || t >= endSec) return 0;
  const fadeIn = clamp01((t - startSec) / fadeSec);
  const fadeOut = clamp01((endSec - t) / fadeSec);
  return Math.min(fadeIn, fadeOut);
}

const MINH_S08_ARMS = resolveSeatedArmLayer(
  minhDefinition,
  'front',
  'raise_scarf_overhead'
);

/**
 * Converts a world-space point on the board to Tuấn's character-space IK target
 * relative to his actual `rightShoulder` (accounting for `bodyLeanOffset` and BlackMarker nib offset).
 */
export function worldToTuanRightArmIk(
  worldX: number,
  worldY: number,
  leanDeg: number = -16
) {
  const st = EP02_STAGING.characters.tuan;
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, {
    instanceId: 'ik-ref',
    x: st.x,
    y: st.y,
    scale: st.scale,
    view: 'three_quarter_left',
    gesture: 'idle',
    bodyLeanOffset: leanDeg,
  });
  const rig = computeCharacterRig(appearance, performance);
  const shoulderWorldX = st.x + rig.rightShoulder.x * st.scale;
  const shoulderWorldY = st.y + rig.rightShoulder.y * st.scale;
  // BlackMarker nib tip (26px * 1.15 at -148 deg) sits ~(-25, -16) char-space from rightPalm
  const nibOffsetCharX = -25;
  const nibOffsetCharY = -16;
  return {
    x: (worldX - shoulderWorldX) / st.scale - nibOffsetCharX,
    y: (worldY - shoulderWorldY) / st.scale - nibOffsetCharY,
    elbowBend: -1,
  };
}

const B04_NHIN_DAY_NAY = kw('ep02_b04', 'nhìn đây này');
const B04_BON_KHONG = kw('ep02_b04', 'bốn không');
const B05_BON_KHONG = kw('ep02_b05', 'bốn không');
const B05_NGAY_SAN_NHA = kw('ep02_b05', 'ngay sân nhà');
const B06_HAI_MOT = kw('ep02_b06', 'hai một');
const B06_GIAM_MOT_NUA = kw('ep02_b06', 'giảm một nửa');
const B06_VO_CUC = kw('ep02_b06', 'vô cực phần trăm');
const B08_SAU_MUOI = kw('ep02_b08', 'sáu mươi phần trăm');
const B08_AP_DAO = kw('ep02_b08', 'Áp đảo');
const B09_THI_SAO = kw('ep02_b09', 'Thì sao nào');
const B09_DIEM_THI_KHONG = kw('ep02_b09', 'điểm thì không');

const TUAN_BASE_REST: Ep02CharPerf = {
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
  leftArmTarget: undefined,
  rightArmTarget: undefined,
  leftLegTarget: undefined,
  rightLegTarget: undefined,
  handGesture: undefined,
  leftHandGesture: undefined,
  leftHandGripMode: undefined,
  rightHandGripMode: undefined,
  devilDistort: 0,
};

const HUNG_BASE_REST: Ep02CharPerf = {
  gesture: 'sit_low_stool',
  mood: 'smug',
  headPitchOffset: 0,
  headTiltOffset: 0,
  squashYOffset: 0,
  eyeLookX: 0,
  rightArmTarget: undefined,
  handGesture: undefined,
  spittingShell: false,
};

const MS_TUAN_BOARD_CAMERA = { x: -72, y: 95, zoom: 1.54 } as const;

/**
 * Scene 1 + Scene 2 (Shots S01–S10) for Episode 2 ("Tiến bộ").
 * Tuấn hand convention: CHAR-RIGHT = board/writing hand (SCREEN-LEFT); CHAR-LEFT = phone/fists (SCREEN-RIGHT).
 */
export const EP02_SCENE1_2_SHOTS: readonly Ep02SceneShot[] = [
  // S01 | b01 | WS master — Tuấn runs in from SCREEN-RIGHT using kit 'run' cycle, raises phone in CHAR-LEFT hand
  {
    id: 'S01',
    scene: 'ep02_s1',
    start: { beat: 'ep02_b01', at: 'start' },
    end: { beat: 'ep02_b01', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    lighting: 'day',
    fanSpinning: true,
    cues: [{ id: 'running_steps', at: { beat: 'ep02_b01', at: 'start' } }],
    ep02Perfs: {
      tuan: (ctx) => {
        const runDur = 1.05;
        const stopSettleEnd = 1.3;
        const startOffsetPx = 470; // starts off SCREEN-RIGHT (670 + 470 = 1140)

        if (ctx.shotTimeSec < runDur) {
          const u = clamp01(ctx.shotTimeSec / runDur);
          const easeU = 1 - Math.pow(1 - u, 1.35);
          const xOffset = startOffsetPx * (1 - easeU);
          const distCharSpace =
            (startOffsetPx * easeU) / EP02_STAGING.characters.tuan.scale;
          const loco = computeLocomotionPose(
            'run',
            ctx.frame,
            ctx.fps,
            -1, // side_left
            false,
            tuanDefinition.baseAppearance.proportions,
            undefined,
            0,
            distCharSpace
          );
          return {
            view: 'side_left',
            mood: 'excited',
            xOffset,
            scarfSway: 1.0,
            bodyLeanOffset: loco.pose.bodyLean,
            squashYOffset: loco.pose.squashY - 1,
            leftArmTarget: loco.pose.leftArmTarget,
            rightArmTarget: loco.pose.rightArmTarget,
            leftLegTarget: loco.pose.leftLegTarget,
            rightLegTarget: loco.pose.rightLegTarget,
            leftHandGesture: loco.pose.leftHand,
            handGesture: loco.pose.rightHand,
            phoneInLeftHand: false,
            phoneSide: 'hidden',
            holdingMarker: false,
          };
        }

        if (ctx.shotTimeSec < stopSettleEnd) {
          const s = clamp01((ctx.shotTimeSec - runDur) / (stopSettleEnd - runDur));
          const scarfSway = 1.0 * (1 - clamp01((ctx.shotTimeSec - runDur) / 0.3));
          if (s < 0.52) {
            return {
              ...TUAN_BASE_REST,
              view: 'side_left',
              gesture: 'run_stop',
              mood: 'excited',
              scarfSway,
              holdingMarker: false,
            };
          }
          return {
            ...TUAN_BASE_REST,
            view: 'three_quarter_left',
            gesture: 'idle',
            mood: 'excited',
            scarfSway,
            holdingMarker: false,
          };
        }

        // Settled: raise phone above head in CHAR-LEFT hand (near camera, SCREEN-RIGHT side)
        const scarfSway =
          ctx.shotTimeSec < runDur + 0.3
            ? 1.0 * (1 - clamp01((ctx.shotTimeSec - runDur) / 0.3))
            : 0;
        const raiseU = clamp01((ctx.shotTimeSec - stopSettleEnd) / 0.25);
        return {
          ...TUAN_BASE_REST,
          mood: 'excited',
          scarfSway,
          holdingMarker: false,
          phoneInLeftHand: true,
          phoneSide: 'screen',
          leftHandGripMode: 'grip_palm_open',
          leftArmTarget: {
            x: 16 - 32 * raiseU,
            y: 45 - 190 * raiseU,
            elbowBend: 1,
            elbowPoint: {
              x: 20 - 44 * raiseU,
              y: 36 - 94 * raiseU,
            },
          },
          leftHandGesture: 'hold',
        };
      },
    },
  },

  // S02 | b02 | MCU hung — doesn't look up, brings seed to mouth, eyes slide SCREEN-RIGHT
  {
    id: 'S02',
    scene: 'ep02_s1',
    start: { beat: 'ep02_b02', at: 'start' },
    end: { beat: 'ep02_b02', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'hung' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      hung: (ctx) => {
        const u = clamp01(ctx.shotTimeSec / Math.max(0.2, ctx.shotDurationSec - 0.3));
        const lift = Math.sin(u * Math.PI);
        return {
          ...HUNG_BASE_REST,
          mood: 'flat bored',
          headPitchOffset: 5,
          eyeLookX: 0.85,
          rightArmTarget: {
            x: 18 + 8 * (1 - lift),
            y: -48 - 58 * lift,
            elbowBend: 1,
          },
        };
      },
    },
  },

  // S03 | b03 | MCU tuan — CHAR-LEFT lowers phone from above head to chest height, deflated
  {
    id: 'S03',
    scene: 'ep02_s1',
    start: { beat: 'ep02_b03', at: 'start' },
    end: { beat: 'ep02_b03', at: 'end' },
    framing: { preset: 'MCU', target: 'tuan' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: (ctx) => {
        const u = clamp01(ctx.shotProgress);
        const easeU = u * u * (3 - 2 * u);
        return {
          ...TUAN_BASE_REST,
          mood: 'deflated',
          holdingMarker: false,
          phoneInLeftHand: true,
          phoneSide: 'screen',
          leftHandGripMode: 'grip_palm_open',
          leftArmTarget: {
            x: -16 - 12 * easeU,
            y: -145 + 187 * easeU,
            elbowBend: 1,
            elbowPoint: {
              x: -24 + 42 * easeU,
              y: -58 + 72 * easeU,
            },
          },
          bodyLeanOffset: 4 * easeU,
          headPitchOffset: 10 * easeU,
          squashYOffset: -0.025 * easeU,
          scarfSway: -0.12 * easeU,
          leftHandGesture: 'hold',
        };
      },
    },
  },

  // S04 | pause after b03 (1.2s) | WS master — crow flies across, CHAR-LEFT pockets phone, CHAR-RIGHT picks marker from table
  {
    id: 'S04',
    scene: 'ep02_s1',
    start: { beat: 'ep02_b03', at: 'end' },
    end: { beat: 'ep02_b03', at: 'pauseEnd' },
    framing: { preset: 'WS' },
    lighting: 'day',
    fanSpinning: true,
    cues: [
      { id: 'crow_caw', at: { beat: 'ep02_b03', at: 'end', offsetSec: 0.05 } },
    ],
    ep02Perfs: {
      hung: { ...HUNG_BASE_REST, mood: 'happy', eyeLookX: 0.75, headTiltOffset: 4 },
      ong_sau: { mood: 'neutral', eyeLookX: 0.7, headTiltOffset: 3 },
      minh: { mood: 'neutral', eyeLookX: 0.75, headTiltOffset: 4 },
      luc: { mood: 'sleepy agreeing', eyeLookX: 0.55, headTiltOffset: 3 },
      chu_bay: { mood: 'deadpan', eyeLookX: -0.35 },
      khai: { mood: 'smug_neutral', eyeLookX: -0.75, headTiltOffset: -4 },
      tuan: (ctx) => {
        const pocketU = clamp01(ctx.shotTimeSec / 0.55);
        const inPocket = ctx.shotTimeSec >= 0.55;
        const grabU = clamp01((ctx.shotTimeSec - 0.55) / 0.45);
        const hasMarker = ctx.shotTimeSec >= 0.92;
        return {
          ...TUAN_BASE_REST,
          mood: 'deflated',
          // CHAR-LEFT puts phone into CHAR-LEFT front pants pocket
          phoneInLeftHand: !inPocket,
          phoneSide: inPocket ? 'hidden' : 'screen',
          leftHandGripMode: 'grip_palm_open',
          leftArmTarget: !inPocket
            ? {
                x: -28 + 32 * pocketU,
                y: 42 + 64 * pocketU,
                elbowBend: 1,
                elbowPoint: {
                  x: 18 + 4 * pocketU,
                  y: 14 + 40 * pocketU,
                },
              }
            : undefined,
          // CHAR-RIGHT picks up black marker from table top near the board
          holdingMarker: hasMarker,
          rightArmTarget:
            ctx.shotTimeSec >= 0.55
              ? worldToTuanRightArmIk(
                  BOARD_LEFT_X + 110,
                  BOARD_TOP_Y + 55 - 20 * Math.sin(grabU * Math.PI),
                  -8 * Math.sin(grabU * Math.PI)
                )
              : undefined,
        };
      },
    },
  },

  // S05 | b04 | MS tuan + board (board SCREEN-LEFT, Tuấn SCREEN-RIGHT) — CHAR-RIGHT taps board twice, leans forward & writes "4–0"
  {
    id: 'S05',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b04', at: 'start' },
    end: { beat: 'ep02_b04', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'tuan' },
    camera: MS_TUAN_BOARD_CAMERA,
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b04',
          at: 'start',
          offsetSec: Math.max(0, B04_BON_KHONG - (EPISODE.beats[3].startSec ?? 0)),
        },
      },
    ],
    ep02Perfs: {
      hung: HUNG_BASE_REST,
      ong_sau: { mood: 'neutral', eyeLookX: 0, headTiltOffset: 0 },
      minh: { mood: 'neutral', eyeLookX: 0, headTiltOffset: 0 },
      luc: { mood: 'sleepy agreeing', eyeLookX: 0, headTiltOffset: 0 },
      chu_bay: { mood: 'deadpan', eyeLookX: 0 },
      khai: { mood: 'smug_neutral', eyeLookX: 0, headTiltOffset: 0 },
      tuan: (ctx) => {
        const t = ctx.timeSec;
        const reveal = getActiveBoardRevealWorldPoint(t);
        const tapping = t >= B04_NHIN_DAY_NAY && t <= B04_NHIN_DAY_NAY + 0.75;
        const isActing = reveal.active || tapping;
        const leanDeg = isActing ? -16 : 0;

        let rightArmTarget: Ep02CharPerf['rightArmTarget'];
        if (reveal.active) {
          rightArmTarget = worldToTuanRightArmIk(reveal.x, reveal.y, leanDeg);
        } else if (tapping) {
          const u = (t - B04_NHIN_DAY_NAY) / 0.75;
          const tap = Math.max(0, Math.sin(u * Math.PI * 4));
          rightArmTarget = worldToTuanRightArmIk(
            BOARD_LEFT_X + 48 - 10 * tap,
            BOARD_TOP_Y + 42,
            leanDeg
          );
        } else {
          rightArmTarget = undefined; // straightens up to base pose
        }

        return {
          ...TUAN_BASE_REST,
          mood: 'lecturing',
          bodyLeanOffset: leanDeg,
          rightArmTarget,
          handGesture: 'hold',
        };
      },
    },
  },

  // S06 | b05 | MCU hung — smirk, index point toward Tuấn (SCREEN-RIGHT) at "bốn không", chin flick at "ngay sân nhà"
  {
    id: 'S06',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b05', at: 'start' },
    end: { beat: 'ep02_b05', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'hung' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      hung: (ctx) => {
        const t = ctx.timeSec;
        const pointWindow = t >= B05_BON_KHONG && t <= B05_NGAY_SAN_NHA + 0.6;
        const flickU =
          t >= B05_NGAY_SAN_NHA && t <= B05_NGAY_SAN_NHA + 0.45
            ? (t - B05_NGAY_SAN_NHA) / 0.45
            : 0;
        const chinFlick = flickU > 0 ? -12 * Math.sin(flickU * Math.PI) : 0;
        return {
          ...HUNG_BASE_REST,
          mood: 'mocking',
          eyeLookX: 0.8,
          headPitchOffset: chinFlick,
          handGesture: pointWindow ? 'point' : undefined,
          rightArmTarget: pointWindow
            ? { x: 86, y: -34, elbowBend: 1 }
            : undefined,
        };
      },
    },
  },

  // S07 | b06 | MS tuan + board — CHAR-RIGHT writes "2–1", circles "2", writes "∞%"; CHAR-LEFT fist_shoulder at end
  {
    id: 'S07',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b06', at: 'start' },
    end: { beat: 'ep02_b06', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'tuan' },
    camera: MS_TUAN_BOARD_CAMERA,
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b06',
          at: 'start',
          offsetSec: Math.max(0, B06_HAI_MOT - (EPISODE.beats[5].startSec ?? 0)),
        },
      },
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b06',
          at: 'start',
          offsetSec: Math.max(
            0,
            B06_GIAM_MOT_NUA - (EPISODE.beats[5].startSec ?? 0)
          ),
        },
      },
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b06',
          at: 'start',
          offsetSec: Math.max(0, B06_VO_CUC - (EPISODE.beats[5].startSec ?? 0)),
        },
      },
    ],
    ep02Perfs: {
      hung: HUNG_BASE_REST,
      tuan: (ctx) => {
        const t = ctx.timeSec;
        const reveal = getActiveBoardRevealWorldPoint(t);
        const leanDeg = reveal.active ? -16 : 0;
        const rightArmTarget = reveal.active
          ? worldToTuanRightArmIk(reveal.x, reveal.y, leanDeg)
          : undefined;
        const endSec = EPISODE.beats[5].endSec ?? 19.933;
        const fistWindow = t >= B06_VO_CUC + 0.55 && t <= endSec;

        return {
          ...TUAN_BASE_REST,
          mood: 'hyped fast',
          eyeLookX: -0.65, // looking toward board on SCREEN-LEFT, ignoring Hùng
          headTiltOffset: -4,
          bodyLeanOffset: leanDeg,
          rightArmTarget,
          handGesture: 'hold',
          // CHAR-LEFT fist at shoulder height at end of S07
          leftArmTarget: fistWindow
            ? { x: 46, y: -38, elbowBend: 1 }
            : undefined,
          leftHandGesture: fistWindow ? 'fist' : undefined,
        };
      },
    },
  },

  // S08 | b07 | MCU minh (front view) — raise_scarf_overhead, handheld scarf, sway 2 beats, proud_chanting
  {
    id: 'S08',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b07', at: 'start' },
    end: { beat: 'ep02_b07', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'minh' },
    camera: { zoom: 1.88, y: -155 },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: TUAN_BASE_REST,
      minh: (ctx) => {
        const sway = Math.sin(ctx.shotProgress * Math.PI * 4) * 5;
        const blend = armEnvelope01(
          ctx.shotTimeSec,
          0,
          ctx.shotDurationSec,
          0.2
        );
        return {
          gesture: 'sit_low_stool',
          leftArmTarget: lerpArmTarget(
            MINH_S08_ARMS.idlePose.leftArmTarget,
            MINH_S08_ARMS.actionPose.leftArmTarget,
            blend
          ),
          rightArmTarget: lerpArmTarget(
            MINH_S08_ARMS.idlePose.rightArmTarget,
            MINH_S08_ARMS.actionPose.rightArmTarget,
            blend
          ),
          leftHandGesture:
            blend > 0.25 ? MINH_S08_ARMS.actionPose.leftHand : undefined,
          handGesture:
            blend > 0.25 ? MINH_S08_ARMS.actionPose.rightHand : undefined,
          scarfModeOverride: 'handheld',
          mood: 'proud chanting',
          blushIntensity: 0.65,
          bodyLeanOffset: sway,
        };
      },
    },
  },

  // S09 | b08 | MS tuan + board — CHAR-RIGHT writes "60%" + taps twice; "Áp đảo" straightens up, hands_on_hips (marker in CHAR-RIGHT fist)
  {
    id: 'S09',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b08', at: 'start' },
    end: { beat: 'ep02_b08', at: 'pauseEnd' },
    framing: { preset: 'MS', target: 'tuan' },
    camera: MS_TUAN_BOARD_CAMERA,
    lighting: 'day',
    fanSpinning: true,
    cues: [
      {
        id: 'marker_squeak',
        at: {
          beat: 'ep02_b08',
          at: 'start',
          offsetSec: Math.max(0, B08_SAU_MUOI - (EPISODE.beats[7].startSec ?? 0)),
        },
      },
    ],
    ep02Perfs: {
      minh: {
        gesture: 'sit_low_stool',
        scarfModeOverride: 'neck',
        mood: 'neutral',
        blushIntensity: 0,
        bodyLeanOffset: 0,
      },
      tuan: (ctx) => {
        const t = ctx.timeSec;
        const reveal = getActiveBoardRevealWorldPoint(t);
        const tapStart = B08_SAU_MUOI + 0.62;
        const tapEnd = tapStart + 0.55;
        const endSec = EPISODE.beats[7].endSec ?? 26.4;
        const hipsWindow = t >= B08_AP_DAO && t <= endSec - 0.1;
        const devilDistort =
          t >= B08_AP_DAO && t <= B08_AP_DAO + 0.4
            ? -0.28 * Math.sin(((t - B08_AP_DAO) / 0.4) * Math.PI)
            : 0;

        if (hipsWindow) {
          return {
            ...TUAN_BASE_REST,
            gesture: 'hands_on_hips',
            mood: 'proud',
            bodyLeanOffset: 0,
            squashYOffset: 0.03,
            devilDistort,
            handGesture: 'fist', // marker stays in CHAR-RIGHT fist
          };
        }

        const tapping = t >= tapStart && t <= tapEnd;
        const leanDeg = reveal.active || tapping ? -16 : 0;
        let rightArmTarget: Ep02CharPerf['rightArmTarget'];
        if (reveal.active) {
          rightArmTarget = worldToTuanRightArmIk(reveal.x, reveal.y, leanDeg);
        } else if (tapping) {
          const u = (t - tapStart) / (tapEnd - tapStart);
          const tap = Math.max(0, Math.sin(u * Math.PI * 4));
          rightArmTarget = worldToTuanRightArmIk(
            BOARD_LEFT_X + 116 - 10 * tap,
            BOARD_TOP_Y + 34,
            leanDeg
          );
        }

        return {
          ...TUAN_BASE_REST,
          mood: 'proud',
          bodyLeanOffset: leanDeg,
          rightArmTarget,
          handGesture: 'hold',
        };
      },
    },
  },

  // S10 | b09 | MCU hung — shrug + spit seed shell at "Thì sao nào?", palm-up toward Tuấn at "điểm thì không"
  {
    id: 'S10',
    scene: 'ep02_s2',
    start: { beat: 'ep02_b09', at: 'start' },
    end: { beat: 'ep02_b09', at: 'pauseEnd' },
    framing: { preset: 'MCU', target: 'hung' },
    lighting: 'day',
    fanSpinning: true,
    ep02Perfs: {
      tuan: TUAN_BASE_REST,
      hung: (ctx) => {
        const t = ctx.timeSec;
        const shrugWindow = t >= B09_THI_SAO && t <= B09_THI_SAO + 0.85;
        const palmWindow =
          t >= B09_DIEM_THI_KHONG &&
          t <= (EPISODE.beats[8].endSec ?? 29.8);
        return {
          ...HUNG_BASE_REST,
          mood: 'smug',
          eyeLookX: 0.75,
          gesture: 'sit_low_stool',
          squashYOffset: shrugWindow ? 0.035 : 0,
          headTiltOffset: shrugWindow ? 6 : 0,
          spittingShell: t >= B09_THI_SAO + 0.15 && t <= B09_THI_SAO + 0.95,
          spitStartSec: B09_THI_SAO + 0.15,
          handGesture: palmWindow || shrugWindow ? 'open' : undefined,
          rightArmTarget: palmWindow
            ? { x: 82, y: -26, elbowBend: 1 }
            : shrugWindow
              ? { x: 48, y: -18, elbowBend: 1 }
              : undefined,
        };
      },
    },
  },
];
