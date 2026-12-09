import React from 'react';
import glassShatterSfx from '../../../assets/sfx/glass_shatter.wav';
import {
  BAN_TIN_SFX,
  frameOn,
  interpolateCameras,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { TuanLegacy as Tuan } from '../../../characters';
import { tuanLegacyDefinition as tuanDefinition } from '../../../characters/tuan';
import { DevilFacePrint } from '../../../shared/prints/DevilFacePrint';
import { PhoneCase13 } from '../../../shared/props/PhoneCase13';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { GoalReplayScreen } from '../props';
import { assertBt01StandingPose, BT01_HEIGHT, BT01_STAGING, BT01_WIDTH, enterRight } from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { visitingPositions } = BT01_STAGING;

function s30TuanCloseCamera() {
  const tuan = BT01_HEAD_BOXES.tuanRight;
  const zoom = (0.26 * BT01_HEIGHT) / Math.max(20, tuan.headHeight);
  const cropW = BT01_WIDTH / zoom;
  const cropH = BT01_HEIGHT / zoom;
  const x = Math.max(0, Math.min(BT01_WIDTH - cropW, tuan.x - cropW * 0.68));
  const y = Math.max(0, Math.min(BT01_HEIGHT - cropH, tuan.eyeY - cropH * 0.3));
  return { x, y, zoom };
}

export const scene05Mu: SceneDef = {
  id: 'scene05',
  title: 'SCENE 5 – MU (S25–S30)',
  shots: [
    { id: 'S25', beatAnchor: 'b18', framing: 'WS', note: 'WS', start: { beat: 'bt01_b18', at: 'start' }, end: { beat: 'bt01_b18', at: 'pauseEnd' } },
    { id: 'S26', beatAnchor: 'b19', framing: 'MS', note: 'MS tuan', start: { beat: 'bt01_b19', at: 'start' }, end: { beat: 'bt01_b19', at: 'pauseEnd' } },
    { id: 'S27', beatAnchor: 'b20', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b20', at: 'start' }, end: { beat: 'bt01_b20', at: 'end' } },
    { id: 'S28', beatAnchor: 'pause(b20)', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b20', at: 'end' }, end: { beat: 'bt01_b20', at: 'pauseEnd' } },
    { id: 'S29', beatAnchor: 'b21', framing: 'WS', note: 'WS', start: { beat: 'bt01_b21', at: 'start' }, end: { beat: 'bt01_b21', at: 'end' } },
    { id: 'S30', beatAnchor: 'pause(b21)', framing: 'MCU', note: 'close tuan head-to-waist', start: { beat: 'bt01_b21', at: 'end' }, end: { beat: 'bt01_b21', at: 'pauseEnd' } },
  ],
  panelCues: [
    {
      id: 'S25',
      startShot: 'S25',
      mode: 'full',
      theme: 'default',
      content: { kind: 'singleScore', row: { home: 'MU', homeScore: 3, away: 'COVENTRY', awayScore: 1 } },
    },
    {
      id: 'S29',
      startShot: 'S29',
      mode: 'full',
      theme: 'default',
      content: { kind: 'bigText', text: 'MU – HẠNG 19' },
    },
  ],
  lucLayerChanges: [
    { startShot: 'S27', middleLayer: 'mu', outerState: 'held_off', poof: true },
    { startShot: 'S30', middleLayer: 'default', outerState: 'worn', poof: true },
  ],
  sfxCues: [
    { key: 's25_flip', shotId: 'S25', offsetSec: 0, src: BAN_TIN_SFX.panelFlip, durationInFrames: 12, volume: 0.55 },
    { key: 's26_cheer', shotId: 'S26', offsetSec: 0, src: BAN_TIN_SFX.crowdCheerSmall, durationInFrames: 38, volume: 0.5 },
    { key: 's27_poof', shotId: 'S27', offsetSec: 0, src: BAN_TIN_SFX.clothPoof, durationInFrames: 14, volume: 0.55 },
    { key: 's29_trombone', shotId: 'S29', offsetSec: 0, src: BAN_TIN_SFX.sadTrombone, durationInFrames: 42, volume: 0.6 },
    { key: 's30_shatter', shotId: 'S30', offsetSec: 0, src: glassShatterSfx, durationInFrames: 24, volume: 0.55 },
    { key: 's30_poof', shotId: 'S30', offsetSec: 0, src: BAN_TIN_SFX.clothPoof, durationInFrames: 14, volume: 0.35 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, fps, timeSec, mouthFor } = ctx;

    let camera = WS_CAMERA;
    if (shotId === 'S26') {
      camera = frameOn(BT01_HEAD_BOXES.tuanRight, 'MS');
    } else if (shotId === 'S27' || shotId === 'S28') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    } else if (shotId === 'S30') {
      camera = interpolateCameras(WS_CAMERA, s30TuanCloseCamera(), clamp01(shotElapsedSec / 0.2));
    }

    // S27: lift tablet upright above head on "MU muôn năm" (+1.44 s); S28: lower back to counter
    const s27LiftP = shotId === 'S27' && shotElapsedSec >= 1.44 ? clamp01((shotElapsedSec - 1.44) / 0.28) : 0;
    const s28LowerP = shotId === 'S28' ? 1 - clamp01(shotElapsedSec / 0.25) : 0;
    const liftAmount = shotId === 'S27' ? s27LiftP : shotId === 'S28' ? s28LowerP : 0;

    const lucOverrides: Record<string, unknown> = {
      emotion:
        shotId === 'S27'
          ? 'ecstatic'
          : shotId === 'S28'
            ? 'realizing'
            : shotId === 'S29'
              ? 'flat'
              : 'newsreader',
      eyeLookX: shotId === 'S25' && shotElapsedSec >= 0.96 && shotElapsedSec < 2.2 ? 0.5 : 0,
      eyeLookY: shotId === 'S28' ? 0.45 : 0.15,
      headPitchOffset: shotId === 'S28' ? 6 : 0,
    };

    if (liftAmount > 0.01) {
      const lx = 24 + (38 - 24) * liftAmount;
      const ly = 44 + (-132 - 44) * liftAmount;
      const rx = -24 + (-38 - -24) * liftAmount;
      const ry = 44 + (-132 - 44) * liftAmount;
      lucOverrides.tabletTilt = 0.45 * (1 - liftAmount);
      lucOverrides.tabletOffsetY = 21 * (1 - liftAmount);
      lucOverrides.leftArmTarget = withLowElbowPole({ x: lx, y: ly, elbowBend: -0.55 }, 122, 'left');
      lucOverrides.rightArmTarget = withLowElbowPole({ x: rx, y: ry, elbowBend: 0.55 }, 122, 'right');
    }

    const showTuan = shotId === 'S26' || shotId === 'S29' || shotId === 'S30';
    const stageNodes = showTuan
      ? (() => {
          const tuanProps = tuanDefinition.baseAppearance.proportions;
          const enterMotion =
            shotId === 'S26'
              ? enterRight({ elapsedSec: shotElapsedSec, durationSec: 0.4, fps, proportions: tuanProps })
              : null;
          const isWalkingIn = Boolean(enterMotion?.isWalking);
          const waveDismiss =
            shotId === 'S26' && shotElapsedSec >= 3.4 && shotElapsedSec < 4.5
              ? Math.sin((shotElapsedSec - 3.4) * Math.PI * 3.5) * 14
              : 0;
          const s30Distort = shotId === 'S30' ? clamp01(shotElapsedSec / 0.3) : 0;
          const poseName = isWalkingIn ? 'idle' : 'show_phone';
          assertBt01StandingPose('tuan', poseName);

          return (
            <Tuan
              instanceId="bt01-tuan"
              x={enterMotion ? enterMotion.x : visitingPositions.bt_enter_right.portraitX}
              y={enterMotion ? enterMotion.y : visitingPositions.bt_enter_right.portraitY}
              scale={visitingPositions.bt_enter_right.scale}
              view="three_quarter_left"
              gesture={poseName}
              leftLegTarget={enterMotion?.leftLegTarget}
              rightLegTarget={enterMotion?.rightLegTarget}
              leftArmTarget={enterMotion?.isWalking ? enterMotion.leftArmTarget : undefined}
              handGesture={waveDismiss !== 0 ? 'wave' : undefined}
              rightArmTarget={
                waveDismiss !== 0
                  ? {
                      x: -30 + waveDismiss,
                      y: 12,
                      elbowBend: naturalElbowBend('three_quarter_left', 'right', 0.55),
                      elbowPoint: lowElbowPole({ x: -30 + waveDismiss, y: 12 }, 115, 'left', {
                        maxInward: Infinity,
                      }),
                    }
                  : enterMotion?.isWalking
                    ? enterMotion.rightArmTarget
                    : undefined
              }
              emotion={shotId === 'S30' ? 'speechless' : 'ecstatic'}
              showSweatDrop={false}
              outfit={shotId === 'S30' ? { scarfWrap: 'single_tail' } : undefined}
              secondary={
                shotId === 'S30'
                  ? { scarfSway: 0 }
                  : { scarfSway: Math.sin(timeSec * 8) * 0.85 }
              }
              tshirtPrint={{
                component: <DevilFacePrint distort={s30Distort} />,
                wear: 0.5,
              }}
              customSlots={{
                leftHand: <PhoneCase13 side="screen" screen={<GoalReplayScreen />} scale={1.05} />,
              }}
              mouthParams={mouthFor('tuan')}
            />
          );
        })()
      : undefined;

    return {
      camera,
      lucOverrides,
      stageNodes,
    };
  },
};
