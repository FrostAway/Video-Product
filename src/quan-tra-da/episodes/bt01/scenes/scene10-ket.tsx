import React from 'react';
import {
  BAN_TIN_SFX,
  type CharacterOverrides,
  EndCard,
  frameOn,
  portraitCharacterToHeadBox,
  WS_CAMERA,
  type SceneDef,
} from '../../../ban-tin';
import { BacTai, CHARACTER_REGISTRY, Cuong, Hung, Khai, Phong, TuanLegacy as Tuan } from '../../../characters';
import { InstallmentNotebook } from '../../../shared/props/InstallmentNotebook';
import { lowElbowPole, naturalElbowBend, withLowElbowPole } from '../../../shared/shots/armIk';
import { MirrorPhone } from '../props';
import {
  assertBt01StandingPose,
  BT01_STAGING,
  computeWalkLaneMotion,
  exitRight,
  pctX,
  pctY,
  PHONG_BT01_OUTFIT,
} from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const chuBayProps = CHARACTER_REGISTRY.chu_bay.definition.baseAppearance.proportions;
const lucProps = CHARACTER_REGISTRY.luc.definition.baseAppearance.proportions;
const khaiProps = CHARACTER_REGISTRY.khai.definition.baseAppearance.proportions;

const { atRest, visitingPositions } = BT01_STAGING;

const CHUBAY_FRONT_X = visitingPositions.bt_walk_lane.khaiStopX;
const CHUBAY_FRONT_Y = visitingPositions.bt_walk_lane.portraitY;
const CHUBAY_FRONT_SCALE = 0.88;

const CHU_FRONT_HEAD_BOX = portraitCharacterToHeadBox({
  portraitX: CHUBAY_FRONT_X,
  portraitY: CHUBAY_FRONT_Y,
  scale: CHUBAY_FRONT_SCALE,
  headRadius: 56,
  torsoHeight: 128,
  shoulderWidth: 88,
  seatDrop: 0,
});

export const scene10Ket: SceneDef = {
  id: 'scene10',
  title: 'SCENE 10 – KẾT (S56–S61)',
  shots: [
    { id: 'S56', beatAnchor: '~0.25 s before b43', framing: 'WS', note: 'WS', start: { beat: 'bt01_b42', at: 'end', offsetSec: 0.25 }, end: { beat: 'bt01_b43', at: 'start' } },
    { id: 'S57', beatAnchor: 'b43', framing: 'MCU', note: 'MCU chu_bay', start: { beat: 'bt01_b43', at: 'start' }, end: { beat: 'bt01_b43', at: 'pauseEnd' } },
    { id: 'S58', beatAnchor: 'b44', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b44', at: 'start' }, end: { beat: 'bt01_b44', at: 'pauseEnd' } },
    { id: 'S59', beatAnchor: 'b45', framing: 'WS', note: 'WS', start: { beat: 'bt01_b45', at: 'start' }, end: { beat: 'bt01_b45', at: 'pauseEnd' } },
    { id: 'S60', beatAnchor: 'b46', framing: 'MCU', note: 'MCU chu_bay', start: { beat: 'bt01_b46', at: 'start' }, end: { beat: 'bt01_b46', at: 'end' } },
    { id: 'S61', beatAnchor: 'pause(b46) 2.0 s', framing: 'CARD', note: 'CARD end', start: { beat: 'bt01_b46', at: 'end' }, end: { beat: 'bt01_b46', at: 'pauseEnd' } },
  ],
  panelCues: [{ id: 'S56_hidden', startShot: 'S56', mode: 'hidden' }],
  sfxCues: [
    { key: 's56_swipe', shotId: 'S56', offsetSec: 0.16, src: BAN_TIN_SFX.swipe, durationInFrames: 12, volume: 0.55 },
    { key: 's61_jingle', shotId: 'S61', offsetSec: 0, src: BAN_TIN_SFX.newsJingle, durationInFrames: 95, volume: 0.5 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, fps, fanMaskId, mouthFor } = ctx;
    if (
      shotId !== 'S56' &&
      shotId !== 'S57' &&
      shotId !== 'S58' &&
      shotId !== 'S59' &&
      shotId !== 'S60' &&
      shotId !== 'S61'
    ) {
      return null;
    }
    if (shotId === 'S61') {
      return {
        ambienceVolume: 0.03,
        fullScreenReplace: <EndCard dataDate="07/12/2026" />,
      };
    }

    // Camera per shot
    let camera = WS_CAMERA;
    if (shotId === 'S57' || shotId === 'S60') {
      camera = frameOn(CHU_FRONT_HEAD_BOX, 'MCU');
    } else if (shotId === 'S58') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    }

    // Tablet ownership: S56 snatch (>=0.16s) -> chu_bay; S59-S60 -> counter
    const tabletHolder =
      shotId === 'S59' || shotId === 'S60'
        ? ('counter' as const)
        : shotId === 'S57' || shotId === 'S58' || (shotId === 'S56' && shotElapsedSec >= 0.16)
          ? ('chu_bay' as const)
          : ('luc' as const);

    // Chu Bay motion & pose
    const chuWalk =
      shotId === 'S56'
        ? computeWalkLaneMotion({
            xStart: atRest.chu_bay.portraitX,
            xEnd: CHUBAY_FRONT_X,
            elapsedSec: shotElapsedSec,
            durationSec: 0.22,
            fps,
            view: 'three_quarter_right',
            gait: 'walk',
            proportions: chuBayProps,
            scale: CHUBAY_FRONT_SCALE,
          })
        : null;

    const chuX = chuWalk ? chuWalk.x : CHUBAY_FRONT_X;
    const chuY = chuWalk ? CHUBAY_FRONT_Y + chuWalk.yOffset : CHUBAY_FRONT_Y;
    const chuScale =
      shotId === 'S56'
        ? atRest.chu_bay.scale + (CHUBAY_FRONT_SCALE - atRest.chu_bay.scale) * clamp01(shotElapsedSec / 0.22)
        : CHUBAY_FRONT_SCALE;

    const s57HeadUp = shotId === 'S57' && shotElapsedSec >= 3.1;

    const chuBayOverrides: CharacterOverrides = (() => {
      if (shotId === 'S56') {
        const snatching = shotElapsedSec >= 0.12;
        return {
          x: chuX,
          y: chuY,
          scale: chuScale,
          view: 'three_quarter_right' as const,
          gesture: 'idle' as const,
          leftLegTarget: chuWalk?.pose?.leftLegTarget,
          rightLegTarget: chuWalk?.pose?.rightLegTarget,
          leftArmTarget: chuWalk?.pose?.leftArmTarget,
          rightArmTarget: snatching
            ? {
                x: 42,
                y: -18,
                elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.5),
                elbowPoint: lowElbowPole({ x: 42, y: -18 }, chuBayProps.armLength, 'right', { maxInward: Infinity }),
              }
            : chuWalk?.pose?.rightArmTarget,
          emotion: 'flat' as const,
          outfitOverride: { glassesPosition: 'low' as const },
        };
      }
      if (shotId === 'S57') {
        return {
          x: CHUBAY_FRONT_X,
          y: CHUBAY_FRONT_Y,
          scale: CHUBAY_FRONT_SCALE,
          view: 'three_quarter_right' as const,
          gesture: 'idle' as const,
          emotion: 'flat' as const,
          tabletTilt: 0,
          outfitOverride: { glassesPosition: s57HeadUp ? ('normal' as const) : ('low' as const) },
          headPitchOffset: s57HeadUp ? -10 : 12,
          eyeLookY: s57HeadUp ? 0 : 0.45,
        };
      }
      if (shotId === 'S59') {
        return {
          x: CHUBAY_FRONT_X,
          y: CHUBAY_FRONT_Y,
          scale: CHUBAY_FRONT_SCALE,
          view: 'three_quarter_right' as const,
          gesture: 'hold_up_book' as const,
          emotion: 'flat' as const,
          outfitOverride: { glassesPosition: 'normal' as const },
          rightHandSlot: <InstallmentNotebook state="held" scale={0.9} />,
        };
      }
      if (shotId === 'S60') {
        return {
          x: CHUBAY_FRONT_X,
          y: CHUBAY_FRONT_Y,
          scale: CHUBAY_FRONT_SCALE,
          view: 'front' as const,
          gesture: 'idle' as const,
          emotion: 'neutral_proud' as const,
          outfitOverride: { glassesPosition: 'normal' as const },
          handGesture: 'count_fingers' as const,
          rightHandCountFingers: { fingersUp: 2, spread: 1 },
          rightArmTarget: withLowElbowPole(
            { x: -34, y: -32, elbowBend: 0.62 },
            chuBayProps.armLength,
            'right',
          ),
        };
      }
      return {
        x: CHUBAY_FRONT_X,
        y: CHUBAY_FRONT_Y,
        scale: CHUBAY_FRONT_SCALE,
        view: 'three_quarter_right' as const,
        gesture: 'idle' as const,
        emotion: 'flat' as const,
      };
    })();

    // Luc overrides
    const lucSeedFromS58 =
      (shotId === 'S58' && shotElapsedSec >= 1.1) || shotId === 'S59' || shotId === 'S60';
    const lucRummaging = shotId === 'S58' && shotElapsedSec < 1.1;
    const lucArmLen = lucProps.armLength;

    const lucOverrides = {
      emotion:
        shotId === 'S58' || shotId === 'S59'
          ? ('awkward_sweat' as const)
          : ('newsreader' as const),
      showSweatDrop: shotId === 'S58' || shotId === 'S59',
      leftHandGesture: lucSeedFromS58 ? ('open' as const) : undefined,
      leftArmTarget: lucRummaging
        ? withLowElbowPole(
            { x: 18 + Math.sin(shotElapsedSec * 14) * 6, y: 74, elbowBend: -0.4 },
            lucArmLen,
            'left',
          )
        : lucSeedFromS58
          ? withLowElbowPole({ x: 26, y: 2, elbowBend: -0.6 }, lucArmLen, 'left')
          : undefined,
      rightArmTarget: lucRummaging
        ? withLowElbowPole(
            { x: -18 - Math.sin(shotElapsedSec * 14) * 6, y: 74, elbowBend: 0.4 },
            lucArmLen,
            'right',
          )
        : undefined,
    };

    // S56 exits: Phong peek back behind fan & Khai exits SCREEN-RIGHT
    const s56PhongP = shotId === 'S56' ? 1 - easeOut(clamp01(shotElapsedSec / 0.25)) : 0;
    const s56PhongX =
      visitingPositions.bt_peek_left.hiddenX +
      (visitingPositions.bt_peek_left.portraitX - visitingPositions.bt_peek_left.hiddenX) * s56PhongP;
    const s56KhaiExit =
      shotId === 'S56'
        ? exitRight({ elapsedSec: shotElapsedSec, durationSec: 0.25, fps, proportions: khaiProps })
        : null;
    if (shotId === 'S56' && s56KhaiExit) {
      assertBt01StandingPose('khai', s56KhaiExit.gesture);
    }

    // S59 staggered pop-ins (0-80ms)
    const popAt = (delaySec: number) => clamp01((shotElapsedSec - delaySec) / 0.08);
    if (shotId === 'S59') {
      assertBt01StandingPose('cuong', 'idle');
      assertBt01StandingPose('hung', 'idle');
      assertBt01StandingPose('tuan', 'idle');
      assertBt01StandingPose('phong', 'idle');
      assertBt01StandingPose('khai', 'idle');
      assertBt01StandingPose('bac_tai', 'idle');
    }

    const behindCounterNodes =
      shotId === 'S59' ? (
        <g data-cast="s59_behind_counter">
          <g opacity={popAt(0)}>
            <Cuong
              instanceId="bt01-cuong-s59"
              x={visitingPositions.bt_behind_counter_left.portraitX - 16}
              y={visitingPositions.bt_behind_counter_left.portraitY}
              scale={visitingPositions.bt_behind_counter_left.scale}
              view="three_quarter_right"
              gesture="idle"
              emotion="cheeky"
              mouthParams={mouthFor('cuong')}
            />
          </g>
          <g opacity={popAt(0.02)}>
            <Hung
              instanceId="bt01-hung-s59"
              x={visitingPositions.bt_behind_counter_right.portraitX + 18}
              y={visitingPositions.bt_behind_counter_right.portraitY}
              scale={visitingPositions.bt_behind_counter_right.scale}
              view="three_quarter_left"
              gesture="idle"
              emotion="cheeky"
              mouthParams={mouthFor('hung')}
            />
          </g>
        </g>
      ) : undefined;

    const stageNodes = (
      <>
        {shotId === 'S56' && (
          <>
            <g mask={`url(#${fanMaskId})`}>
              <Phong
                instanceId="bt01-phong-s56"
                x={s56PhongX}
                y={visitingPositions.bt_peek_left.portraitY}
                scale={visitingPositions.bt_peek_left.scale}
                view="three_quarter_right"
                outfit={PHONG_BT01_OUTFIT}
                gesture="idle"
                emotion="provoking"
                leftHandGripMode="auto"
                customSlots={{ leftHand: <MirrorPhone scale={0.95} /> }}
                mouthParams={mouthFor('phong')}
              />
            </g>
            {s56KhaiExit && (
              <Khai
                instanceId="bt01-khai-s56"
                x={s56KhaiExit.x}
                y={s56KhaiExit.y}
                scale={visitingPositions.bt_enter_right.scale}
                view="three_quarter_right"
                gesture={s56KhaiExit.gesture}
                leftLegTarget={s56KhaiExit.leftLegTarget}
                rightLegTarget={s56KhaiExit.rightLegTarget}
                leftArmTarget={s56KhaiExit.leftArmTarget}
                rightArmTarget={s56KhaiExit.rightArmTarget}
                emotion="smug_neutral"
                mouthParams={mouthFor('khai')}
              />
            )}
          </>
        )}

        {shotId === 'S59' && (
          <>
            <g opacity={popAt(0.04)}>
              <Tuan
                instanceId="bt01-tuan-s59"
                x={visitingPositions.bt_peek_left.portraitX + 12}
                y={visitingPositions.bt_peek_left.portraitY}
                scale={visitingPositions.bt_peek_left.scale}
                view="three_quarter_right"
                gesture="idle"
                emotion="cheeky"
                mouthParams={mouthFor('tuan')}
              />
            </g>
            <g opacity={popAt(0.06)}>
              <Phong
                instanceId="bt01-phong-s59"
                x={visitingPositions.bt_enter_right.portraitX - 24}
                y={visitingPositions.bt_enter_right.portraitY}
                scale={visitingPositions.bt_enter_right.scale}
                view="three_quarter_left"
                outfit={PHONG_BT01_OUTFIT}
                gesture="idle"
                emotion="cheeky"
                leftHandGripMode="auto"
                customSlots={{ leftHand: <MirrorPhone scale={0.95} /> }}
                mouthParams={mouthFor('phong')}
              />
            </g>
            <g opacity={popAt(0.07)}>
              <Khai
                instanceId="bt01-khai-s59"
                x={visitingPositions.bt_enter_right.portraitX + 26}
                y={visitingPositions.bt_enter_right.portraitY}
                scale={visitingPositions.bt_enter_right.scale}
                view="three_quarter_left"
                gesture="idle"
                emotion="smug_neutral"
                mouthParams={mouthFor('khai')}
              />
            </g>
            <g opacity={popAt(0.08)}>
              <BacTai
                instanceId="bt01-bac-tai-s59"
                x={pctX(visitingPositions.bt_peek_right_edge.headXPct)}
                y={pctY(visitingPositions.bt_peek_right_edge.headYPct)}
                scale={visitingPositions.bt_peek_right_edge.scale}
                view="three_quarter_left"
                gesture="idle"
                emotion="cheeky"
                mouthParams={mouthFor('bac_tai')}
              />
            </g>
          </>
        )}
      </>
    );

    return {
      camera,
      tabletHolder,
      lucOverrides,
      chuBayOverrides,
      behindCounterNodes,
      stageNodes,
    };
  },
};
