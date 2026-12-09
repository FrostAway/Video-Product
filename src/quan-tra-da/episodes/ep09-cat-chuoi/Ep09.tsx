import React, { useMemo } from 'react';
import { Character } from '@pinla/character-kit/Character';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
} from '@pinla/character-kit/lipsync';
import { AbsoluteFill, Audio, Freeze, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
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
  chopHand,
  chuBayAct,
  CIRCLE_SEC,
  circleHand,
  cuongAct,
  hungAct,
  lucAct,
  phongAct,
  POOF_SEC,
  S11_OPEN_SEC,
  tuanAct,
  withRightHand,
  type ActContext,
} from './acting';
import { sockets, standingY, state, type CastProps } from './cast';
import { EPISODE, useAudio } from './dialogue';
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
  STREAK_TITLE,
  TitleCard,
} from './props';
import { resolveEp09Shots, S33_LIVE_SEC, SCENE2_FIRST_SHOT } from './shots';
import { EP09_STAGING, EP_ENTER_RIGHT, EP_PEEK_LEFT, PHONG_PEEK_SHOTS } from './staging';

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;

export type Ep09Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
};

/** The set's default master framing. */
const VIEWBOX = `0 0 ${WIDTH} ${HEIGHT}`;

const FLY_SEC = 1.6;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

type Hand = (at: number) => { x: number; y: number };

/** Lực's fingertip over [from, to] seconds of a hand path: the points of a motion trail. */
const handTrail = (lucProps: CastProps, hand: Hand, from: number, to: number) => {
  if (to - from <= 0.02) return [];
  return Array.from({ length: 10 }, (_, i) => {
    const s = sockets(ACTORS.luc, withRightHand(lucProps, hand(from + ((to - from) * i) / 9)));
    return {
      x: s.rightPalm.x + (s.rightPalm.x - s.rightWrist.x) * 1.2,
      y: s.rightPalm.y + (s.rightPalm.y - s.rightWrist.y) * 1.2,
    };
  });
};

/** The flying shirt's start: the poof centre (Lực's upper torso where he stands in S06). */
const poofCentre = () => {
  const view = EP_ENTER_RIGHT.view;
  const scale = EP09_STAGING.characters.luc.scale;
  const y = standingY(ACTORS.luc, EP_ENTER_RIGHT.footY, scale, view);
  const { collar } = sockets(ACTORS.luc, { x: EP_ENTER_RIGHT.x, y, scale, view, gesture: 'idle' });
  return { x: collar.x, y: collar.y + 50 };
};

/** S07: Lực's name tag in the series style, during the freeze before his line. */
const FreezeNameTag: React.FC<{ lucProps: CastProps; pop: number }> = ({ lucProps, pop }) => {
  const { worldSockets, appearance } = state(ACTORS.luc, lucProps);
  const radius = appearance.proportions.headRadius * (lucProps.scale ?? 1);
  const layout = computeSpeakerTagLayout(
    SPEAKER_NAME_TAGS.luc.label,
    worldSockets.headTop.x,
    worldSockets.headTop.y - radius * 0.5,
    worldSockets.faceCenter.y,
    radius,
    []
  );
  return <SpeakerNameTag speakerId="luc" layout={layout} opacity={pop} scale={0.85 + 0.15 * pop} />;
};

const Ep09Stage: React.FC<{ generated?: GeneratedEpisodeTimeline }> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { shots } = useMemo(() => resolveEp09Shots(generated), [generated]);
  const shot =
    shots.find((s) => frame >= Math.round(s.startSec * fps) && frame < Math.round(s.endSec * fps)) ??
    shots[shots.length - 1];
  const num = shot.num;
  const scene: 1 | 2 = num >= SCENE2_FIRST_SHOT ? 2 : 1;
  const t = timeSec - shot.startSec;
  const dur = shot.endSec - shot.startSec;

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
      : { mouthParams: NEUTRAL_MOUTH };
  };

  const poofAtSec = shots[5].startSec + 0.45;
  const ctx = (id: SpeakerId): ActContext => ({
    num,
    scene,
    t,
    dur,
    timeSec,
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

  /* Phong: slides out over 6 frames at the first shot of each peek run. */
  const phongPeeking = PHONG_PEEK_SHOTS.has(num);
  let firstOfRun = num;
  while (PHONG_PEEK_SHOTS.has(firstOfRun - 1)) firstOfRun -= 1;
  const slide = interpolate(frame - Math.round(shots[firstOfRun - 1].startSec * fps), [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phongProps: CastProps = { ...phongAct(ctx('phong'), slide), ...mouth('phong') };
  const phongSockets = sockets(ACTORS.phong, phongProps);

  const tuanProps: CastProps | undefined =
    num >= 32 ? { ...tuanAct(ctx('tuan'), hungProps), ...mouth('tuan') } : undefined;
  const tuanArmOver = tuanProps && (num === 33 || t > 0.45) ? state(ACTORS.tuan, tuanProps) : undefined;

  const bacTaiProps: CastProps | undefined =
    num === 22 ? { ...bacTaiAct(ctx('bac_tai')), ...mouth('bac_tai') } : undefined;

  const head = (id: keyof typeof ACTORS, props: CastProps): StageSpeakerHead => ({
    id,
    definition: ACTORS[id].def,
    outfits: ACTORS[id].outfits,
    props,
  });
  const heads: StageSpeakerHead[] = [
    head('hung', hungProps),
    head('cuong', cuongProps),
    head('luc', lucProps),
    ...(scene === 1 ? [head('chu_bay', chuBayProps)] : []),
    ...(phongPeeking ? [head('phong', phongProps)] : []),
    ...(tuanProps ? [head('tuan', tuanProps)] : []),
    ...(bacTaiProps ? [head('bac_tai', bacTaiProps)] : []),
  ];

  const flyProgress = (timeSec - poofAtSec - POOF_SEC * 0.4) / FLY_SEC;
  const circleTrail =
    num === 12
      ? handTrail(lucProps, circleHand, Math.max(CIRCLE_SEC.from, t - 0.3), Math.min(CIRCLE_SEC.to, t))
      : [];
  const slashFade = 1 - clamp01((t - CHOP_SEC.hit) / 0.15);
  const slashTrail =
    num === 30 && t > CHOP_SEC.raise && slashFade > 0
      ? handTrail(lucProps, chopHand, CHOP_SEC.raise, Math.min(CHOP_SEC.hit, t))
      : [];

  const { table_top } = TRA_DA_STALL_ANCHORS;
  const dog = EP09_STAGING.dog[scene];
  const overlay = EP09_STAGING.overlay[scene];
  const tableGlasses = EP09_STAGING.tableGlasses[scene];
  const luc = <Luc instanceId="ep09-luc" {...lucProps} />;
  const cuong = <Cuong instanceId="ep09-cuong" {...cuongProps} />;

  /* S13–S14 halo, fading out over 4 frames at S15. */
  const haloOpacity =
    num === 13 || num === 14 ? 1 : num === 15 ? 1 - (frame - Math.round(shot.startSec * fps)) / 4 : 0;

  /* S07: the 0.6 s name-tag window. */
  const tagElapsed = num === 7 ? t - 0.3 : -1;

  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={VIEWBOX}>
      <defs>
        <clipPath id="ep09-phong-above-fan">
          <rect x={0} y={0} width={WIDTH} height={EP_PEEK_LEFT.clipY} />
        </clipPath>
      </defs>
      <TraDaStall.Far />
      <Pavement lighting="day" />
      {scene === 1 && <ChuBay instanceId="ep09-chu-bay" {...chuBayProps} />}
      <TraDaStall.Mid tvScreen={<Ep09TvScreen scene={scene} />} showDog={false} />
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
      {!lucStanding && luc}
      {tuanProps && (
        <>
          <BackrestChair x={st.tuan.x} chairY={st.tuan.seatY} chairColor={st.tuan.chairColor} showCushion={false} backrestSide="left" />
          <Tuan instanceId="ep09-tuan" {...tuanProps} />
        </>
      )}

      <LowTable x={table_top.x + table_top.width * 0.5} y={table_top.y} scale={1.3} lighting="day" showTableAccessories />
      {tableGlasses.map((g) => (
        <TeaGlass key={g.id} x={g.x} y={g.y} scale={1.3} fill={g.fill} />
      ))}
      {num === 13 && <IceBounce glasses={tableGlasses} progress={(t - 0.42) / 0.35} />}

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
        <Hung instanceId="ep09-hung" {...hungProps} />
      </g>
      {hung.glass && (
        <TeaGlass
          x={hung.glass === 'right' ? hungSockets.rightPalm.x : (hungSockets.leftPalm.x + hungSockets.rightPalm.x) / 2}
          y={(hung.glass === 'right' ? hungSockets.rightPalm.y : (hungSockets.leftPalm.y + hungSockets.rightPalm.y) / 2) + 26}
          scale={1.3}
          fill={0.7}
        />
      )}
      {/* Tuấn's far arm again, so his hand rests ON Hùng's shoulder. */}
      {tuanProps && tuanArmOver && (
        <Character
          appearance={tuanArmOver.appearance}
          performance={tuanArmOver.performance}
          x={tuanProps.x}
          y={tuanProps.y}
          scale={tuanProps.scale}
          renderLayer="far_arm_front"
        />
      )}

      <PlasticStool x={st.cuong.x} y={st.cuong.seatY} color={st.cuong.chairColor} scale={1.3} />
      {cuongSeated && (
        <>
          {cuong}
          <TeaGlass x={cuongSockets.leftPalm.x} y={cuongSockets.leftPalm.y + 20} scale={1.1} fill={0.7} />
        </>
      )}

      {/* Shop dog: the set's own layer, moved to this episode's spot (set default origin (140, 1088)) */}
      <g transform={`translate(${dog.x - 140}, ${dog.y - 1088})`}>
        <TraDaStall.Dog dogPose="sleep" />
      </g>

      {/* Standing by the pole */}
      {lucStanding && luc}
      {!cuongSeated && cuong}

      {/* Behind the bike so only his head pokes in */}
      {bacTaiProps && <BacTai instanceId="ep09-bac-tai" {...bacTaiProps} />}
      <TraDaStall.Foreground />
      <TaiMotorbikeSign
        x={FOREGROUND_BIKE_ORIGIN.x + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.x}
        y={FOREGROUND_BIKE_ORIGIN.y + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.y}
        state="parked"
        timeSec={timeSec}
      />

      <rect width={WIDTH} height={HEIGHT} fill={overlay.color} opacity={overlay.opacity} style={{ mixBlendMode: 'multiply' }} />

      {/* Effects */}
      <MotionTrail points={circleTrail} width={9} opacity={0.4} />
      <MotionTrail points={slashTrail} width={16} opacity={0.9 * slashFade} />
      {num === 11 && (
        <DustDots x={phongSockets.rightPalm.x} y={phongSockets.rightPalm.y} progress={(t - S11_OPEN_SEC) / 0.4} />
      )}
      {flyProgress > 0 && flyProgress < 1 && <FlyingShirt {...poofCentre()} progress={flyProgress} />}
      {num === 6 && <BanyanLeaves variant="green" progress={t / dur} />}
      {num === 27 && <BanyanLeaves variant="orange" progress={t / dur} />}

      <StageSpeakerTag beats={beats} timeSec={timeSec} fps={fps} viewBox={VIEWBOX} heads={heads} />
      {tagElapsed >= 0 && tagElapsed < 0.6 && (
        <FreezeNameTag lucProps={lucProps} pop={clamp01((tagElapsed * fps) / 4)} />
      )}
    </svg>
  );
};

/** Screen-space transitions and titles; they keep animating over the S33 freeze frame. */
const Ep09ScreenOverlays: React.FC<{ generated?: GeneratedEpisodeTimeline }> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const { shots } = useMemo(() => resolveEp09Shots(generated), [generated]);
  const s26 = shots[25];
  const s33 = shots[32];

  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={VIEWBOX} style={{ position: 'absolute', inset: 0 }}>
      {timeSec >= s26.startSec && timeSec < s26.endSec && (
        <>
          <ShutterOverlay timeSec={timeSec - s26.startSec} />
          <TitleCard lines={MORNING_TITLE} timeSec={timeSec - s26.startSec - SHUTTER_DROP_SEC} />
        </>
      )}
      {timeSec >= s33.startSec && <TitleCard lines={STREAK_TITLE} timeSec={timeSec - s33.startSec} />}
    </svg>
  );
};

/** No burned-in subtitles and no end card: both are added outside this composition. */
export const Ep09: React.FC<Ep09Props> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shots, totalDurationSec } = useMemo(() => resolveEp09Shots(generated), [generated]);
  const beats = generated?.beats ?? EPISODE.beats;
  const freezeFrom = Math.round((shots[shots.length - 1].startSec + S33_LIVE_SEC) * fps);

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {useAudio && <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />}
      <Ep09Music shots={shots} beats={beats as readonly DialogueBeat[]} totalSec={totalDurationSec} />
      {/* S33 is a freeze frame: the whole stage (ambient included) holds its first frame. */}
      <Freeze frame={freezeFrom} active={frame >= freezeFrom}>
        <Ep09Stage generated={generated} />
      </Freeze>
      <Ep09ScreenOverlays generated={generated} />
      <EpisodeWatermark />
    </AbsoluteFill>
  );
};
