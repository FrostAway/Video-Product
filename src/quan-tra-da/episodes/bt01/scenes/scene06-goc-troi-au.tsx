import React from 'react';
import blingSfx from '../../../assets/sfx/bling.wav';
import dunDunSfx from '../../../assets/sfx/dun_dun_dunnn.wav';
import penScratchSfx from '../../../assets/sfx/pen_scratch.wav';
import {
  BAN_TIN_SFX,
  frameOn,
  portraitCharacterToHeadBox,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { Khai, Phong } from '../../../characters';
import { khaiDefinition } from '../../../characters/khai';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { MirrorPhone } from '../props';
import {
  assertBt01StandingPose,
  buildLucBt01Outfit,
  BT01_STAGING,
  enterRight,
  exitRight,
  PHONG_BT01_OUTFIT,
} from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { visitingPositions } = BT01_STAGING;
const PHONG_PEEK_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: visitingPositions.bt_peek_left.portraitX,
  portraitY: visitingPositions.bt_peek_left.portraitY,
  scale: visitingPositions.bt_peek_left.scale,
  headRadius: 54,
  torsoHeight: 126,
  shoulderWidth: 82,
  seatDrop: 0,
});

const SlowGreyPoofCloud: React.FC<{ progress: number }> = ({ progress }) => {
  // Grows over 0..0.4s (covering torso at ~0.4s), then fades over 0.4..0.6s; ~70% normal size
  const grow = clamp01(progress / 0.67);
  const fade = progress <= 0.67 ? 1 : 1 - clamp01((progress - 0.67) / 0.33);
  const s = 0.4 + 0.6 * grow;
  return (
    <g
      data-prop="s34_slow_grey_poof"
      transform={`translate(0, 12) scale(${(s * 0.7).toFixed(2)})`}
      opacity={(0.85 * fade).toFixed(2)}
    >
      <circle cx={-18} cy={-6} r={22} fill="#9CA3AF" />
      <circle cx={18} cy={-4} r={20} fill="#9CA3AF" />
      <circle cx={0} cy={-16} r={24} fill="#A3AAB3" />
      <circle cx={-8} cy={14} r={19} fill="#9CA3AF" />
      <circle cx={12} cy={12} r={21} fill="#9CA3AF" />
    </g>
  );
};

export const scene06GocTroiAu: SceneDef = {
  id: 'scene06',
  title: 'SCENE 6 – GÓC TRỜI ÂU (S31–S38)',
  shots: [
    { id: 'S31', beatAnchor: 'b22', framing: 'WS', note: 'WS', start: { beat: 'bt01_b22', at: 'start' }, end: { beat: 'bt01_b22', at: 'pauseEnd' } },
    { id: 'S32', beatAnchor: 'b23', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b23', at: 'start' }, end: { beat: 'bt01_b23', at: 'end' } },
    { id: 'S33', beatAnchor: 'pause(b23)', framing: 'WS', note: 'WS', start: { beat: 'bt01_b23', at: 'end' }, end: { beat: 'bt01_b23', at: 'pauseEnd' } },
    { id: 'S34', beatAnchor: 'b24', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b24', at: 'start' }, end: { beat: 'bt01_b24', at: 'pauseEnd' } },
    { id: 'S35', beatAnchor: 'b25', framing: 'MS', note: 'MS khai', start: { beat: 'bt01_b25', at: 'start' }, end: { beat: 'bt01_b25', at: 'pauseEnd' } },
    { id: 'S36', beatAnchor: 'b26', framing: 'WS', note: 'WS', start: { beat: 'bt01_b26', at: 'start' }, end: { beat: 'bt01_b26', at: 'pauseEnd' } },
    { id: 'S37', beatAnchor: 'b27', framing: 'MS', note: 'MS phong', start: { beat: 'bt01_b27', at: 'start' }, end: { beat: 'bt01_b27', at: 'end' } },
    { id: 'S38', beatAnchor: 'pause(b27)', framing: 'WS', note: 'WS', start: { beat: 'bt01_b27', at: 'end' }, end: { beat: 'bt01_b27', at: 'pauseEnd' } },
  ],
  panelCues: [
    {
      id: 'S31',
      startShot: 'S31',
      mode: 'full',
      theme: 'europe',
      content: {
        kind: 'doubleScore',
        rows: [
          { home: 'BARCELONA', homeScore: 2, away: 'ATLÉTICO MADRID', awayScore: 1, tag: 'GIỮA TUẦN' },
          { home: 'BARCELONA', homeScore: 4, away: 'CELTA VIGO', awayScore: 1, tag: 'CUỐI TUẦN' },
        ],
        sub: 'BARCA HƠN REAL 8 ĐIỂM',
      },
    },
    {
      id: 'S33',
      startShot: 'S33',
      mode: 'full',
      theme: 'europe',
      content: { kind: 'alertLine', lines: ['YAMAL CHẤN THƯƠNG', 'NGHỈ HẾT NĂM 2026'] },
    },
    {
      id: 'S36',
      startShot: 'S36',
      mode: 'full',
      theme: 'europe',
      content: {
        kind: 'doubleScore',
        rows: [
          {
            home: 'REAL SOCIEDAD',
            homeScore: 0,
            away: 'REAL MADRID',
            awayScore: 4,
            tag: 'GIỮA TUẦN',
            sub: 'VINÍCIUS: BÀN ĐẦU TIÊN Ở GIẢI TỪ THÁNG 8',
          },
          { home: 'ATHLETIC BILBAO', homeScore: 1, away: 'REAL MADRID', awayScore: 1, tag: 'CUỐI TUẦN' },
        ],
      },
    },
    { id: 'S37_compact', startShot: 'S37', mode: 'compact' },
    { id: 'S38_full', startShot: 'S38', mode: 'full' },
  ],
  rentSteps: [{ startShot: 'S38', amountVnd: 7000, tallyAdd: 1 }],
  lucLayerChanges: [
    { startShot: 'S32', middleLayer: 'barca', outerState: 'held_off', poof: true },
    { startShot: 'S35', middleLayer: 'default', outerState: 'worn', poof: false },
  ],
  sfxCues: [
    { key: 's31_flip', shotId: 'S31', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.55 },
    { key: 's31_euro', shotId: 'S31', offsetSec: 0, src: BAN_TIN_SFX.euroSting, durationInFrames: 46, volume: 0.5 },
    { key: 's32_poof', shotId: 'S32', offsetSec: 0, src: BAN_TIN_SFX.clothPoof, durationInFrames: 14, volume: 0.55 },
    { key: 's33_flip', shotId: 'S33', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.55 },
    { key: 's33_dundun', shotId: 'S33', offsetSec: 0, src: dunDunSfx, durationInFrames: 26, volume: 0.55 },
    { key: 's34_poof', shotId: 'S34', fromEnd: true, offsetSec: -0.6, src: BAN_TIN_SFX.clothPoof, durationInFrames: 18, volume: 0.25 },
    { key: 's35_bling', shotId: 'S35', offsetSec: 0.4, src: blingSfx, durationInFrames: 20, volume: 0.5 },
    { key: 's35_cough', shotId: 'S35', offsetSec: 1.95, src: BAN_TIN_SFX.coughSmall, durationInFrames: 10, volume: 0.55 },
    { key: 's36_flip', shotId: 'S36', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.55 },
    { key: 's38_cash', shotId: 'S38', offsetSec: 0, src: BAN_TIN_SFX.cashChing, durationInFrames: 22, volume: 0.55 },
    { key: 's38_scratch', shotId: 'S38', offsetSec: 0.12, src: penScratchSfx, durationInFrames: 12, volume: 0.55 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, fps, fanMaskId, mouthFor } = ctx;

    let camera = WS_CAMERA;
    if (shotId === 'S32' || shotId === 'S34') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    } else if (shotId === 'S35') {
      camera = frameOn(BT01_HEAD_BOXES.tuanRight, 'MS');
    } else if (shotId === 'S37') {
      camera = frameOn(PHONG_PEEK_HEAD_BOX, 'MS');
    }

    // S32: pat chest twice on "tôi theo Barca" (+1.52..2.2s)
    const s32Patting = shotId === 'S32' && shotElapsedSec >= 1.52 && shotElapsedSec < 2.3;
    const s32PatBob = s32Patting ? Math.abs(Math.sin(((shotElapsedSec - 1.52) / 0.35) * Math.PI)) * 10 : 0;

    // S34: slow grey poof over last 0.6s; switch outer layer back to 'on' at 0.4s into poof
    const s34PoofStart = shotDurSec - 0.6;
    const s34PoofP =
      shotId === 'S34' && shotElapsedSec >= s34PoofStart
        ? clamp01((shotElapsedSec - s34PoofStart) / 0.6)
        : -1;
    const s34OuterOn = shotId === 'S34' && shotElapsedSec >= s34PoofStart + 0.4;

    const lucOverrides: Record<string, unknown> = {
      emotion:
        shotId === 'S32' || shotId === 'S33'
          ? 'ecstatic'
          : shotId === 'S34'
            ? 'sad'
            : 'newsreader',
      squashYOffset: shotId === 'S34' ? -0.03 : 0,
      eyeLookY: shotId === 'S34' ? 0.45 : 0.15,
      isOneHandTablet: s32Patting,
      leftHandGesture: s32Patting ? 'open' : undefined,
      leftArmTarget: s32Patting
        ? withLowElbowPole({ x: -32, y: 18 - s32PatBob, elbowBend: -0.62 }, 122, 'left')
        : undefined,
      outfitOverride:
        shotId === 'S34'
          ? buildLucBt01Outfit(s34OuterOn ? 'default' : 'barca', s34OuterOn ? 'on' : 'off', 0)
          : undefined,
      torsoFrontSlot: s34PoofP >= 0 ? <SlowGreyPoofCloud progress={s34PoofP} /> : undefined,
    };

    const stageNodes =
      shotId === 'S35' || shotId === 'S36'
        ? (() => {
            if (shotId === 'S36' && shotElapsedSec >= 0.4) return null;
            const khaiProps = khaiDefinition.baseAppearance.proportions;
            const motion =
              shotId === 'S35'
                ? enterRight({
                    elapsedSec: shotElapsedSec,
                    durationSec: 0.4,
                    fps,
                    proportions: khaiProps,
                  })
                : exitRight({
                    elapsedSec: shotElapsedSec,
                    durationSec: 0.4,
                    fps,
                    proportions: khaiProps,
                  });
            assertBt01StandingPose('khai', motion.gesture);

            const swaggerRoll = motion.isWalking
              ? Math.sin(motion.stridePhase * Math.PI * 2) * 0.018
              : 0;
            const isGlint = shotId === 'S35' && shotElapsedSec >= 0.4 && shotElapsedSec < 1.1;
            const isDart = shotId === 'S35' && shotElapsedSec >= 1.1 && shotElapsedSec < 1.95;
            const isAdjustGlasses = shotId === 'S35' && shotElapsedSec >= 1.95 && shotElapsedSec < 2.85;
            const isDignified = shotId === 'S35' && shotElapsedSec >= 3.88 && shotElapsedSec < 7.68;
            const isBow = shotId === 'S35' && shotElapsedSec >= 7.68;

            return (
              <Khai
                instanceId="bt01-khai"
                x={motion.x}
                y={motion.y}
                scale={visitingPositions.bt_enter_right.scale}
                view={motion.view}
                gesture={motion.gesture}
                leftLegTarget={motion.leftLegTarget}
                rightLegTarget={motion.rightLegTarget}
                rightArmTarget={motion.rightArmTarget}
                emotion={
                  isDart
                    ? 'forced_laugh'
                    : isDignified || isBow
                      ? 'smug_neutral'
                      : 'gloating'
                }
                bodyLeanOffset={isBow ? 6 : -4}
                squashYOffset={swaggerRoll}
                headPitchOffset={isDignified ? -8 : isBow ? 10 : motion.isWalking ? -4 : 0}
                eyeLookX={isDart ? -0.65 : 0}
                secondary={isGlint ? { jewelryGlint: Math.sin(((shotElapsedSec - 0.4) / 0.7) * Math.PI) } : undefined}
                leftHandGesture={isAdjustGlasses ? 'pinch' : isBow ? 'open' : undefined}
                leftArmTarget={
                  isAdjustGlasses
                    ? {
                        x: -24,
                        y: -38,
                        elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.55),
                        elbowPoint: lowElbowPole({ x: -24, y: -38 }, 120, 'left', { maxInward: Infinity }),
                      }
                    : isBow
                      ? {
                          x: 16,
                          y: 12,
                          elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.55),
                          elbowPoint: lowElbowPole({ x: 16, y: 12 }, 120, 'left', { maxInward: Infinity }),
                        }
                      : motion.leftArmTarget
                }
                mouthParams={mouthFor('khai')}
              />
            );
          })()
        : shotId === 'S37' || (shotId === 'S38' && shotElapsedSec < 0.3)
          ? (() => {
              const hiddenX = visitingPositions.bt_peek_left.hiddenX;
              const restX = visitingPositions.bt_peek_left.portraitX;
              const restY = visitingPositions.bt_peek_left.portraitY;
              const restScale = visitingPositions.bt_peek_left.scale;

              const enterP = shotId === 'S37' ? clamp01(shotElapsedSec / 0.3) : 1;
              const exitP = shotId === 'S38' ? clamp01(shotElapsedSec / 0.3) : 0;
              const easeEnter = 1 - (1 - enterP) ** 2;
              const easeExit = exitP ** 2;

              const px =
                shotId === 'S37'
                  ? hiddenX + (restX - hiddenX) * easeEnter
                  : restX - (restX - hiddenX) * easeExit;
              const useFanMask =
                (shotId === 'S37' && enterP < 0.45) ||
                (shotId === 'S38' && exitP >= 0.35);

              const shakeHead =
                shotId === 'S37' && shotElapsedSec >= 3.48
                  ? Math.sin((shotElapsedSec - 3.48) * Math.PI * 5) * 10
                  : 0;
              assertBt01StandingPose('phong', 'mirror_selfie');
              return (
                <g mask={useFanMask ? `url(#${fanMaskId})` : undefined}>
                  <Phong
                    instanceId="bt01-phong"
                    x={px}
                    y={restY}
                    scale={restScale}
                    view="three_quarter_right"
                    outfit={PHONG_BT01_OUTFIT}
                    gesture="mirror_selfie"
                    emotion="dismissive"
                    headTiltOffset={shakeHead}
                    leftHandGripMode="auto"
                    rightArmTarget={{
                      x: 14,
                      y: -52,
                      elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.55),
                      elbowPoint: lowElbowPole({ x: 14, y: -52 }, 118, 'right', { maxInward: Infinity }),
                    }}
                    customSlots={{ leftHand: <MirrorPhone scale={0.95} /> }}
                    mouthParams={mouthFor('phong')}
                  />
                </g>
              );
            })()
          : undefined;

    const chuBayOverrides =
      shotId === 'S38' && shotElapsedSec < 0.38
        ? {
            headTiltOffset: 0,
            headPitchOffset: 8,
            leftHandGesture: 'point' as const,
            leftArmTarget: withLowElbowPole(
              { x: -8, y: 44 + Math.sin(clamp01(shotElapsedSec / 0.32) * Math.PI) * 12, elbowBend: -0.55 },
              116,
              'left'
            ),
          }
        : undefined;

    return { camera, lucOverrides, chuBayOverrides, stageNodes };
  },
};
