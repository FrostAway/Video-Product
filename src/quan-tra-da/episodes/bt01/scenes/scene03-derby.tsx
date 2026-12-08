import React from 'react';
import penScratchSfx from '../../../assets/sfx/pen_scratch.wav';
import {
  BAN_TIN_SFX,
  frameGroup,
  frameOn,
  frameTwo,
  interpolateCameras,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { Cuong, Hung } from '../../../characters';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { MiniTrophyKeychain } from '../props';
import { BT01_STAGING } from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { visitingPositions } = BT01_STAGING;

export const scene03Derby: SceneDef = {
  id: 'scene03',
  title: 'SCENE 3 – DERBY (S13–S18)',
  shots: [
    {
      id: 'S13',
      beatAnchor: 'b10',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b10', at: 'start' },
      end: { beat: 'bt01_b10', at: 'pauseEnd' },
    },
    {
      id: 'S14',
      beatAnchor: 'b11',
      framing: 'WS',
      note: 'WS push-in to hung+luc+cuong',
      start: { beat: 'bt01_b11', at: 'start' },
      end: { beat: 'bt01_b11', at: 'pauseEnd' },
    },
    {
      id: 'S15',
      beatAnchor: 'b12',
      framing: 'TWO_SHOT',
      note: 'TWO_SHOT luc+hung',
      start: { beat: 'bt01_b12', at: 'start' },
      end: { beat: 'bt01_b12', at: 'pauseEnd' },
    },
    {
      id: 'S16',
      beatAnchor: 'b13',
      framing: 'MS',
      note: 'MS luc',
      start: { beat: 'bt01_b13', at: 'start' },
      end: { beat: 'bt01_b13', at: 'pauseEnd' },
    },
    {
      id: 'S17',
      beatAnchor: 'b14',
      framing: 'MCU',
      note: 'MCU hung',
      start: { beat: 'bt01_b14', at: 'start' },
      end: { beat: 'bt01_b14', at: 'end' },
    },
    {
      id: 'S18',
      beatAnchor: 'pause(b14)',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b14', at: 'end' },
      end: { beat: 'bt01_b14', at: 'pauseEnd' },
    },
  ],
  panelCues: [
    {
      id: 'S13',
      startShot: 'S13',
      mode: 'full',
      theme: 'breaking',
      content: {
        kind: 'singleScore',
        row: {
          home: 'TOTTENHAM',
          homeScore: 1,
          away: 'ARSENAL',
          awayScore: 1,
          sub: 'DERBY BẮC LONDON',
        },
      },
    },
    { id: 'S14_hidden', startShot: 'S14', mode: 'hidden' },
    { id: 'S18_full', startShot: 'S18', mode: 'full' },
  ],
  rentSteps: [{ startShot: 'S18', amountVnd: 3000, tallyAdd: 1 }],
  sfxCues: [
    { key: 's13_flip', shotId: 'S13', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.55 },
    { key: 's13_sting', shotId: 'S13', offsetSec: 0, src: BAN_TIN_SFX.breakingSting, durationInFrames: 24, volume: 0.55 },
    { key: 's14_jingle', shotId: 'S14', offsetSec: 0, src: BAN_TIN_SFX.keychainJingle, durationInFrames: 18, volume: 0.5 },
    { key: 's16_rustle1', shotId: 'S16', offsetSec: 0, src: BAN_TIN_SFX.clothRustle, durationInFrames: 12, volume: 0.5 },
    { key: 's16_rustle2', shotId: 'S16', offsetSec: 1.65, src: BAN_TIN_SFX.clothRustle, durationInFrames: 12, volume: 0.5 },
    { key: 's18_cash', shotId: 'S18', offsetSec: 0, src: BAN_TIN_SFX.cashChing, durationInFrames: 22, volume: 0.55 },
    { key: 's18_scratch', shotId: 'S18', offsetSec: 0.15, src: penScratchSfx, durationInFrames: 14, volume: 0.55 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, timeSec, shotStartById, mouthFor } = ctx;

    let camera = WS_CAMERA;
    if (shotId === 'S14') {
      const targetCam = frameGroup([BT01_HEAD_BOXES.hung, BT01_HEAD_BOXES.luc, BT01_HEAD_BOXES.cuong]);
      camera = interpolateCameras(WS_CAMERA, targetCam, clamp01(shotElapsedSec / 1.0));
    } else if (shotId === 'S15') {
      camera = frameTwo(BT01_HEAD_BOXES.luc, BT01_HEAD_BOXES.hung);
    } else if (shotId === 'S16') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    } else if (shotId === 'S17') {
      camera = frameOn(BT01_HEAD_BOXES.hung, 'MCU');
    }

    const s16CollarOpen =
      shotId === 'S16'
        ? shotElapsedSec < 0.25
          ? clamp01(shotElapsedSec / 0.25)
          : shotElapsedSec < 1.65
            ? 1
            : 1 - clamp01((shotElapsedSec - 1.65) / 0.35)
        : 0;

    const lucOverrides: Record<string, unknown> = {
      emotion:
        shotId === 'S13'
          ? 'newsreader_excited'
          : shotId === 'S16'
            ? 'puzzled_reading'
            : 'newsreader',
      bodyLeanOffset:
        shotId === 'S13' ? 3 : shotId === 'S14' && shotElapsedSec < 2.96 ? -4 : 0,
      headPitchOffset: shotId === 'S16' && s16CollarOpen > 0.2 ? 8 : 0,
      eyeLookX:
        shotId === 'S16'
          ? shotElapsedSec < 0.7
            ? -0.55
            : shotElapsedSec < 1.4
              ? 0.55
              : 0
          : 0,
      eyeLookY: shotId === 'S16' && s16CollarOpen > 0.2 ? 0.55 : 0.15,
      isOneHandTablet: shotId === 'S16' && shotElapsedSec < 2.0,
      tieOffsetDeg:
        shotId === 'S16'
          ? shotElapsedSec < 0.25
            ? 12 * (1 - clamp01(shotElapsedSec / 0.25))
            : shotElapsedSec < 1.65
              ? -8
              : 12 * clamp01((shotElapsedSec - 1.65) / 0.35)
          : undefined,
      leftHandGesture:
        shotId === 'S16' && shotElapsedSec < 1.65
          ? 'pinch'
          : shotId === 'S16' && shotElapsedSec < 2.0
            ? 'open'
            : undefined,
      torsoFrontSlot:
        s16CollarOpen > 0.01 ? (
          <g data-prop="s16_collar_peek">
            <path
              d={`M ${(-14 * s16CollarOpen).toFixed(1)} -16 L 0 ${(14 * s16CollarOpen).toFixed(1)} L ${(14 * s16CollarOpen).toFixed(1)} -16 Z`}
              fill="#F2C94C"
              stroke="#23201E"
              strokeWidth={1.6}
            />
            <path
              d={`M ${(-10 * s16CollarOpen).toFixed(1)} -13 L 0 ${(9 * s16CollarOpen).toFixed(1)} L ${(10 * s16CollarOpen).toFixed(1)} -13 Z`}
              fill="#A3192A"
            />
            <path
              d={`M ${(-6 * s16CollarOpen).toFixed(1)} -10 L 0 ${(5 * s16CollarOpen).toFixed(1)} L ${(6 * s16CollarOpen).toFixed(1)} -10 Z`}
              fill="#2457C5"
            />
            <path
              d="M -6 -18 L 6 -18 L 4 -7 L -4 -7 Z"
              fill="#B91C1C"
              stroke="#23201E"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </g>
        ) : undefined,
    };

    if (shotId === 'S16' && shotElapsedSec < 2.0) {
      if (shotElapsedSec < 1.65) {
        lucOverrides.leftArmTarget = withLowElbowPole({ x: -34, y: 10, elbowBend: -0.65 }, 122, 'left');
      } else {
        const patT = clamp01((shotElapsedSec - 1.65) / 0.35);
        lucOverrides.leftArmTarget = withLowElbowPole(
          { x: -34 + 58 * patT, y: 10 + 34 * patT, elbowBend: -0.6 },
          122,
          'left'
        );
      }
    }

    const showHung =
      (shotId === 'S13' && shotElapsedSec >= shotDurSec - 0.3) ||
      shotId === 'S14' ||
      shotId === 'S15' ||
      shotId === 'S17' ||
      shotId === 'S18';

    const behindCounterNodes = (
      <>
        {showHung && (() => {
          const s13Rel = shotElapsedSec - (shotDurSec - 0.3);
          const enterY = shotId === 'S13' ? (1 - clamp01(s13Rel / 0.2)) ** 2 * 160 : 0;
          const exitStart = shotDurSec - 0.3;
          const exitY =
            shotId === 'S18' && shotElapsedSec >= exitStart
              ? clamp01((shotElapsedSec - exitStart) / 0.3) ** 2 * 180
              : 0;
          const s17Fingers: 1 | 2 | 3 | 4 =
            shotElapsedSec < 0.35 ? 1 : shotElapsedSec < 0.7 ? 2 : shotElapsedSec < 1.05 ? 3 : 4;
          const s17Puzzled = shotId === 'S17' && shotElapsedSec >= 1.25;
          const s15ChinJerk = shotId === 'S15' && shotElapsedSec >= 0.15 && shotElapsedSec < 0.85;
          const crossed = shotId === 'S13' || shotId === 'S14' || shotId === 'S15' || shotId === 'S18';

          return (
            <Hung
              instanceId="bt01-hung-counter"
              x={visitingPositions.bt_behind_counter_mid.portraitX}
              y={visitingPositions.bt_behind_counter_mid.portraitY + enterY + exitY}
              scale={visitingPositions.bt_behind_counter_mid.scale}
              view="three_quarter_right"
              emotion={shotId === 'S17' ? 'puzzled_reading' : 'smug'}
              headTiltOffset={s15ChinJerk ? 10 : s17Puzzled ? 8 : 0}
              headPitchOffset={s15ChinJerk ? -6 : shotId === 'S13' ? 8 : 0}
              eyeLookX={s17Puzzled ? 0.55 : shotId === 'S13' ? 0.45 : 0}
              eyeLookY={s17Puzzled ? 0.35 : shotId === 'S13' ? 0.45 : 0}
              armLayerOrder={crossed ? 'right_over_left' : undefined}
              handGesture={shotId === 'S17' ? 'count_fingers' : undefined}
              rightHandCountFingers={shotId === 'S17' ? { fingersUp: s17Fingers, spread: 0.4 } : undefined}
              rightArmTarget={
                crossed
                  ? {
                      x: 32,
                      y: 46,
                      elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.55),
                      elbowPoint: lowElbowPole({ x: 32, y: 46 }, 118, 'right', { maxInward: Infinity }),
                    }
                  : shotId === 'S17'
                    ? {
                        x: 34,
                        y: 8,
                        elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.55),
                        elbowPoint: lowElbowPole({ x: 34, y: 8 }, 118, 'right', { maxInward: Infinity }),
                      }
                    : undefined
              }
              leftArmTarget={
                crossed
                  ? {
                      x: 16,
                      y: 44,
                      elbowBend: naturalElbowBend('three_quarter_right', 'left', 0.55),
                      elbowPoint: lowElbowPole({ x: 16, y: 44 }, 118, 'right', { maxInward: Infinity }),
                    }
                  : undefined
              }
              mouthParams={mouthFor('hung')}
            />
          );
        })()}

        {(shotId === 'S14' || shotId === 'S18') && (() => {
          const enterY = shotId === 'S14' ? (1 - clamp01(shotElapsedSec / 0.25)) ** 2 * 180 : 0;
          const exitStart = shotDurSec - 0.3;
          const exitY =
            shotId === 'S18' && shotElapsedSec >= exitStart
              ? clamp01((shotElapsedSec - exitStart) / 0.3) ** 2 * 180
              : 0;
          const cx = visitingPositions.bt_behind_counter_right.portraitX;
          const cy = visitingPositions.bt_behind_counter_right.portraitY + enterY + exitY;
          const s14PalmsUp = shotId === 'S14' && shotElapsedSec >= 2.96;
          const mothT = s14PalmsUp ? clamp01((shotElapsedSec - 2.96) / 0.6) : -1;
          const mothDone = s14PalmsUp && shotElapsedSec >= 3.56;

          return (
            <g data-cast="cuong_behind_counter">
              <Cuong
                instanceId="bt01-cuong"
                x={cx}
                y={cy}
                scale={visitingPositions.bt_behind_counter_right.scale}
                view="three_quarter_left"
                emotion={shotId === 'S18' ? 'cheeky' : 'mocking'}
                mouthOverride={shotId === 'S18' ? 'smile' : undefined}
                squashYOffset={s14PalmsUp ? 0.04 : 0}
                leftHandGesture={shotId === 'S14' ? (s14PalmsUp ? 'plea_open' : 'point') : undefined}
                handGesture={s14PalmsUp ? 'plea_open' : undefined}
                leftArmTarget={
                  shotId === 'S14'
                    ? s14PalmsUp
                      ? {
                          x: -24,
                          y: 18,
                          elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.5),
                          elbowPoint: lowElbowPole({ x: -24, y: 18 }, 118, 'left', { maxInward: Infinity }),
                        }
                      : {
                          x: -78,
                          y: -6,
                          elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.5),
                          elbowPoint: lowElbowPole({ x: -78, y: -6 }, 118, 'left', { maxInward: Infinity }),
                        }
                    : undefined
                }
                rightArmTarget={
                  s14PalmsUp
                    ? {
                        x: -52,
                        y: 16,
                        elbowBend: naturalElbowBend('three_quarter_left', 'right', 0.5),
                        elbowPoint: lowElbowPole({ x: -52, y: 16 }, 118, 'left', { maxInward: Infinity }),
                      }
                    : undefined
                }
                customSlots={{
                  leftHand:
                    shotId === 'S14' ? (
                      <MiniTrophyKeychain
                        x={0}
                        y={10}
                        headHeight={92}
                        timeSec={timeSec}
                        appearAtSec={shotStartById.get('S14')}
                      />
                    ) : undefined,
                }}
                mouthParams={mouthFor('cuong')}
              />
              {mothT >= 0 && !mothDone && (() => {
                const mx = cx - 48 - mothT * 28 + Math.sin(mothT * Math.PI * 6) * 12;
                const my = cy - 82 - mothT * 185;
                const flap = 0.4 + 0.6 * Math.abs(Math.sin(mothT * Math.PI * 10));
                return (
                  <g transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(-12)`}>
                    <ellipse cx={-6} cy={-2} rx={7 * flap} ry={4.5} fill="#A7ABB0" stroke="#23201E" strokeWidth={1.6} />
                    <ellipse cx={6} cy={-2} rx={7 * flap} ry={4.5} fill="#A7ABB0" stroke="#23201E" strokeWidth={1.6} />
                    <ellipse cx={0} cy={0} rx={2.4} ry={5.5} fill="#5B5E63" stroke="#23201E" strokeWidth={1.5} />
                  </g>
                );
              })()}
            </g>
          );
        })()}
      </>
    );

    const chuBayOverrides =
      shotId === 'S18' && shotElapsedSec < 0.45
        ? {
            headTiltOffset: 0,
            headPitchOffset: 8,
            leftHandGesture: 'point' as const,
            leftArmTarget: withLowElbowPole(
              { x: -8, y: 44 + Math.sin(clamp01(shotElapsedSec / 0.35) * Math.PI) * 12, elbowBend: -0.55 },
              116,
              'left'
            ),
          }
        : undefined;

    return { camera, lucOverrides, chuBayOverrides, behindCounterNodes };
  },
};
