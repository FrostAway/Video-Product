import React, { useMemo } from 'react';
import {
  fromTextAndDuration,
  sampleMouth,
  sampleSpeechCoupling,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  buildCastState,
  CHARACTER_REGISTRY,
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  EP01_CAST_IDS,
  Hung,
  hungDefinition,
  hungOutfits,
  Luc,
  TuanLegacy as Tuan,
  tuanLegacyDefinition as tuanDefinition,
  tuanLegacyOutfits as tuanOutfits,
  type CharacterId,
} from '../../characters';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { Teapot, getTeapotSpoutTip } from '../../sets/Teapot';
import {
  TRA_DA_STALL_ANCHORS,
  TraDaStall,
} from '../../sets/TraDaStall';
import {
  getParallaxTransform,
  PARALLAX_FACTORS,
} from '../../sets/tra_da_stall/anchors';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import {
  AudioCues,
  computeShotCamera,
  createAtKeyword,
  resolveAnchorSec,
  resolveAndValidateShots,
  resolveCharacterMood,
  SubtitleTrack,
  validateShotFramings,
  type CharacterPerformanceState,
  type CharacterStageAnchor,
  type ResolvedShot,
  type Shot,
  type ShotRenderContext,
} from '../../shared/shots';
import type { DialogueBeat, SeriesEpisodeProps } from '../../shared/types';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SeedShells, SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { TeaOverflow, TeaPuddle, TeaStream } from './props/TeaStream';
import { EP01_SCENE1_SHOTS } from './scene1';
import { EP01_SCENE2_SHOTS } from './scene2';
import { EP01_SCENE3_SHOTS } from './scene3';
import { EP01_SCENE4_SHOTS } from './scene4';
import {
  EP01_TOTAL_DURATION_SEC,
  EPISODE,
} from './script';
import { PhoneReplay } from '../../shared/props/PhoneReplay';
import { TvScoreboard } from './screens/TvScoreboard';
import { EP01_STAGING } from './staging';
import { EP01_TAG_SHOTS } from './tag';

// ============================================================================
// Episode 1 master shot list (validated at module load for continuous coverage)
// ============================================================================

export const EP01_ALL_SHOTS: readonly Shot[] = [
  ...EP01_SCENE1_SHOTS,
  ...EP01_SCENE2_SHOTS,
  ...EP01_SCENE3_SHOTS,
  ...EP01_SCENE4_SHOTS,
  ...EP01_TAG_SHOTS,
];

export const EP01_RESOLVED_SHOTS: readonly ResolvedShot[] =
  resolveAndValidateShots(
    EP01_ALL_SHOTS,
    EPISODE.beats,
    EP01_TOTAL_DURATION_SEC,
    FPS
  );

const EP01_AT_KEYWORD = createAtKeyword(EPISODE.beats);

const EP01_TAG_START_SEC = resolveAnchorSec(
  { beat: 'ep01_b28', at: 'start' },
  EPISODE.beats,
  'ep01.tagStart'
);

type Ep01CharacterId = 'hung' | 'tuan' | 'luc' | 'chu_bay';

/** Stage anchors used by `computeShotCamera` to frame WS/MS/MCU/CU/TWO_SHOT. */
const EP01_STAGE_ANCHORS: Record<Ep01CharacterId, CharacterStageAnchor> = {
  hung: {
    x: EP01_STAGING.characters.hung.x,
    y: EP01_STAGING.characters.hung.y,
    scale: EP01_STAGING.characters.hung.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  tuan: {
    x: EP01_STAGING.characters.tuan.x,
    y: EP01_STAGING.characters.tuan.y,
    scale: EP01_STAGING.characters.tuan.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 158,
    chestOffsetY: 112,
    waistOffsetY: 72,
  },
  luc: {
    x: EP01_STAGING.characters.luc.x,
    y: EP01_STAGING.characters.luc.y,
    scale: EP01_STAGING.characters.luc.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 158,
    chestOffsetY: 112,
    waistOffsetY: 72,
  },
  chu_bay: {
    x: EP01_STAGING.characters.chu_bay.x,
    y: EP01_STAGING.characters.chu_bay.y,
    scale: EP01_STAGING.characters.chu_bay.scale,
    parallaxFactor: PARALLAX_FACTORS.mid,
    faceOffsetY: 165,
    chestOffsetY: 115,
    waistOffsetY: 75,
  },
};

export const EP01_FRAMING_WARNINGS = validateShotFramings(
  EP01_RESOLVED_SHOTS,
  EP01_STAGE_ANCHORS
);
for (const w of EP01_FRAMING_WARNINGS) {
  console.warn(w.message);
}

/**
 * Builds a merged `VisemeTrack` for one character across all their beats in `beats`.
 * Re-times automatically whenever `script.ts` timings update.
 */
function buildCharacterVisemeTrack(
  characterId: CharacterId,
  beats: readonly DialogueBeat[]
): VisemeTrack {
  const cues: VisemeTrack['cues'] = [];
  let maxEnd = 0;

  for (const beat of beats) {
    if (beat.speakerId !== characterId) continue;
    if (beat.startSec === undefined || beat.endSec === undefined) continue;
    const dur = Math.max(0.05, beat.endSec - beat.startSec);
    const beatTrack = fromTextAndDuration(beat.textVn, beat.startSec, dur);
    cues.push(...beatTrack.cues);
    if (beat.endSec > maxEnd) maxEnd = beat.endSec;
  }

  return {
    version: 1,
    duration: maxEnd,
    cues,
  };
}

function isCharacterSpeakingAt(
  characterId: CharacterId,
  beats: readonly DialogueBeat[],
  timeSec: number
): boolean {
  return beats.some(
    (b) =>
      b.speakerId === characterId &&
      b.startSec !== undefined &&
      b.endSec !== undefined &&
      timeSec >= b.startSec &&
      timeSec <= b.endSec
  );
}

/**
 * Evaluates per-character performances with full continuity:
 * off-screen characters keep their exact last pose across cuts until updated.
 */
function resolvePerformancesWithContinuity(
  resolvedShots: readonly ResolvedShot[],
  activeIdx: number,
  liveCtx: ShotRenderContext,
  fps: number
): Record<Ep01CharacterId, CharacterPerformanceState> {
  const states: Record<Ep01CharacterId, CharacterPerformanceState> = {
    hung: { mood: 'smug', gesture: 'lean_back_feet_up' },
    tuan: {
      mood: 'angry',
      gesture: 'sit_low_stool',
      bodyLeanOffset: -8,
      phoneSide: 'screen',
      devilDistort: 0,
    },
    luc: { mood: 'sleepy agreeing', gesture: 'sit_low_stool' },
    chu_bay: {
      mood: 'deadpan tired',
      gesture: 'fan_self_up',
      headPitchOffset: 10,
      eyeLookY: 0.55,
      holdingFan: true,
      fanOnCounter: false,
      holdingTeapot: false,
      pourProgress: 0,
    },
  };

  for (let i = 0; i <= activeIdx; i++) {
    const entry = resolvedShots[i];
    const perfs = entry.shot.performances;
    if (!perfs) continue;

    const isCurrent = i === activeIdx;
    const shotDurationSec = Math.max(0.001, entry.endSec - entry.startSec);
    const evalCtx: ShotRenderContext = isCurrent
      ? liveCtx
      : {
          frame: Math.max(0, entry.endFrame - 1),
          timeSec: entry.endSec,
          shotFrame: Math.max(0, entry.durationFrames - 1),
          shotTimeSec: shotDurationSec,
          shotDurationSec,
          shotProgress: 1,
          fps,
          atKeyword: EP01_AT_KEYWORD,
        };

    for (const id of EP01_CAST_IDS as readonly Ep01CharacterId[]) {
      const spec = perfs[id];
      if (!spec) continue;
      const patch = typeof spec === 'function' ? spec(evalCtx) : spec;
      states[id] = {
        ...states[id],
        ...patch,
      };
    }
  }

  return states;
}

// ============================================================================
// Cast Lineup (shared preview composition `QuanTraDa-CastLineup`)
// ============================================================================

interface LineupSlot {
  id: CharacterId;
  x: number;
  y: number;
  scale: number;
  labelY: number;
}

const LINEUP_SLOTS: readonly LineupSlot[] = [
  { id: 'hung', x: 300, y: 780, scale: 1.25, labelY: 1020 },
  { id: 'tuan', x: 780, y: 775, scale: 1.25, labelY: 1020 },
  { id: 'luc', x: 300, y: 1380, scale: 1.25, labelY: 1620 },
  { id: 'chu_bay', x: 780, y: 1385, scale: 1.25, labelY: 1620 },
];

export const CastLineup: React.FC = () => {
  return (
    <AbsoluteFill>
      <TraDaStall hideDefaultFurniture tvScreen={<TvScoreboard />}>
        {LINEUP_SLOTS.map(({ id, x, y, scale, labelY }) => {
          const entry = CHARACTER_REGISTRY[id];
          const CastComponent = entry.Component;
          return (
            <g key={id}>
              <CastComponent
                instanceId={`lineup-${id}`}
                x={x}
                y={y}
                scale={scale}
                view="front"
              />
              <g transform={`translate(${x}, ${labelY})`}>
                <rect
                  x={-145}
                  y={-28}
                  width={290}
                  height={56}
                  rx={16}
                  fill="rgba(15, 23, 42, 0.88)"
                  stroke={entry.definition.signature.color}
                  strokeWidth={3}
                />
                <text
                  x={0}
                  y={9}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily={VIETNAMESE_FONT_FAMILY}
                  fontSize={28}
                  fontWeight={800}
                >
                  {entry.definition.displayName}
                </text>
              </g>
            </g>
          );
        })}
      </TraDaStall>
    </AbsoluteFill>
  );
};

// ============================================================================
// Episode 1 Composition (`QuanTraDa-Ep01`, 1080x1920 @ 30fps)
// ============================================================================

export const Episode01: React.FC<SeriesEpisodeProps> = ({
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Build per-character lip-sync tracks once from `EPISODE.beats`
  const insertSubtitleLines = useMemo(() => {
    const b18 = EPISODE.beats.find((b) => b.id === 'ep01_b18');
    if (!b18 || b18.endSec === undefined) return [];
    const t0 = b18.endSec;
    return [
      { text: 'Payment 1: 1 iced tea', startSec: t0, endSec: t0 + 0.62 },
      {
        text: 'Payment 2: 1 pack of sunflower seeds',
        startSec: t0 + 0.62,
        endSec: t0 + 1.24,
      },
      { text: 'Payment 3: owed', startSec: t0 + 1.24, endSec: t0 + 2.7 },
    ];
  }, []);

  const visemeTracks = useMemo<Record<Ep01CharacterId, VisemeTrack>>(
    () => ({
      hung: buildCharacterVisemeTrack('hung', EPISODE.beats),
      tuan: buildCharacterVisemeTrack('tuan', EPISODE.beats),
      luc: buildCharacterVisemeTrack('luc', EPISODE.beats),
      chu_bay: buildCharacterVisemeTrack('chu_bay', EPISODE.beats),
    }),
    []
  );

  // Locate active shot
  let activeIdx = EP01_RESOLVED_SHOTS.findIndex(
    (s) => frame >= s.startFrame && frame < s.endFrame
  );
  if (activeIdx < 0) {
    activeIdx = EP01_RESOLVED_SHOTS.length - 1;
  }
  const activeEntry = EP01_RESOLVED_SHOTS[activeIdx];
  const activeShot = activeEntry.shot;

  const shotFrame = Math.max(0, frame - activeEntry.startFrame);
  const shotDurationSec = Math.max(
    0.001,
    activeEntry.endSec - activeEntry.startSec
  );
  const shotTimeSec = Math.max(0, Math.min(shotDurationSec, shotFrame / fps));
  const shotProgress = Math.max(0, Math.min(1, shotTimeSec / shotDurationSec));

  const liveCtx: ShotRenderContext = {
    frame,
    timeSec,
    shotFrame,
    shotTimeSec,
    shotDurationSec,
    shotProgress,
    fps,
    atKeyword: EP01_AT_KEYWORD,
  };

  // Resolve camera + layer parallax transforms (supports dynamic camera shake)
  const resolvedCameraOpts =
    typeof activeShot.camera === 'function'
      ? activeShot.camera(liveCtx)
      : activeShot.camera;
  const { camera, farBlur } = computeShotCamera(
    activeShot.framing,
    resolvedCameraOpts,
    EP01_STAGE_ANCHORS,
    shotTimeSec,
    shotDurationSec
  );
  const tableGlassJump =
    typeof activeShot.tableGlassJump === 'function'
      ? activeShot.tableGlassJump(liveCtx)
      : (activeShot.tableGlassJump ?? 0);
  const midTransform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);
  const nearTransform = getParallaxTransform(camera, PARALLAX_FACTORS.near);

  // Resolve continuity-preserving performances for all 4 characters
  const perf = resolvePerformancesWithContinuity(
    EP01_RESOLVED_SHOTS,
    activeIdx,
    liveCtx,
    fps
  );

  const lighting =
    typeof activeShot.lighting === 'function'
      ? activeShot.lighting(liveCtx)
      : (activeShot.lighting ?? 'day');
  const fanSpinning =
    typeof activeShot.fanSpinning === 'function'
      ? activeShot.fanSpinning(liveCtx)
      : (activeShot.fanSpinning ?? lighting === 'day');
  const fanStopFrame =
    typeof activeShot.fanStopFrame === 'function'
      ? activeShot.fanStopFrame(liveCtx)
      : activeShot.fanStopFrame;
  const tvOff =
    typeof activeShot.tvOff === 'function'
      ? activeShot.tvOff(liveCtx)
      : (activeShot.tvOff ?? false);

  const a = TRA_DA_STALL_ANCHORS;
  const st = EP01_STAGING.characters;
  const tableCenterX = a.table_top.x + a.table_top.width * 0.5;
  // Tabletop's top/back edge in near-layer world coordinates (LowTable back edge is local y = -18 @ scale 1.3)
  const tabletopTopEdgeY = a.table_top.y - 18 * 1.3;
  const lucAboveTableClipId = React.useId();

  // Map moods -> EmotionType + gaze/blink hints
  const hungExpr = resolveCharacterMood('hung', perf.hung.mood);
  const tuanExpr = resolveCharacterMood('tuan', perf.tuan.mood);
  const lucExpr = resolveCharacterMood('luc', perf.luc.mood);
  const chuBayExpr = resolveCharacterMood('chu_bay', perf.chu_bay.mood);

  // Automatic lip-sync: active speaker only; silent or frozen characters keep resting mouth
  const lipSyncFor = (id: Ep01CharacterId, frozen: boolean | undefined) => {
    if (frozen || !isCharacterSpeakingAt(id, EPISODE.beats, timeSec)) {
      return { mouthParams: undefined, speechCoupling: undefined };
    }
    const track = visemeTracks[id];
    return {
      mouthParams: sampleMouth(track, timeSec),
      speechCoupling: sampleSpeechCoupling(track, timeSec),
    };
  };

  const hungLip = lipSyncFor('hung', perf.hung.freezePose);
  const tuanLip = lipSyncFor('tuan', perf.tuan.freezePose);
  const lucLip = lipSyncFor('luc', perf.luc.freezePose);
  const chuBayLip = lipSyncFor('chu_bay', perf.chu_bay.freezePose);

  // Hùng heel-contact point for blue footrest stool (always anchored to `lean_back_feet_up`
  // so the stool stays planted on the pavement when Hùng lifts his feet off in S17)
  const hungFootrestState = buildCastState(hungDefinition, hungOutfits, {
    instanceId: 'ep01-hung-footrest',
    x: st.hung.x,
    y: st.hung.y,
    scale: st.hung.scale,
    view: st.hung.view,
    gesture: 'lean_back_feet_up',
    emotion: 'smug',
  });
  const hungState = buildCastState(hungDefinition, hungOutfits, {
    instanceId: 'ep01-hung',
    x: st.hung.x,
    y: st.hung.y,
    scale: st.hung.scale,
    view: st.hung.view,
    gesture: perf.hung.gesture ?? 'lean_back_feet_up',
    emotion: perf.hung.emotion ?? hungExpr.emotion,
    headPitchOffset: perf.hung.headPitchOffset,
    rightArmTarget: perf.hung.rightArmTarget,
    handGesture: perf.hung.handGesture,
  });
  const footrestX = Math.round(
    (hungFootrestState.worldSockets.leftAnkle.x +
      hungFootrestState.worldSockets.rightAnkle.x) *
      0.5
  );
  const footrestY = Math.round(
    Math.max(
      hungFootrestState.worldSockets.leftAnkle.y,
      hungFootrestState.worldSockets.rightAnkle.y
    ) +
      10 * st.hung.scale
  );

  // Chú Bảy right-palm socket for teapot spout -> TeaStream overflow (matches rendered rightArmTarget)
  const isPouring = Boolean(perf.chu_bay.holdingTeapot);
  const pourProgress = perf.chu_bay.pourProgress ?? 0;
  const chuBayState = buildCastState(chuBayDefinition, chuBayOutfits, {
    instanceId: 'ep01-chubay',
    x: st.chu_bay.x,
    y: st.chu_bay.y,
    scale: st.chu_bay.scale,
    view: st.chu_bay.view,
    gesture: perf.chu_bay.gesture ?? 'squat',
    seatDropOverride: 0,
    emotion: perf.chu_bay.emotion ?? chuBayExpr.emotion,
    leftArmTarget: perf.chu_bay.leftArmTarget,
    rightArmTarget: perf.chu_bay.rightArmTarget,
    handGesture: perf.chu_bay.handGesture,
    leftHandGesture: perf.chu_bay.leftHandGesture,
  });
  const chuBayRightPalm = chuBayState.worldSockets.rightPalm;
  const tuanScarfSockets =
    perf.tuan.scarfMode === 'back'
      ? buildCastState(tuanDefinition, tuanOutfits, {
          instanceId: 'ep01-tuan-scarf',
          x: st.tuan.x,
          y: st.tuan.y,
          scale: st.tuan.scale,
          view: st.tuan.view,
          gesture: perf.tuan.gesture ?? 'sit_low_stool',
          bodyLeanOffset: perf.tuan.bodyLeanOffset ?? -8,
          headPitchOffset: perf.tuan.headPitchOffset,
          headTiltOffset: perf.tuan.headTiltOffset,
          seatDropOverride: perf.tuan.seatDropOverride,
          squashYOffset: perf.tuan.squashYOffset,
        }).worldSockets
      : null;
  const teapotSpout = getTeapotSpoutTip({
    x: chuBayRightPalm.x,
    y: chuBayRightPalm.y,
    scale: st.chu_bay.scale * 1.15,
    rotationDeg: -45,
    flipX: false,
    mode: 'held',
  });
  const pourGlass = EP01_STAGING.counterPourGlass;
  const pourGlassVisualScale = pourGlass.scale * 0.9;
  const pourGlassRimY = pourGlass.y - 42 * pourGlassVisualScale;

  const towelSway = perf.chu_bay.freezePose ? 0 : Math.sin(frame * 0.14) * 0.35;
  const seedShellFrame =
    perf.hung.crackSeeds && perf.hung.seedCrackStartSec !== undefined
      ? Math.max(0, Math.round((timeSec - perf.hung.seedCrackStartSec) * fps))
      : 0;

  return (
    <AbsoluteFill>
      {/* Per-beat 48kHz PCM WAV voiceover placed on exact frame boundaries (zero cumulative drift) */}
      {EPISODE.beats.map((beat) => {
        if (beat.startSec === undefined) return null;
        return (
          <Sequence
            key={`voice-${beat.id}`}
            from={Math.round(beat.startSec * fps)}
          >
            <Audio
              src={staticFile(`quan-tra-da/audio/ep01-mua-tai_beats/${beat.id}.wav`)}
            />
          </Sequence>
        );
      })}

      {/* Shot SFX/music cues + ducked street_ambience / night_insects crossfade */}
      <AudioCues
        shots={EP01_ALL_SHOTS}
        beats={EPISODE.beats}
        tagStartSec={EP01_TAG_START_SEC}
      />

      {activeShot.framing.preset === 'INSERT' ? (
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{ display: 'block', backgroundColor: '#111827' }}
        >
          {activeShot.framing.render(liveCtx)}
        </svg>
      ) : (
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{
            display: 'block',
            backgroundColor: lighting === 'night' ? '#14213D' : '#A9D6F5',
          }}
        >
          {/* 1. Far layer (parallax 0.6, optional farBlur 4–6 px on MCU/CU) */}
          <TraDaStall.Far
            lighting={lighting}
            camera={camera}
            farBlur={farBlur}
          />

          {/* 2. Pavement base (near parallax 1.0) */}
          <g transform={nearTransform}>
            <Pavement lighting={lighting} />
          </g>

          {/* 3. Chú Bảy behind counter (mid parallax 0.8 so he stays locked to counter & awning; hidden at night) */}
          {lighting !== 'night' && (
            <g transform={midTransform}>
              <ChuBay
                instanceId="ep01-chubay"
                x={st.chu_bay.x}
                y={st.chu_bay.y}
                scale={st.chu_bay.scale}
                view={perf.chu_bay.view ?? st.chu_bay.view} // front: character's left = screen-right, character's right = screen-left
              gesture={perf.chu_bay.gesture ?? 'squat'}
              seatDropOverride={0}
              emotion={perf.chu_bay.emotion ?? chuBayExpr.emotion}
              headPitchOffset={perf.chu_bay.headPitchOffset}
              headTiltOffset={perf.chu_bay.headTiltOffset}
              eyeGaze={perf.chu_bay.eyeGaze}
              eyeLookX={perf.chu_bay.eyeLookX ?? chuBayExpr.eyeLookX}
              eyeLookY={perf.chu_bay.eyeLookY ?? chuBayExpr.eyeLookY}
              blinkOverride={
                perf.chu_bay.blinkOverride ?? chuBayExpr.blinkOverride
              }
              handGesture={perf.chu_bay.handGesture}
              leftHandGesture={perf.chu_bay.leftHandGesture}
              leftArmTarget={perf.chu_bay.leftArmTarget}
              rightArmTarget={perf.chu_bay.rightArmTarget}
              showSweatDrop={
                perf.chu_bay.showSweatDrop ?? chuBayExpr.showSweatDrop
              }
              freezePose={perf.chu_bay.freezePose}
              mouthParams={chuBayLip.mouthParams}
              speechCoupling={chuBayLip.speechCoupling}
              secondary={{ towelSway }}
              customSlots={
                isPouring
                  ? {
                      // Character's right hand (screen-left in front view) holds set's teapot tilted ~45° to pour
                      rightHand: (
                        <Teapot mode="held" rotationDeg={-45} scale={1.15} />
                      ),
                    }
                  : perf.chu_bay.holdingFan !== false
                    ? {
                        // Character's right hand (screen-left in front view) holds bamboo hand fan above counter
                        rightHand: (
                          <HandFan
                            rotationDeg={perf.chu_bay.fanRotationDeg ?? 14}
                            scale={1.15}
                          />
                        ),
                      }
                    : undefined
              }
            />
          </g>
          )}

          {/* 4. Mid layer (counter, CRT TV with TvScoreboard, fan, counter items) */}
          <TraDaStall.Mid
            lighting={lighting}
            camera={camera}
            fanSpinning={fanSpinning}
            fanStopFrame={fanStopFrame}
            tvOff={tvOff}
            tvScreen={<TvScoreboard />}
            counterLayout={EP01_STAGING.counterLayout}
            hideTeapotOnCounter={isPouring}
          />

          {/* Counter props, lowered hand fan, & overflow tea pour (mid parallax 0.8) */}
          {lighting !== 'night' && (
            <g transform={midTransform}>
              <DebtLedger x={624} y={884} scale={0.82} rotationDeg={-8} />
              {perf.chu_bay.fanOnCounter && (
              <g
                transform={`translate(${EP01_STAGING.counterFanPosition.x}, ${EP01_STAGING.counterFanPosition.y})`}
              >
                <HandFan
                  rotationDeg={EP01_STAGING.counterFanPosition.rotationDeg}
                  scale={EP01_STAGING.counterFanPosition.scale}
                />
              </g>
            )}
            {isPouring && (
              <>
                {/* 1. Puddle spreading on counter top around glass base */}
                <TeaPuddle
                  x={pourGlass.x}
                  y={pourGlass.y}
                  progress={pourProgress}
                />
                {/* 2. Glass back rim (behind stream) */}
                <ellipse
                  cx={pourGlass.x}
                  cy={pourGlassRimY}
                  rx={16 * pourGlassVisualScale}
                  ry={3.2 * pourGlassVisualScale}
                  fill="#DDEAF0"
                  stroke="#1E1A18"
                  strokeWidth={2.4}
                />
                {/* 3. Thin curved amber stream from teapot spout entering the glass mouth */}
                <TeaStream
                  fromX={teapotSpout.x}
                  fromY={teapotSpout.y}
                  toX={pourGlass.x}
                  toY={pourGlassRimY + 3}
                  frame={frame}
                  progress={1}
                  width={6.5}
                />
                {/* 4. Overflowing glass body & front rim (stream enters behind front rim) */}
                <TeaGlass
                  x={pourGlass.x}
                  y={pourGlass.y}
                  scale={pourGlass.scale}
                  fill={Math.min(1, 0.72 + pourProgress * 0.35)}
                />
                {/* 5. Overflow rivulets running down outside glass walls + separate counter-edge drips */}
                <TeaOverflow
                  glassX={pourGlass.x}
                  glassBaseY={pourGlass.y}
                  glassScale={pourGlassVisualScale}
                  progress={pourProgress}
                  frame={frame}
                  counterEdgeY={a.counter_top.y + 12}
                />
              </>
            )}
            </g>
          )}

          {/* 5–9. Near layer (table occlusion: back legs -> Lực -> front legs -> tabletop + items -> Lực above-tabletop clip -> Hùng & Tuấn) */}
          <g transform={nearTransform}>
            <defs>
              {/* Clips the upper pass of Lực strictly above the tabletop's top edge so raised arms/head render above the table while thighs/knees/base hands stay occluded underneath */}
              <clipPath id={lucAboveTableClipId}>
                <rect
                  x={-200}
                  y={-200}
                  width={WIDTH + 400}
                  height={tabletopTopEdgeY + 200}
                />
              </clipPath>
            </defs>

            {/* 5a. Table back legs + back half of X-brace */}
            <LowTable
              x={tableCenterX}
              y={a.table_top.y}
              scale={1.3}
              lighting={lighting}
              layer="back_legs"
            />

            {/* 5b. Lực contact shadow under table (between back legs 1381.6 and front legs 1402.4) + back stool + Lực (under-table pass) */}
            {lighting === 'day' && (
              <ellipse
                cx={st.luc.x}
                cy={st.luc.footShadowY}
                rx={56}
                ry={11}
                fill="#1E1A18"
                opacity={0.22}
              />
            )}
            {lighting !== 'night' && (
              <>
                <PlasticStool
                  x={st.luc.x}
                  y={st.luc.stoolY}
                  color="#D63A2F"
                  scale={1.3}
                  shadow={lighting === 'day'}
                />
                <Luc
                  instanceId="ep01-luc-under"
                  x={st.luc.x}
                  y={st.luc.y}
                  scale={st.luc.scale}
                  view={perf.luc.view ?? st.luc.view}
              gesture={perf.luc.gesture ?? 'sit_low_stool'}
              emotion={perf.luc.emotion ?? lucExpr.emotion}
              bodyLeanOffset={perf.luc.bodyLeanOffset}
              squashYOffset={perf.luc.squashYOffset}
              headPitchOffset={perf.luc.headPitchOffset}
              headTiltOffset={perf.luc.headTiltOffset}
              hatTiltOffset={perf.luc.hatTiltOffset}
              eyeGaze={perf.luc.eyeGaze}
              eyeLookX={perf.luc.eyeLookX ?? lucExpr.eyeLookX}
              eyeLookY={perf.luc.eyeLookY ?? lucExpr.eyeLookY}
              blinkOverride={perf.luc.blinkOverride ?? lucExpr.blinkOverride}
              handGesture={perf.luc.handGesture}
              leftHandGesture={perf.luc.leftHandGesture}
              leftArmTarget={perf.luc.leftArmTarget}
              rightArmTarget={perf.luc.rightArmTarget}
              showSweatDrop={perf.luc.showSweatDrop ?? lucExpr.showSweatDrop}
              freezePose={perf.luc.freezePose}
              mouthParams={lucLip.mouthParams}
              speechCoupling={lucLip.speechCoupling}
            />
              </>
            )}

            {/* 6a. Table front legs + front half of X-brace (crossing in front of Lực's shins/slippers) */}
            <LowTable
              x={tableCenterX}
              y={a.table_top.y}
              scale={1.3}
              lighting={lighting}
              layer="front_legs"
            />

            {/* 6b. Left & right stools + Tabletop surface/skirt + all tabletop items */}
            <PlasticStool
              x={a.table_slot_left.x}
              y={a.table_slot_left.y}
              color="#D63A2F"
              scale={1.3}
              shadow={lighting === 'day'}
            />
            {lighting !== 'night' && (
              <PlasticStool
                x={st.tuan.x}
                y={a.table_slot_right.y}
                color="#2F6FD1"
                scale={1.3}
                shadow={lighting === 'day'}
              />
            )}

            <LowTable
              x={tableCenterX}
              y={a.table_top.y}
              scale={1.3}
              lighting={lighting}
              showTableAccessories={lighting !== 'night'}
              layer="top"
            />
            <TeaGlass
              x={a.glass_positions[0].x}
              y={a.glass_positions[0].y}
              scale={1.3}
              fill={0.78}
              jump={tableGlassJump}
            />
            {lighting !== 'night' && (
              <>
                <TeaGlass
                  x={a.glass_positions[1].x}
                  y={a.glass_positions[1].y}
                  scale={1.3}
                  fill={0.62}
                  jump={tableGlassJump * 0.82}
                />
                <SeedPlate x={tableCenterX} y={a.table_top.y + 5} scale={1.3} />
                <TeaGlass
                  x={a.glass_positions[2].x}
                  y={a.glass_positions[2].y}
                  scale={1.3}
                  fill={0.85}
                  jump={tableGlassJump * 0.92}
                />
                <TeaGlass
                  x={a.glass_positions[3].x}
                  y={a.glass_positions[3].y}
                  scale={1.3}
                  fill={0.7}
                  jump={tableGlassJump * 0.86}
                />
                {perf.tuan.phoneOnTable && (
                  <g
                    transform={`translate(${a.table_top.x + a.table_top.width - 42}, ${a.table_top.y + 18}) scale(1.05, 0.56) rotate(-22)`}
                  >
                    <PhoneCase13 side="back" anchor="center" />
                  </g>
                )}
              </>
            )}

            {/* 6c. Clipped above-tabletop pass of Lực (hidden at night) */}
            {lighting !== 'night' && (
              <g clipPath={`url(#${lucAboveTableClipId})`}>
                <Luc
                  instanceId="ep01-luc-above"
                  x={st.luc.x}
                  y={st.luc.y}
                  scale={st.luc.scale}
                  view={perf.luc.view ?? st.luc.view}
                gesture={perf.luc.gesture ?? 'sit_low_stool'}
                emotion={perf.luc.emotion ?? lucExpr.emotion}
                bodyLeanOffset={perf.luc.bodyLeanOffset}
                squashYOffset={perf.luc.squashYOffset}
                headPitchOffset={perf.luc.headPitchOffset}
                headTiltOffset={perf.luc.headTiltOffset}
                hatTiltOffset={perf.luc.hatTiltOffset}
                eyeGaze={perf.luc.eyeGaze}
                eyeLookX={perf.luc.eyeLookX ?? lucExpr.eyeLookX}
                eyeLookY={perf.luc.eyeLookY ?? lucExpr.eyeLookY}
                blinkOverride={perf.luc.blinkOverride ?? lucExpr.blinkOverride}
                handGesture={perf.luc.handGesture}
                leftHandGesture={perf.luc.leftHandGesture}
                leftArmTarget={perf.luc.leftArmTarget}
                rightArmTarget={perf.luc.rightArmTarget}
                showSweatDrop={perf.luc.showSweatDrop ?? lucExpr.showSweatDrop}
                freezePose={perf.luc.freezePose}
                mouthParams={lucLip.mouthParams}
                speechCoupling={lucLip.speechCoupling}
              />
              </g>
            )}

            {/* Blue footrest stool at Hùng's heel-contact point (hidden at night) */}
            {lighting !== 'night' && (
              <PlasticStool
                x={footrestX}
                y={footrestY}
                color="#2F6FD1"
                scale={1.3}
                shadow={lighting === 'day'}
              />
            )}

            {/* Hùng at `table_slot_left` */}
            <Hung
              instanceId="ep01-hung"
              x={st.hung.x}
              y={st.hung.y}
              scale={st.hung.scale}
              view={perf.hung.view ?? st.hung.view}
              gesture={perf.hung.gesture ?? 'lean_back_feet_up'}
              emotion={perf.hung.emotion ?? hungExpr.emotion}
              bodyLeanOffset={perf.hung.bodyLeanOffset}
              headPitchOffset={perf.hung.headPitchOffset}
              headTiltOffset={perf.hung.headTiltOffset}
              eyeGaze={perf.hung.eyeGaze}
              eyeLookX={perf.hung.eyeLookX ?? hungExpr.eyeLookX}
              eyeLookY={perf.hung.eyeLookY ?? hungExpr.eyeLookY}
              blinkOverride={perf.hung.blinkOverride ?? hungExpr.blinkOverride}
              handGesture={perf.hung.handGesture}
              leftHandGesture={perf.hung.leftHandGesture}
              rightHandGripMode={perf.hung.rightHandGripMode}
              leftHandGripMode={perf.hung.leftHandGripMode}
              leftArmTarget={perf.hung.leftArmTarget}
              rightArmTarget={perf.hung.rightArmTarget}
              leftLegTarget={perf.hung.leftLegTarget}
              rightLegTarget={perf.hung.rightLegTarget}
              seatDropOverride={perf.hung.seatDropOverride}
              squashYOffset={perf.hung.squashYOffset}
              showSweatDrop={perf.hung.showSweatDrop ?? hungExpr.showSweatDrop}
              freezePose={perf.hung.freezePose}
              mouthParams={hungLip.mouthParams}
              speechCoupling={hungLip.speechCoupling}
              tshirtPrint={{
                // Barrel points to character's right (toward screen-right / Tuấn)
                component: <CannonPrint flipX />,
                scale: 1,
                wear: 0.3,
              }}
              backPocketSlot={
                perf.hung.notebookState !== 'held' &&
                perf.hung.notebookState !== 'hidden' ? (
                  <InstallmentNotebook state="pocket" scale={1.05} />
                ) : undefined
              }
              customSlots={{
                // Character's right hand holds phone in Tag (S34–S35), notebook in S20–S24, or seeds until S13
                rightHand:
                  perf.hung.phoneSide && perf.hung.phoneSide !== 'hidden' ? (
                    <PhoneCase13
                      side={perf.hung.phoneSide}
                      rotationDeg={perf.hung.phoneRotationDeg ?? 0}
                      scale={1.0}
                    />
                  ) : perf.hung.notebookState === 'held' ? (
                    <InstallmentNotebook state="held" scale={1.15} />
                  ) : perf.hung.holdingSeeds !== false ? (
                    <SunflowerSeeds scale={1.05} />
                  ) : undefined,
              }}
            />
            {perf.hung.phoneGlow && (
              <g pointerEvents="none" style={{ mixBlendMode: 'screen' }}>
                <defs>
                  <radialGradient id="hung-phone-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#CFE8FF" stopOpacity={0.34} />
                    <stop offset="45%" stopColor="#CFE8FF" stopOpacity={0.14} />
                    <stop offset="100%" stopColor="#CFE8FF" stopOpacity={0} />
                  </radialGradient>
                </defs>
                <circle
                  cx={st.hung.x - 28}
                  cy={st.hung.y - 176}
                  r={112}
                  fill="url(#hung-phone-glow)"
                />
              </g>
            )}
            {perf.hung.crackSeeds && (
              <SeedShells
                originX={hungState.worldSockets.faceCenter.x + 18}
                originY={hungState.worldSockets.faceCenter.y + 24}
                frame={seedShellFrame}
                direction={1}
                scale={1.15}
              />
            )}

            {/* Tuấn at `table_slot_right` (hidden at night) */}
            {lighting !== 'night' && (
              <>
                {tuanScarfSockets && (
              <g data-prop="tuan-scarf-back-tails">
                {/* Left shoulder (near / screen-right) & right shoulder (far / screen-left) scarf ends draped back */}
                {[
                  {
                    sx: tuanScarfSockets.collar.x - 24 * st.tuan.scale,
                    sy: tuanScarfSockets.collar.y + 4 * st.tuan.scale,
                    deg: 22,
                  },
                  {
                    sx: tuanScarfSockets.collar.x + 24 * st.tuan.scale,
                    sy: tuanScarfSockets.collar.y + 4 * st.tuan.scale,
                    deg: -24,
                  },
                ].map((tail, idx) => (
                  <g
                    key={idx}
                    transform={`translate(${tail.sx}, ${tail.sy}) rotate(${tail.deg}) scale(${st.tuan.scale})`}
                  >
                    <path
                      d="M -6 0 L 6 0 L 7 46 L -7 46 Z"
                      fill="#B3202A"
                      stroke="#1E1A18"
                      strokeWidth={3.2}
                      strokeLinejoin="round"
                    />
                    <rect x={-5.5} y={10} width={11} height={7} fill="#151515" />
                    <rect x={-6} y={26} width={12} height={7} fill="#151515" />
                  </g>
                ))}
              </g>
            )}
            <Tuan
              instanceId="ep01-tuan"
              outfit={perf.tuan.scarfMode === 'back' ? { scarf: null } : undefined}
              x={st.tuan.x}
              y={st.tuan.y}
              scale={st.tuan.scale}
              view={perf.tuan.view ?? st.tuan.view}
              gesture={perf.tuan.gesture ?? 'sit_low_stool'}
              emotion={perf.tuan.emotion ?? tuanExpr.emotion}
              bodyLeanOffset={perf.tuan.bodyLeanOffset ?? -8}
              headPitchOffset={perf.tuan.headPitchOffset}
              headTiltOffset={perf.tuan.headTiltOffset}
              eyeGaze={perf.tuan.eyeGaze}
              eyeLookX={perf.tuan.eyeLookX ?? tuanExpr.eyeLookX}
              eyeLookY={perf.tuan.eyeLookY ?? tuanExpr.eyeLookY}
              blinkOverride={perf.tuan.blinkOverride ?? tuanExpr.blinkOverride}
              browAsymmetry={perf.tuan.browAsymmetry}
              handGesture={perf.tuan.handGesture}
              leftHandGesture={perf.tuan.leftHandGesture}
              leftHandGripMode={
                perf.tuan.leftHandGripMode ??
                (perf.tuan.phoneSide === 'screen' ? 'grip_palm_open' : undefined)
              }
              rightHandGripMode={perf.tuan.rightHandGripMode}
              leftArmTarget={perf.tuan.leftArmTarget}
              rightArmTarget={perf.tuan.rightArmTarget}
              leftLegTarget={perf.tuan.leftLegTarget}
              rightLegTarget={perf.tuan.rightLegTarget}
              farArmOverFarLeg={perf.tuan.farArmOverFarLeg}
              seatDropOverride={perf.tuan.seatDropOverride}
              squashYOffset={perf.tuan.squashYOffset}
              showSweatDrop={perf.tuan.showSweatDrop ?? tuanExpr.showSweatDrop}
              freezePose={perf.tuan.freezePose}
              mouthParams={tuanLip.mouthParams}
              speechCoupling={tuanLip.speechCoupling}
              tshirtPrint={{
                component: (
                  <DevilFacePrint distort={perf.tuan.devilDistort ?? 0} />
                ),
                scale: 1,
                wear: 0.5,
              }}
              customSlots={{
                // Character's left hand (nearest camera in three_quarter_left) holds PhoneCase13 + PhoneReplay
                leftHand:
                  perf.tuan.phoneSide && perf.tuan.phoneSide !== 'hidden' ? (
                    <PhoneCase13
                      side={perf.tuan.phoneSide}
                      screen={<PhoneReplay />}
                      scale={1.0}
                    />
                  ) : undefined,
              }}
            />
            {tuanScarfSockets && (
              <g
                data-prop="tuan-scarf-neck-wrap"
                transform={`translate(${tuanScarfSockets.collar.x}, ${tuanScarfSockets.collar.y}) rotate(${tuanScarfSockets.collar.rotation}) scale(${st.tuan.scale})`}
              >
                <path
                  d="M -22 -6 Q 0 -12, 22 -6 L 24 6 Q 0 14, -24 6 Z"
                  fill="#B3202A"
                  stroke="#1E1A18"
                  strokeWidth={3.3}
                  strokeLinejoin="round"
                />
                <path
                  d="M -12 -8 L -5 -8 L -4 9 L -13 9 Z M 5 -8 L 12 -8 L 13 9 L 4 9 Z"
                  fill="#151515"
                />
                <path
                  d="M -18 1 Q 0 7, 18 1"
                  fill="none"
                  stroke="#7D141B"
                  strokeWidth={1.4}
                  opacity={0.75}
                />
              </g>
            )}
              </>
            )}
          </g>

          {/* 10. Foreground layer (parallax 1.15: motorbike wheel & scattered shells) */}
          <TraDaStall.Foreground lighting={lighting} camera={camera} />

          {/* Night mood tint when in Tag */}
          {lighting === 'night' && (
            <rect
              x={0}
              y={0}
              width={WIDTH}
              height={HEIGHT}
              fill="#0B132B"
              opacity={0.28}
              pointerEvents="none"
            />
          )}

          {/* Optional shot-specific SVG overlays */}
          {activeShot.overlays?.map((renderOverlay, idx) => (
            <React.Fragment key={`${activeShot.id}-ov-${idx}`}>
              {renderOverlay(liveCtx)}
            </React.Fragment>
          ))}
        </svg>
      )}

      {/* English-only subtitle track (toggled via `showSubtitles` prop in Studio & render exports) */}
      {showSubtitles && (
        <SubtitleTrack
          beats={EPISODE.beats}
          extraLines={insertSubtitleLines}
        />
      )}
    </AbsoluteFill>
  );
};

export { EP01_CAST_IDS };
