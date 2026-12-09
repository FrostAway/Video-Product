import React from 'react';
import {
  BAN_TIN_SFX,
  frameOn,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { Hung, TuanLegacy as Tuan } from '../../../characters';
import { tuanLegacyDefinition as tuanDefinition } from '../../../characters/tuan';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { assertBt01StandingPose, BT01_STAGING, enterRight, exitRight } from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { visitingPositions } = BT01_STAGING;

export const scene02GiuaTuan: SceneDef = {
  id: 'scene02',
  title: 'SCENE 2 – GIỮA TUẦN (S09–S12)',
  shots: [
    {
      id: 'S09',
      beatAnchor: 'b06',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b06', at: 'start' },
      end: { beat: 'bt01_b06', at: 'pauseEnd' },
    },
    {
      id: 'S10',
      beatAnchor: 'b07',
      framing: 'MS',
      note: 'MS luc',
      start: { beat: 'bt01_b07', at: 'start' },
      end: { beat: 'bt01_b07', at: 'pauseEnd' },
    },
    {
      id: 'S11',
      beatAnchor: 'b08',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b08', at: 'start' },
      end: { beat: 'bt01_b08', at: 'pauseEnd' },
    },
    {
      id: 'S12',
      beatAnchor: 'b09',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b09', at: 'start' },
      end: { beat: 'bt01_b09', at: 'pauseEnd' },
    },
  ],
  panelCues: [
    {
      id: 'S09',
      startShot: 'S09',
      mode: 'full',
      theme: 'default',
      content: {
        kind: 'doubleScore',
        header: 'GIỮA TUẦN',
        rows: [
          { home: 'BRENTFORD', homeScore: 1, away: 'ARSENAL', awayScore: 1 },
          { home: 'NEWCASTLE', homeScore: 2, away: 'MU', awayScore: 1 },
        ],
      },
    },
  ],
  sfxCues: [
    { key: 's09_whoosh', shotId: 'S09', offsetSec: 0, src: BAN_TIN_SFX.panelWhoosh, durationInFrames: 18, volume: 0.55 },
    { key: 's12_exit1', shotId: 'S12', fromEnd: true, offsetSec: -0.3, src: BAN_TIN_SFX.whooshSmall, durationInFrames: 12, volume: 0.48 },
    { key: 's12_exit2', shotId: 'S12', fromEnd: true, offsetSec: -0.25, src: BAN_TIN_SFX.whooshSmall, durationInFrames: 12, volume: 0.45 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, fps, mouthFor } = ctx;
    const camera = shotId === 'S10' ? frameOn(BT01_HEAD_BOXES.luc, 'MS') : WS_CAMERA;

    const s10CountingFingers =
      shotId === 'S10' && shotElapsedSec >= 2.96 && shotElapsedSec < 4.43;
    const s10FingersUp: 1 | 2 | 3 | 4 = shotElapsedSec >= 3.44 ? 3 : 2;

    const lucOverrides: Record<string, unknown> = {
      emotion: shotId === 'S10' && shotElapsedSec >= 1.96 ? 'cheeky' : 'newsreader',
      eyeLookY: shotId === 'S09' || shotId === 'S10' ? 0.3 : 0.15,
      isOneHandTablet: shotId === 'S10',
      leftHandGesture: s10CountingFingers ? 'count_fingers' : undefined,
      leftHandCountFingers: s10CountingFingers
        ? { fingersUp: s10FingersUp, spread: s10FingersUp === 2 ? 1 : 0 }
        : undefined,
    };

    if (s10CountingFingers) {
      if (shotElapsedSec >= 4.13) {
        const retT = clamp01((shotElapsedSec - 4.13) / 0.3);
        lucOverrides.leftArmTarget = withLowElbowPole(
          { x: 22 + 2 * retT, y: 12 + 32 * retT, elbowBend: -0.62 },
          122,
          'left'
        );
      } else {
        lucOverrides.leftArmTarget = withLowElbowPole(
          { x: 22, y: 12, elbowBend: -0.65 },
          122,
          'left'
        );
      }
    }

    const behindCounterNodes =
      shotId === 'S11' || shotId === 'S12'
        ? (() => {
            const enterY =
              shotId === 'S11' ? (1 - clamp01(shotElapsedSec / 0.25)) ** 2 * 180 : 0;
            const exitStart = shotDurSec - 0.3;
            const exitY =
              shotId === 'S12' && shotElapsedSec >= exitStart
                ? clamp01((shotElapsedSec - exitStart) / 0.3) ** 2 * 180
                : 0;
            const wave = shotId === 'S11' ? Math.sin(shotElapsedSec * Math.PI * 4) * 16 : 0;
            return (
              <Hung
                instanceId="bt01-hung-counter"
                x={visitingPositions.bt_behind_counter_mid.portraitX}
                y={visitingPositions.bt_behind_counter_mid.portraitY + enterY + exitY}
                scale={visitingPositions.bt_behind_counter_mid.scale}
                view="three_quarter_right"
                emotion="annoyed"
                handGesture={shotId === 'S11' ? 'wave' : undefined}
                rightArmTarget={
                  shotId === 'S11'
                    ? {
                        x: 42 + wave,
                        y: 12,
                        elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.55),
                        elbowPoint: lowElbowPole({ x: 42 + wave, y: 12 }, 118, 'right', {
                          maxInward: Infinity,
                        }),
                      }
                    : undefined
                }
                mouthParams={mouthFor('hung')}
              />
            );
          })()
        : undefined;

    const stageNodes =
      shotId === 'S12'
        ? (() => {
            const tuanProps = tuanDefinition.baseAppearance.proportions;
            const exitStart = shotDurSec - 0.35;
            const isExiting = shotElapsedSec >= exitStart;
            const motion = isExiting
              ? exitRight({ elapsedSec: shotElapsedSec - exitStart, durationSec: 0.35, fps, proportions: tuanProps })
              : enterRight({ elapsedSec: shotElapsedSec, durationSec: 0.4, fps, proportions: tuanProps });
            assertBt01StandingPose('tuan', motion.gesture);
            const s12Wave = Math.sin(shotElapsedSec * Math.PI * 3.5) * 14;
            return (
              <Tuan
                instanceId="bt01-tuan"
                x={motion.x}
                y={motion.y}
                scale={visitingPositions.bt_enter_right.scale}
                view={motion.view}
                gesture={motion.gesture}
                leftLegTarget={motion.leftLegTarget}
                rightLegTarget={motion.rightLegTarget}
                rightArmTarget={motion.rightArmTarget}
                leftHandGesture={!motion.isWalking ? 'wave' : undefined}
                leftArmTarget={
                  !motion.isWalking
                    ? {
                        x: -36 + s12Wave,
                        y: 12,
                        elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.55),
                        elbowPoint: lowElbowPole({ x: -36 + s12Wave, y: 12 }, 115, 'left', {
                          maxInward: Infinity,
                        }),
                      }
                    : motion.leftArmTarget
                }
                emotion="annoyed"
                mouthParams={mouthFor('tuan')}
              />
            );
          })()
        : undefined;

    return { camera, lucOverrides, behindCounterNodes, stageNodes };
  },
};
