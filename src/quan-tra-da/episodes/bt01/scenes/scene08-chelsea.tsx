import React from 'react';
import penScratchSfx from '../../../assets/sfx/pen_scratch.wav';
import {
  BAN_TIN_SFX,
  frameOn,
  WS_CAMERA,
  type CharacterOverrides,
  type SceneDef,
} from '../../../ban-tin';
import { Minh, Phong } from '../../../characters';
import { minhDefinition } from '../../../characters/minh';
import { phongDefinition } from '../../../shared/characters/phong';
import {
  lowElbowPole,
  naturalElbowBend,
  withLowElbowPole,
} from '../../../shared/shots/armIk';
import { MirrorPhone, TrolleySpeaker } from '../props';
import {
  assertBt01StandingPose,
  BT01_STAGING,
  computeWalkLaneMotion,
  exitRight,
  PHONG_BT01_OUTFIT,
} from '../staging';
import { BT01_HEAD_BOXES, clamp01 } from './shared';

const { visitingPositions } = BT01_STAGING;

export const scene08Chelsea: SceneDef = {
  id: 'scene08',
  title: 'SCENE 8 – CHELSEA (S45–S50)',
  shots: [
    { id: 'S45', beatAnchor: 'b34', framing: 'WS', note: 'WS', start: { beat: 'bt01_b34', at: 'start' }, end: { beat: 'bt01_b34', at: 'pauseEnd' } },
    { id: 'S46', beatAnchor: 'b35', framing: 'MS', note: 'MS phong', start: { beat: 'bt01_b35', at: 'start' }, end: { beat: 'bt01_b35', at: 'pauseEnd' } },
    { id: 'S47', beatAnchor: 'b36', framing: 'MS', note: 'MS luc', start: { beat: 'bt01_b36', at: 'start' }, end: { beat: 'bt01_b36', at: 'pauseEnd' } },
    { id: 'S48', beatAnchor: 'b37', framing: 'MCU', note: 'MCU chu_bay', start: { beat: 'bt01_b37', at: 'start' }, end: { beat: 'bt01_b37', at: 'pauseEnd' } },
    { id: 'S49', beatAnchor: 'b38', framing: 'WS', note: 'WS', start: { beat: 'bt01_b38', at: 'start' }, end: { beat: 'bt01_b38', at: 'end' } },
    { id: 'S50', beatAnchor: 'pause(b38)', framing: 'WS', note: 'WS', start: { beat: 'bt01_b38', at: 'end' }, end: { beat: 'bt01_b38', at: 'pauseEnd' } },
  ],
  panelCues: [
    {
      id: 'S45',
      startShot: 'S45',
      mode: 'full',
      theme: 'default',
      tickerText: undefined,
      content: {
        kind: 'singleScore',
        row: { home: 'CHELSEA', homeScore: 3, away: 'LIVERPOOL', awayScore: 0 },
        ballsIntoNet: 3,
      },
    },
  ],
  rentSteps: [{ startShot: 'S48', amountVnd: 15000, tallyAdd: 3, tallyRampSec: 0.5 }],
  lucLayerChanges: [
    { startShot: 'S47', middleLayer: 'chelsea', outerState: 'held_off', poof: true },
    { startShot: 'S50', middleLayer: 'default', outerState: 'worn', poof: true },
  ],
  sfxCues: [
    { key: 's45_net1', shotId: 'S45', offsetSec: 0, src: BAN_TIN_SFX.ballNet, durationInFrames: 10, volume: 0.55 },
    { key: 's45_net2', shotId: 'S45', offsetSec: 0.25, src: BAN_TIN_SFX.ballNet, durationInFrames: 10, volume: 0.55 },
    { key: 's45_net3', shotId: 'S45', offsetSec: 0.5, src: BAN_TIN_SFX.ballNet, durationInFrames: 10, volume: 0.55 },
    { key: 's46_cheer', shotId: 'S46', offsetSec: 0, src: BAN_TIN_SFX.crowdCheerSmall, durationInFrames: 36, volume: 0.5 },
    { key: 's47_poof', shotId: 'S47', offsetSec: 0, src: BAN_TIN_SFX.clothPoof, durationInFrames: 14, volume: 0.55 },
    { key: 's48_scratch1', shotId: 'S48', offsetSec: 2.05, src: penScratchSfx, durationInFrames: 8, volume: 0.5 },
    { key: 's48_scratch2', shotId: 'S48', offsetSec: 2.22, src: penScratchSfx, durationInFrames: 8, volume: 0.5 },
    { key: 's48_scratch3', shotId: 'S48', offsetSec: 2.38, src: penScratchSfx, durationInFrames: 8, volume: 0.5 },
    { key: 's48_cash', shotId: 'S48', offsetSec: 2.38, src: BAN_TIN_SFX.cashChing, durationInFrames: 22, volume: 0.55 },
    { key: 's49_steps', shotId: 'S49', offsetSec: 0, src: BAN_TIN_SFX.footstepsSlow, durationInFrames: 75, volume: 0.4, loop: true },
    {
      key: 's49_sad_tune',
      shotId: 'S49',
      offsetSec: 0,
      endAt: { beat: 'bt01_b38', at: 'pauseEnd' },
      src: BAN_TIN_SFX.sadSpeakerTune,
      durationInFrames: 240,
      volume: (f) => (f > 90 ? Math.max(0.05, 0.35 * (1 - (f - 90) / 45)) : 0.35),
      loop: true,
    },
    { key: 's50_poof', shotId: 'S50', offsetSec: 0, src: BAN_TIN_SFX.clothPoof, durationInFrames: 14, volume: 0.55 },
  ],
  evaluate(ctx) {
    const { shotId, shotElapsedSec, fps, timeSec, shotStartById, shotEndById, mouthFor } = ctx;

    let camera = WS_CAMERA;
    if (shotId === 'S46') {
      camera = frameOn(BT01_HEAD_BOXES.tuanRight, 'MS');
    } else if (shotId === 'S47') {
      camera = frameOn(BT01_HEAD_BOXES.luc, 'MS');
    } else if (shotId === 'S48') {
      camera = frameOn(BT01_HEAD_BOXES.chuBay, 'MCU');
    }

    // S47: thumbs_up on "Chelsea" (+1.84s)
    const s47ThumbsUp = shotId === 'S47' && shotElapsedSec >= 1.84;

    // S49-S50: Minh walk across bt_walk_lane
    const s49Start = shotStartById.get('S49') ?? 0;
    const s50End = shotEndById.get('S50') ?? s49Start + 5;
    const minhWalkMotion =
      shotId === 'S49' || shotId === 'S50'
        ? computeWalkLaneMotion({
            xStart: visitingPositions.bt_walk_lane.portraitXStart,
            xEnd: 1120,
            elapsedSec: timeSec - s49Start,
            durationSec: Math.max(0.5, s50End - s49Start),
            fps,
            view: 'side_right',
            gait: 'walk_slumped',
            proportions: minhDefinition.baseAppearance.proportions,
            scale: visitingPositions.bt_walk_lane.scale,
          })
        : null;

    const lucTrackX = minhWalkMotion
      ? Math.max(-0.75, Math.min(0.55, (minhWalkMotion.x - 729) / 450))
      : 0;

    const lucOverrides: CharacterOverrides = {
      emotion:
        shotId === 'S45'
          ? 'newsreader_excited'
          : shotId === 'S47'
            ? 'ecstatic'
            : shotId === 'S49' || shotId === 'S50'
              ? 'awkward_sweat'
              : 'newsreader',
      eyeLookX: shotId === 'S49' || shotId === 'S50' ? lucTrackX : 0,
      eyeLookY: shotId === 'S49' || shotId === 'S50' ? 0.35 : 0.15,
      isOneHandTablet: s47ThumbsUp,
      leftHandGesture: s47ThumbsUp ? 'thumbs_up' : undefined,
      leftArmTarget: s47ThumbsUp
        ? withLowElbowPole({ x: 24, y: 10, elbowBend: -0.62 }, 122, 'left')
        : undefined,
    };

    // S48: Chú Bảy head down, counts 1->2->3 with CHAR-RIGHT, draws 3 marks with CHAR-LEFT
    let chuBayOverrides: CharacterOverrides | undefined;
    if (shotId === 'S48') {
      const fingersUp: 1 | 2 | 3 | 4 =
        shotElapsedSec < 1.55 ? 1 : shotElapsedSec < 1.82 ? 2 : 3;
      const counting = shotElapsedSec >= 1.2 && shotElapsedSec < 2.15;
      const marking = shotElapsedSec >= 2.05;
      const markBob = marking ? Math.sin((shotElapsedSec - 2.05) * Math.PI * 10) * 10 : 0;
      chuBayOverrides = {
        emotion: 'flat',
        headTiltOffset: 0,
        headPitchOffset: 8,
        eyeLookX: 0.65,
        eyeLookY: -0.6,
        handGesture: counting ? 'count_fingers' : undefined,
        rightHandCountFingers: counting ? { fingersUp, spread: 0.4 } : undefined,
        rightArmTarget: counting
          ? withLowElbowPole({ x: -16, y: 12, elbowBend: 0.55 }, 116, 'right')
          : undefined,
        leftHandGesture: marking ? 'point' : undefined,
        leftArmTarget: marking
          ? withLowElbowPole({ x: -8, y: 44 + markBob, elbowBend: -0.55 }, 116, 'left')
          : undefined,
      };
    }

    // Phong: S46 hops in at bt_enter_right; S49 steps back half a step & watches Minh; S50 exits right (0.3s)
    // Placed in behindChuBayNodes BEFORE Minh in S49-S50 so Minh overlaps Phong cleanly
    const phongNode =
      shotId === 'S46' ||
      shotId === 'S47' ||
      shotId === 'S48' ||
      shotId === 'S49' ||
      (shotId === 'S50' && shotElapsedSec < 0.35)
        ? (() => {
            const s46Enter =
              shotId === 'S46' ? (1 - clamp01(shotElapsedSec / 0.55)) ** 2 * 220 : 0;
            const s46HopY =
              shotId === 'S46' && shotElapsedSec < 0.55
                ? -Math.abs(Math.sin((shotElapsedSec / 0.275) * Math.PI)) * 28
                : 0;
            const s46FlickTag =
              shotId === 'S46' && shotElapsedSec >= 2.24 && shotElapsedSec < 3.36;
            const s49StepBack = shotId === 'S49' ? clamp01(shotElapsedSec / 0.35) * 32 : 0;
            const s50ExitMotion =
              shotId === 'S50'
                ? exitRight({
                    elapsedSec: shotElapsedSec,
                    durationSec: 0.35,
                    fps,
                    proportions: phongDefinition.baseAppearance.proportions,
                    xMark: visitingPositions.bt_enter_right.portraitX + 32,
                  })
                : null;
            const px = s50ExitMotion
              ? s50ExitMotion.x
              : visitingPositions.bt_enter_right.portraitX + (shotId === 'S46' ? s46Enter : s49StepBack);
            const py = s50ExitMotion
              ? s50ExitMotion.y
              : visitingPositions.bt_enter_right.portraitY + s46HopY;
            const phongGesture =
              shotId === 'S46'
                ? shotElapsedSec < 0.55
                  ? 'hop_celebrate'
                  : 'show_off_jacket'
                : shotId === 'S47' || shotId === 'S48'
                  ? 'show_off_jacket'
                  : 'idle';
            assertBt01StandingPose('phong', phongGesture);

            return (
              <Phong
                instanceId="bt01-phong"
                x={px}
                y={py}
                scale={visitingPositions.bt_enter_right.scale}
                view={s50ExitMotion ? s50ExitMotion.view : 'three_quarter_left'}
                outfit={PHONG_BT01_OUTFIT}
                gesture={phongGesture}
                leftLegTarget={s50ExitMotion?.leftLegTarget}
                rightLegTarget={s50ExitMotion?.rightLegTarget}
                rightArmTarget={s50ExitMotion?.rightArmTarget}
                emotion={
                  shotId === 'S46' || shotId === 'S47' || shotId === 'S48'
                    ? 'ecstatic'
                    : 'flat'
                }
                eyeLookX={
                  shotId === 'S47'
                    ? -0.35
                    : shotId === 'S49' && minhWalkMotion
                      ? Math.max(-0.7, Math.min(0.3, (minhWalkMotion.x - px) / 500))
                      : 0
                }
                secondary={
                  s46FlickTag
                    ? { priceTagSway: Math.sin((shotElapsedSec - 2.45) * Math.PI * 5) * 0.9 }
                    : undefined
                }
                leftHandGesture={s46FlickTag ? 'pinch' : undefined}
                leftArmTarget={
                  s46FlickTag
                    ? {
                        x: -14,
                        y: 20,
                        elbowBend: naturalElbowBend('three_quarter_left', 'left', 0.55),
                        elbowPoint: lowElbowPole({ x: -14, y: 20 }, 118, 'left', {
                          maxInward: Infinity,
                        }),
                      }
                    : s50ExitMotion?.leftArmTarget
                }
                leftHandGripMode="grip_palm_open"
                customSlots={{ leftHand: <MirrorPhone side="screen" scale={0.95} /> }}
                mouthParams={mouthFor('phong')}
              />
            );
          })()
        : null;

    const minhNode = minhWalkMotion ? (
      <g data-cast="minh_walk">
        <Minh
          instanceId="bt01-minh"
          x={minhWalkMotion.x}
          y={visitingPositions.bt_walk_lane.portraitY + minhWalkMotion.yOffset - 22}
          scale={visitingPositions.bt_walk_lane.scale}
          view="side_right"
          gesture="idle"
          leftLegTarget={minhWalkMotion.pose?.leftLegTarget}
          rightLegTarget={minhWalkMotion.pose?.rightLegTarget}
          leftArmTarget={minhWalkMotion.pose?.leftArmTarget}
          rightArmTarget={minhWalkMotion.pose?.rightArmTarget}
          headPitchOffset={12}
          outfit={{ scarf: 'scarf_knit', scarfWrap: 'single_tail' }}
          secondary={{ scarfSway: 0 }}
          emotion="sad"
          mouthParams={mouthFor('minh')}
        />
        <TrolleySpeaker
          x={minhWalkMotion.x - 90}
          y={visitingPositions.bt_walk_lane.groundY}
          characterHeight={520 * visitingPositions.bt_walk_lane.scale}
          timeSec={timeSec}
        />
      </g>
    ) : null;

    return {
      camera,
      lucOverrides,
      chuBayOverrides,
      behindChuBayNodes:
        shotId === 'S49' || shotId === 'S50' ? (
          <>
            {phongNode}
            {minhNode}
          </>
        ) : undefined,
      stageNodes:
        shotId === 'S46' || shotId === 'S47' || shotId === 'S48' ? phongNode : undefined,
    };
  },
};
