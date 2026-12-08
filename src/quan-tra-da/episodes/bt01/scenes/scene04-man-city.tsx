import React from 'react';
import blingSfx from '../../../assets/sfx/bling.wav';
import {
  BAN_TIN_SFX,
  frameOn,
  portraitCharacterToHeadBox,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { Khai } from '../../../characters';
import { khaiDefinition } from '../../../characters/khai';
import { PaperworkPage } from '../../../shared/props/PaperworkPage';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { GoldShopReceipt } from '../props';
import {
  BT01_HEIGHT,
  BT01_STAGING,
  BT01_WIDTH,
  computeWalkLaneMotion,
} from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { atRest, visitingPositions } = BT01_STAGING;
const KHAI_STOP_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: visitingPositions.bt_walk_lane.khaiStopX,
  portraitY: visitingPositions.bt_walk_lane.portraitY,
  scale: visitingPositions.bt_walk_lane.scale,
  headRadius: 52,
  torsoHeight: 138,
  shoulderWidth: 78,
  seatDrop: 0,
});

export const scene04ManCity: SceneDef = {
  id: 'scene04',
  title: 'SCENE 4 – MAN CITY (S19–S24)',
  shots: [
    {
      id: 'S19',
      beatAnchor: 'b15',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b15', at: 'start' },
      end: { beat: 'bt01_b15', at: 'end' },
    },
    {
      id: 'S20',
      beatAnchor: 'pause(b15)',
      framing: 'MS',
      note: 'MS khai',
      start: { beat: 'bt01_b15', at: 'end' },
      end: { beat: 'bt01_b15', at: 'pauseEnd' },
    },
    {
      id: 'S21',
      beatAnchor: 'b16',
      framing: 'MS',
      note: 'MS khai',
      start: { beat: 'bt01_b16', at: 'start' },
      end: { beat: 'bt01_b16', at: 'end' },
    },
    {
      id: 'S22',
      beatAnchor: '~0.5 s',
      framing: 'MS',
      note: 'MS luc',
      start: { beat: 'bt01_b16', at: 'end' },
      end: { beat: 'bt01_b16', at: 'pauseEnd' },
    },
    {
      id: 'S23',
      beatAnchor: 'b17',
      framing: 'INSERT',
      note: 'INSERT receipt',
      start: { beat: 'bt01_b17', at: 'start' },
      end: { beat: 'bt01_b17', at: 'end' },
    },
    {
      id: 'S24',
      beatAnchor: 'pause(b17)',
      framing: 'WS',
      note: 'WS',
      start: { beat: 'bt01_b17', at: 'end' },
      end: { beat: 'bt01_b17', at: 'pauseEnd' },
    },
  ],
  panelCues: [
    {
      id: 'S19',
      startShot: 'S19',
      mode: 'full',
      theme: 'default',
      content: {
        kind: 'singleScore',
        row: {
          home: 'BRENTFORD',
          homeScore: 1,
          away: 'MAN CITY',
          awayScore: 1,
          sub: 'ARSENAL 31 – MAN CITY 27',
        },
      },
    },
  ],
  sfxCues: [
    { key: 's19_flip', shotId: 'S19', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.5 },
    { key: 's19_steps', shotId: 'S19', offsetSec: 2.8, src: BAN_TIN_SFX.footstepsLeather, durationInFrames: 54, volume: 0.55 },
    { key: 's20_boing', shotId: 'S20', offsetSec: 0, src: BAN_TIN_SFX.startleBoing, durationInFrames: 18, volume: 0.6 },
    { key: 's20_flutter', shotId: 'S20', offsetSec: 0, src: BAN_TIN_SFX.paperFlutter, durationInFrames: 26, volume: 0.55 },
    { key: 's21_bling', shotId: 'S21', offsetSec: 3.68, src: blingSfx, durationInFrames: 20, volume: 0.55 },
    { key: 's22_slap', shotId: 'S22', offsetSec: 0, src: BAN_TIN_SFX.paperSlap, durationInFrames: 10, volume: 0.65 },
    { key: 's24_whoosh', shotId: 'S24', offsetSec: 0, src: BAN_TIN_SFX.whooshSmall, durationInFrames: 12, volume: 0.55 },
    { key: 's24_steps', shotId: 'S24', offsetSec: 0.1, src: BAN_TIN_SFX.footstepsLeatherFast, durationInFrames: 26, volume: 0.55 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, timeSec, shotStartById, mouthFor } = ctx;
    const s24Start = shotStartById.get('S24') ?? 9999;
    const s25Start = shotStartById.get('S25') ?? 9999;

    // Cross-scene spill-over: Chú Bảy picks fallen sheet in S24 and finishes in first 0.6 s of S25
    const chuBayTucking = timeSec >= s24Start && timeSec < s25Start + 0.6;
    if (shotId !== 'S19' && shotId !== 'S20' && shotId !== 'S21' && shotId !== 'S22' && shotId !== 'S23' && shotId !== 'S24') {
      if (!chuBayTucking) return null;
      const tuckElapsed = timeSec - s24Start;
      const p = clamp01(tuckElapsed / 1.1);
      const lift = Math.sin(Math.PI * p);
      return {
        chuBayOverrides: {
          headTiltOffset: 0,
          headPitchOffset: 8,
          eyeLookX: 0.15,
          eyeLookY: 0.35,
          leftHandGesture: 'pinch',
          leftArmTarget: withLowElbowPole({ x: -4 - lift * 14, y: 46 - lift * 22, elbowBend: -0.55 }, 116, 'left'),
          leftHandSlot:
            tuckElapsed < 1.05 ? (
              <g transform="scale(0.32) rotate(-12)">
                <PaperworkPage />
              </g>
            ) : undefined,
        },
      };
    }

    if (shotId === 'S23') {
      const p = clamp01(shotElapsedSec / Math.max(0.5, shotDurSec));
      const zoom = 1 + 0.38 * p;
      const wobble = Math.sin(shotElapsedSec * 9) * 1.4;
      const tx = -220 * p;
      const ty = -80 * p;
      return {
        fullScreenReplace: (
          <svg viewBox={`0 0 ${BT01_WIDTH} ${BT01_HEIGHT}`} width="100%" height="100%" style={{ display: 'block', backgroundColor: '#1E1B18' }}>
            <g transform={`translate(${960 + tx}, ${540 + ty}) scale(${zoom}) rotate(${wobble}) translate(-960, -540)`}>
              <GoldShopReceipt variant="insert" />
            </g>
            <g transform={`translate(${245 + wobble * 3}, 890) rotate(-18)`}>
              <rect x={-32} y={-18} width={64} height={36} rx={16} fill="#E8C3A4" stroke="#23201E" strokeWidth={4} />
              <rect x={-10} y={-28} width={44} height={22} rx={10} fill="#E8C3A4" stroke="#23201E" strokeWidth={4} />
            </g>
          </svg>
        ),
      };
    }

    let camera = WS_CAMERA;
    if (shotId === 'S20' || shotId === 'S21') {
      camera = frameOn(KHAI_STOP_HEAD_BOX, 'MS', { offsetX: -0.05 });
    } else if (shotId === 'S22') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    }

    const s22Peeling = shotId === 'S22' && shotElapsedSec >= 0.15;
    const lucOverrides: Record<string, unknown> = {
      emotion: shotId === 'S22' ? 'puzzled_reading' : 'newsreader',
      isOneHandTablet: s22Peeling,
      leftHandGesture: s22Peeling ? 'pinch' : undefined,
      leftArmTarget: s22Peeling
        ? withLowElbowPole(
            { x: -10, y: 38 - clamp01((shotElapsedSec - 0.15) / 0.25) * 46, elbowBend: -0.65 },
            122,
            'left'
          )
        : undefined,
      tabletExtraNode:
        shotId === 'S22'
          ? (() => {
              const slapP = clamp01(shotElapsedSec / 0.14);
              const peelP = clamp01((shotElapsedSec - 0.15) / 0.25);
              const px = (s22Peeling ? 46 : 0) - 6;
              const py = (s22Peeling ? 25 : 21) + (1 - slapP) * 90 - peelP * 70;
              return (
                <g transform={`translate(${px}, ${py}) scale(0.72) rotate(${-6 + peelP * 14})`}>
                  <PaperworkPage marked />
                </g>
              );
            })()
          : undefined,
    };

    const s20Start = shotStartById.get('S20') ?? 0;
    const behindChuBayNodes =
      shotId === 'S19' || shotId === 'S20' || shotId === 'S21' || shotId === 'S24'
        ? (() => {
            if (shotId === 'S19' && shotElapsedSec < 2.6) return null;
            const khaiStopX = visitingPositions.bt_walk_lane.khaiStopX;
            const khaiScale = visitingPositions.bt_walk_lane.scale;
            const khaiProps = khaiDefinition.baseAppearance.proportions;

            const walkMotion =
              shotId === 'S19'
                ? computeWalkLaneMotion({
                    xStart: -120,
                    xEnd: khaiStopX,
                    elapsedSec: shotElapsedSec - 2.8,
                    durationSec: 5.28 - 2.8,
                    fps: ctx.fps,
                    view: 'side_right',
                    gait: 'walk',
                    proportions: khaiProps,
                    scale: khaiScale,
                  })
                : null;
            const runMotion =
              shotId === 'S24' && shotElapsedSec >= 0.18
                ? computeWalkLaneMotion({
                    xStart: khaiStopX,
                    xEnd: 1320,
                    elapsedSec: shotElapsedSec - 0.18,
                    durationSec: 0.42,
                    fps: ctx.fps,
                    view: 'side_right',
                    gait: 'run',
                    proportions: khaiProps,
                    scale: khaiScale,
                    startRampSec: 0.08,
                    stopSettleSec: 0.05,
                  })
                : null;

            const activeMotion = walkMotion ?? runMotion;
            const khaiX = activeMotion ? activeMotion.x : khaiStopX;
            const khaiY = visitingPositions.bt_walk_lane.portraitY + (activeMotion?.yOffset ?? 0);

            const grabWave = shotId === 'S21' ? Math.sin(shotElapsedSec * 12) * 28 : 0;
            const s20Jump = shotId === 'S20' ? Math.sin(clamp01(shotElapsedSec / 0.25) * Math.PI) * 0.06 : 0;
            const s21Glint =
              shotId === 'S21' && shotElapsedSec >= 3.68 && shotElapsedSec < 4.28
                ? Math.sin(((shotElapsedSec - 3.68) / 0.6) * Math.PI)
                : 0;
            const s24Snatch = shotId === 'S24' && shotElapsedSec < 0.18;
            const s19GlanceUp = shotId === 'S19' && shotElapsedSec >= 5.15;
            const swaggerRoll =
              shotId === 'S19' && walkMotion?.isWalking
                ? Math.sin(walkMotion.stridePhase * Math.PI * 2) * 0.018
                : 0;
            const burstElapsed = timeSec - s20Start;
            const showSheets = shotId === 'S20' || shotId === 'S21';

            return (
              <g data-cast="khai_walk_lane">
                <Khai
                  instanceId="bt01-khai"
                  x={khaiX}
                  y={khaiY}
                  scale={khaiScale}
                  view={
                    shotId === 'S20' || shotId === 'S21' || s24Snatch
                      ? 'three_quarter_right'
                      : 'side_right'
                  }
                  gesture="idle"
                  leftLegTarget={activeMotion?.pose?.leftLegTarget}
                  rightLegTarget={activeMotion?.pose?.rightLegTarget}
                  bodyLeanOffset={runMotion ? 8 : shotId === 'S19' ? -5 : 0}
                  squashYOffset={s20Jump + swaggerRoll}
                  headPitchOffset={
                    shotId === 'S20' || shotId === 'S21' || s19GlanceUp
                      ? -12
                      : shotId === 'S19'
                        ? -4
                        : 0
                  }
                  headTiltOffset={s19GlanceUp ? 6 : 0}
                  eyeLookX={shotId === 'S20' || shotId === 'S21' || s19GlanceUp ? 0.45 : 0}
                  eyeLookY={shotId === 'S20' || shotId === 'S21' || s19GlanceUp ? -0.55 : 0}
                  outfit={shotId === 'S20' || shotId === 'S21' ? { glassesPosition: 'askew', glassesAskewSide: 'right' } : undefined}
                  secondary={s21Glint > 0 ? { jewelryGlint: s21Glint } : undefined}
                  emotion={shotId === 'S20' ? 'surprised' : shotId === 'S21' ? 'forced_laugh' : 'smug'}
                  leftHandGesture={shotId === 'S21' ? 'open' : undefined}
                  handGesture={shotId === 'S21' ? 'open' : s24Snatch ? 'pinch' : undefined}
                  leftArmTarget={
                    shotId === 'S19'
                      ? {
                          x: -10,
                          y: 26,
                          elbowBend: naturalElbowBend('side_right', 'left', 0.45),
                          elbowPoint: lowElbowPole({ x: -10, y: 26 }, 122, 'right', { maxInward: Infinity }),
                        }
                      : shotId === 'S21'
                        ? {
                            x: 52 + grabWave,
                            y: -18 - Math.abs(grabWave) * 0.4,
                            elbowBend: naturalElbowBend('three_quarter_right', 'left', 0.5),
                            elbowPoint: lowElbowPole({ x: 52 + grabWave, y: -18 - Math.abs(grabWave) * 0.4 }, 122, 'right', {
                              maxInward: Infinity,
                            }),
                          }
                        : activeMotion?.pose?.leftArmTarget
                  }
                  rightArmTarget={
                    shotId === 'S21'
                      ? {
                          x: 42 - grabWave,
                          y: -14 + Math.abs(grabWave) * 0.3,
                          elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.5),
                          elbowPoint: lowElbowPole({ x: 42 - grabWave, y: -14 + Math.abs(grabWave) * 0.3 }, 122, 'right', {
                            maxInward: Infinity,
                          }),
                        }
                      : s24Snatch
                        ? {
                            x: 82,
                            y: -64,
                            elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.5),
                            elbowPoint: lowElbowPole({ x: 82, y: -64 }, 122, 'right', { maxInward: Infinity }),
                          }
                        : activeMotion?.pose?.rightArmTarget
                  }
                  customSlots={{
                    leftHand:
                      shotId === 'S19' ? (
                        <g transform="rotate(14) scale(0.9)">
                          <rect x={-26} y={-34} width={52} height={68} rx={5} fill="#C69C6D" stroke="#23201E" strokeWidth={3} />
                          <line x1={-16} y1={-18} x2={16} y2={-18} stroke="#5D4037" strokeWidth={3} />
                        </g>
                      ) : undefined,
                    rightHand:
                      s24Snatch && timeSec >= s24Start ? (
                        <GoldShopReceipt variant="held" scale={0.18} />
                      ) : undefined,
                  }}
                  mouthParams={mouthFor('khai')}
                />
                {showSheets &&
                  Array.from({ length: 12 }, (_, idx) => {
                    // Burst mostly up and toward SCREEN-LEFT / out of frame; keep Lực clear
                    const angle = -Math.PI * 0.92 + (idx / 11) * (Math.PI * 0.58);
                    const speed = 170 + (idx % 4) * 65;
                    const spreadT = Math.min(0.75, burstElapsed);
                    const driftT = Math.max(0, burstElapsed - 0.75);
                    const sx = khaiStopX + Math.cos(angle) * speed * spreadT + Math.sin(burstElapsed * 3 + idx) * 18;
                    const sy =
                      visitingPositions.bt_walk_lane.portraitY -
                      105 +
                      Math.sin(angle) * (speed * 0.85) * spreadT +
                      driftT * (55 + (idx % 3) * 16);
                    const rot = idx * 35 + burstElapsed * (idx % 2 === 0 ? 110 : -95);
                    const flipX = Math.cos(burstElapsed * 5 + idx);
                    return (
                      <g
                        key={`sheet-${idx}`}
                        transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(
                          0.55 *
                          (0.4 + 0.6 * Math.abs(flipX))
                        ).toFixed(2)}, 0.55)`}
                      >
                        <PaperworkPage marked={idx % 3 === 0} />
                      </g>
                    );
                  })}
              </g>
            );
          })()
        : undefined;

    const chuBayOverrides = chuBayTucking
      ? (() => {
          const tuckElapsed = timeSec - s24Start;
          const p = clamp01(tuckElapsed / 1.1);
          const lift = Math.sin(Math.PI * p);
          return {
            headTiltOffset: 0,
            headPitchOffset: 8,
            eyeLookX: 0.15,
            eyeLookY: 0.35,
            leftHandGesture: 'pinch' as const,
            leftArmTarget: withLowElbowPole({ x: -4 - lift * 14, y: 46 - lift * 22, elbowBend: -0.55 }, 116, 'left'),
            leftHandSlot:
              tuckElapsed < 1.05 ? (
                <g transform="scale(0.32) rotate(-12)">
                  <PaperworkPage />
                </g>
              ) : undefined,
          };
        })()
      : undefined;

    return { camera, lucOverrides, chuBayOverrides, behindChuBayNodes };
  },
};
