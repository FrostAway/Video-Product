import React, { useMemo } from 'react';
import { Character } from '@pinla/character-kit/Character';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
} from '@pinla/character-kit/lipsync';
import { AbsoluteFill, Audio, Freeze, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BacTai } from '../../characters/bacTai';
import type { CastComponentProps } from '../../characters/base';
import { ChuBay } from '../../characters/chuBay';
import { Hung } from '../../characters/hung';
import { Luc } from '../../characters/luc';
import { Tuan } from '../../characters/tuan';
import { TraDaStall, TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { StandFan } from '../../sets/tra_da_stall/StandFan';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { HEIGHT, WIDTH } from '../../series.config';
import { Cuong } from '../../shared/characters/cuong';
import { Phong } from '../../shared/characters/phong';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { BackrestChair } from '../../shared/props/BackrestChair';
import { TAI_MOTORBIKE_FOREGROUND_SIGN_TIE, TaiMotorbikeSign } from '../../shared/props/TaiMotorbike';
import { StageSpeakerTag, type StageSpeakerHead } from '../../shared/StageSpeakerTag';
import type { DialogueBeat, GeneratedEpisodeTimeline, SeriesEpisodeProps, SpeakerId } from '../../shared/types';
import { computeSpeakerTagLayout, SPEAKER_NAME_TAGS, SpeakerNameTag } from '../ep02-tien-bo/nameTags';
import {
  ACTORS,
  bacTaiAct,
  CHOP_SEC,
  chopArm,
  chopTime,
  chuBayAct,
  CIRCLE_SEC,
  circleHand,
  cuongAct,
  hungAct,
  lucAct,
  phongAct,
  POOF_SEC,
  POOF_SWAP,
  S06_SEC,
  S11_OPEN_SEC,
  tuanAct,
  withRightHand,
  type ActContext,
} from './acting';
import { AT } from './anchors';
import { toScreen, viewBoxOf, FULL_FRAME, LOW_ANGLE_STRETCH, type Camera, type Viewport } from './camera/camera';
import { clockAt, type FreezeSpan, type SlowMo } from './camera/clock';
import { HALF_FRAME, shotView, splitCameras, splitExit, stretchOf } from './camera/shotCameras';
import { sockets, state, type CastProps } from './cast';
import { EPISODE, useAudio } from './dialogue';
import { heldPlacement, HungHandsOver, SheetAt, type SheetPlacement } from './hungSheet';
import { Ep09Music } from './music';
import {
  BanyanLeaves,
  DustDots,
  Ep09TvScreen,
  FlyingShirt,
  Halo,
  IceBounce,
  MORNING_TITLE,
  MotionTrail,
  SHUTTER_DROP_SEC,
  ShutterOverlay,
  SpeedStreak,
  SplitDivider,
  STREAK_TITLE,
  TitleCard,
} from './props';
import { Ep09Sfx, FLASH_TIMES, TITLE_DELAY_SEC } from './sfx';
import { resolveEp09Shots, S35_LIVE_SEC, SCENE2_FIRST_SHOT, shotByNum, type Ep09Shot } from './shots';
import {
  EP09_COUNTER_LAYOUT,
  EP09_STAGING,
  EP_ENTER_RIGHT,
  EP_PEEK_LEFT,
  PHONG_PEEK_SHOTS,
} from './staging';

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;

export type Ep09Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
};

/** Screen-space overlays. */
const VIEWBOX = `0 0 ${WIDTH} ${HEIGHT}`;

/** Flying shirt travel in performance time: it is above the S07 framing before the freeze starts. */
const FLY_SEC = 0.9;
/** SPEED_RAMP and FREEZE lengths of S07. */
const RAMP_SEC = 8 / 30;
const FREEZE_SEC = 0.6;

/** Slow-mo and freeze spans of the episode. */
const timeSpans = (shots: readonly Ep09Shot[]) => {
  const s = (num: number) => shotByNum(shots, num).startSec;
  const slowMos: SlowMo[] = [
    { from: s(6), to: s(7), rate: 0.3, rampSec: RAMP_SEC },
    { from: s(19), to: s(20), rate: 0.3 },
  ];
  const freezes: FreezeSpan[] = [
    { from: s(7) + RAMP_SEC, to: s(7) + RAMP_SEC + FREEZE_SEC },
    { from: s(35) + S35_LIVE_SEC, to: Infinity },
  ];
  return { slowMos, freezes };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Lực's fingertip over [from, to] seconds of a hand path: the points of a motion trail. */
const handTrail = (lucProps: CastProps, pose: (at: number) => CastProps, from: number, to: number) => {
  if (to - from <= 0.02) return [];
  return Array.from({ length: 10 }, (_, i) => {
    const s = sockets(ACTORS.luc, pose(from + ((to - from) * i) / 9));
    return {
      x: s.rightPalm.x + (s.rightPalm.x - s.rightWrist.x) * 1.2,
      y: s.rightPalm.y + (s.rightPalm.y - s.rightWrist.y) * 1.2,
    };
  });
};

/** S04: where the dropped sheet lies, flat on the table on Hùng's SCREEN-RIGHT side. */
const SHEET_ON_TABLE: SheetPlacement = { x: 366, y: 1214, angleDeg: 9, scaleX: 1.15, scaleY: 0.42 };

/** S07: Lực's name tag in the series style, during the freeze before his line (constant screen size). */
const FreezeNameTag: React.FC<{ lucProps: CastProps; camera: Camera; pop: number }> = ({ lucProps, camera, pop }) => {
  const { worldSockets, appearance } = state(ACTORS.luc, lucProps);
  const radius = appearance.proportions.headRadius * (lucProps.scale ?? 1);
  const top = toScreen(camera, { x: worldSockets.headTop.x, y: worldSockets.headTop.y - radius * 0.5 });
  const face = toScreen(camera, worldSockets.faceCenter);
  const layout = computeSpeakerTagLayout(
    SPEAKER_NAME_TAGS.luc.label,
    top.x,
    top.y,
    face.y,
    radius * camera.zoom,
    []
  );
  return (
    <g
      transform={`translate(${camera.centerX - WIDTH / 2 / camera.zoom} ${camera.centerY - HEIGHT / 2 / camera.zoom}) scale(${1 / camera.zoom})`}
    >
      <SpeakerNameTag speakerId="luc" layout={layout} opacity={pop} scale={0.85 + 0.15 * pop} />
    </g>
  );
};

interface StageProps {
  generated?: GeneratedEpisodeTimeline;
  /** Stage time (real, held during a freeze) and the real composition time. */
  timeSec: number;
  perfSec: number;
  realSec: number;
  camera: Camera;
  viewport?: Viewport;
  /** Split halves tag only their own character. */
  tagOnly?: SpeakerId;
}

const Ep09Stage: React.FC<StageProps> = ({
  generated,
  timeSec,
  perfSec,
  realSec,
  camera,
  viewport = FULL_FRAME,
  tagOnly,
}) => {
  const { fps } = useVideoConfig();

  const { shots } = useMemo(() => resolveEp09Shots(generated), [generated]);
  const stageFrame = Math.round(timeSec * fps);
  const shot =
    shots.find((s) => stageFrame >= Math.round(s.startSec * fps) && stageFrame < Math.round(s.endSec * fps)) ??
    shots[shots.length - 1];
  const num = shot.num;
  const scene: 1 | 2 = num >= SCENE2_FIRST_SHOT ? 2 : 1;
  const t = Math.max(0, timeSec - shot.startSec);
  const dur = shot.endSec - shot.startSec;
  const { slowMos, freezes } = timeSpans(shots);
  const perfAt = (sec: number) => clockAt(sec, slowMos, freezes).perfSec;
  const viewBox = viewBoxOf(camera, viewport);
  const stretch = viewport === FULL_FRAME ? stretchOf(num) : undefined;
  const stretchTransform = (id: SpeakerId) =>
    stretch?.id === id
      ? `translate(0 ${stretch.originY}) scale(1 ${LOW_ANGLE_STRETCH}) translate(0 ${-stretch.originY})`
      : undefined;

  const { beats, tracks, hayAtSec } = useMemo(() => {
    const generatedById = new Map(generated?.beats.map((b) => [b.id, b]));
    const timed: DialogueBeat[] = EPISODE.beats.map((b) => {
      const g = generatedById.get(b.id);
      return g ? { ...b, startSec: g.startSec, endSec: g.endSec } : b;
    });
    return {
      beats: timed,
      hayAtSec: generatedById.get('ep09_b01')?.words.find((w) => w.word.startsWith('hay'))?.startSec ?? 2.98,
      tracks: new Map(
        timed.map((b) => {
          const words = generatedById.get(b.id)?.words;
          return [
            b.id,
            words?.length
              ? fromWordTimings(words.map((w) => ({ word: w.word, start: w.startSec, end: w.endSec })), b.endSec ?? 0)
              : fromTextAndDuration(b.textVn, b.startSec ?? 0, b.endSec ?? 0),
          ] as const;
        })
      ),
    };
  }, [generated]);

  const speaking = beats.find((b) => timeSec >= (b.startSec ?? Infinity) && timeSec < (b.endSec ?? 0));
  const mouth = (id: SpeakerId): Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'> => {
    const track = speaking?.speakerId === id ? tracks.get(speaking.id) : undefined;
    return track
      ? { mouthParams: sampleMouth(track, timeSec), speechCoupling: sampleSpeechCoupling(track, timeSec) }
      : /* From S33 the silent faces keep their emotion's own mouth. */
        num >= 33
        ? {}
        : { mouthParams: NEUTRAL_MOUTH };
  };

  /* The red layer comes off with the hands above the head. */
  const poofAtSec = shotByNum(shots, 6).startSec + S06_SEC.overhead - POOF_SEC * POOF_SWAP;
  const ctx = (id: SpeakerId): ActContext => ({
    num,
    scene,
    t,
    dur,
    timeSec,
    perfSec,
    perfT: Math.max(0, perfSec - perfAt(shot.startSec)),
    speaking: speaking?.speakerId === id,
    hayAtSec,
    poofAtSec,
  });
  const st = EP09_STAGING.characters;

  const hung = hungAct(ctx('hung'));
  const hungProps: CastProps = { ...hung.props, ...mouth('hung') };
  const hungSockets = sockets(ACTORS.hung, hungProps);

  const cuongSeated = scene === 1;
  const cuongProps: CastProps = { ...cuongAct(ctx('cuong')), ...mouth('cuong') };
  const cuongSockets = sockets(ACTORS.cuong, cuongProps);

  const lucState = lucAct(ctx('luc'));
  const lucProps: CastProps = { ...lucState.props, ...mouth('luc') };
  const lucStanding = lucState.standing;

  const chuBayProps: CastProps = { ...chuBayAct(ctx('chu_bay')), ...mouth('chu_bay') };

  /* Phong: slides out over 0.15 s at the first shot of each peek run. */
  const phongPeeking = PHONG_PEEK_SHOTS.has(num);
  let firstOfRun = num;
  while (PHONG_PEEK_SHOTS.has(firstOfRun - 1)) firstOfRun -= 1;
  /* S31 is the relaxed slide (0.25 s), not the quick peek. */
  const slide = clamp01((timeSec - shotByNum(shots, firstOfRun).startSec) / (num === 31 ? 0.25 : 0.15));
  const phongProps: CastProps = { ...phongAct(ctx('phong'), slide), ...mouth('phong') };
  const phongSockets = sockets(ACTORS.phong, phongProps);

  const tuanProps: CastProps | undefined =
    num >= 32 ? { ...mouth('tuan'), ...tuanAct(ctx('tuan'), hungProps) } : undefined;
  /* The hand is redrawn over Hùng once it is on his shoulder. */
  const handOnShoulder = num !== 32 || t > 0.45;
  const tuanArmOver = tuanProps && handOnShoulder ? state(ACTORS.tuan, tuanProps) : undefined;

  const bacTaiProps: CastProps | undefined =
    num === 22 ? { ...bacTaiAct(ctx('bac_tai')), ...mouth('bac_tai') } : undefined;

  const head = (id: keyof typeof ACTORS, props: CastProps): StageSpeakerHead => {
    // A low-angle stretch lifts the head: lift the tag by the same amount.
    const lift =
      stretch?.id === id
        ? (stretch.originY - sockets(ACTORS[id], props).headTop.y) * (LOW_ANGLE_STRETCH - 1)
        : 0;
    return { id, definition: ACTORS[id].def, outfits: ACTORS[id].outfits, props: { ...props, y: (props.y ?? 0) - lift } };
  };
  const heads: StageSpeakerHead[] = [
    head('hung', hungProps),
    ...(num === 27 ? [] : [head('cuong', cuongProps)]),
    head('luc', lucProps),
    ...(scene === 1 ? [head('chu_bay', chuBayProps)] : []),
    ...(phongPeeking ? [head('phong', phongProps)] : []),
    ...(tuanProps ? [head('tuan', tuanProps)] : []),
    ...(bacTaiProps ? [head('bac_tai', bacTaiProps)] : []),
  ];

  const launchSec = shotByNum(shots, 6).startSec + S06_SEC.overhead;
  const flyProgress = (perfSec - perfAt(launchSec)) / FLY_SEC;
  /* The shirt leaves from between his raised hands, clear above his head. */
  const launch = () => {
    const at = lucAct({ ...ctx('luc'), num: 6, t: S06_SEC.overhead, timeSec: launchSec }).props;
    const { leftPalm, rightPalm, headTop } = sockets(ACTORS.luc, at);
    return { x: (leftPalm.x + rightPalm.x) / 2, y: headTop.y - 40 };
  };
  const circleTrail =
    num === 12
      ? handTrail(
          lucProps,
          (at) => withRightHand(lucProps, circleHand(at)),
          Math.max(CIRCLE_SEC.from, t - 0.3),
          Math.min(CIRCLE_SEC.to, t)
        )
      : [];
  const chop = chopTime(timeSec);
  const slashFade = 1 - clamp01((chop - CHOP_SEC.hit) / 0.15);
  const slashTrail =
    num === 30 && chop > CHOP_SEC.raise && slashFade > 0
      ? handTrail(
          lucProps,
          (at) => ({ ...lucProps, rightArmTarget: chopArm(at) }),
          CHOP_SEC.raise,
          Math.min(CHOP_SEC.hit, chop)
        )
      : [];

  const { table_top } = TRA_DA_STALL_ANCHORS;
  const dog = EP09_STAGING.dog[scene];
  const overlay = EP09_STAGING.overlay[scene];
  const tableGlasses = EP09_STAGING.tableGlasses[scene];
  const luc = <Luc instanceId="ep09-luc" {...lucProps} />;
  const cuong = <Cuong instanceId="ep09-cuong" {...cuongProps} />;

  /* S13–S14 halo, fading out over 4 frames at S15. */
  const haloOpacity =
    num === 13 || num === 14 ? 1 : num === 15 ? 1 - (stageFrame - Math.round(shot.startSec * fps)) / 4 : 0;

  /* S07: name tag over the 0.6 s freeze (it pops on real time). */
  const tagElapsed = realSec - freezes[0].from;
  const showFreezeTag = tagElapsed >= 0 && tagElapsed < FREEZE_SEC;

  /* S13: glasses jump at the slam; the dog wakes and watches Hùng until the end of S15. */
  const jump = clamp01((timeSec - AT.slam) / 0.35);
  const glassLift = scene === 1 ? Math.sin(jump * Math.PI) * 10 : 0;
  const dogAlert = timeSec >= AT.slam && num <= 15;
  /* S04 on: the sheet leaves his hand, turns back-side up and lies on the table for the rest of scene 1. */
  const drop = num === 4 ? clamp01(t / 0.32) : 1;
  const sheetOnTable = () => {
    if (drop >= 1) return SHEET_ON_TABLE;
    const lastHeld = hungAct({ ...ctx('hung'), num: 3, t: 0.8, dur: 0.8 });
    const from = heldPlacement(lastHeld.props, lastHeld.sheet!);
    const mix = (a: number, b: number, p = drop) => a + (b - a) * p;
    return {
      x: mix(from.x, SHEET_ON_TABLE.x),
      y: mix(from.y, SHEET_ON_TABLE.y, drop * drop),
      angleDeg: mix(from.angleDeg, SHEET_ON_TABLE.angleDeg),
      scaleX: mix(from.scaleX, SHEET_ON_TABLE.scaleX),
      scaleY: mix(from.scaleY, SHEET_ON_TABLE.scaleY),
    };
  };

  return (
    <svg width={viewport.width} height={viewport.height} viewBox={viewBox} style={{ display: 'block' }}>
      <g transform={`rotate(${camera.rotationDeg} ${camera.centerX} ${camera.centerY})`}>
      <defs>
        <clipPath id="ep09-phong-above-fan">
          <rect x={0} y={0} width={WIDTH} height={EP_PEEK_LEFT.clipY} />
        </clipPath>
      </defs>
      <TraDaStall.Far />
      <Pavement lighting="day" />
      {scene === 1 && <ChuBay instanceId="ep09-chu-bay" {...chuBayProps} />}
      <TraDaStall.Mid
        tvScreen={<Ep09TvScreen scene={scene} />}
        showDog={false}
        counterLayout={EP09_COUNTER_LAYOUT}
      />
      {/* Phong behind the standing fan: clipped at the shoulders, then the fan is drawn again over him. */}
      {phongPeeking && (
        <>
          <g clipPath="url(#ep09-phong-above-fan)">
            <Phong instanceId="ep09-phong" {...phongProps} />
            {scene === 2 && (
              <TeaGlass x={phongSockets.leftPalm.x} y={phongSockets.leftPalm.y + 14} scale={1} fill={0.7} />
            )}
          </g>
          <StandFan />
        </>
      )}

      {/* Behind the table: Lực (seated) and Tuấn */}
      <PlasticStool x={st.luc.x} y={st.luc.seatY} color={st.luc.chairColor} scale={1.3} />
      {!lucStanding && <g transform={stretchTransform('luc')}>{luc}</g>}
      {tuanProps && (
        <>
          <BackrestChair x={st.tuan.x} chairY={st.tuan.seatY} chairColor={st.tuan.chairColor} showCushion={false} backrestSide="left" />
          <Tuan instanceId="ep09-tuan" {...tuanProps} />
        </>
      )}

      <LowTable x={table_top.x + table_top.width * 0.5} y={table_top.y} scale={1.3} lighting="day" showTableAccessories />
      {scene === 1 && num >= 4 && <SheetAt at={sheetOnTable()} sag={1 - drop} />}
      {tableGlasses.map((g) => (
        <TeaGlass key={g.id} x={g.x} y={g.y - glassLift} scale={1.3} fill={g.fill} />
      ))}
      {num === 13 && <IceBounce glasses={tableGlasses} progress={(timeSec - AT.slam) / 0.35} />}
      {/* Side seats */}
      {haloOpacity > 0 && (
        <Halo
          x={hungSockets.faceCenter.x}
          y={(hungSockets.collar.y + hungSockets.faceCenter.y - 110) / 2}
          opacity={haloOpacity}
        />
      )}
      <g transform={`rotate(${hung.chair.wobbleDeg} ${st.hung.x} ${st.hung.seatY})`}>
        <g transform={`translate(${hung.chair.dx} 0)`}>
          <PlasticStool x={st.hung.x} y={st.hung.seatY} color={st.hung.chairColor} scale={1.3} />
        </g>
        <g transform={stretchTransform('hung')}>
          <Hung instanceId="ep09-hung" {...hungProps} />
          {hung.sheet && (
            <>
              <SheetAt at={heldPlacement(hungProps, hung.sheet)} sag={hung.sheet.sag} />
              <HungHandsOver props={hungProps} />
            </>
          )}
        </g>
      </g>
      {hung.glass && (
        <TeaGlass
          x={hung.glass === 'right' ? hungSockets.rightPalm.x : (hungSockets.leftPalm.x + hungSockets.rightPalm.x) / 2}
          y={(hung.glass === 'right' ? hungSockets.rightPalm.y : (hungSockets.leftPalm.y + hungSockets.rightPalm.y) / 2) + 26}
          scale={1.3}
          fill={0.7}
        />
      )}
      {/* Tuấn's CHAR-RIGHT hand again (only the hand), so it rests ON Hùng's shoulder. */}
      {tuanProps && tuanArmOver && (
        <>
          <clipPath id="ep09-tuan-hand">
            <circle
              cx={tuanArmOver.worldSockets.rightPalm.x}
              cy={tuanArmOver.worldSockets.rightPalm.y}
              r={19 * (tuanProps.scale ?? 1)}
            />
          </clipPath>
          <g clipPath="url(#ep09-tuan-hand)">
            <Character
              appearance={tuanArmOver.appearance}
              performance={tuanArmOver.performance}
              x={tuanProps.x}
              y={tuanProps.y}
              scale={tuanProps.scale}
              renderLayer="near_arm_front"
            />
          </g>
        </>
      )}

      <PlasticStool x={st.cuong.x} y={st.cuong.seatY} color={st.cuong.chairColor} scale={1.3} />
      {cuongSeated && (
        <>
          {cuong}
          <TeaGlass x={cuongSockets.leftPalm.x} y={cuongSockets.leftPalm.y + 20} scale={1.1} fill={0.7} />
        </>
      )}

      {/* Shop dog: the set's own layer, moved to this episode's spot (fan_foot origin (140, 1088)) */}
      <g transform={`translate(${dog.x - 140}, ${dog.y - 1088})`}>
        <TraDaStall.Dog
          dogPlacement="fan_foot"
          dogPose={dogAlert ? 'alert' : 'sleep'}
          dogActions={
            scene === 2
              ? [
                  { atSec: perfAt(shotByNum(shots, 27).startSec + 0.9), type: 'wake' },
                  { atSec: perfAt(shotByNum(shots, 27).startSec + 0.9), type: 'look', target: 'frame_left', durationSec: 600 },
                ]
              : dogAlert
                ? [{ atSec: 0, type: 'look', target: 'frame_left', durationSec: 600 }]
                : undefined
          }
        />
      </g>

      {/* Standing by the pole */}
      {lucStanding && <g transform={stretchTransform('luc')}>{luc}</g>}
      {!cuongSeated && num >= 28 && cuong}

      {/* Behind the bike so only his head pokes in */}
      {bacTaiProps && <BacTai instanceId="ep09-bac-tai" {...bacTaiProps} />}
      <TraDaStall.Foreground />
      <TaiMotorbikeSign
        x={FOREGROUND_BIKE_ORIGIN.x + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.x}
        y={FOREGROUND_BIKE_ORIGIN.y + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.y}
        state="parked"
        timeSec={perfSec}
      />

      <rect width={WIDTH} height={HEIGHT} fill={overlay.color} opacity={overlay.opacity} style={{ mixBlendMode: 'multiply' }} />

      {/* Effects */}
      <MotionTrail points={circleTrail} width={9} opacity={0.4} />
      <MotionTrail points={slashTrail} width={16} opacity={0.9 * slashFade} />
      {num === 11 && (
        <DustDots x={phongSockets.rightPalm.x} y={phongSockets.rightPalm.y} progress={(t - S11_OPEN_SEC) / 0.5} />
      )}
      {flyProgress > 0 && flyProgress < 1 && <FlyingShirt {...launch()} progress={flyProgress} />}
      {(num === 6 || num === 7) && (
        <g transform="translate(0 380)">
          <BanyanLeaves variant="green" progress={(perfSec - shotByNum(shots, 6).startSec) / 0.9} />
        </g>
      )}
      {num === 27 && <BanyanLeaves variant="orange" progress={(t - 0.7) / (dur - 0.7)} />}

      </g>

      <StageSpeakerTag
        beats={beats}
        timeSec={timeSec}
        fps={fps}
        viewBox={viewBox}
        heads={tagOnly ? heads.filter((h) => h.id === tagOnly) : heads}
      />
      {showFreezeTag && <FreezeNameTag lucProps={lucProps} camera={camera} pop={clamp01((tagElapsed * fps) / 4)} />}
    </svg>
  );
};

/** Screen-space flashes, transitions and titles; they keep animating over freeze frames. */
const Ep09ScreenOverlays: React.FC<{
  shots: readonly Ep09Shot[];
  num: number;
  streak?: ReturnType<typeof shotView>['streak'];
}> = ({ shots, num, streak }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const s26 = shotByNum(shots, 26);
  const s27 = shotByNum(shots, 27);
  const s35 = shotByNum(shots, 35);
  /* S27: the closed shutter and its title lift off upward in 0.2 s. */
  const lifting = timeSec >= s27.startSec ? clamp01((timeSec - s27.startSec) / 0.2) : 1;

  const flash = num === 1 && FLASH_TIMES.some((at) => frame === Math.round(at * fps));
  const sinceSplit = (frame - Math.round(shotByNum(shots, 16).startSec * fps)) / 6;
  /* S26: 6 px shake for 6 frames when the shutter hits the bottom. */
  const sinceSlam = frame - Math.round((s26.startSec + SHUTTER_DROP_SEC) * fps);
  const jolt = (axis: string) =>
    sinceSlam >= 0 && sinceSlam < 6 ? (random(`ep09-slam-${axis}-${sinceSlam}`) * 2 - 1) * 6 * (1 - sinceSlam / 6) : 0;

  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={VIEWBOX} style={{ position: 'absolute', inset: 0 }}>
      {flash && <rect width={WIDTH} height={HEIGHT} fill="#FFFFFF" opacity={0.3} />}
      {streak && <SpeedStreak progress={streak.progress} direction={streak.direction} />}
      {num >= 16 && num <= 18 && <SplitDivider progress={num === 16 ? sinceSplit : 1} />}
      {timeSec >= s26.startSec && timeSec < s26.endSec && (
        <>
          <g transform={`translate(${jolt('x')} ${jolt('y')}) translate(-8 -14) scale(1.015)`}>
            <ShutterOverlay timeSec={timeSec - s26.startSec} />
          </g>
          <TitleCard lines={MORNING_TITLE} timeSec={timeSec - s26.startSec - TITLE_DELAY_SEC} />
        </>
      )}
      {lifting < 1 && (
        <g transform={`translate(0 ${-HEIGHT * lifting * lifting})`}>
          <ShutterOverlay timeSec={10} />
          <TitleCard lines={MORNING_TITLE} timeSec={10} />
        </g>
      )}
      {/* The title slams in on the freeze frame. */}
      {timeSec >= s35.startSec + S35_LIVE_SEC && (
        <TitleCard lines={STREAK_TITLE} timeSec={timeSec - s35.startSec - S35_LIVE_SEC} />
      )}
    </svg>
  );
};

/** One half of the S16–S18 split screen. */
const SplitHalf: React.FC<{ top: number; slideX: number; children: React.ReactNode }> = ({ top, slideX, children }) => (
  <div
    style={{
      position: 'absolute',
      left: slideX,
      top,
      width: HALF_FRAME.width,
      height: HALF_FRAME.height,
      overflow: 'hidden',
    }}
  >
    {children}
  </div>
);

/** No burned-in subtitles and no end card: both are added outside this composition. */
export const Ep09: React.FC<Ep09Props> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shots } = useMemo(() => resolveEp09Shots(generated), [generated]);
  const beats = (generated?.beats ?? EPISODE.beats) as readonly DialogueBeat[];

  const realSec = frame / fps;
  const { slowMos, freezes } = timeSpans(shots);
  const { stageSec, perfSec } = clockAt(realSec, slowMos, freezes);
  const shot =
    shots.find((s) => frame >= Math.round(s.startSec * fps) && frame < Math.round(s.endSec * fps)) ??
    shots[shots.length - 1];
  const num = shot.num;
  const frameInShot = frame - Math.round(shot.startSec * fps);
  const dur = shot.endSec - shot.startSec;
  const prev = shots[shots.indexOf(shot) - 1] ?? shot;
  const view = shotView(
    num,
    Math.max(0, stageSec - shot.startSec),
    dur,
    { num: prev.num, dur: prev.endSec - prev.startSec },
    frameInShot
  );

  const stage = (camera: Camera, extra: Partial<StageProps> = {}) => (
    <Ep09Stage
      generated={generated}
      timeSec={stageSec}
      perfSec={perfSec}
      realSec={realSec}
      camera={camera}
      {...extra}
    />
  );

  const split = num >= 16 && num <= 18 ? splitCameras(num, frameInShot) : undefined;
  /* SPLIT_V enter: top from SCREEN-LEFT, bottom from SCREEN-RIGHT, 6 frames. */
  const slideIn = num === 16 ? Math.pow(1 - clamp01((frameInShot + 1) / 6), 3) : 0;
  const exit = num === 19 && frameInShot < 6 ? splitExit(frameInShot, view.camera) : undefined;

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {useAudio && <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />}
      <Ep09Music shots={shots} beats={beats} />
      <Ep09Sfx shots={shots} beats={beats} />
      {/* The frozen frame is the performance clock: slow-mo and freezes hold the set ambient and blinks too. */}
      <Freeze frame={perfSec * fps}>
        {split ? (
          <>
            {slideIn > 0 && <AbsoluteFill>{stage(view.camera)}</AbsoluteFill>}
            <SplitHalf top={0} slideX={-WIDTH * slideIn}>
              {stage(split.top, { viewport: HALF_FRAME, tagOnly: 'phong' })}
            </SplitHalf>
            <SplitHalf top={HEIGHT / 2} slideX={WIDTH * slideIn}>
              {stage(split.bottom, { viewport: HALF_FRAME, tagOnly: 'luc' })}
            </SplitHalf>
          </>
        ) : exit ? (
          <>
            <SplitHalf top={HEIGHT / 2} slideX={0}>
              {stage(splitCameras(18, 6).bottom, { viewport: HALF_FRAME, tagOnly: 'luc' })}
            </SplitHalf>
            <div style={{ position: 'absolute', top: 0, width: WIDTH, height: exit.viewport.height }}>
              {stage(exit.camera, { viewport: exit.viewport, tagOnly: 'phong' })}
            </div>
          </>
        ) : (
          stage(view.camera)
        )}
      </Freeze>
      <Ep09ScreenOverlays shots={shots} num={num} streak={view.streak} />
      <EpisodeWatermark />
    </AbsoluteFill>
  );
};
