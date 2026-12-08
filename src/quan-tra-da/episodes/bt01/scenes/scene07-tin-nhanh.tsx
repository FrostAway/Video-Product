import React from 'react';
import radioStaticSfx from '../../../assets/sfx/radio_static.wav';
import {
  BAN_TIN_SFX,
  frameTwo,
  WS_CAMERA,
  type CharacterOverrides,
  type SceneDef,
} from '../../../ban-tin';
import { HandFan } from '../../../shared/props/HandFan';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { OngSauRadioArm } from '../props';
import { BT01_HEIGHT, BT01_STAGING, BT01_WIDTH, pctY } from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { atRest } = BT01_STAGING;

const TICKER_TEXT =
  'NEWCASTLE 0–1 SUNDERLAND  •  ASTON VILLA 3–3 CRYSTAL PALACE  •  BOURNEMOUTH 0–2 HULL (HULL LÊN THỨ 9)  •  ';

function continuousPushInCamera(progress: number) {
  const easeIn = progress * progress;
  const targetZoom = WS_CAMERA.zoom * 1.25;
  const fromW = BT01_WIDTH / WS_CAMERA.zoom;
  const toW = BT01_WIDTH / targetZoom;
  const cropW = fromW + (toW - fromW) * easeIn;
  const zoom = BT01_WIDTH / cropW;
  const cropH = BT01_HEIGHT / zoom;

  const targetX = Math.max(0, Math.min(BT01_WIDTH - toW, BT01_HEAD_BOXES.luc.x - toW * 0.62));
  const targetY = Math.max(0, Math.min(BT01_HEIGHT - BT01_HEIGHT / targetZoom, BT01_HEAD_BOXES.luc.eyeY - (BT01_HEIGHT / targetZoom) * 0.35));
  return {
    x: Math.max(0, Math.min(BT01_WIDTH - cropW, WS_CAMERA.x + (targetX - WS_CAMERA.x) * easeIn)),
    y: Math.max(0, Math.min(BT01_HEIGHT - cropH, WS_CAMERA.y + (targetY - WS_CAMERA.y) * easeIn)),
    zoom,
  };
}

export const scene07TinNhanh: SceneDef = {
  id: 'scene07',
  title: 'SCENE 7 – TIN NHANH (S39–S43)',
  shots: [
    { id: 'S39', beatAnchor: 'b28', framing: 'TWO_SHOT', note: 'TWO_SHOT chu_bay+luc', start: { beat: 'bt01_b28', at: 'start' }, end: { beat: 'bt01_b28', at: 'pauseEnd' } },
    { id: 'S40', beatAnchor: 'b29', framing: 'WS', note: 'WS slow push-in', start: { beat: 'bt01_b29', at: 'start' }, end: { beat: 'bt01_b29', at: 'pauseEnd' } },
    { id: 'S41', beatAnchor: 'b30', framing: 'WS', note: '(continue)', start: { beat: 'bt01_b30', at: 'start' }, end: { beat: 'bt01_b30', at: 'pauseEnd' } },
    { id: 'S42', beatAnchor: 'b31', framing: 'WS', note: '(continue)', start: { beat: 'bt01_b31', at: 'start' }, end: { beat: 'bt01_b31', at: 'pauseEnd' } },
    {
      id: 'S43',
      beatAnchor: 'b32',
      framing: 'WS',
      note: '(continue; fast_ticker music stops at the end of b32, inside its 0.5 s pause)',
      start: { beat: 'bt01_b32', at: 'start' },
      end: { beat: 'bt01_b32', at: 'pauseEnd' },
    },
  ],
  panelCues: [
    {
      id: 'S40',
      startShot: 'S40',
      mode: 'full',
      theme: 'default',
      fastFlip: true,
      tickerText: TICKER_TEXT,
      content: { kind: 'singleScore', header: 'TIN NHANH', row: { home: 'NEWCASTLE', homeScore: 0, away: 'SUNDERLAND', awayScore: 1 } },
    },
    {
      id: 'S41',
      startShot: 'S41',
      mode: 'full',
      theme: 'default',
      fastFlip: true,
      tickerText: TICKER_TEXT,
      content: { kind: 'singleScore', header: 'TIN NHANH', row: { home: 'ASTON VILLA', homeScore: 3, away: 'CRYSTAL PALACE', awayScore: 3 } },
    },
    {
      id: 'S43',
      startShot: 'S43',
      mode: 'full',
      theme: 'default',
      fastFlip: true,
      tickerText: TICKER_TEXT,
      content: {
        kind: 'singleScore',
        header: 'TIN NHANH',
        row: { home: 'BOURNEMOUTH', homeScore: 0, away: 'HULL', awayScore: 2, sub: 'HULL LÊN THỨ 9' },
      },
    },
  ],
  rentSteps: [{ startShot: 'S39', amountVnd: 11000, shakeDeg: 5, tallyAdd: 1 }],
  sfxCues: [
    { key: 's39_slap', shotId: 'S39', offsetSec: 0.12, src: BAN_TIN_SFX.fanSlap, durationInFrames: 10, volume: 0.65 },
    { key: 's39_cash', shotId: 'S39', offsetSec: 1.04, src: BAN_TIN_SFX.cashChing, durationInFrames: 22, volume: 0.6 },
    { key: 's40_flip', shotId: 'S40', offsetSec: 0, src: BAN_TIN_SFX.panelFlipFast, durationInFrames: 8, volume: 0.5 },
    {
      key: 's40_fast_ticker',
      shotId: 'S40',
      offsetSec: 0,
      endAt: { beat: 'bt01_b32', at: 'end' },
      src: BAN_TIN_SFX.fastTicker,
      durationInFrames: 300,
      volume: 0.28,
      loop: true,
    },
    { key: 's41_flip', shotId: 'S41', offsetSec: 0, src: BAN_TIN_SFX.panelFlipFast, durationInFrames: 8, volume: 0.5 },
    { key: 's42_static', shotId: 'S42', offsetSec: 0, src: radioStaticSfx, durationInFrames: 95, volume: 0.25 },
    { key: 's43_flip', shotId: 'S43', offsetSec: 0, src: BAN_TIN_SFX.panelFlipFast, durationInFrames: 8, volume: 0.5 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, shotDurSec, timeSec, shotStartById, shotEndById } = ctx;

    const s40Start = shotStartById.get('S40') ?? 0;
    const s43End = shotEndById.get('S43') ?? s40Start + 10;
    const pushProgress = clamp01((timeSec - s40Start) / Math.max(0.5, s43End - s40Start));

    const camera =
      shotId === 'S39'
        ? frameTwo(BT01_HEAD_BOXES.chuBay, BT01_HEAD_BOXES.luc)
        : continuousPushInCamera(pushProgress);

    // S39: luc startled on fan slap (+0.12s); S40-S43: rushing + sweat drop; S43 pause: wipe forehead
    const s39StartleP = shotId === 'S39' && shotElapsedSec >= 0.12 && shotElapsedSec < 0.42 ? (shotElapsedSec - 0.12) / 0.3 : null;
    const s39Jump = s39StartleP !== null ? Math.sin(Math.PI * s39StartleP) * 0.05 : 0;
    const s43PauseWipe = shotId === 'S43' && shotElapsedSec >= shotDurSec - 0.5;
    const isRushing = shotId === 'S40' || shotId === 'S41' || shotId === 'S42' || (shotId === 'S43' && !s43PauseWipe);

    const lucOverrides: CharacterOverrides = {
      emotion:
        shotId === 'S39' && s39StartleP !== null
          ? 'surprised'
          : s43PauseWipe
            ? 'flat'
            : isRushing
              ? 'rushing'
              : 'newsreader',
      showSweatDrop: isRushing,
      squashYOffset: s39Jump,
      eyeLookX:
        shotId === 'S42'
          ? -0.6
          : isRushing
            ? Math.sin(timeSec * 14) * 0.25
            : 0,
      eyeLookY: isRushing ? 0.42 : 0.15,
      isOneHandTablet: s43PauseWipe,
      leftHandGesture: s43PauseWipe ? 'open' : undefined,
      leftArmTarget: s43PauseWipe
        ? withLowElbowPole(
            {
              x: -18 + Math.sin((shotElapsedSec - (shotDurSec - 0.5)) * Math.PI * 4) * 14,
              y: -38,
              elbowBend: -0.65,
            },
            122,
            'left'
          )
        : undefined,
    };

    // Chú Bảy: rises in S39 (0..0.3s) -> stand_lean_over_counter + fan slap; sits back down in S40 (0..0.4s)
    let chuBayOverrides: CharacterOverrides | undefined;
    if (shotId === 'S39') {
      const riseP = clamp01(shotElapsedSec / 0.3);
      const easeRise = 1 - (1 - riseP) ** 2;
      const slapP = shotElapsedSec >= 0.08 && shotElapsedSec < 0.32 ? Math.sin(((shotElapsedSec - 0.08) / 0.24) * Math.PI) : 0;
      chuBayOverrides = {
        x: atRest.chu_bay.portraitX + 95 * easeRise,
        y: atRest.chu_bay.portraitY - 125 * easeRise,
        view: riseP > 0.35 ? 'three_quarter_right' : 'front',
        gesture: riseP > 0.35 ? 'stand_lean_over_counter' : 'sit_low_stool',
        emotion: 'impatient',
        headTiltOffset: 4,
        headPitchOffset: -4,
        eyeLookX: 0.45,
        eyeLookY: -0.2,
        handGesture: 'hold',
        rightArmTarget: {
          x: 68,
          y: 34 + slapP * 18,
          elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.55),
          elbowPoint: lowElbowPole({ x: 68, y: 34 + slapP * 18 }, 116, 'right', { maxInward: Infinity }),
        },
        rightHandSlot: <HandFan scale={0.9} />,
      };
    } else if (shotId === 'S40' && shotElapsedSec < 0.4) {
      const sitP = clamp01(shotElapsedSec / 0.4);
      const easeSit = sitP * sitP;
      chuBayOverrides = {
        x: atRest.chu_bay.portraitX + 95 * (1 - easeSit),
        y: atRest.chu_bay.portraitY - 125 * (1 - easeSit),
        view: sitP < 0.6 ? 'three_quarter_right' : 'front',
        gesture: sitP < 0.6 ? 'stand_lean_over_counter' : 'sit_low_stool',
      };
    }

    const overlayNodes =
      shotId === 'S42' || (shotId === 'S43' && shotElapsedSec < 0.25) ? (
        <OngSauRadioArm
          enterProgress={
            shotId === 'S42'
              ? clamp01(shotElapsedSec / Math.min(0.35, shotDurSec))
              : 1 - clamp01(shotElapsedSec / 0.25)
          }
          y={pctY(84) + (shotId === 'S42' ? Math.sin(timeSec * 10) * 4 : 0)}
        />
      ) : undefined;

    return { camera, lucOverrides, chuBayOverrides, overlayNodes };
  },
};
