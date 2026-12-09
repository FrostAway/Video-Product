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
  Minh,
  minhDefinition,
  minhOutfits,
  OngSau,
  ongSauDefinition,
  ongSauOutfits,
  TuanLegacy as Tuan,
  tuanLegacyDefinition as tuanDefinition,
  tuanLegacyOutfits as tuanOutfits,
  type CharacterId,
} from '../../characters';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { TRA_DA_STALL_ANCHORS, TraDaStall } from '../../sets/TraDaStall';
import {
  getParallaxTransform,
  PARALLAX_FACTORS,
} from '../../sets/tra_da_stall/anchors';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { BackrestChair } from '../../shared/props/BackrestChair';
import {
  DebtLedger,
  DebtLedgerCloseUp,
} from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import { LeatherBriefcase } from '../../shared/props/LeatherBriefcase';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SeedShells, SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import {
  AudioCues,
  computeShotCamera,
  createAtKeyword,
  resolveAndValidateShots,
  resolveCharacterMood,
  type CharacterStageAnchor,
  type ResolvedShot,
  type ShotRenderContext,
} from '../../shared/shots';
import type { DialogueBeat, SeriesEpisodeProps } from '../../shared/types';
import { EP02_TOTAL_DURATION_SEC, EPISODE } from './dialogue';
import { LucEp02Overlay } from './LucEp02Overlay';
import {
  computeSpeakerTagLayout,
  resolveActiveSpeakerTag,
  SPEAKER_NAME_TAGS,
  SpeakerNameTag,
  type ScreenFaceCircle,
} from './nameTags';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { MagpiePrint } from './prints/MagpiePrint';
import { XuNgheBackPrint } from './prints/XuNgheBackPrint';
import { BambooCane } from './props/BambooCane';
import { BlackMarker } from './props/BlackMarker';
import {
  BOARD_LOCAL_HEIGHT,
  BOARD_LOCAL_WIDTH,
  BoardGraphContent,
  CardboardBoard,
  getBoardInsertMarkerLocalState,
} from './props/CardboardBoard';
import { CrowSilhouette } from './props/CrowSilhouette';
import { DieuCay } from './props/DieuCay';
import { OldRadio } from '../../shared/props/OldRadio';
import { Ep02TvScoreboard } from './screens/TvScoreboard';
import { type Ep02CharPerf, type Ep02SceneShot } from './scene1_2';
import { getS21RedMarks } from './scene4_5';
import { EP02_SHOT_META, EP02_SHOTS } from './shots';
import { EP02_STAGING, LUC_EP02_OUTFIT } from './staging';

export const EP02_USE_AUDIO = true;

export const EP02_RESOLVED_SHOTS: readonly ResolvedShot[] =
  resolveAndValidateShots(EP02_SHOTS, EPISODE.beats, EP02_TOTAL_DURATION_SEC, FPS);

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
  return { version: 1, duration: maxEnd, cues };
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

const EP02_AT_KEYWORD = createAtKeyword(EPISODE.beats);

type Ep02CharacterId =
  | 'hung'
  | 'tuan'
  | 'luc'
  | 'chu_bay'
  | 'minh'
  | 'khai'
  | 'ong_sau';

const EP02_STAGE_ANCHORS: Record<Ep02CharacterId, CharacterStageAnchor> = {
  hung: {
    x: EP02_STAGING.characters.hung.x,
    y: EP02_STAGING.characters.hung.y,
    scale: EP02_STAGING.characters.hung.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  tuan: {
    x: EP02_STAGING.characters.tuan.x,
    y: EP02_STAGING.characters.tuan.y,
    scale: EP02_STAGING.characters.tuan.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 152,
    chestOffsetY: 105,
    waistOffsetY: 70,
  },
  luc: {
    x: EP02_STAGING.characters.luc.x,
    y: EP02_STAGING.characters.luc.y,
    scale: EP02_STAGING.characters.luc.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 150,
    chestOffsetY: 105,
    waistOffsetY: 70,
  },
  chu_bay: {
    x: EP02_STAGING.characters.chu_bay.x,
    y: EP02_STAGING.characters.chu_bay.y,
    scale: EP02_STAGING.characters.chu_bay.scale,
    parallaxFactor: PARALLAX_FACTORS.mid,
    faceOffsetY: 145,
    chestOffsetY: 102,
    waistOffsetY: 70,
  },
  minh: {
    x: EP02_STAGING.characters.minh.x,
    y: EP02_STAGING.characters.minh.y,
    scale: EP02_STAGING.characters.minh.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 156,
    chestOffsetY: 112,
    waistOffsetY: 74,
  },
  khai: {
    x: EP02_STAGING.characters.khai.x,
    y: EP02_STAGING.characters.khai.y,
    scale: EP02_STAGING.characters.khai.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 146,
    chestOffsetY: 105,
    waistOffsetY: 70,
  },
  ong_sau: {
    x: EP02_STAGING.characters.ong_sau.x,
    y: EP02_STAGING.characters.ong_sau.y,
    scale: EP02_STAGING.characters.ong_sau.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 142,
    chestOffsetY: 102,
    waistOffsetY: 68,
  },
};

function resolveEp02Performances(
  resolvedShots: readonly ResolvedShot[],
  activeIdx: number,
  liveCtx: ShotRenderContext,
  fps: number
): Record<Ep02CharacterId, Ep02CharPerf> {
  const states: Record<Ep02CharacterId, Ep02CharPerf> = {
    hung: { mood: 'smug', gesture: 'sit_low_stool' },
      tuan: {
      mood: 'excited',
      gesture: 'idle',
      view: 'three_quarter_left',
      holdingMarker: false,
      phoneInLeftHand: false,
      phoneSide: 'hidden',
      devilDistort: 0,
    },
    luc: { mood: 'sleepy agreeing', gesture: 'sit_low_stool' },
    chu_bay: { mood: 'deadpan', gesture: 'fan_self_up', holdingFan: true },
    minh: { mood: 'neutral', gesture: 'sit_low_stool', scarfModeOverride: 'neck' },
    khai: { mood: 'smug_neutral', gesture: 'sit_low_stool' },
    ong_sau: { mood: 'neutral', gesture: 'sit_low_stool' },
  };

  for (let i = 0; i <= activeIdx; i++) {
    const entry = resolvedShots[i];
    const shot = entry.shot as Ep02SceneShot;
    const perfs = shot.ep02Perfs;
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
          atKeyword: EP02_AT_KEYWORD,
        };
    for (const id of Object.keys(perfs) as Ep02CharacterId[]) {
      const spec = perfs[id];
      if (!spec) continue;
      const patch = typeof spec === 'function' ? spec(evalCtx) : spec;
      states[id] = { ...states[id], ...patch };
    }
  }
  return states;
}

/** Simple dark phone screen with green pitch rectangle and white "2–1" for S01/S03. */
const Ep02PhoneScoreScreen: React.FC = () => (
  <g>
    <rect x={0} y={0} width={24} height={40} fill="#121820" />
    <rect x={3} y={10} width={18} height={14} rx={1.5} fill="#2E8B57" />
    <line x1={12} y1={10} x2={12} y2={24} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.6} />
    <text
      x={12}
      y={20}
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize={7.5}
      fontWeight={900}
    >
      2–1
    </text>
  </g>
);

/**
 * Episode 2 ("Tiến bộ") master composition (`QuanTraDa-Ep02`, 1080x1920 @ 30fps).
 * Scene 1 + Scene 2 (S01–S10) animated over WS staging + synthesized SFX & ducked street ambience.
 * No burned-in subtitles.
 */
export const Ep02: React.FC<SeriesEpisodeProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const visemeTracks = useMemo<Record<Ep02CharacterId, VisemeTrack>>(
    () => ({
      hung: buildCharacterVisemeTrack('hung', EPISODE.beats),
      tuan: buildCharacterVisemeTrack('tuan', EPISODE.beats),
      luc: buildCharacterVisemeTrack('luc', EPISODE.beats),
      chu_bay: buildCharacterVisemeTrack('chu_bay', EPISODE.beats),
      minh: buildCharacterVisemeTrack('minh', EPISODE.beats),
      khai: buildCharacterVisemeTrack('khai', EPISODE.beats),
      ong_sau: buildCharacterVisemeTrack('ong_sau', EPISODE.beats),
    }),
    []
  );

  let activeIdx = EP02_RESOLVED_SHOTS.length - 1;
  for (let i = 0; i < EP02_RESOLVED_SHOTS.length; i++) {
    const rs = EP02_RESOLVED_SHOTS[i];
    if (
      frame >= rs.startFrame &&
      (frame < rs.endFrame || i === EP02_RESOLVED_SHOTS.length - 1)
    ) {
      activeIdx = i;
      break;
    }
  }
  const activeEntry = EP02_RESOLVED_SHOTS[activeIdx];
  const activeShot = activeEntry.shot;
  const activeMeta = EP02_SHOT_META[activeIdx];
  const shotTimeSec = Math.max(0, timeSec - activeEntry.startSec);
  const isFrozen =
    activeShot.id === 'S26'
      ? shotTimeSec >= 0.3
      : Boolean(activeMeta?.freezeAll);
  const shotDurationSec = Math.max(
    1 / fps,
    activeEntry.endSec - activeEntry.startSec
  );

  const shotFrame = Math.max(0, frame - activeEntry.startFrame);
  const shotProgress = Math.max(0, Math.min(1, shotTimeSec / shotDurationSec));

  const liveCtx: ShotRenderContext = {
    frame,
    fps,
    timeSec,
    shotFrame,
    shotTimeSec,
    shotDurationSec,
    shotProgress,
    atKeyword: EP02_AT_KEYWORD,
  };

  const resolvedCamOpts =
    typeof activeShot.camera === 'function'
      ? activeShot.camera(liveCtx)
      : activeShot.camera;
  const { camera, farBlur } = computeShotCamera(
    activeShot.framing,
    resolvedCamOpts,
    EP02_STAGE_ANCHORS,
    shotTimeSec,
    shotDurationSec
  );
  const midTransform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);
  const nearTransform = getParallaxTransform(camera, PARALLAX_FACTORS.near);

  const perf = resolveEp02Performances(
    EP02_RESOLVED_SHOTS,
    activeIdx,
    liveCtx,
    fps
  );

  const hungExpr = resolveCharacterMood('hung', perf.hung.mood);
  const tuanExpr = resolveCharacterMood('tuan', perf.tuan.mood);
  const lucExpr = resolveCharacterMood('luc', perf.luc.mood);
  const chuBayExpr = resolveCharacterMood('chu_bay', perf.chu_bay.mood);
  const minhExpr = resolveCharacterMood('minh', perf.minh.mood);
  const khaiExpr = resolveCharacterMood('khai', perf.khai.mood);
  const ongSauExpr = resolveCharacterMood('ong_sau', perf.ong_sau.mood);

  const lipSyncFor = (id: Ep02CharacterId) => {
    if (isFrozen || !isCharacterSpeakingAt(id, EPISODE.beats, timeSec)) {
      return { mouthParams: undefined, speechCoupling: undefined };
    }
    const track = visemeTracks[id];
    return {
      mouthParams: sampleMouth(track, timeSec),
      speechCoupling: sampleSpeechCoupling(track, timeSec),
    };
  };

  const hungLip = lipSyncFor('hung');
  const tuanLip = lipSyncFor('tuan');
  const lucLip = lipSyncFor('luc');
  const chuBayLip = lipSyncFor('chu_bay');
  const minhLip = lipSyncFor('minh');
  const khaiLip = lipSyncFor('khai');
  const ongSauLip = lipSyncFor('ong_sau');

  const a = TRA_DA_STALL_ANCHORS;
  const st = EP02_STAGING.characters;
  const tableCenterX = a.table_top.x + a.table_top.width * 0.5;
  const tabletopTopEdgeY = a.table_top.y - 18 * 1.3;
  const lucAboveTableClipId = React.useId();

  const chuBayHasFan = perf.chu_bay.fanInHand ?? true;
  const fanRotDeg = isFrozen
    ? 14
    : (perf.chu_bay.fanAngleDeg ??
      (chuBayHasFan ? 14 + Math.sin(timeSec * Math.PI * 4) * 14 : 0));
  const motionBlurX = (activeShot as Ep02SceneShot).motionBlurX?.(liveCtx) ?? 0;
  // During S13–S14 (off-screen on Khải/Ông Sáu), Tuấn slides board flat under the table for S15+
  const boardPlacement: 'standing' | 'under_table' =
    activeIdx >= 13 ? 'under_table' : 'standing';

  // Screen-space speaker name tag (hidden on INSERT, S26 freeze/title card, S27 end card, pause-only shots)
  const activeSpeakerTag =
    activeShot.framing.preset === 'INSERT' ||
    isFrozen ||
    activeShot.id === 'S26' ||
    activeShot.id === 'S27'
      ? null
      : resolveActiveSpeakerTag(EPISODE.beats, timeSec, fps);

  const speakerTagRender = (() => {
    if (!activeSpeakerTag) return null;

    const projectWorldToScreen = (
      wx: number,
      wy: number,
      factor: number
    ): { sx: number; sy: number; z: number } => {
      const z = 1 + (camera.zoom - 1) * factor;
      return {
        sx: WIDTH * 0.5 - camera.x * factor + (wx - WIDTH * 0.5) * z,
        sy: HEIGHT * 0.5 - camera.y * factor + (wy - HEIGHT * 0.5) * z,
        z,
      };
    };

    const castHeadSample = (id: Ep02CharacterId) => {
      const p = perf[id];
      const factor =
        id === 'chu_bay' ? PARALLAX_FACTORS.mid : PARALLAX_FACTORS.near;

      const state = (() => {
        switch (id) {
          case 'tuan':
            return buildCastState(tuanDefinition, tuanOutfits, {
              instanceId: 'tag-tuan',
              x: st.tuan.x + (p.xOffset ?? 0),
              y: st.tuan.y,
              scale: st.tuan.scale,
              view: p.view ?? st.tuan.view,
              gesture: p.gesture ?? 'idle',
              bodyLeanOffset: p.bodyLeanOffset,
              headTiltOffset: p.headTiltOffset,
              headPitchOffset: p.headPitchOffset,
              squashYOffset: p.squashYOffset,
            });
          case 'hung':
            return buildCastState(hungDefinition, hungOutfits, {
              instanceId: 'tag-hung',
              x: st.hung.x,
              y: st.hung.y,
              scale: st.hung.scale,
              view: st.hung.view,
              gesture: p.gesture ?? 'sit_low_stool',
              headTiltOffset: p.headTiltOffset,
              headPitchOffset: p.headPitchOffset,
              squashYOffset: p.squashYOffset,
            });
          case 'luc':
            return buildCastState(lucDefinition, lucOutfits, {
              instanceId: 'tag-luc',
              outfit: LUC_EP02_OUTFIT,
              x: st.luc.x,
              y: st.luc.y,
              scale: st.luc.scale,
              view: st.luc.view,
              gesture: p.gesture ?? 'sit_low_stool',
              headTiltOffset: p.headTiltOffset,
            });
          case 'chu_bay':
            return buildCastState(chuBayDefinition, chuBayOutfits, {
              instanceId: 'tag-chubay',
              x: st.chu_bay.x,
              y: st.chu_bay.y,
              scale: st.chu_bay.scale,
              view: p.view ?? st.chu_bay.view,
              gesture: p.gesture ?? 'fan_self_up',
              seatDropOverride: 0,
            });
          case 'minh':
            return buildCastState(minhDefinition, minhOutfits, {
              instanceId: 'tag-minh',
              x: st.minh.x,
              y: st.minh.y,
              scale: st.minh.scale,
              view: st.minh.view,
              gesture: p.gesture ?? 'sit_low_stool',
              bodyLeanOffset: p.bodyLeanOffset,
              headTiltOffset: p.headTiltOffset,
            });
          case 'khai':
            return buildCastState(khaiDefinition, khaiOutfits, {
              instanceId: 'tag-khai',
              x: st.khai.x,
              y: st.khai.y,
              scale: st.khai.scale,
              view: st.khai.view,
              gesture: p.gesture ?? 'sit_low_stool',
              poseSide: p.poseSide,
              headPitchOffset: p.headPitchOffset,
              headTiltOffset: p.headTiltOffset,
              leftArmTarget: p.leftArmTarget,
              rightArmTarget: p.rightArmTarget,
            });
          case 'ong_sau':
            return buildCastState(ongSauDefinition, ongSauOutfits, {
              instanceId: 'tag-ongsau',
              x: st.ong_sau.x,
              y: st.ong_sau.y,
              scale: st.ong_sau.scale,
              view: st.ong_sau.view,
              gesture: p.gesture ?? 'sit_low_stool',
              poseSide: p.poseSide,
              headTiltOffset: p.headTiltOffset,
              leftArmTarget: p.leftArmTarget,
              rightArmTarget: p.rightArmTarget,
            });
        }
      })();

      const charScale =
        id === 'tuan'
          ? st.tuan.scale
          : id === 'hung'
            ? st.hung.scale
            : id === 'luc'
              ? st.luc.scale
              : id === 'chu_bay'
                ? st.chu_bay.scale
                : id === 'minh'
                  ? st.minh.scale
                  : id === 'khai'
                    ? st.khai.scale
                    : st.ong_sau.scale;

      const hr = state.appearance.proportions.headRadius;
      const hasHat = Boolean(state.appearance.accessories.hat);
      const hatExtraWorld = hr * (hasHat ? 0.5 : 0.22) * charScale;

      const topPt = projectWorldToScreen(
        state.worldSockets.headTop.x,
        state.worldSockets.headTop.y - hatExtraWorld,
        factor
      );
      const centerPt = projectWorldToScreen(
        state.worldSockets.faceCenter.x,
        state.worldSockets.faceCenter.y,
        factor
      );

      return {
        id,
        headTopX: topPt.sx,
        headTopY: topPt.sy,
        faceCenterX: centerPt.sx,
        faceCenterY: centerPt.sy,
        headScreenRadius: hr * charScale * topPt.z,
      };
    };

    const allIds: Ep02CharacterId[] = [
      'tuan',
      'hung',
      'luc',
      'chu_bay',
      'minh',
      'khai',
      'ong_sau',
    ];
    const allHeads = allIds.map(castHeadSample);
    const speakerHead = allHeads.find(
      (h) => h.id === activeSpeakerTag.speakerId
    );
    if (!speakerHead) return null;

    // Hide tag if speaker's head is outside the visible 1080x1920 frame
    if (
      speakerHead.faceCenterX < -20 ||
      speakerHead.faceCenterX > WIDTH + 20 ||
      speakerHead.faceCenterY < -20 ||
      speakerHead.faceCenterY > HEIGHT + 20
    ) {
      return null;
    }

    const otherFaces: ScreenFaceCircle[] = allHeads
      .filter((h) => h.id !== activeSpeakerTag.speakerId)
      .map((h) => ({
        id: h.id,
        cx: h.faceCenterX,
        cy: h.faceCenterY,
        r: h.headScreenRadius,
      }));

    const spec = SPEAKER_NAME_TAGS[activeSpeakerTag.speakerId];
    const layout = computeSpeakerTagLayout(
      spec.label,
      speakerHead.headTopX,
      speakerHead.headTopY,
      speakerHead.faceCenterY,
      speakerHead.headScreenRadius,
      otherFaces
    );

    return (
      <SpeakerNameTag
        speakerId={activeSpeakerTag.speakerId}
        layout={layout}
        opacity={activeSpeakerTag.opacity}
        scale={activeSpeakerTag.scale}
      />
    );
  })();

  const minhOutfit =
    perf.minh.scarfModeOverride === 'handheld'
      ? {
          ...minhOutfits.default,
          accessories: {
            ...minhOutfits.default.accessories,
            scarfMode: 'handheld' as const,
          },
        }
      : 'default';

  const crowVisible =
    activeShot.id === 'S04' && shotTimeSec >= 0.08 && shotTimeSec <= 1.12;
  const crowProgress = Math.max(0, Math.min(1, (shotTimeSec - 0.08) / 1.0));
  const crowX = -80 + 1240 * crowProgress;
  const crowY = 185 - Math.sin(crowProgress * Math.PI) * 28;
  const crowWingUp = Math.floor(shotFrame / 2) % 2 === 0;

  return (
    <AbsoluteFill>
      {EP02_USE_AUDIO &&
        EPISODE.beats.map((beat) => {
          if (beat.startSec === undefined) return null;
          return (
            <Sequence
              key={`voice-${beat.id}`}
              from={Math.round(beat.startSec * fps)}
            >
              <Audio
                src={staticFile(
                  `quan-tra-da/audio/ep02-tien-bo_beats/${beat.id}.wav`
                )}
              />
            </Sequence>
          );
        })}

      {EP02_USE_AUDIO && (
        <AudioCues shots={EP02_SHOTS} beats={EPISODE.beats} />
      )}

      {activeShot.framing.preset === 'INSERT' ? (
        activeShot.id === 'S21' ? (
          <svg
            width={WIDTH}
            height={HEIGHT}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            style={{ display: 'block', backgroundColor: '#1E242E' }}
          >
            <DebtLedgerCloseUp
              title="SỔ NỢ"
              paperColor="#F4EBD0"
              lineColor="#9DB4C8"
              marginColor="#D98C8C"
              entries={[
                'Tuấn – 40.000đ',
                'Tuấn – 40.000đ',
                'Tuấn – 21.000đ',
              ]}
              progress={1}
              redMarks={getS21RedMarks(timeSec)}
            />
          </svg>
        ) : (() => {
          const insertScale = 7.7;
          const tx = WIDTH * 0.5 - BOARD_LOCAL_WIDTH * 0.5 * insertScale;
          const ty = HEIGHT * 0.5 - BOARD_LOCAL_HEIGHT * 0.5 * insertScale;
          const markerState = getBoardInsertMarkerLocalState(timeSec);
          const wobbleX = markerState.writing ? Math.sin(timeSec * 38) * 1.6 : 0;
          const wobbleY = markerState.writing ? Math.cos(timeSec * 44) * 1.6 : 0;
          const tipX = tx + markerState.x * insertScale + wobbleX;
          const tipY =
            ty + markerState.y * insertScale - markerState.liftPx + wobbleY;
          // BlackMarker nib at (+20, -14) in local space; rotated +148 deg puts nib at lower-left (-9.6, +22.5) and cap toward upper SCREEN-RIGHT
          const markerScale = 4.1;
          const gripX = tipX + 9.6 * markerScale;
          const gripY = tipY - 22.5 * markerScale;

          return (
            <svg
              width={WIDTH}
              height={HEIGHT}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              style={{ display: 'block', backgroundColor: '#D4A373' }}
            >
              {/* Subtle cardboard paper texture */}
              <rect
                x={0}
                y={0}
                width={WIDTH}
                height={HEIGHT}
                fill="#E6C29F"
              />
              {[180, 420, 680, 940, 1220, 1490, 1740].map((ly, i) => (
                <line
                  key={`fiber-${i}`}
                  x1={0}
                  y1={ly}
                  x2={WIDTH}
                  y2={ly + (i % 2 === 0 ? 18 : -14)}
                  stroke="#C99E72"
                  strokeWidth={3}
                  opacity={0.28}
                />
              ))}
              {/* Cardboard inner border */}
              <rect
                x={24}
                y={24}
                width={WIDTH - 48}
                height={HEIGHT - 48}
                rx={18}
                fill="none"
                stroke="#8C5E34"
                strokeWidth={8}
                opacity={0.45}
              />

              {/* Scaled board strokes (Scene 2 upper half + Scene 3 graph lower half) */}
              <g transform={`translate(${tx}, ${ty}) scale(${insertScale})`}>
                <BoardGraphContent
                  timeSec={timeSec}
                  clipIdPrefix="insert_board"
                />
              </g>

              {/* Floating BlackMarker moving by itself (no hand/forearm) */}
              <g
                data-prop="insert_floating_marker"
                transform={`translate(${gripX.toFixed(1)}, ${gripY.toFixed(1)})`}
              >
                <BlackMarker scale={markerScale} rotationDeg={148} />
              </g>
            </svg>
          );
        })()
      ) : (
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ display: 'block', backgroundColor: '#A9D6F5' }}
      >
        {motionBlurX > 0.2 && (
          <defs>
            <filter id="ep02-whip-blur">
              <feGaussianBlur stdDeviation={`${motionBlurX.toFixed(1)}, 0`} />
            </filter>
          </defs>
        )}
        <g filter={motionBlurX > 0.2 ? 'url(#ep02-whip-blur)' : undefined}>
        {/* 1. Far layer */}
        <TraDaStall.Far lighting="day" camera={camera} farBlur={farBlur} />

        {/* 2. Pavement (near parallax) */}
        <g transform={nearTransform}>
          <Pavement lighting="day" />
        </g>

        {/* 3. Chú Bảy behind counter (mid parallax) */}
        <g transform={midTransform}>
          <ChuBay
            instanceId="ep02-chubay"
            x={st.chu_bay.x}
            y={st.chu_bay.y}
            scale={st.chu_bay.scale}
            view={perf.chu_bay.view ?? st.chu_bay.view}
            gesture={perf.chu_bay.gesture ?? 'fan_self_up'}
            seatDropOverride={0}
            emotion={chuBayExpr.emotion}
            eyeLookX={perf.chu_bay.eyeLookX ?? chuBayExpr.eyeLookX}
            eyeLookY={perf.chu_bay.eyeLookY ?? chuBayExpr.eyeLookY}
            blinkOverride={perf.chu_bay.blinkOverride ?? chuBayExpr.blinkOverride}
            headPitchOffset={perf.chu_bay.headPitchOffset}
            leftArmTarget={perf.chu_bay.leftArmTarget}
            rightArmTarget={perf.chu_bay.rightArmTarget}
            handGesture={perf.chu_bay.handGesture}
            leftHandGesture={perf.chu_bay.leftHandGesture}
            freezePose={isFrozen}
            mouthParams={chuBayLip.mouthParams}
            speechCoupling={chuBayLip.speechCoupling}
            customSlots={{
              rightHand: chuBayHasFan ? (
                <HandFan rotationDeg={fanRotDeg} scale={1.15} />
              ) : undefined,
              leftHand: perf.chu_bay.ledgerInHand ? (
                <DebtLedger scale={0.9} rotationDeg={-8} />
              ) : undefined,
            }}
          />
        </g>

        {/* 4. Mid layer (counter, TV with Ep02TvScoreboard, stand fan) */}
        <TraDaStall.Mid
          lighting="day"
          camera={camera}
          fanSpinning={!isFrozen}
          tvScreen={<Ep02TvScoreboard />}
          counterLayout={EP02_STAGING.counterLayout}
        />

        {/* Debt ledger ("SỔ NỢ") & laid-down fan on counter */}
        <g transform={midTransform}>
          {!chuBayHasFan && (
            <g transform="translate(836, 1148) rotate(78) scale(0.95)">
              <HandFan rotationDeg={0} scale={1} />
            </g>
          )}
          {!perf.chu_bay.ledgerInHand && (
            <DebtLedger
              x={EP02_STAGING.counterDebtLedger.x}
              y={EP02_STAGING.counterDebtLedger.y}
              scale={EP02_STAGING.counterDebtLedger.scale}
              rotationDeg={EP02_STAGING.counterDebtLedger.rotationDeg}
            />
          )}
          {(activeShot.id === 'S20' || activeShot.id === 'S22') && (
            <ChuBay
              instanceId="ep02-chubay-arms"
              x={st.chu_bay.x}
              y={st.chu_bay.y}
              scale={st.chu_bay.scale}
              view={perf.chu_bay.view ?? st.chu_bay.view}
              gesture={perf.chu_bay.gesture ?? 'fan_self_up'}
              seatDropOverride={0}
              renderLayer="arms_front"
              leftArmTarget={perf.chu_bay.leftArmTarget}
              rightArmTarget={perf.chu_bay.rightArmTarget}
              handGesture={perf.chu_bay.handGesture}
              leftHandGesture={perf.chu_bay.leftHandGesture}
              freezePose={isFrozen}
              customSlots={{
                leftHand: perf.chu_bay.ledgerInHand ? (
                  <DebtLedger scale={0.9} rotationDeg={-8} />
                ) : undefined,
              }}
            />
          )}
        </g>

        <g transform={nearTransform}>

        {/* 5a. Ông Sáu @ ep_side_left_back (wooden stool #8B5E3C under TV, điếu cày on SCREEN-LEFT, cane in CHAR-LEFT, radio on thighs) */}
        <g data-slot="ep_side_left_back">
          <DieuCay
            x={st.ong_sau.x - 48}
            y={st.ong_sau.stoolY + 46}
            scale={st.ong_sau.scale * 0.92}
            leanDeg={-10}
          />
          <rect
            x={st.ong_sau.x - 36}
            y={st.ong_sau.stoolY - 12}
            width={72}
            height={18}
            rx={4}
            fill={st.ong_sau.stoolColor}
            stroke="#1E1A18"
            strokeWidth={3}
          />
          <rect
            x={st.ong_sau.x - 28}
            y={st.ong_sau.stoolY + 6}
            width={10}
            height={42}
            fill={st.ong_sau.stoolColor}
            stroke="#1E1A18"
            strokeWidth={2.6}
          />
          <rect
            x={st.ong_sau.x + 18}
            y={st.ong_sau.stoolY + 6}
            width={10}
            height={42}
            fill={st.ong_sau.stoolColor}
            stroke="#1E1A18"
            strokeWidth={2.6}
          />
          <OngSau
            instanceId="ep02-ongsau"
            x={st.ong_sau.x}
            y={st.ong_sau.y}
            scale={st.ong_sau.scale}
            view={st.ong_sau.view}
            gesture={perf.ong_sau.gesture ?? 'sit_low_stool'}
            farArmOverFarLeg={false}
            poseSide={perf.ong_sau.poseSide}
            emotion={ongSauExpr.emotion}
            eyeLookX={perf.ong_sau.eyeLookX ?? ongSauExpr.eyeLookX}
            headTiltOffset={perf.ong_sau.headTiltOffset}
            leftArmTarget={perf.ong_sau.leftArmTarget}
            rightArmTarget={perf.ong_sau.rightArmTarget}
            handGesture={perf.ong_sau.handGesture}
            leftHandGesture={perf.ong_sau.leftHandGesture}
            freezePose={isFrozen}
            mouthParams={ongSauLip.mouthParams}
            speechCoupling={ongSauLip.speechCoupling}
            tshirtBackPrint={{
              component: <XuNgheBackPrint />,
              scale: 1,
              wear: 0.35,
            }}
            customSlots={{
              leftHand: <BambooCane scale={0.95} />,
              rightHand: perf.ong_sau.radioInHand ? (
                <OldRadio scale={0.85} rotationDeg={-10} />
              ) : undefined,
            }}
          />
          {!perf.ong_sau.radioInHand && (
            <OldRadio
              x={st.ong_sau.x + 28}
              y={st.ong_sau.y + 10}
              scale={st.ong_sau.scale * 0.85}
            />
          )}
        </g>

        {/* 5b. Khải @ ep_side_right_mid (blue backrest chair + yellow patterned cushion, briefcase tucked under CHAR-LEFT arm) */}
        <g data-slot="ep_side_right_mid">
          <BackrestChair
            x={st.khai.x}
            chairY={st.khai.chairY}
            chairColor={st.khai.chairColor}
            cushionColor={st.khai.cushionColor}
            cushionShade={st.khai.cushionShade}
          />
          <Khai
            instanceId="ep02-khai"
            x={st.khai.x}
            y={st.khai.y}
            scale={st.khai.scale}
            view={st.khai.view}
            gesture={perf.khai.gesture ?? 'sit_low_stool'}
            farArmOverFarLeg={false}
            poseSide={perf.khai.poseSide}
            emotion={khaiExpr.emotion}
            eyeLookX={perf.khai.eyeLookX ?? khaiExpr.eyeLookX}
            headPitchOffset={perf.khai.headPitchOffset}
            headTiltOffset={perf.khai.headTiltOffset}
            secondary={{ jewelryGlint: perf.khai.jewelryGlint ?? 0 }}
            freezePose={isFrozen}
            mouthParams={khaiLip.mouthParams}
            speechCoupling={khaiLip.speechCoupling}
            leftArmTarget={
              perf.khai.leftArmTarget ?? {
                x: 18,
                y: 96,
                elbowBend: 1,
                elbowPoint: { x: 30, y: 50 },
              }
            }
            rightArmTarget={perf.khai.rightArmTarget}
            handGesture={perf.khai.handGesture}
            leftHandGesture={perf.khai.leftHandGesture}
            customSlots={{
              leftHand: <LeatherBriefcase scale={0.95} />,
            }}
          />
        </g>

        {/* 6. Table + Back row (Minh, Lực) + 5 Tea Glasses */}
        <defs>
          <clipPath id={lucAboveTableClipId}>
            <rect
              x={-200}
              y={-200}
              width={WIDTH + 400}
              height={tabletopTopEdgeY + 200}
            />
          </clipPath>
        </defs>

        <LowTable
          x={tableCenterX}
          y={a.table_top.y}
          scale={1.3}
          lighting="day"
          layer="back_legs"
        />
        <PlasticStool
          x={st.minh.x}
          y={st.minh.stoolY}
          color={st.minh.stoolColor}
          scale={1.2}
        />
        <Minh
          instanceId="ep02-minh-under"
          outfit={minhOutfit}
          x={st.minh.x}
          y={st.minh.y}
          scale={st.minh.scale}
          view={st.minh.view}
          gesture={perf.minh.gesture ?? 'sit_low_stool'}
          emotion={minhExpr.emotion}
          eyeLookX={perf.minh.eyeLookX ?? minhExpr.eyeLookX}
          headTiltOffset={perf.minh.headTiltOffset}
          bodyLeanOffset={perf.minh.bodyLeanOffset}
          leftArmTarget={perf.minh.leftArmTarget}
          rightArmTarget={perf.minh.rightArmTarget}
          handGesture={perf.minh.handGesture}
          leftHandGesture={perf.minh.leftHandGesture}
          blushIntensity={perf.minh.blushIntensity ?? minhExpr.blushIntensity}
          freezePose={isFrozen}
          mouthParams={minhLip.mouthParams}
          speechCoupling={minhLip.speechCoupling}
          tshirtPrint={{
            component: <LongNeckBirdPrint />,
            scale: 1,
            wear: 0.2,
          }}
        />
        <PlasticStool
          x={st.luc.x}
          y={st.luc.stoolY}
          color={st.luc.stoolColor}
          scale={1.3}
        />
        <Luc
          instanceId="ep02-luc-under"
          outfit={LUC_EP02_OUTFIT}
          x={st.luc.x}
          y={st.luc.y}
          scale={st.luc.scale}
          view={st.luc.view}
          gesture={perf.luc.gesture ?? 'sit_low_stool'}
          emotion={lucExpr.emotion}
          eyeLookX={perf.luc.eyeLookX ?? lucExpr.eyeLookX}
          eyeLookY={perf.luc.eyeLookY ?? lucExpr.eyeLookY}
          headPitchOffset={perf.luc.headPitchOffset}
          blushIntensity={perf.luc.blushIntensity ?? lucExpr.blushIntensity}
          leftArmTarget={perf.luc.leftArmTarget}
          rightArmTarget={perf.luc.rightArmTarget}
          handGesture={perf.luc.handGesture}
          leftHandGesture={perf.luc.leftHandGesture}
          freezePose={isFrozen}
          mouthParams={lucLip.mouthParams}
          speechCoupling={lucLip.speechCoupling}
          tshirtPrint={{
            component: <MagpiePrint />,
            scale: 1,
            wear: 0.1,
          }}
        />
        {boardPlacement === 'under_table' && (
          <CardboardBoard timeSec={timeSec} placement="under_table" />
        )}
        <LowTable
          x={tableCenterX}
          y={a.table_top.y}
          scale={1.3}
          lighting="day"
          layer="front_legs"
        />
        <PlasticStool
          x={a.table_slot_left.x}
          y={a.table_slot_left.y}
          color={st.hung.stoolColor}
          scale={1.3}
        />
        <LowTable
          x={tableCenterX}
          y={a.table_top.y}
          scale={1.3}
          lighting="day"
          layer="top"
        />
        <SeedPlate x={tableCenterX} y={a.table_top.y + 5} scale={1.3} />
        {perf.tuan.markerOnTable && (
          <g transform={`translate(${tableCenterX + 44}, ${a.table_top.y + 8})`}>
            <BlackMarker scale={1.1} rotationDeg={-18} />
          </g>
        )}
        {EP02_STAGING.tableGlasses.map((g) => (
          <TeaGlass key={g.id} x={g.x} y={g.y} scale={g.scale} fill={g.fill} />
        ))}
        <g clipPath={`url(#${lucAboveTableClipId})`}>
          <Minh
            instanceId="ep02-minh-above"
            outfit={minhOutfit}
            x={st.minh.x}
            y={st.minh.y}
            scale={st.minh.scale}
            view={st.minh.view}
            gesture={perf.minh.gesture ?? 'sit_low_stool'}
            emotion={minhExpr.emotion}
            eyeLookX={perf.minh.eyeLookX ?? minhExpr.eyeLookX}
            headTiltOffset={perf.minh.headTiltOffset}
            bodyLeanOffset={perf.minh.bodyLeanOffset}
            leftArmTarget={perf.minh.leftArmTarget}
            rightArmTarget={perf.minh.rightArmTarget}
            handGesture={perf.minh.handGesture}
            leftHandGesture={perf.minh.leftHandGesture}
            blushIntensity={perf.minh.blushIntensity ?? minhExpr.blushIntensity}
            freezePose={isFrozen}
            mouthParams={minhLip.mouthParams}
            speechCoupling={minhLip.speechCoupling}
            tshirtPrint={{
              component: <LongNeckBirdPrint />,
              scale: 1.25,
              wear: 0.2,
            }}
          />
          <Luc
            instanceId="ep02-luc-above"
            outfit={LUC_EP02_OUTFIT}
            x={st.luc.x}
            y={st.luc.y}
            scale={st.luc.scale}
            view={st.luc.view}
            gesture={perf.luc.gesture ?? 'sit_low_stool'}
            emotion={lucExpr.emotion}
            eyeLookX={perf.luc.eyeLookX ?? lucExpr.eyeLookX}
            eyeLookY={perf.luc.eyeLookY ?? lucExpr.eyeLookY}
            headPitchOffset={perf.luc.headPitchOffset}
            blushIntensity={perf.luc.blushIntensity ?? lucExpr.blushIntensity}
            leftArmTarget={perf.luc.leftArmTarget}
            rightArmTarget={perf.luc.rightArmTarget}
            handGesture={perf.luc.handGesture}
            leftHandGesture={perf.luc.leftHandGesture}
            freezePose={isFrozen}
            mouthParams={lucLip.mouthParams}
            speechCoupling={lucLip.speechCoupling}
            tshirtPrint={{
              component: <MagpiePrint />,
              scale: 1,
              wear: 0.1,
            }}
          />
          <LucEp02Overlay
            instanceId="ep02-luc-above"
            x={st.luc.x}
            y={st.luc.y}
            scale={st.luc.scale}
            view={st.luc.view}
            gesture={perf.luc.gesture ?? 'sit_low_stool'}
            collarPullPx={perf.luc.collarPullPx ?? 0}
          />
        </g>

        {/* 7. Hùng @ table_slot_left (sit_low_stool on red plastic stool) */}
        <Hung
          instanceId="ep02-hung"
          x={st.hung.x}
          y={st.hung.y}
          scale={st.hung.scale}
          view={st.hung.view}
          gesture={perf.hung.gesture ?? 'sit_low_stool'}
          farArmOverFarLeg={false}
          emotion={hungExpr.emotion}
          eyeLookX={perf.hung.eyeLookX ?? hungExpr.eyeLookX}
          eyeLookY={perf.hung.eyeLookY ?? hungExpr.eyeLookY}
          blinkOverride={perf.hung.blinkOverride ?? hungExpr.blinkOverride}
          headPitchOffset={perf.hung.headPitchOffset}
          headTiltOffset={perf.hung.headTiltOffset}
          handGesture={perf.hung.handGesture}
          rightArmTarget={perf.hung.rightArmTarget}
          freezePose={isFrozen}
          mouthParams={hungLip.mouthParams}
          speechCoupling={hungLip.speechCoupling}
          tshirtPrint={{
            component: <CannonPrint flipX />,
            scale: 1,
            wear: 0.3,
          }}
          customSlots={{
            rightHand: <SunflowerSeeds scale={1.05} />,
          }}
        />
        {perf.hung.spittingShell && perf.hung.spitStartSec !== undefined && (
          <SeedShells
            originX={st.hung.x + 28}
            originY={st.hung.y - 165}
            frame={Math.max(
              0,
              Math.round((timeSec - perf.hung.spitStartSec) * fps)
            )}
            direction={1}
            count={3}
            scale={1.1}
          />
        )}

        {/* 8. Upright cardboard board in front of table + Tuấn STANDING */}
        {boardPlacement === 'standing' && (
          <CardboardBoard timeSec={timeSec} placement="standing" />
        )}
        <Tuan
          instanceId="ep02-tuan"
          outfit={
            perf.tuan.scarfBehindShoulders
              ? { ...tuanOutfits.default, scarf: null }
              : 'default'
          }
          x={st.tuan.x + (perf.tuan.xOffset ?? 0)}
          y={st.tuan.y}
          scale={st.tuan.scale}
          view={perf.tuan.view ?? st.tuan.view}
          gesture={perf.tuan.gesture ?? 'idle'}
          poseSide={perf.tuan.poseSide}
          emotion={tuanExpr.emotion}
          eyeLookX={perf.tuan.eyeLookX ?? tuanExpr.eyeLookX}
          headPitchOffset={perf.tuan.headPitchOffset}
          headTiltOffset={perf.tuan.headTiltOffset}
          bodyLeanOffset={perf.tuan.bodyLeanOffset}
          squashYOffset={perf.tuan.squashYOffset}
          leftArmTarget={perf.tuan.leftArmTarget}
          rightArmTarget={perf.tuan.rightArmTarget}
          leftLegTarget={perf.tuan.leftLegTarget}
          rightLegTarget={perf.tuan.rightLegTarget}
          handGesture={perf.tuan.handGesture}
          leftHandGesture={perf.tuan.leftHandGesture}
          leftHandGripMode={perf.tuan.leftHandGripMode}
          rightHandGripMode={perf.tuan.rightHandGripMode}
          secondary={{ scarfSway: perf.tuan.scarfSway ?? 0 }}
          freezePose={isFrozen}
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
            behindBody: perf.tuan.scarfBehindShoulders ? (
              <g data-prop="tuan_scarf_behind_shoulders">
                <path
                  d="M -26 -270 Q -40 -230, -34 -188 L -18 -190 Q -22 -228, -12 -268 Z"
                  fill="#B5332E"
                  stroke="#1E1A18"
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                />
                <path
                  d="M 16 -270 Q 34 -226, 30 -184 L 46 -186 Q 48 -230, 30 -268 Z"
                  fill="#1E1A18"
                  stroke="#1E1A18"
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                />
              </g>
            ) : undefined,
            torsoFront: perf.tuan.scarfBehindShoulders ? (
              <path
                d="M -22 -2 Q 0 10, 22 -2 Q 0 2, -22 -2 Z"
                fill="#B5332E"
                stroke="#1E1A18"
                strokeWidth={3}
              />
            ) : undefined,
            leftHand:
              perf.tuan.phoneInLeftHand && perf.tuan.phoneSide !== 'hidden' ? (
                <PhoneCase13
                  side="screen"
                  screen={<Ep02PhoneScoreScreen />}
                  scale={1.05}
                />
              ) : undefined,
            rightHand: perf.tuan.holdingMarker ? (
              <BlackMarker scale={1.15} rotationDeg={-148} />
            ) : undefined,
          }}
        />

        {crowVisible && (
          <CrowSilhouette
            x={crowX}
            y={crowY}
            wingUp={crowWingUp}
            scale={1.35}
          />
        )}
        </g>

        {/* 9. Foreground layer */}
        <TraDaStall.Foreground lighting="day" camera={camera} />
        </g>

        {/* 10. Screen-space speaker name tag (constant screen size, above shot overlays? below S26/S27 overlays) */}
        {speakerTagRender}

        {/* 11. Shot overlays (S26 freeze title card, S27 end card) */}
        {activeShot.overlays?.map((renderOverlay, idx) => (
          <React.Fragment key={`${activeShot.id}-ov-${idx}`}>
            {renderOverlay(liveCtx)}
          </React.Fragment>
        ))}
      </svg>
      )}
    </AbsoluteFill>
  );
};
