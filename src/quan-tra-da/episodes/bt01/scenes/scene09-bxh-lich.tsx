import React from 'react';
import blingSfx from '../../../assets/sfx/bling.wav';
import {
  BAN_TIN_SFX,
  frameGroup,
  frameOn,
  frameTwo,
  interpolateCameras,
  portraitCharacterToHeadBox,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { CHARACTER_REGISTRY, Hung, Khai, Phong, TuanLegacy as Tuan } from '../../../characters';
import { lowElbowPole, naturalElbowBend } from '../../../shared/shots/armIk';
import { MirrorPhone, MoneyFan } from '../props';
import {
  assertBt01StandingPose,
  BT01_STAGING,
  enterRight,
  exitRight,
  PHONG_BT01_OUTFIT,
} from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const hungProps = CHARACTER_REGISTRY.hung.definition.baseAppearance.proportions;
const khaiProps = CHARACTER_REGISTRY.khai.definition.baseAppearance.proportions;

const KhaiFolder: React.FC = () => (
  <g data-prop="khai_folder" transform="translate(0, -4) rotate(-8)">
    <rect x={-16} y={-22} width={32} height={44} rx={3} fill="#D9B36C" stroke="#1E1A18" strokeWidth={2.2} />
    <rect x={-12} y={-16} width={24} height={6} rx={1.5} fill="#F5F0E4" />
  </g>
);

const { visitingPositions } = BT01_STAGING;

const TUAN_PEEK_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: visitingPositions.bt_peek_left.portraitX,
  portraitY: visitingPositions.bt_peek_left.portraitY,
  scale: visitingPositions.bt_peek_left.scale,
  headRadius: 54,
  torsoHeight: 126,
  shoulderWidth: 82,
  seatDrop: 0,
});

const HUNG_RIGHT_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: visitingPositions.bt_enter_right.portraitX,
  portraitY: visitingPositions.bt_enter_right.portraitY,
  scale: visitingPositions.bt_enter_right.scale,
  headRadius: 54,
  torsoHeight: 128,
  shoulderWidth: 84,
  seatDrop: 0,
});

const KHAI_RIGHT_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: visitingPositions.bt_enter_right.portraitX,
  portraitY: visitingPositions.bt_enter_right.portraitY,
  scale: visitingPositions.bt_enter_right.scale,
  headRadius: 54,
  torsoHeight: 126,
  shoulderWidth: 84,
  seatDrop: 0,
});

const S51_STANDINGS_TIMES = {
  arsenal: 160.253,
  manCity: 162.493,
  liverpool: 162.95,
  brighton: 163.35,
  ellipsis: 163.85,
  palace: 164.053,
} as const;

const S52_FIXTURE_TIMES = {
  barcaCity: 169.193,
  arsReal: 172.153,
  cityChelsea: 181.673,
  arsBournemouth: 183.953,
  palaceMu: 186.233,
} as const;

export const scene09BxhLich: SceneDef = {
  id: 'scene09',
  title: 'SCENE 9 – BXH & LỊCH (S51–S55)',
  shots: [
    { id: 'S51', beatAnchor: 'b39', framing: 'WS', note: 'WS', start: { beat: 'bt01_b39', at: 'start' }, end: { beat: 'bt01_b39', at: 'pauseEnd' } },
    { id: 'S52', beatAnchor: 'b40', framing: 'WS', note: 'WS', start: { beat: 'bt01_b40', at: 'start' }, end: { beat: 'bt01_b40', at: 'pauseEnd' } },
    { id: 'S52a', beatAnchor: 'b40a', framing: 'WS', note: 'WS push-in to tuan+luc+hung', start: { beat: 'bt01_b40a', at: 'start' }, end: { beat: 'bt01_b40a', at: 'pauseEnd' } },
    { id: 'S52b', beatAnchor: 'b40b', framing: 'MS', note: 'MS tuan', start: { beat: 'bt01_b40b', at: 'start' }, end: { beat: 'bt01_b40b', at: 'pauseEnd' } },
    { id: 'S52c', beatAnchor: 'b40c', framing: 'TWO_SHOT', note: 'TWO_SHOT luc+hung', start: { beat: 'bt01_b40c', at: 'start' }, end: { beat: 'bt01_b40c', at: 'pauseEnd' } },
    { id: 'S53', beatAnchor: 'b41', framing: 'WS', note: 'WS', start: { beat: 'bt01_b41', at: 'start' }, end: { beat: 'bt01_b41', at: 'pauseEnd' } },
    { id: 'S54', beatAnchor: 'b42', framing: 'MS', note: 'MS khai', start: { beat: 'bt01_b42', at: 'start' }, end: { beat: 'bt01_b42', at: 'end' } },
    { id: 'S55', beatAnchor: 'pause(b42)', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b42', at: 'end' }, end: { beat: 'bt01_b42', at: 'end', offsetSec: 0.25 } },
  ],
  panelCues: [
    {
      id: 'S51',
      startShot: 'S51',
      mode: 'full',
      theme: 'default',
      content: {
        kind: 'standings',
        rows: [
          { rank: 1, team: 'ARSENAL', played: 14, points: 31, appearAtSec: S51_STANDINGS_TIMES.arsenal },
          { rank: 2, team: 'MAN CITY', played: 14, points: 27, appearAtSec: S51_STANDINGS_TIMES.manCity },
          { rank: 3, team: 'LIVERPOOL', played: 14, points: 25, appearAtSec: S51_STANDINGS_TIMES.liverpool },
          { rank: 4, team: 'BRIGHTON', played: 14, points: 24, appearAtSec: S51_STANDINGS_TIMES.brighton },
          { rank: 'ellipsis', appearAtSec: S51_STANDINGS_TIMES.ellipsis },
          { rank: 20, team: 'CRYSTAL PALACE', highlightRed: true, appearAtSec: S51_STANDINGS_TIMES.palace },
        ],
      },
    },
    {
      id: 'S52',
      startShot: 'S52',
      mode: 'full',
      theme: 'default',
      content: {
        kind: 'fixtures',
        scale: 0.85,
        rows: [
          { dateLabel: 'T3 08/12', home: 'BARCELONA', away: 'MAN CITY', tag: { text: 'CÚP C1', variant: 'ucl' }, appearAtSec: S52_FIXTURE_TIMES.barcaCity },
          { dateLabel: 'T4 09/12', home: 'ARSENAL', away: 'REAL MADRID', tag: { text: 'CÚP C1', variant: 'ucl' }, appearAtSec: S52_FIXTURE_TIMES.arsReal },
          { dateLabel: 'T7 12/12', home: 'MAN CITY', away: 'CHELSEA', appearAtSec: S52_FIXTURE_TIMES.cityChelsea },
          { dateLabel: 'CN 13/12', home: 'ARSENAL', away: 'BOURNEMOUTH', appearAtSec: S52_FIXTURE_TIMES.arsBournemouth },
          {
            dateLabel: 'CN 13/12',
            home: 'CRYSTAL PALACE',
            away: 'MAN UTD',
            tag: { text: 'ĐÁY BẢNG', variant: 'relegation' },
            appearAtSec: S52_FIXTURE_TIMES.palaceMu,
            blinkRed: true,
          },
        ],
      },
    },
    { id: 'S52a_compact', startShot: 'S52a', mode: 'compact' },
  ],
  sfxCues: [
    // S51 standings row slides
    { key: 's51-row-1', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.arsenal - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's51-row-2', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.manCity - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's51-row-3', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.liverpool - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.38 },
    { key: 's51-row-4', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.brighton - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.38 },
    { key: 's51-row-5', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.ellipsis - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 10, volume: 0.32 },
    { key: 's51-row-6', shotId: 'S51', offsetSec: S51_STANDINGS_TIMES.palace - 159.133, src: BAN_TIN_SFX.rowSlide, durationInFrames: 14, volume: 0.5 },
    // S52 fixture row slides
    { key: 's52-row-1', shotId: 'S52', offsetSec: S52_FIXTURE_TIMES.barcaCity - 166.233, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's52-row-2', shotId: 'S52', offsetSec: S52_FIXTURE_TIMES.arsReal - 166.233, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's52-row-3', shotId: 'S52', offsetSec: S52_FIXTURE_TIMES.cityChelsea - 166.233, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's52-row-4', shotId: 'S52', offsetSec: S52_FIXTURE_TIMES.arsBournemouth - 166.233, src: BAN_TIN_SFX.rowSlide, durationInFrames: 12, volume: 0.45 },
    { key: 's52-row-5', shotId: 'S52', offsetSec: S52_FIXTURE_TIMES.palaceMu - 166.233, src: BAN_TIN_SFX.rowSlide, durationInFrames: 14, volume: 0.5 },
    // S52c record scratch
    { key: 's52c-scratch', shotId: 'S52c', offsetSec: 0, src: BAN_TIN_SFX.recordScratch, durationInFrames: 18, volume: 0.65 },
    // S54 bling
    { key: 's54-bling', shotId: 'S54', offsetSec: 0.05, src: blingSfx, durationInFrames: 30, volume: 0.5 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, fps, timeSec, fanMaskId, mouthFor } = ctx;
    if (
      shotId !== 'S51' &&
      shotId !== 'S52' &&
      shotId !== 'S52a' &&
      shotId !== 'S52b' &&
      shotId !== 'S52c' &&
      shotId !== 'S53' &&
      shotId !== 'S54' &&
      shotId !== 'S55'
    ) {
      return null;
    }

    // Camera per shot
    let camera = WS_CAMERA;
    if (shotId === 'S52a') {
      const pushTarget = frameGroup([
        BT01_HEAD_BOXES.luc,
        TUAN_PEEK_HEAD_BOX,
        HUNG_RIGHT_HEAD_BOX,
      ]);
      camera = interpolateCameras(WS_CAMERA, pushTarget, easeOut(clamp01(shotElapsedSec / 0.45)));
    } else if (shotId === 'S52b') {
      camera = frameOn(TUAN_PEEK_HEAD_BOX, 'MS');
    } else if (shotId === 'S52c') {
      camera = frameTwo(
        BT01_HEAD_BOXES.luc,
        portraitCharacterToHeadBox({
          portraitX: visitingPositions.bt_enter_right.portraitX + 80,
          portraitY: visitingPositions.bt_enter_right.portraitY,
          scale: visitingPositions.bt_enter_right.scale,
          headRadius: 54,
          torsoHeight: 128,
          shoulderWidth: 84,
          seatDrop: 0,
        }),
      );
    } else if (shotId === 'S54') {
      camera = frameOn(KHAI_RIGHT_HEAD_BOX, 'MS');
    } else if (shotId === 'S55') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    }

    // Luc overrides
    const lucSmirk =
      shotId === 'S52' && timeSec >= 177.673 && timeSec <= 179.35;
    const lucEyeX =
      shotId === 'S55'
        ? shotElapsedSec < 0.12
          ? -0.55
          : 0.55
        : lucSmirk
          ? 0.1
          : 0;
    const lucEyeY =
      lucSmirk ? -0.05 : shotId === 'S55' ? 0.25 : 0.15;

    // Tuan (bt_peek_left) in S52a-S52c
    const showTuan = shotId === 'S52a' || shotId === 'S52b' || shotId === 'S52c';
    const tuanPeekEnter = shotId === 'S52a' ? clamp01(shotElapsedSec / 0.3) : 1;
    const tuanPeekExit =
      shotId === 'S52c' && shotElapsedSec >= shotDurSec - 0.3
        ? clamp01((shotElapsedSec - (shotDurSec - 0.3)) / 0.3)
        : 0;
    const tuanX =
      visitingPositions.bt_peek_left.hiddenX +
      (visitingPositions.bt_peek_left.portraitX - visitingPositions.bt_peek_left.hiddenX) *
        easeOut(tuanPeekEnter) *
        (1 - easeOut(tuanPeekExit));
    const tuanMaskActive = tuanPeekEnter < 0.98 || tuanPeekExit > 0.02;
    const tuanScarfSway =
      shotId === 'S52b'
        ? 0.9 * (1 - clamp01(shotElapsedSec / 0.35))
        : 0.15;
    const tuanGesture = 'arms_crossed' as const;
    if (showTuan) {
      assertBt01StandingPose('tuan', tuanGesture);
    }

    // Hung (bt_enter_right) in S52a & S52c
    const showHung = shotId === 'S52a' || shotId === 'S52c';
    const hungMotion =
      shotId === 'S52a'
        ? enterRight({ elapsedSec: shotElapsedSec, durationSec: 0.45, fps, proportions: hungProps })
        : shotId === 'S52c' && shotElapsedSec >= shotDurSec - 0.3
          ? exitRight({
              elapsedSec: shotElapsedSec - (shotDurSec - 0.3),
              durationSec: 0.3,
              fps,
              proportions: hungProps,
            })
          : {
              x: visitingPositions.bt_enter_right.portraitX,
              y: visitingPositions.bt_enter_right.portraitY,
              view: 'three_quarter_left' as const,
              gesture: 'idle' as const,
              leftLegTarget: undefined,
              rightLegTarget: undefined,
              leftArmTarget: undefined,
              rightArmTarget: undefined,
              isWalking: false,
            };
    if (showHung) {
      assertBt01StandingPose('hung', hungMotion.gesture);
    }

    // Hung pointing / chest jab arm target
    const hungJabPhase = Math.sin(shotElapsedSec * Math.PI * 4);
    const hungLeftArmTarget =
      shotId === 'S52a' && !hungMotion.isWalking
        ? {
            x: -56,
            y: -48,
            elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.5),
            elbowPoint: lowElbowPole({ x: -56, y: -48 }, 122, 'left', { maxInward: Infinity }),
          }
        : shotId === 'S52c' && !hungMotion.isWalking
          ? {
              x: -6 + hungJabPhase * 8,
              y: 12,
              elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.65),
              elbowPoint: lowElbowPole({ x: -6, y: 12 }, 122, 'left', { maxInward: Infinity }),
            }
          : hungMotion.leftArmTarget;

    // Phong (bt_peek_left) in S53
    const showPhong = shotId === 'S53';
    const phongPeekP = showPhong ? clamp01(shotElapsedSec / 0.3) : 0;
    const phongX =
      visitingPositions.bt_peek_left.hiddenX +
      (visitingPositions.bt_peek_left.portraitX - visitingPositions.bt_peek_left.hiddenX) *
        easeOut(phongPeekP);
    if (showPhong) {
      assertBt01StandingPose('phong', 'idle');
    }

    // Khai (bt_enter_right) in S53-S54
    const showKhai = shotId === 'S53' || shotId === 'S54';
    const khaiMotion =
      shotId === 'S53'
        ? enterRight({ elapsedSec: shotElapsedSec, durationSec: 0.45, fps, proportions: khaiProps })
        : {
            x: visitingPositions.bt_enter_right.portraitX,
            y: visitingPositions.bt_enter_right.portraitY,
            view: 'three_quarter_left' as const,
            gesture: 'idle' as const,
            leftLegTarget: undefined,
            rightLegTarget: undefined,
            leftArmTarget: undefined,
            rightArmTarget: undefined,
            isWalking: false,
          };
    const khaiGesture =
      shotId === 'S53' && !khaiMotion.isWalking ? ('arms_crossed' as const) : khaiMotion.gesture;
    if (showKhai) {
      assertBt01StandingPose('khai', khaiGesture);
    }

    const stageNodes = (
      <>
        {showTuan && (
          <g mask={tuanMaskActive ? `url(#${fanMaskId})` : undefined}>
            <Tuan
              instanceId="bt01-tuan"
              x={tuanX}
              y={visitingPositions.bt_peek_left.portraitY}
              scale={visitingPositions.bt_peek_left.scale}
              view="three_quarter_right"
              gesture={tuanGesture}
              emotion={shotId === 'S52b' ? 'gritted_defiant' : 'annoyed'}
              squashYOffset={shotId === 'S52b' ? -8 * (1 - clamp01(shotElapsedSec / 0.25)) : 0}
              secondary={{ scarfSway: tuanScarfSway }}
              mouthParams={mouthFor('tuan')}
            />
          </g>
        )}

        {showHung && (
          <Hung
            instanceId="bt01-hung"
            x={hungMotion.x}
            y={hungMotion.y}
            scale={visitingPositions.bt_enter_right.scale}
            view={shotId === 'S52c' && hungMotion.isWalking ? 'three_quarter_right' : 'three_quarter_left'}
            gesture={hungMotion.gesture}
            leftLegTarget={hungMotion.leftLegTarget}
            rightLegTarget={hungMotion.rightLegTarget}
            rightArmTarget={hungMotion.rightArmTarget}
            leftArmTarget={hungLeftArmTarget}
            leftHandGesture={
              shotId === 'S52a' && !hungMotion.isWalking
                ? 'point'
                : shotId === 'S52c' && !hungMotion.isWalking
                  ? 'open'
                  : undefined
            }
            emotion={
              shotId === 'S52a'
                ? 'mocking'
                : shotElapsedSec < 0.35
                  ? 'surprised'
                  : 'annoyed'
            }
            mouthParams={mouthFor('hung')}
          />
        )}

        {showPhong && (
          <g mask={phongPeekP < 0.98 ? `url(#${fanMaskId})` : undefined}>
            <Phong
              instanceId="bt01-phong"
              x={phongX}
              y={visitingPositions.bt_peek_left.portraitY}
              scale={visitingPositions.bt_peek_left.scale}
              view="three_quarter_right"
              outfit={PHONG_BT01_OUTFIT}
              gesture="mirror_selfie"
              emotion="provoking"
              leftHandGripMode="grip_back"
              leftArmTarget={{
                x: 24,
                y: 8,
                elbowBend: naturalElbowBend('three_quarter_right', 'left', 0.55),
                elbowPoint: lowElbowPole({ x: 24, y: 8 }, 122, 'right', { maxInward: Infinity }),
              }}
              customSlots={{ leftHand: <MirrorPhone scale={0.95} /> }}
              mouthParams={mouthFor('phong')}
            />
          </g>
        )}

        {showKhai && (
          <>
            <Khai
              instanceId="bt01-khai"
              x={khaiMotion.x}
              y={khaiMotion.y}
              scale={visitingPositions.bt_enter_right.scale}
              view="three_quarter_left"
              gesture={khaiGesture}
              leftLegTarget={khaiMotion.leftLegTarget}
              rightLegTarget={khaiMotion.rightLegTarget}
              rightArmTarget={khaiMotion.rightArmTarget}
              leftArmTarget={
                shotId === 'S54'
                  ? {
                      x: -30,
                      y: 4,
                      elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.6),
                      elbowPoint: lowElbowPole({ x: -30, y: 4 }, khaiProps.armLength, 'left', { maxInward: Infinity }),
                    }
                  : khaiMotion.leftArmTarget
              }
              squashYOffset={
                shotId === 'S53' && khaiMotion.isWalking
                  ? Math.sin(shotElapsedSec * Math.PI * 5) * 4
                  : 0
              }
              bodyLeanOffset={shotId === 'S53' ? -4 : 0}
              emotion={shotId === 'S54' ? 'gloating' : 'smug_neutral'}
              customSlots={shotId === 'S54' ? undefined : { rightHand: <KhaiFolder /> }}
              mouthParams={mouthFor('khai')}
            />
            {shotId === 'S54' && (
              <Khai
                instanceId="bt01-khai-money-arm"
                x={khaiMotion.x}
                y={khaiMotion.y}
                scale={visitingPositions.bt_enter_right.scale}
                view="three_quarter_left"
                gesture={khaiGesture}
                leftLegTarget={khaiMotion.leftLegTarget}
                rightLegTarget={khaiMotion.rightLegTarget}
                rightArmTarget={khaiMotion.rightArmTarget}
                leftArmTarget={{
                  x: -30,
                  y: 4,
                  elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.6),
                  elbowPoint: lowElbowPole({ x: -30, y: 4 }, khaiProps.armLength, 'left', { maxInward: Infinity }),
                }}
                emotion="gloating"
                renderLayer="near_arm_front"
                customSlots={{ leftHand: <MoneyFan scale={0.95} /> }}
              />
            )}
          </>
        )}
      </>
    );

    return {
      camera,
      lucOverrides: {
        emotion: lucSmirk ? 'cheeky' : shotId === 'S55' ? 'sleepy' : 'newsreader',
        eyeLookX: lucEyeX,
        eyeLookY: lucEyeY,
        headTiltOffset: shotId === 'S55' ? 4 : 0,
      },
      stageNodes,
    };
  },
};
