import React from 'react';
import {
  applyCameraShake,
  BAN_TIN_SFX,
  frameOn,
  interpolateCameras,
  TitleCard,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { ChuBay, TuanLegacy as Tuan } from '../../../characters';
import { withLowElbowPole } from '../../../shared/shots/armIk';
import { BT01_OPENING_DURATION_SEC } from '../dialogue';
import { BT01_STAGING } from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { atRest, visitingPositions } = BT01_STAGING;

const DetachedPithHelmet: React.FC<{ progress: number }> = ({ progress }) => {
  const arc = Math.sin(Math.PI * progress);
  const hx = atRest.luc.portraitX;
  const hy =
    atRest.luc.portraitY -
    (126 + 58 * 1.22 + 58 * 0.58) * atRest.luc.scale -
    arc * 44;
  const tilt = 8 + arc * 8;
  return (
    <g
      data-prop="detached_pith_helmet"
      transform={`translate(${hx}, ${hy}) rotate(${tilt}) scale(${atRest.luc.scale})`}
    >
      <path
        d="M -62 10 Q 0 -10 62 10 Q 74 16 68 22 Q 0 12 -68 22 Q -74 16 -62 10 Z"
        fill="#4F5934"
        stroke="#23201E"
        strokeWidth={3.5}
      />
      <path
        d="M -46 8 C -46 -32, 46 -32, 46 8 Z"
        fill="#6B7A3C"
        stroke="#23201E"
        strokeWidth={3.5}
      />
      <ellipse
        cx={0}
        cy={-24}
        rx={5}
        ry={3.2}
        fill="#4F5934"
        stroke="#23201E"
        strokeWidth={2.4}
      />
    </g>
  );
};

export const scene01MoMan: SceneDef = {
  id: 'scene01',
  title: 'HOOK + SCENE 1 – MỞ MÀN (S01–S08)',
  shots: [
    {
      id: 'S01',
      beatAnchor: '~0.8 s before b01',
      framing: 'CU',
      note: 'CU luc',
      start: { beat: 'bt01_b01', at: 'start', offsetSec: -BT01_OPENING_DURATION_SEC },
      end: { beat: 'bt01_b01', at: 'start' },
    },
    {
      id: 'S02',
      beatAnchor: 'b01',
      framing: 'CU',
      note: 'CU luc (tuan enters over shoulder)',
      start: { beat: 'bt01_b01', at: 'start' },
      end: { beat: 'bt01_b01', at: 'pauseEnd' },
    },
    {
      id: 'S03',
      beatAnchor: 'b02',
      framing: 'CU',
      note: 'CU luc',
      start: { beat: 'bt01_b02', at: 'start' },
      end: { beat: 'bt01_b02', at: 'end', offsetSec: 0.5 },
    },
    {
      id: 'S04',
      beatAnchor: 'pause(b02) 3.0 s',
      framing: 'CARD',
      note: 'CARD title',
      start: { beat: 'bt01_b02', at: 'end', offsetSec: 0.5 },
      end: { beat: 'bt01_b02', at: 'pauseEnd' },
    },
    {
      id: 'S05',
      beatAnchor: 'b03',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b03', at: 'start' },
      end: { beat: 'bt01_b03', at: 'pauseEnd' },
    },
    {
      id: 'S06',
      beatAnchor: 'b04',
      framing: 'MS',
      note: 'MS luc',
      start: { beat: 'bt01_b04', at: 'start' },
      end: { beat: 'bt01_b04', at: 'pauseEnd' },
    },
    {
      id: 'S07',
      beatAnchor: 'b05',
      framing: 'MCU',
      note: 'MCU chu_bay',
      start: { beat: 'bt01_b05', at: 'start' },
      end: { beat: 'bt01_b05', at: 'end' },
    },
    {
      id: 'S08',
      beatAnchor: 'pause(b05)',
      framing: 'WS',
      note: 'WS (rent counter appears)',
      start: { beat: 'bt01_b05', at: 'end' },
      end: { beat: 'bt01_b05', at: 'pauseEnd' },
    },
  ],
  panelCues: [{ id: 'S01_hidden', startShot: 'S01', mode: 'hidden' }],
  rentSteps: [{ startShot: 'S08', amountVnd: 0 }],
  sfxCues: [
    { key: 's02_whistle', shotId: 'S02', offsetSec: 0, src: BAN_TIN_SFX.whistleBlow, durationInFrames: 20, volume: 0.55 },
    { key: 's02_punch', shotId: 'S02', offsetSec: 1.58, src: BAN_TIN_SFX.shoutPunch, durationInFrames: 16, volume: 0.65 },
    { key: 's04_jingle', shotId: 'S04', offsetSec: 0, src: BAN_TIN_SFX.newsJingle, durationInFrames: 95, volume: 0.5 },
    { key: 's04_clink', shotId: 'S04', offsetSec: 0.85, src: BAN_TIN_SFX.iceClink, durationInFrames: 15, volume: 0.6 },
    { key: 's07_tap1', shotId: 'S07', offsetSec: 0.5, src: BAN_TIN_SFX.penTap, durationInFrames: 8, volume: 0.55 },
    { key: 's07_tap2', shotId: 'S07', offsetSec: 1.2, src: BAN_TIN_SFX.penTap, durationInFrames: 8, volume: 0.55 },
    { key: 's08_tick', shotId: 'S08', offsetSec: 0, src: BAN_TIN_SFX.counterTick, durationInFrames: 8, volume: 0.6 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotStartSec, frame, fps, mouthFor } = ctx;
    if (shotId === 'S04') {
      return {
        ambienceVolume: 0.03,
        fullScreenReplace: (
          <TitleCard elapsedSec={shotElapsedSec} issueNumber={1} weekLabel="TUẦN 01–07/12/2026" />
        ),
      };
    }

    let camera = WS_CAMERA;
    if (shotId === 'S01') camera = frameOn(BT01_HEAD_BOXES.luc, 'CU');
    else if (shotId === 'S02') {
      const fromCam = frameOn(BT01_HEAD_BOXES.luc, 'CU');
      const toCam = frameOn(BT01_HEAD_BOXES.luc, 'CU', { offsetX: -0.12 });
      const eased = interpolateCameras(fromCam, toCam, clamp01(shotElapsedSec / 0.45));
      camera = applyCameraShake(eased, frame, Math.round((shotStartSec + 1.58) * fps), 4, 6);
    } else if (shotId === 'S03') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'CU', { offsetX: -0.12 });
    } else if (shotId === 'S06') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    } else if (shotId === 'S07') {
      camera = frameOn(BT01_HEAD_BOXES.chuBay, 'MCU', { offsetX: -0.1 });
    }

    const s05AdjustingTie = shotId === 'S05' && shotElapsedSec < 0.9;
    const s06CountingOne = shotId === 'S06' && shotElapsedSec >= 2.08 && shotElapsedSec < 3.5;
    const s06Shrug = shotId === 'S06' && shotElapsedSec >= 3.84;
    const s02HelmetPop = shotId === 'S02' && shotElapsedSec < 0.35 ? shotElapsedSec / 0.35 : null;

    const lucOverrides: Record<string, unknown> = {
      emotion:
        shotId === 'S01'
          ? 'sleepy'
          : shotId === 'S02'
            ? 'surprised'
            : shotId === 'S03'
              ? shotElapsedSec < 0.25
                ? 'surprised'
                : 'sleepy'
              : shotId === 'S05'
                ? 'fake_serious'
                : shotId === 'S06'
                  ? shotElapsedSec >= 3.84
                    ? 'cheeky'
                    : 'neutral_proud'
                  : 'newsreader',
      blinkOverride:
        shotId === 'S01'
          ? 0.65
          : shotId === 'S03'
            ? clamp01((shotElapsedSec - 0.2) / 1.0) * 0.55
            : undefined,
      headPitchOffset:
        shotId === 'S01'
          ? 4 + Math.sin(shotElapsedSec * Math.PI * 5) * 4
          : shotId === 'S03'
            ? Math.sin(shotElapsedSec * Math.PI * 2.5) * 5
            : 0,
      headTiltOffset: shotId === 'S05' && shotElapsedSec >= 3.82 ? 6 : 0,
      eyeLookX: 0,
      eyeLookY: shotId === 'S01' ? 0.35 : shotId === 'S05' && shotElapsedSec >= 2.8 ? 0 : 0.15,
      squashYOffset: s06Shrug ? 0.04 : 0,
      isOneHandTablet: shotId === 'S05' || shotId === 'S06',
      tieOffsetDeg:
        shotId === 'S05'
          ? shotElapsedSec < 0.6
            ? 0
            : shotElapsedSec < 0.9
              ? 12 * clamp01((shotElapsedSec - 0.6) / 0.3)
              : 12
          : undefined,
      hideHelmet: s02HelmetPop !== null,
      leftHandGesture:
        s05AdjustingTie && shotElapsedSec < 0.6
          ? 'pinch'
          : s06CountingOne
            ? 'count_fingers'
            : undefined,
      leftHandCountFingers: s06CountingOne ? { fingersUp: 1 } : undefined,
    };

    if (s05AdjustingTie) {
      if (shotElapsedSec < 0.6) {
        lucOverrides.leftArmTarget = withLowElbowPole({ x: -34, y: 6, elbowBend: -0.65 }, 122, 'left');
      } else {
        const retT = clamp01((shotElapsedSec - 0.6) / 0.3);
        lucOverrides.leftArmTarget = withLowElbowPole(
          { x: -34 + 58 * retT, y: 6 + 38 * retT, elbowBend: -0.65 + 0.07 * retT },
          122,
          'left'
        );
      }
    } else if (s06CountingOne) {
      if (shotElapsedSec >= 3.2) {
        const retT = clamp01((shotElapsedSec - 3.2) / 0.3);
        lucOverrides.leftArmTarget = withLowElbowPole(
          { x: 22 + 2 * retT, y: 12 + 32 * retT, elbowBend: -0.62 },
          122,
          'left'
        );
      } else {
        lucOverrides.leftArmTarget = withLowElbowPole({ x: 22, y: 12, elbowBend: -0.65 }, 122, 'left');
      }
    }

    const behindCounterNodes = (
      <>
        {s02HelmetPop !== null && <DetachedPithHelmet progress={s02HelmetPop} />}
        {(shotId === 'S02' || shotId === 'S03') && (() => {
          const slideIn = shotId === 'S02' ? (1 - clamp01(shotElapsedSec / 0.2)) ** 2 * -130 : 0;
          const isMuThang = shotId === 'S02' && shotElapsedSec >= 1.58 && shotElapsedSec < 2.28;
          const tapBob = isMuThang ? Math.abs(Math.sin(((shotElapsedSec - 1.58) / 0.35) * Math.PI)) * 14 : 0;
          const tuanRightArm = isMuThang
            ? withLowElbowPole({ x: 70, y: 40 + tapBob, elbowBend: 0.55 }, 115, 'right')
            : withLowElbowPole({ x: 48, y: 34, elbowBend: 0.55 }, 115, 'right');
          return (
            <Tuan
              instanceId="bt01-tuan-s02"
              x={visitingPositions.bt_behind_counter_mid.portraitX + slideIn}
              y={visitingPositions.bt_behind_counter_mid.portraitY}
              scale={visitingPositions.bt_behind_counter_mid.scale}
              view="three_quarter_right"
              gesture="lean_over_shoulder"
              handGesture="point"
              rightArmTarget={tuanRightArm}
              emotion="angry"
              blushIntensity={shotId === 'S02' ? 0.85 : 0.35}
              mouthParams={mouthFor('tuan')}
            />
          );
        })()}
      </>
    );

    const chuBayOverrides =
      shotId === 'S07'
        ? (() => {
            const tap1 =
              shotElapsedSec >= 0.45 && shotElapsedSec < 0.7
                ? Math.sin(((shotElapsedSec - 0.45) / 0.25) * Math.PI) * 14
                : 0;
            const tap2 =
              shotElapsedSec >= 1.15 && shotElapsedSec < 1.4
                ? Math.sin(((shotElapsedSec - 1.15) / 0.25) * Math.PI) * 14
                : 0;
            return {
              headTiltOffset: 0,
              headPitchOffset: 8,
              eyeLookX: 0.65,
              eyeLookY: -0.6,
              leftHandGesture: 'point' as const,
              leftArmTarget: withLowElbowPole(
                { x: -8, y: 42 + tap1 + tap2, elbowBend: -0.55 },
                116,
                'left'
              ),
            };
          })()
        : undefined;

    return {
      camera,
      ambienceVolume: shotId === 'S05' ? 0.055 : undefined,
      lucOverrides,
      chuBayOverrides,
      behindCounterNodes,
    };
  },
};
