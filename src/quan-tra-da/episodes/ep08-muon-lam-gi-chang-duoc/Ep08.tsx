import React, { useMemo } from 'react';
import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
} from '@pinla/character-kit/lipsync';
import { MARKER_TIP_REACH } from '@pinla/character-kit/rigMath';
import { AbsoluteFill, Audio, Freeze, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  Hung,
  hungDefinition,
  hungOutfits,
  Khai,
  khaiDefinition,
  khaiOutfits,
  Luc,
  lucDefinition,
  lucOutfits,
  Tuan,
  tuanDefinition,
  tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { TraDaStall, TRA_DA_STALL_ANCHORS } from '../../sets/TraDaStall';
import type { DogAction } from '../../sets/tra_da_stall/dog/dogTypes';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { HEIGHT, WIDTH } from '../../series.config';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { BackrestChair } from '../../shared/props/BackrestChair';
import { HandFan } from '../../shared/props/HandFan';
import { LeatherBriefcase } from '../../shared/props/LeatherBriefcase';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { lowElbowPole, naturalElbowBend } from '../../shared/shots/armIk';
import { StageSpeakerTag, type StageSpeakerHead } from '../../shared/StageSpeakerTag';
import type {
  DialogueBeat,
  GeneratedEpisodeTimeline,
  OutfitSpec,
  SeriesEmotion,
  SeriesEpisodeProps,
  SpeakerId,
} from '../../shared/types';
import { tuanThighSlap } from './acting';
import { EPISODE, useAudio } from './dialogue';
import { ConfirmationLetter } from './props/ConfirmationLetter';
import {
  BoatPrint,
  FoldedShirt,
  GiftTag,
  GlassCrack,
  LightBeam,
  MarkerCap,
  MarkerPen,
  OpenBriefcase,
  Sparkles,
  TeaSpill,
  TablePage,
  TempleDrop,
} from './props/Effects';
import { LedgerClosed, LedgerOpen } from './props/Ledger';
import { FinalTitle, PageCountTitle } from './props/OnScreenText';
import { BlankPage, FlippingPages, HighlightPage, PaperStack } from './props/PaperStack';
import { signSwingDeg, SponsorSign } from './props/SponsorSign';
import { Ep08TvScreen } from './props/TvScreen';
import { clamp01, lerp } from './props/util';
import { Wallet } from './props/Wallet';
import { resolveScene1, SCENE1_LAST_SHOT, TABLE_PAGE } from './scene1';
import { resolveScene14 } from './scene14';
import { khaiHugged, resolveScene4, S48_LIVE_SEC, SCENE4_FIRST_SHOT } from './scene4';
import { restPose, seatedProps } from './khaiSeat';
import { insertKindOf, insertViewBox, InsertScene } from './inserts';
import { CHU_RIGHT_REST, resolveScene3, SCENE3_FIRST_SHOT } from './scene3';
import { BRIEFCASE_ON_LAP, CIRCLE_OPEN_END, FLAT_SQUASH, LEDGER_FLAT_SCALE, SIGN_INSERT_VIEWBOX, LETTER_FLAT_SCALE, LETTER_ON_COUNTER, resolveScene2, SCENE2_FIRST_SHOT, SCENE2_LAST_SHOT } from './scene2';
import { Ep08Sfx } from './sfx';
import { resolveEp08Shots, type Ep08Shot } from './shots';
import { EP08_STAGING, KHAI_EP08_OUTFIT, LUC_EP08_LAYERS, LUC_EP08_OUTFIT } from './staging';

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;

export type Ep08Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
};

/** The set's default master framing. */
const MASTER_VIEWBOX = `0 0 ${WIDTH} ${HEIGHT}`;

type CastProps = CastComponentProps & { scale?: number };

/** Khải's emotion from a given shot number onward. */
const KHAI_EMOTIONS: ReadonlyArray<readonly [fromShot: number, emotion: SeriesEmotion]> = [
  [14, 'forced_confident'],
  [18, 'caught'],
  [19, 'forced_laugh'],
  [21, 'happy'],
  [23, 'forced_confident'],
  [26, 'embarrassed'],
  [27, 'smug'],
  [29, 'forced_confident'],
  [30, 'caught'],
  [33, 'forced_confident'],
  [34, 'caught'],
  [36, 'angry'],
  [37, 'caught'],
  [43, 'defiant_desperate'],
];

/** Active shot plus frame helpers relative to any shot's start. */
const getShotClock = (shots: Ep08Shot[], frame: number, fps: number) => {
  const startSecOf = (id: string) => shots.find((s) => s.id === id)?.startSec ?? 0;
  const startOf = (id: string) => Math.round(startSecOf(id) * fps);
  const active =
    shots.find((s) => frame >= Math.round(s.startSec * fps) && frame < Math.round(s.endSec * fps)) ??
    shots[shots.length - 1];
  return {
    id: active.id,
    num: parseInt(active.id.slice(1), 10),
    startSecOf,
    /** Frames elapsed since shot `id` started (negative before it). */
    since: (id: string) => frame - startOf(id),
    /** Frames since the active shot started, and its length. */
    local: frame - startOf(active.id),
    length: Math.max(1, Math.round(active.endSec * fps) - startOf(active.id)),
  };
};

/** The set's own tabletop layout (same values as `TraDaStall.Near`), redrawn so Lực can sit behind it. */
/** Screen y of the tabletop's back edge: a palm above this line is clear of the table. */
const TABLE_BACK_EDGE_Y = 1185;
/** Lower bound of the front copy of Khải (above his knees): his legs always stay behind the table. */
const KHAI_FRONT_CLIP_Y = 1070;

const SetTable: React.FC<{ behind?: React.ReactNode; between?: React.ReactNode; glassJump?: number }> = ({
  behind,
  between,
  glassJump = 0,
}) => {
  const { table_top, glass_positions } = TRA_DA_STALL_ANCHORS;
  const centerX = table_top.x + table_top.width * 0.5;
  const fills = [0.78, 0.62, 0.85, 0.7];
  return (
    <g>
      {/* Khải's chair and body are behind the whole table, the far legs included */}
      {behind}
      <LowTable x={centerX} y={table_top.y} scale={1.3} lighting="day" showTableAccessories layer="back_legs" />
      {between}
      <LowTable x={centerX} y={table_top.y} scale={1.3} lighting="day" showTableAccessories layer="front_legs" />
      <LowTable x={centerX} y={table_top.y} scale={1.3} lighting="day" showTableAccessories layer="top" />
      {glass_positions.slice(0, 2).map((g, i) => (
        <TeaGlass key={g.x} x={g.x} y={g.y} scale={1.3} fill={fills[i]} jump={glassJump} />
      ))}
      <SeedPlate x={centerX} y={table_top.y + 5} scale={1.3} />
      {glass_positions.slice(2).map((g, i) => (
        <TeaGlass key={g.x} x={g.x} y={g.y} scale={1.3} fill={fills[i + 2]} jump={glassJump} />
      ))}
    </g>
  );
};

const Ep08Stage: React.FC<{ generated?: GeneratedEpisodeTimeline }> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { shots } = useMemo(() => resolveEp08Shots(generated), [generated]);
  const clock = getShotClock(shots, frame, fps);
  const { num: shotNum, since } = clock;
  const inShots = (from: number, to: number) => shotNum >= from && shotNum <= to;
  /** 0..1 over `durationSec`, starting `delaySec` after shot `id` begins (stays at 1 afterwards). */
  const ramp = (id: string, delaySec: number, durationSec: number) =>
    clamp01((since(id) / fps - delaySec) / durationSec);

  const { beats, tracks } = useMemo(() => {
    const generatedById = new Map(generated?.beats.map((b) => [b.id, b]));
    const timed: DialogueBeat[] = EPISODE.beats.map((b) => {
      const g = generatedById.get(b.id);
      return g ? { ...b, startSec: g.startSec, endSec: g.endSec } : b;
    });
    return {
      beats: timed,
      tracks: new Map(
        timed.map((b) => {
          const words = generatedById.get(b.id)?.words;
          return [
            b.id,
            words?.length
              ? fromWordTimings(
                  words.map((w) => ({ word: w.word, start: w.startSec, end: w.endSec })),
                  b.endSec ?? 0
                )
              : fromTextAndDuration(b.textVn, b.startSec ?? 0, b.endSec ?? 0),
          ] as const;
        })
      ),
    };
  }, [generated]);

  const speaking = beats.find(
    (b) => timeSec >= (b.startSec ?? Infinity) && timeSec < (b.endSec ?? 0)
  );
  const mouth = (id: SpeakerId): Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'> => {
    const track = speaking?.speakerId === id ? tracks.get(speaking.id) : undefined;
    return track
      ? {
          mouthParams: sampleMouth(track, timeSec),
          speechCoupling: sampleSpeechCoupling(track, timeSec),
        }
      : { mouthParams: NEUTRAL_MOUTH };
  };

  const st = EP08_STAGING.characters;
  const sign = EP08_STAGING.sponsorSign;
  /** Framing + acting of S01–S13; null for the later shots (master framing). */
  const s1 = shotNum <= SCENE1_LAST_SHOT ? resolveScene1({ shots, shotNum, frame, fps, generated }) : null;
  // S14a/S14b: hard cut, so Khải never crosses Tuấn on the way to his chair.
  const s14 =
    shotNum === 14
      ? resolveScene14({
          part: clock.id.endsWith('a') ? 'a' : 'b',
          localFrame: clock.local,
          fps,
          timeSec,
          generated,
        })
      : null;
  const s2 =
    shotNum >= SCENE2_FIRST_SHOT && shotNum <= SCENE2_LAST_SHOT
      ? resolveScene2({ shots, shotNum, shotId: clock.id, frame, fps, generated })
      : null;
  const s3 =
    shotNum >= SCENE3_FIRST_SHOT
      ? resolveScene3({ shots, shotNum, shotId: clock.id, frame, fps, generated })
      : null;
  const s4 =
    shotNum >= SCENE4_FIRST_SHOT
      ? resolveScene4({ shots, shotNum, shotId: clock.id, frame, fps, generated })
      : null;
  const insertKind = insertKindOf(shotNum);
  const viewBox = insertKind
    ? insertViewBox(insertKind)
    : (s4?.viewBox ?? s1?.viewBox ?? s14?.viewBox ?? s2?.viewBox ?? s3?.viewBox ?? MASTER_VIEWBOX);
  /** S01–S13: only the speaker gets mouth shapes, so silent faces keep their emotion's mouth. */
  const talk = (id: SpeakerId) => (speaking?.speakerId === id ? mouth(id) : {});

  /* ------------------------------------------------------------------ Chú Bảy */
  const signWrite = s4?.signWrite ?? 0;
  // His CHAR-RIGHT hand rests on the counter top (never floating in the air).
  let chuBayProps: CastProps = { ...st.chu_bay, emotion: 'cold_pro', rightArmTarget: CHU_RIGHT_REST };
  if (shotNum === 44) {
    // Chin up.
    chuBayProps = { ...chuBayProps, headPitchOffset: -9 };
  }
  if (s4?.chuBay) chuBayProps = s4.chuBay;
  if (s2) chuBayProps = { ...chuBayProps, ...s2.chuBay };
  if (s3) chuBayProps = { ...chuBayProps, ...s3.chuBay };
  chuBayProps = { ...chuBayProps, ...mouth('chu_bay') };
  if (s4?.penInSlot) {
    chuBayProps = {
      ...chuBayProps,
      customSlots: {
        rightHand: (
          <g transform={`rotate(${buildCastState(chuBayDefinition, chuBayOutfits, chuBayProps).worldSockets.rightPalm.rotation})`}>
            <MarkerPen reach={MARKER_TIP_REACH} />
          </g>
        ),
      },
    };
  }
  const chuBaySockets = buildCastState(chuBayDefinition, chuBayOutfits, chuBayProps).worldSockets;
  const chuFront = s4?.chuFront ?? false;
  const insertOnly = s4?.insertOnly ?? false;

  /* ------------------------------------------------------------------ Hùng */
  const hungHoldsPage = false;
  const hungBase = { x: st.hung.x, y: st.hung.y, scale: st.hung.scale, view: st.hung.view };
  // Lean back keeps the sit_low_stool seatDrop so the hips stay on the seat top.
  const hungSeatDrop = buildCastState(hungDefinition, hungOutfits, {
    ...hungBase,
    gesture: 'sit_low_stool',
  }).performance.seatDrop;
  const hungPageHand = { x: 80, y: 22 };
  let hungProps: CastProps = {
    ...hungBase,
    gesture: 'lean_back_feet_up',
    seatDropOverride: hungSeatDrop,
    farArmOverFarLeg: true,
    emotion: 'smug',
    tshirtPrint: { component: <CannonPrint />, scale: 0.9, wear: 0.25 },
    customSlots: { rightHand: <SunflowerSeeds scale={0.52} /> },
    ...(hungHoldsPage
      ? {
          leftArmTarget: {
            ...hungPageHand,
            elbowBend: naturalElbowBend(st.hung.view, 'left', 0.5),
            elbowPoint: lowElbowPole(hungPageHand, hungDefinition.baseAppearance.proportions.armLength, 'right', {
              maxInward: Infinity,
            }),
          },
          leftHandGesture: 'hold' as const,
        }
      : {}),
    ...mouth('hung'),
  };
  if (s1) hungProps = { ...hungProps, mouthParams: undefined, ...s1.hung, ...talk('hung') };
  if (s3) hungProps = { ...hungProps, ...s3.hung };
  if (s4) hungProps = { ...hungProps, ...s4.hung };
  const hungPageAt = hungHoldsPage
    ? buildCastState(hungDefinition, hungOutfits, hungProps).worldSockets.leftPalm
    : undefined;

  /* ------------------------------------------------------------------ Lực */
  const poof = shotNum >= 34 ? clamp01((since('S34') + 1) / 7) : 0;
  const outerOff = poof >= 0.4;
  const lucOutfit: OutfitSpec = {
    ...LUC_EP08_OUTFIT,
    layeredTeeOuterState: outerOff ? 'off' : 'on',
    layeredTeePoofProgress: poof,
    colors: outerOff
      ? { ...LUC_EP08_OUTFIT.colors, shirt: LUC_EP08_LAYERS.middleColor, sleeve: LUC_EP08_LAYERS.middleSleeve }
      : LUC_EP08_OUTFIT.colors,
  };
  const lucDx = s3?.lucDx ?? 0;
  let lucProps: CastProps = {
    x: st.luc.x + lucDx,
    y: st.luc.y,
    scale: st.luc.scale,
    view: st.luc.view,
    gesture: 'sit_low_stool',
    emotion: 'sleepy',
    outfit: lucOutfit,
    tshirtPrint: outerOff ? null : { component: <BoatPrint />, scale: 0.9 },
    // Gift tag at the collar, CHAR-LEFT side (SCREEN-RIGHT in front view).
    customSlots: outerOff
      ? undefined
      : {
          torsoFront: (
            <g transform="translate(19, 9)">
              <GiftTag angle={s1?.tagSwingDeg ?? 0} />
            </g>
          ),
        },
    ...mouth('luc'),
  };
  if (s1) lucProps = { ...lucProps, mouthParams: undefined, ...s1.luc, ...talk('luc') };
  if (s3) lucProps = { ...lucProps, ...s3.luc };
  if (s4) lucProps = { ...lucProps, ...s4.luc };

  /* ------------------------------------------------------------------ Tuấn */
  const tuanHasPhone = shotNum === 48;
  const tuanLaughs = false;
  const tuanArmLength = tuanDefinition.baseAppearance.proportions.armLength;
  const tuanPhoneHand = { x: -64, y: -30 };
  const tuanEmotion: SeriesEmotion =
    shotNum === 7
      ? 'skeptical'
      : shotNum === 12
        ? 'puzzled'
        : shotNum === 35
          ? 'longing_gaze'
          : tuanLaughs
            ? 'laughing'
            : 'neutral';
  const tuanSeated: CastProps = {
    x: st.tuan.x,
    y: st.tuan.y,
    scale: st.tuan.scale,
    view: st.tuan.view,
    gesture: 'sit_low_stool',
    emotion: tuanEmotion,
    tshirtPrint: { component: <DevilFacePrint />, wear: 0.5 },
  };
  let tuanProps: CastProps = {
    ...tuanSeated,
    ...(tuanLaughs
      ? {
          poseOverride: tuanThighSlap(clock.local / clock.length),
          seatDropOverride: buildCastState(tuanDefinition, tuanOutfits, tuanSeated).performance.seatDrop,
        }
      : {}),
    ...(tuanHasPhone
      ? {
          leftHandGesture: 'hold' as const,
          leftHandGripMode: 'grip_palm_open' as const,
          customSlots: { leftHand: <PhoneCase13 side="screen" /> },
        }
      : {}),
    ...mouth('tuan'),
  };
  if (s1) tuanProps = { ...tuanProps, mouthParams: undefined, ...s1.tuan, ...talk('tuan') };
  if (s3) tuanProps = { ...tuanProps, ...s3.tuan };
  if (s4) tuanProps = { ...tuanProps, ...s4.tuan };
  if (s2?.tuan.poseOverride) {
    tuanProps = {
      ...tuanProps,
      ...s2.tuan,
      seatDropOverride: buildCastState(tuanDefinition, tuanOutfits, tuanSeated).performance.seatDrop,
    };
  }

  /* ------------------------------------------------------------------ Khải */
  /** Standing in front of the table (S01–S14a), drawn above everything; otherwise seated behind Tuấn. */
  const isKhaiStanding = s1 !== null || (s14 !== null && !s14.seated);
  const cushionSquash = s14?.cushionSquash ?? 0;
  const khaiEmotion = KHAI_EMOTIONS.reduce<SeriesEmotion>(
    (acc, [from, emotion]) => (shotNum >= from ? emotion : acc),
    'forced_confident'
  );
  const khaiArmLength = khaiDefinition.baseAppearance.proportions.armLength;
  // Sunglasses stay slid down after S13.
  const khaiOutfit: OutfitSpec = { ...KHAI_EP08_OUTFIT, glassesPosition: 'low' };

  let khaiProps: CastProps;
  if (s1) {
    khaiProps = {
      ...s1.khai,
      customSlots: {
        stack:
          s1.khaiStack === 'none' ? undefined : (
            <>
              <PaperStack x={0} y={58} width={50} thickness={14} state="held_up" seed={3} />
              <FlippingPages origin={{ x: -8, y: 34 }} width={46} height={52} timeSec={timeSec} />
            </>
          ),
        overhead_item:
          s1.khaiSheet === 'overhead' ? (
            <g transform={`rotate(${s1.sheetDroop})`}>
              <BlankPage />
            </g>
          ) : undefined,
        // One drop at the CHAR-RIGHT temple (SCREEN-LEFT in front view).
        head: s1.templeDrop ? <TempleDrop x={-37} y={50} /> : undefined,
      },
      ...talk('khai'),
    };
  } else if (s14) {
    khaiProps = s14.khai;
  } else if (s2) {
    khaiProps = s2.khai;
  } else if (s4?.khai) {
    khaiProps = {
      ...s4.khai,
      customSlots: s4.khaiHugging ? khaiHugged(<OpenBriefcase openDeg={0} />) : undefined,
    };
  } else if (s3?.khai) {
    khaiProps = s3.khai;
  } else {
    khaiProps = seatedProps(0, { y: st.khai.sit.y + cushionSquash, poseOverride: restPose(0) });
  }
  if (!s1) {
    khaiProps = {
      ...khaiProps,
      outfit: khaiOutfit,
      emotion: khaiProps.emotion ?? khaiEmotion,
      performanceOverride:
        shotNum === 42
          ? { ...khaiProps.performanceOverride, sweat: { level: 3, timeSec } }
          : khaiProps.performanceOverride,
      ...mouth('khai'),
    };
    if (s4?.khaiMouth) khaiProps = { ...khaiProps, mouthParams: s4.khaiMouth };
  }

  /* ------------------------------------------------------------------ set dressing */
  // Fake rack focus: hazed, slightly shrunk background in S01 that resolves after the S02 pull-back.
  const focus = s1?.focus ?? 1;
  const bgScale = lerp(0.98, 1, focus);

  // Shop dog: asleep, wakes and watches Khải from S36, asleep again after S42.
  const dogActions: DogAction[] = [
    { atSec: clock.startSecOf('S36'), type: 'wake' },
    { atSec: clock.startSecOf('S36') + 0.15, type: 'look', target: 'frame_right' },
    { atSec: clock.startSecOf('S43'), type: 'sleep' },
  ];

  const ledgerPage = inShots(41, 41) ? 2 : null;
  const ledgerHighlights = [0, ramp('S41', 0.3, 0.5)];
  /* Counter props lie flat: small and squashed by the set's slight top-down angle. */
  const ledgerEl = (() => {
    if (s2 && s2.ledger.kind !== 'open') {
      return shotNum < 16 || s2.ledger.kind === 'stored' ? (
        <LedgerClosed {...EP08_STAGING.ledger} />
      ) : (
        <LedgerClosed {...EP08_STAGING.ledger} x={s2.ledger.x} y={s2.ledger.y} />
      );
    }
    if (!s2 && shotNum < 16) return <LedgerClosed {...EP08_STAGING.ledger} />;
    const o = s2?.ledger;
    const page = s3 ? s3.ledgerPage : (ledgerPage ?? 1);
    const highlights = s2 ? o!.highlights : ledgerPage ? ledgerHighlights : [1, 1];
    const sx = LEDGER_FLAT_SCALE * (o?.scaleX ?? s3?.ledgerScaleX ?? 1) * (o?.scale ?? 1);
    const sy = LEDGER_FLAT_SCALE * FLAT_SQUASH * (o?.scale ?? 1);
    return (
      <g transform={`translate(${o?.x ?? EP08_STAGING.ledger.openX}, ${o?.y ?? EP08_STAGING.ledger.openY}) scale(${sx}, ${sy})`}>
        <LedgerOpen x={0} y={0} page={page as 1 | 2} highlights={highlights} />
      </g>
    );
  })();
  const letterOnCounter = s2 ? (s2.letter && !s2.letter.held ? s2.letter : null) : shotNum >= 27 ? { ...LETTER_ON_COUNTER, scale: LETTER_FLAT_SCALE, rot: -3, circle: CIRCLE_OPEN_END, flat: 1 } : null;
  const letterEl = letterOnCounter && (
    <g
      transform={`translate(${letterOnCounter.x}, ${letterOnCounter.y}) rotate(${letterOnCounter.rot}) scale(${letterOnCounter.scale}, ${letterOnCounter.scale * (1 - (1 - FLAT_SQUASH) * letterOnCounter.flat)})`}
    >
      <ConfirmationLetter circleProgress={letterOnCounter.circle} />
    </g>
  );
  const insertShot = insertKind !== null;

  const penOnCounter = s4 ? s4.penOnCounter : { capped: true };
  const penDraw = s4?.pen && (chuFront || s4.pen.y < 905) ? s4.pen : null;
  const penWorld = penDraw && (
    <g transform={`translate(${penDraw.x}, ${penDraw.y}) rotate(${penDraw.angle})`}>
      <MarkerPen reach={MARKER_TIP_REACH} capped={penDraw.capped} />
    </g>
  );
  const capWorld = s4?.cap && (
    <g transform={`translate(${s4.cap.x}, ${s4.cap.y}) rotate(${s4.cap.rot})`}>
      <MarkerCap x={0} y={0} />
    </g>
  );

  const heads: StageSpeakerHead[] = [
    { id: 'chu_bay', definition: chuBayDefinition, outfits: chuBayOutfits, props: chuBayProps },
    { id: 'hung', definition: hungDefinition, outfits: hungOutfits, props: hungProps },
    { id: 'luc', definition: lucDefinition, outfits: lucOutfits, props: lucProps },
    { id: 'tuan', definition: tuanDefinition, outfits: tuanOutfits, props: tuanProps },
    { id: 'khai', definition: khaiDefinition, outfits: khaiOutfits, props: khaiProps },
  ];

  const chair = {
    ...st.khai.sit,
    x: st.khai.sit.x + (s3?.khaiChair.x ?? 0),
    chairY: st.khai.sit.chairY + (s3?.khaiChair.y ?? 0),
  };
  // Hands rest on his knees (behind the tabletop); once a palm clears the table's back edge the upper body is
  // also drawn in front of it, so the arm never cuts through the tabletop.
  const khaiFrontPalms = (() => {
    if (isKhaiStanding) return [];
    const w = buildCastState(khaiDefinition, khaiOutfits, khaiProps).worldSockets;
    return [w.leftPalm, w.rightPalm].filter((p) => p.y < TABLE_BACK_EDGE_Y + 37);
  })();
  const khaiHandsUp = khaiFrontPalms.length > 0;
  const khaiHandOnTable =
    !isKhaiStanding && shotNum >= 27 && [buildCastState(khaiDefinition, khaiOutfits, khaiProps).worldSockets.leftPalm].some((p) => p.y > TABLE_BACK_EDGE_Y - 20);

  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
      <defs>
        {/* Front copy of Khải: only above his knees, so nothing of his legs can show through the tabletop. */}
        <clipPath id="ep08-khai-upper">
          <rect x={0} y={0} width={WIDTH} height={KHAI_FRONT_CLIP_Y} />
        </clipPath>
        <clipPath id="ep08-khai-slam">
          <rect x={520} y={1090} width={300} height={175} />
        </clipPath>
        <clipPath id="ep08-ledger-reach">
          <rect x={520} y={870} width={290} height={150} />
        </clipPath>
        <clipPath id="ep08-sign-reach">
          <rect x={sign.x - 6} y={sign.y - 12} width={sign.width + 30} height={sign.height + 24} />
        </clipPath>
      </defs>
      {/* Unscaled backdrop so the shrunk background never shows a black edge */}
      {focus < 1 && <TraDaStall.Far />}
      <g transform={`translate(${WIDTH / 2}, ${HEIGHT / 2}) scale(${bgScale}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`}>
        <TraDaStall.Far />
        <Pavement lighting="day" />
        {!chuFront && <ChuBay instanceId="ep08-chu-bay" {...chuBayProps} />}
        <TraDaStall.Mid
          tvScreen={<Ep08TvScreen />}
          dogPose="sleep"
          dogActions={dogActions}
          counterLayout={EP08_STAGING.counterLayout}
        />
        {penOnCounter && (
          <g transform={`translate(${EP08_STAGING.markerPen.x}, ${EP08_STAGING.markerPen.y})`}>
            <MarkerPen reach={MARKER_TIP_REACH} capped={penOnCounter.capped} />
          </g>
        )}
        {!chuFront && penWorld}
        {!chuFront && capWorld}
        {ledgerEl}
        {/* Chú Bảy's hands pass in front of the ledger while he pulls and pushes it */}
        {s2?.chuBayArmsFront && (
          <g clipPath="url(#ep08-ledger-reach)">
            <ChuBay instanceId="ep08-chu-bay-ledger-arms" {...chuBayProps} renderLayer="arms_front" />
          </g>
        )}
        {letterEl}
        <SponsorSign
          // Held still while he writes on it.
          swingDeg={clock.id === 'S45b' ? 0 : signSwingDeg(timeSec)}
          circleProgress={s2 ? s2.signCircle : shotNum >= 27 ? 1 : 0}
          writeProgress={signWrite}
          penTipAt={s4?.penInSlot ? chuBaySockets.penTip : undefined}
          tall={s4?.signTall ?? false}
        />
        {/* Out on the sidewalk next to the sign: in front of the counter, behind Khải and Tuấn */}
        {chuFront && !insertOnly && <ChuBay instanceId="ep08-chu-out" {...chuBayProps} />}
        {chuFront && !insertOnly && penWorld}
        {chuFront && !insertOnly && capWorld}
        {!insertOnly && (
          <>
        {/* Back seat and Lực, behind the table */}
        <PlasticStool {...st.luc.stool} x={st.luc.stool.x + lucDx} />
        <Luc instanceId="ep08-luc" {...lucProps} />
        {(s1?.stacks.luc.kind ?? 'lap') === 'lap' && (
          // Kept to his CHAR-RIGHT side so the boat print stays visible.
          <PaperStack {...st.luc.paperStack} x={st.luc.paperStack.x - 66 + lucDx} y={st.luc.paperStack.y + 12} seed={2} />
        )}
        {/* The blue outer layer, folded on his CHAR-LEFT thigh (tag edge and half the boat print show) */}
        {outerOff && <FoldedShirt x={st.luc.x + lucDx + 38} y={1172} />}
        <SetTable
          glassJump={s3?.glassJump ?? 0}
          behind={
            <>
              {/* Chair and Khải (legs included) sit behind the far table legs */}
        <BackrestChair
          x={chair.x}
          chairY={chair.chairY}
          chairColor={chair.chairColor}
          stoolScale={chair.stoolScale}
          showCushion={false}
        />
        {/* His yellow cushion (same art as the shared chair), squashed when he drops onto it */}
        <rect
          x={chair.x - 36}
          y={chair.chairY - 22 + cushionSquash}
          width={72}
          height={18 - cushionSquash}
          rx={Math.min(6, (18 - cushionSquash) / 2)}
          fill={chair.cushionColor}
          stroke="#1E1A18"
          strokeWidth={2.4}
        />
        <path
          d={`M ${chair.x - 24} ${chair.chairY - 13 + cushionSquash / 2} h 16 M ${chair.x + 6} ${chair.chairY - 13 + cushionSquash / 2} h 16`}
          stroke={chair.cushionShade}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {!isKhaiStanding && <Khai instanceId="ep08-khai" {...khaiProps} />}
            </>
          }
          between={
            <>
              {(() => {
                if (shotNum >= 43) return null;
                const bc = s2?.briefcase ?? (shotNum >= 27 ? { ...BRIEFCASE_ON_LAP, openDeg: 70 } : null);
                const at = bc ?? st.khai.parkedBriefcase;
                const letter = shotNum === 21 ? s2?.letter : null;
                return (
                  <g transform={`translate(${at.x}, ${at.y}) scale(${st.khai.parkedBriefcase.scale})`}>
                    <OpenBriefcase openDeg={bc?.openDeg ?? 0}>
                      {letter && (
                        <g transform={`translate(${(letter.x - at.x) / st.khai.parkedBriefcase.scale}, ${(letter.y - at.y) / st.khai.parkedBriefcase.scale}) scale(${letter.scale / st.khai.parkedBriefcase.scale})`}>
                          <ConfirmationLetter />
                        </g>
                      )}
                    </OpenBriefcase>
                  </g>
                );
              })()}
            </>
          }
        />
        {s1?.stacks.luc.kind === 'held' && (
          <PaperStack {...s1.stacks.luc} width={68} thickness={st.luc.paperStack.thickness} state="held_up" seed={2} />
        )}
        {(shotNum >= 11 || (s1 && shotNum === 10 && !s1.fallingSheet && s1.khaiSheet === 'none')) && (
          <TablePage x={TABLE_PAGE.x} y={TABLE_PAGE.y} />
        )}
        {s3?.walletOpen && <Wallet {...EP08_STAGING.wallet} notesFrame={shotNum >= 30 ? since('S30') : -1} />}

        {/* Side seats */}
        <PlasticStool {...st.hung.stool} />
        <PlasticStool {...st.hung.footstool} />
        <Hung instanceId="ep08-hung" {...hungProps} />
        {(!s1 || s1.stacks.hung.kind === 'lap') && <PaperStack {...st.hung.paperStack} seed={3} />}
        {s1?.stacks.hung.kind === 'held' && (
          <PaperStack {...s1.stacks.hung} width={76} thickness={st.hung.paperStack.thickness} state="held_up" seed={3} />
        )}
        {/* Upper body in front of the tabletop while a hand is raised above it (Tuấn still covers him) */}
        {khaiHandsUp && (
          <g clipPath="url(#ep08-khai-upper)">
            <Khai instanceId="ep08-khai-front" {...khaiProps} />
          </g>
        )}
        {/* His hand lying on / slamming onto the tabletop is drawn over the tabletop */}
        {!isKhaiStanding && khaiHandOnTable && (
          <g clipPath="url(#ep08-khai-slam)">
            <Khai instanceId="ep08-khai-arm" {...khaiProps} renderLayer="arms_front" />
          </g>
        )}
        <PlasticStool {...st.tuan.stool} />
        <Tuan instanceId="ep08-tuan" {...tuanProps} />
        {(!s1 || s1.stacks.tuan.kind === 'lap') && (
          <PaperStack {...(shotNum >= 20 ? st.tuan.paperStackFar : st.tuan.paperStack)} />
        )}
        {s1?.stacks.tuan.kind === 'held' && (
          <PaperStack {...s1.stacks.tuan} width={62} thickness={st.tuan.paperStack.thickness} state="held_up" />
        )}
          </>
        )}
      </g>
      {focus < 1 && (
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#F3EBDD" opacity={0.45 * (1 - focus)} />
      )}

      {s1?.beamAt && <LightBeam x={s1.beamAt.x} bottomY={s1.beamAt.y - 30} opacity={s1.beamOpacity} />}
      {/* Khải: standing in front of the table (S01–S13), then seated on the side chair */}
      {isKhaiStanding && <Khai instanceId="ep08-khai" {...khaiProps} />}
      {s1?.beamAt && (
        <Sparkles x={s1.beamAt.x} y={s1.beamAt.y - 60} timeSec={timeSec} opacity={s1.beamOpacity} />
      )}
      {/* The stack in mid-air on its way back to Hùng */}
      {s1?.stacks.hung.kind === 'flying' && (
        <g transform={`rotate(${s1.stacks.hung.angle}, ${s1.stacks.hung.x}, ${s1.stacks.hung.y})`}>
          <PaperStack x={s1.stacks.hung.x} y={s1.stacks.hung.y} width={72} thickness={30} state="held_up" seed={3} />
        </g>
      )}
      {s1?.fallingSheet && <TablePage x={s1.fallingSheet.x} y={s1.fallingSheet.y} />}
      {s1?.glass && (
        <g transform={`rotate(${s1.glass.tiltDeg}, ${s1.glass.x}, ${s1.glass.y})`}>
          <TeaGlass x={s1.glass.x} y={s1.glass.y + 22} scale={1.3} fill={s1.glass.tiltDeg > 40 ? 0.35 : 0.75} />
        </g>
      )}
      {s1?.spill && <TeaSpill {...s1.spill} />}
      {s1?.sheetEdge && (
        <g transform={`translate(${s1.sheetEdge.x}, ${s1.sheetEdge.y}) rotate(7)`}>
          <BlankPage />
        </g>
      )}

      {/* Letter held in Khải's hands (S21–S22), over him */}
      {s2?.letter?.held && shotNum !== 21 && (
        <g transform={`translate(${s2.letter.x}, ${s2.letter.y}) rotate(${s2.letter.rot}) scale(${s2.letter.scale}, ${s2.letter.scale * (1 - (1 - FLAT_SQUASH) * s2.letter.flat)})`}>
          <ConfirmationLetter />
        </g>
      )}
      <TraDaStall.Foreground />
      {insertKind && (
        <InsertScene
          kind={insertKind}
          ledgerHighlights={s2 ? s2.ledger.highlights : ledgerHighlights}
          letterCircle={s2?.letter?.circle ?? CIRCLE_OPEN_END}
          pageHighlight={ramp('S39', 0.2, 0.4)}
          walletNotesFrame={shotNum >= 30 ? since('S30') : -1}
        />
      )}
      {s2 && s2.crack >= 0 && <GlassCrack cx={s2.crackAt.x} cy={s2.crackAt.y} progress={s2.crack} />}

      {shotNum !== 48 && !insertShot && shotNum !== 15 && (
        <StageSpeakerTag beats={beats} timeSec={timeSec} fps={fps} viewBox={viewBox} heads={heads} />
      )}
    </svg>
  );
};

/** 4-frame camera shake when "958 TRANG" slams in. */
const SHAKE: ReadonlyArray<readonly [number, number]> = [
  [16, -12],
  [-13, 9],
  [9, -6],
  [-4, 3],
];

/** No burned-in subtitles and no end card: both are added outside this composition. */
export const Ep08: React.FC<Ep08Props> = ({ generated }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shots } = useMemo(() => resolveEp08Shots(generated), [generated]);
  const startOf = (id: string) => Math.round((shots.find((s) => s.id === id)?.startSec ?? 0) * fps);
  const countFrame = frame - startOf('S03');
  const showCount = countFrame >= 0 && frame < startOf('S04');
  const freezeFrom = startOf('S48') + Math.round(S48_LIVE_SEC * fps);
  const finalFrame = frame - freezeFrom;
  const shake = showCount ? SHAKE[countFrame] : undefined;

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {useAudio && <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />}
      <Ep08Sfx shots={shots} />
      <AbsoluteFill style={shake ? { transform: `translate(${shake[0]}px, ${shake[1]}px) scale(1.03)` } : undefined}>
        {/* S48 is a freeze frame: the whole stage (ambient included) holds its first frame. */}
        <Freeze frame={freezeFrom} active={frame >= freezeFrom}>
          <Ep08Stage generated={generated} />
        </Freeze>
      </AbsoluteFill>
      {showCount && <PageCountTitle t={countFrame / fps} />}
      {finalFrame >= 0 && <FinalTitle t={finalFrame / fps} />}
      {finalFrame >= -2 && finalFrame < 0 && <AbsoluteFill style={{ background: '#FFFFFF', opacity: 0.5 }} />}
      <EpisodeWatermark />
    </AbsoluteFill>
  );
};
