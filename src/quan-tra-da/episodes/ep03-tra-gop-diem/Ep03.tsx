import React, { useMemo } from 'react';
import {
  fromTextAndDuration,
  fromWordTimings,
  sampleMouth,
  sampleSpeechCoupling,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import pourSpill from '../../assets/sfx/pour_spill.wav';
import engineRev from '../../assets/sfx/engine_rev.wav';
import {
  BacTai,
  ChuBay,
  Hung,
  Khai,
  Luc,
  TuanLegacy as Tuan,
  bacTaiDefinition, bacTaiOutfits,
  chuBayDefinition, chuBayOutfits,
  hungDefinition, hungOutfits,
  khaiDefinition, khaiOutfits,
  lucDefinition, lucOutfits,
  tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits,
  type CharacterId,
} from '../../characters';
import { buildCastState } from '../../characters/base';
import {
  computeSpeakerTagLayout,
  resolveActiveSpeakerTag,
  SPEAKER_NAME_TAGS,
  SpeakerNameTag,
} from '../ep02-tien-bo/nameTags';
import { TvScoreboard as FlashbackScoreboard } from '../ep01-mua-tai/screens/TvScoreboard';
import { FPS, HEIGHT, SHORTS_SAFE_ZONE, WIDTH } from '../../series.config';
import { TraDaStall } from '../../sets/TraDaStall';
import {
  getParallaxTransform,
  PARALLAX_FACTORS,
} from '../../sets/tra_da_stall/anchors';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { HandFan } from '../../shared/props/HandFan';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { Subtitle } from '../../shared/Subtitle';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import {
  AudioCues,
  clampCameraToLayerBounds,
  computeShotCamera,
  createAtKeyword,
  resolveAndValidateShots,
  type CharacterStageAnchor,
  type ResolvedShot,
  type ShotRenderContext,
} from '../../shared/shots';
import type { DialogueBeat, SeriesEpisodeProps } from '../../shared/types';
import { EP03_TOTAL_DURATION_SEC, EPISODE } from './dialogue';
import {
  buildHungEp03Outfit,
  buildLucEp03Outfit,
  HUNG_EP03_DEFAULT_STATE,
} from './outfits';
import {
  BacTaiPeek,
  BacTaiRider,
  bacTaiPeekPose,
  bacTaiRiderPose,
  RidingBikeShadow,
  type PeekArmMode,
} from './BacTaiStaging';
import { CayFx, computeCayFxState, getCayFxBounds } from './fx/CayFx';
import { ThoughtBubble } from './fx/ThoughtBubble';
import { FlashbackFilter } from './fx/FlashbackFilter';
import {
  SmokeTrail,
  TAI_MOTORBIKE_FOREGROUND_SIGN_TIE,
  TaiMotorbikeSign,
} from '../../shared/props/TaiMotorbike';
import {
  TUAN_SCARF_THROWN_BACK_OUTFIT,
  TUAN_SCARF_THROWN_BACK_SLOTS,
} from './TuanScarf';
import { Ep03TvScoreboard } from './screens/TvScoreboard';
import { EP03_SHOT_META, EP03_SHOTS } from './shots';
import { EP03_STAGING, TUAN_FOREGROUND_OFFSET_Y } from './staging';
import { FLASHBACK_HUNG_POSE, FLASHBACK_LINE, FlashbackHung, PHONE_REST, PHONE_SET_DOWN, scene1Acting, Scene1TableNewspaper, Scene1TablePhone } from './Scene1';
import { ep03WordTimings } from './alignment';
import { SCENE1_CAMERA, SCENE1_CUE, SCENE1_FRAMING } from './scene1Timing';
import {
  HAS_TEA_CONTACT,
  Scene2Documents,
  Scene2DroppedCase,
  Scene2TeaGlass,
  scene2Hung,
  scene2Khai,
  scene2Luc,
} from './Scene2';
import { getScene2Timing, SCENE2_CAMERA } from './scene2Timing';
import { scene3Hung, scene3Luc, Scene3TableProps, scene3Tuan } from './Scene3';
import { getScene3Timing, S33_REACTION, SCENE3_CAMERA, SCENE3_CUE } from './scene3Timing';
import { scene4ChuBay, scene4Hung, scene4Sign, scene4Soot, scene4StreetGain } from './Scene4';
import { getScene4Timing, SCENE4_CAMERA, SCENE4_FRAMING, WITHDRAW_SEC } from './scene4Timing';
import { easeScene4, ridePosition, RIDE_DURATION, RIDE_SCALE, SCENE4_SMOKE, SCENE4_SMOKE_FRAMES } from './Scene4Motion';
import { foregroundIdle, foregroundSignSway, IGNITION_ON_SEC } from './props/ForegroundIgnition';

export const EP03_USE_AUDIO = true;

export const EP03_RESOLVED_SHOTS: readonly ResolvedShot[] =
  resolveAndValidateShots(EP03_SHOTS, EPISODE.beats, EP03_TOTAL_DURATION_SEC, FPS);

const EP03_AT_KEYWORD = createAtKeyword(EPISODE.beats);
const SCENE2_TIMING = getScene2Timing(EP03_RESOLVED_SHOTS);
const SCENE3_TIMING = getScene3Timing(EP03_RESOLVED_SHOTS);
const SCENE4_TIMING = getScene4Timing(EP03_RESOLVED_SHOTS);

const SUBTITLE_SENTENCE_CUES: Readonly<Partial<Record<string, number>>> = {
  ep03_b04: SCENE1_CUE.determined,
  ep03_b05: SCENE1_CUE.rideOffer,
  ep03_b07: SCENE1_CUE.taunt,
  ep03_b20: SCENE3_CUE.shirtStart,
};

function sceneSubtitle(beat: DialogueBeat, timeSec: number): string {
  const cue = SUBTITLE_SENTENCE_CUES[beat.id];
  if (cue === undefined) return beat.textVn;
  const sentences = beat.textVn.split(/(?<=[.!?])\s+/);
  return timeSec < cue ? sentences.slice(0, -1).join(' ') : sentences[sentences.length - 1];
}

const EP03_STAGE_ANCHORS: Partial<Record<CharacterId, CharacterStageAnchor>> = {
  hung: {
    x: EP03_STAGING.characters.hung.x,
    y: EP03_STAGING.characters.hung.y,
    scale: EP03_STAGING.characters.hung.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  tuan: {
    x: EP03_STAGING.characters.tuan.x,
    y: EP03_STAGING.characters.tuan.y,
    scale: EP03_STAGING.characters.tuan.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  luc: {
    x: EP03_STAGING.characters.luc.x,
    y: EP03_STAGING.characters.luc.y,
    scale: EP03_STAGING.characters.luc.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  chu_bay: {
    x: EP03_STAGING.characters.chu_bay.x,
    y: EP03_STAGING.characters.chu_bay.y,
    scale: EP03_STAGING.characters.chu_bay.scale,
    parallaxFactor: PARALLAX_FACTORS.mid,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  khai: {
    x: EP03_STAGING.characters.khai.x,
    y: EP03_STAGING.characters.khai.y,
    scale: EP03_STAGING.characters.khai.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  minh: {
    x: 400,
    y: 1110,
    scale: 1.12,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  ong_sau: {
    x: 260,
    y: 1060,
    scale: 1.1,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
  bac_tai: {
    x: EP03_STAGING.characters.bac_tai.faceX,
    y: EP03_STAGING.characters.bac_tai.faceY + 215,
    scale: EP03_STAGING.characters.bac_tai.scale,
    parallaxFactor: PARALLAX_FACTORS.near,
    faceOffsetY: 148,
    chestOffsetY: 105,
    waistOffsetY: 65,
  },
};

function buildCharacterVisemeTrack(
  characterId: CharacterId,
  beats: readonly DialogueBeat[]
): VisemeTrack {
  const cues: VisemeTrack['cues'] = [];
  let maxEnd = 0;
  for (const beat of beats) {
    if (beat.speakerId !== characterId) continue;
    if (beat.inner || beat.playbackOf) continue;
    if (beat.startSec === undefined || beat.endSec === undefined) continue;
    const dur = Math.max(0.05, beat.endSec - beat.startSec);
    const words = ep03WordTimings(beat.id, beat.startSec, beat.endSec);
    const beatTrack = words.length > 0
      ? fromWordTimings(words, beat.endSec)
      : fromTextAndDuration(beat.textVn, beat.startSec, dur);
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
      !b.inner &&
      !b.playbackOf &&
      b.startSec !== undefined &&
      b.endSec !== undefined &&
      timeSec >= b.startSec &&
      timeSec <= b.endSec
  );
}

/**
 * Episode 3 ("Trả góp điểm"). The directed opening and first scene share the locked audio timeline.
 */
export const Ep03: React.FC<SeriesEpisodeProps> = ({
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  let activeIdx = EP03_RESOLVED_SHOTS.length - 1;
  for (let i = 0; i < EP03_RESOLVED_SHOTS.length; i++) {
    const entry = EP03_RESOLVED_SHOTS[i];
    if (frame >= entry.startFrame && frame < entry.endFrame) {
      activeIdx = i;
      break;
    }
  }

  const activeEntry = EP03_RESOLVED_SHOTS[activeIdx];
  const activeShot = activeEntry.shot;
  const activeMeta = EP03_SHOT_META[activeIdx];
  const id = activeShot.id;
  const hook = id === 'S01';
  const isReveal = id === 'S44';
  const isFrozen = isReveal ? frame >= SCENE4_TIMING.freeze : Boolean(activeMeta?.freezeAll);
  const effectiveFrame = isFrozen ? (isReveal ? SCENE4_TIMING.freeze : activeEntry.startFrame) : frame;
  const effectiveTimeSec = effectiveFrame / fps;

  const shotFrame = Math.max(0, effectiveFrame - activeEntry.startFrame);
  const shotTimeSec = Math.max(0, effectiveTimeSec - activeEntry.startSec);
  const shotDurationSec = Math.max(
    1 / fps,
    activeEntry.endSec - activeEntry.startSec
  );
  const shotProgress = Math.max(0, Math.min(1, shotTimeSec / shotDurationSec));

  const liveCtx: ShotRenderContext = {
    frame: effectiveFrame,
    fps,
    timeSec: effectiveTimeSec,
    shotFrame,
    shotTimeSec,
    shotDurationSec,
    shotProgress,
    atKeyword: EP03_AT_KEYWORD,
  };

  const inScene1 = !hook && SCENE1_FRAMING[id] !== undefined;
  const shakeIndex = effectiveFrame - Math.round(SCENE1_CUE.phao * fps);
  const shakeX = id === 'S05' ? ([7, -5, 3, -1][shakeIndex] ?? 0) : 0;
  const cameraOptions = id === 'S05'
    ? { zoom: 1.38, x: shakeX, y: 95 - shakeX * 0.55 }
    : hook ? SCENE4_CAMERA.S44 : SCENE1_CAMERA[id] ?? SCENE2_CAMERA[id] ?? SCENE3_CAMERA[id] ?? SCENE4_CAMERA[id];
  const standardCamera = computeShotCamera(
    hook ? SCENE4_FRAMING.S44! : activeShot.framing,
    cameraOptions,
    EP03_STAGE_ANCHORS,
    shotTimeSec,
    shotDurationSec
  );
  // Preserve the edge crop while keeping the fixed bike and sign below the peek.
  const isTuanCayClose = id === 'S33' || id === 'S34';
  const push = id === 'S33' ? 1 - (1 - Math.min(1, shotFrame / S33_REACTION.holdStart)) ** 3 : 1;
  const tuanCloseZoom = 1.43 + 0.23 * push;
  const camera = id === 'S09' || id === 'S11' || id === 'S42'
    ? clampCameraToLayerBounds({ x: 125, y: 110, zoom: 1.28 })
    : isTuanCayClose
      ? clampCameraToLayerBounds({
          x: -20 - 4 * push,
          y: 387 + 36 * push + TUAN_FOREGROUND_OFFSET_Y * tuanCloseZoom,
          zoom: tuanCloseZoom,
        })
      : standardCamera.camera;

  const visemeTracks = useMemo(
    () => ({
      hung: buildCharacterVisemeTrack('hung', EPISODE.beats),
      tuan: buildCharacterVisemeTrack('tuan', EPISODE.beats),
      luc: buildCharacterVisemeTrack('luc', EPISODE.beats),
      chu_bay: buildCharacterVisemeTrack('chu_bay', EPISODE.beats),
      khai: buildCharacterVisemeTrack('khai', EPISODE.beats),
      bac_tai: buildCharacterVisemeTrack('bac_tai', EPISODE.beats),
    }),
    []
  );

  const sampleLipSync = (
    id: 'hung' | 'tuan' | 'luc' | 'chu_bay' | 'khai' | 'bac_tai'
  ) => {
    const speaking = isCharacterSpeakingAt(id, EPISODE.beats, effectiveTimeSec);
    if (!speaking) {
      return { mouthParams: undefined, speechCoupling: undefined };
    }
    const track = visemeTracks[id];
    return {
      mouthParams: sampleMouth(track, effectiveTimeSec),
      speechCoupling: sampleSpeechCoupling(track, effectiveTimeSec),
    };
  };

  const subtitleBeat = id === 'S41' || id === 'S36' || (activeIdx >= 7 && activeIdx <= 16)
    ? EPISODE.beats.find(({ startSec, endSec }) => startSec !== undefined && endSec !== undefined &&
      effectiveTimeSec >= startSec && effectiveTimeSec < endSec)
    : undefined;

  const hungLip = sampleLipSync('hung');
  const tuanLip = sampleLipSync('tuan');
  const lucLip = sampleLipSync('luc');
  const chuBayLip = sampleLipSync('chu_bay');
  const khaiLip = sampleLipSync('khai');
  const bacTaiLip = sampleLipSync('bac_tai');

  const st = EP03_STAGING.characters;
  const midTransform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);
  const nearTransform = getParallaxTransform(camera, PARALLAX_FACTORS.near);
  const fgTransform = getParallaxTransform(camera, PARALLAX_FACTORS.foreground);

  const s34Entry = SCENE3_TIMING.inner;
  const isHungHunched = effectiveFrame < SCENE3_TIMING.mock.startFrame;
  const rideTimeSec = (effectiveFrame - SCENE4_TIMING.ride.startFrame) / fps;
  // Start just before the exhaust reaches Hùng and let the cloud move over the held pose.
  const smokeTimeSec = hook
    ? (SCENE4_SMOKE_FRAMES.shoulders - 3 + frame - activeEntry.startFrame) / fps
    : rideTimeSec;
  const isBikeGone = effectiveFrame >= SCENE4_TIMING.ride.startFrame;
  const isBikeOnScreen = id === 'S43' && rideTimeSec < RIDE_DURATION;
  const ride = ridePosition(rideTimeSec);
  const hungPoseFrame = hook ? SCENE4_TIMING.freeze : effectiveFrame;
  const smoked = scene4Soot(hungPoseFrame, SCENE4_TIMING);
  const sinceEngineOn = effectiveTimeSec - SCENE4_TIMING.ignition.startSec - IGNITION_ON_SEC;
  const bikeJitter = sinceEngineOn >= 0 && !isBikeGone
    ? foregroundIdle(effectiveTimeSec, sinceEngineOn) : undefined;

  // Keep bác Tài above the foreground bike for each peek and withdrawal.
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const c01 = (v: number) => Math.max(0, Math.min(1, v));
  let peek:
    | {
        amount: number;
        expressionId: 'curious_hopeful' | 'squint' | 'deadpan';
        strap: 'unbuckled' | 'buckled';
        armFrom: PeekArmMode;
        armTo: PeekArmMode;
        armBlend: number;
        helmetNudge?: number;
      }
    | undefined;
  if (id === 'S09') {
    const lift = ease(c01((shotTimeSec - 0.12) / 0.3));
    const release = ease(c01((shotTimeSec - 0.67) / 0.28));
    peek = {
      amount: ease(c01(shotTimeSec / 0.25)),
      expressionId: 'curious_hopeful',
      strap: 'unbuckled',
      armFrom: 'none',
      armTo: 'helmet_push',
      armBlend: lift * (1 - release),
      helmetNudge: lift * (1 - release),
    };
  } else if (id === 'S11') {
    peek = {
      amount: 1 - ease(c01((shotTimeSec - 0.10) / 0.34)),
      expressionId: 'deadpan',
      strap: 'unbuckled',
      armFrom: 'none',
      armTo: 'none',
      armBlend: 0,
    };
  } else if (activeShot.id === 'S42') {
    const outStart = WITHDRAW_SEC;
    peek = {
      amount:
        shotTimeSec < outStart
          ? ease(c01(shotTimeSec / 0.15))
          : 1 - ease(c01((shotTimeSec - outStart) / 0.2)),
      expressionId: shotTimeSec < 0.3 ? 'deadpan' : 'squint',
      strap: 'buckled',
      armFrom: 'none',
      armTo: 'none',
      armBlend: 0,
    };
  }
  const isTuanScarfBack = isTuanCayClose;
  const isEndCard = activeShot.id === 'S45';

  const cayTuan = computeCayFxState(effectiveFrame, s34Entry.startFrame, s34Entry.durationFrames, fps, 'tuan');
  const tuanFlush = effectiveFrame < s34Entry.endFrame ? cayTuan.faceFlush
    : effectiveFrame < SCENE3_TIMING.progress.endFrame
      ? 1 - 0.78 * c01((effectiveFrame - s34Entry.endFrame) / fps)
      : 0.22 * (1 - 0.45 * c01((effectiveFrame - SCENE3_TIMING.progress.endFrame) / SCENE3_TIMING.luc.durationFrames)) *
        (1 - c01((effectiveFrame - SCENE3_TIMING.luc.endFrame) / (0.6 * fps)));
  const distortProgress = c01((shotFrame - S33_REACTION.distortStart) /
    (S33_REACTION.holdStart - S33_REACTION.distortStart));
  const tuanDistort = id === 'S34' ? 1 : id === 'S33' ? ease(distortProgress) : 0;

  const hungEp03Outfit = useMemo(
    () =>
      buildHungEp03Outfit(
        smoked.soot > 0 || smoked.hairFrazzled > 0 || smoked.askew
          ? {
              ...HUNG_EP03_DEFAULT_STATE,
              maskPosition: 'chin',
              glassesPosition: smoked.askew ? 'askew' : 'low',
              soot: smoked.soot,
              hairFrazzled: smoked.hairFrazzled,
            }
          : effectiveFrame >= Math.round(SCENE1_CUE.phao * fps)
            ? { ...HUNG_EP03_DEFAULT_STATE, maskPosition: 'chin', glassesPosition: 'low' }
            : HUNG_EP03_DEFAULT_STATE
      ),
    [effectiveFrame, fps, smoked.soot, smoked.askew, smoked.hairFrazzled]
  );
  const lucEp03Outfit = useMemo(() => buildLucEp03Outfit('on'), []);
  const khaiScene2 = scene2Khai(effectiveFrame, fps, SCENE2_TIMING);
  const lucScene2 = scene2Luc(effectiveFrame, SCENE2_TIMING);
  const hungScene2 = id === 'S19'
    ? scene1Acting('S18', liveCtx, hungEp03Outfit).hung
    : scene2Hung(effectiveFrame, fps, SCENE2_TIMING);
  const hungScene3 = scene3Hung(effectiveFrame, fps, SCENE3_TIMING, hungEp03Outfit, hungLip);
  const hungScene4 = hungPoseFrame >= SCENE4_TIMING.plea.startFrame
    ? scene4Hung(hungPoseFrame, fps, SCENE4_TIMING,
      scene3Hung(SCENE4_TIMING.plea.endFrame - 1, fps, SCENE3_TIMING, hungEp03Outfit)!.props,
      hungLip, isFrozen)
    : undefined;
  const chuBayScene4 = scene4ChuBay(effectiveFrame, fps, SCENE4_TIMING);
  const lucScene3 = scene3Luc(effectiveFrame, SCENE3_TIMING);
  const tuanScene3 = scene3Tuan(id, effectiveFrame, fps, SCENE3_TIMING, tuanLip);
  const tuanCayCast = id === 'S34'
    ? buildCastState(tuanDefinition, tuanOutfits, { ...st.tuan, gesture: 'sit_low_stool', ...tuanScene3 })
    : undefined;
  const tuanFace = tuanCayCast?.worldSockets.faceCenter;
  const tuanFxAnchor = tuanFace && tuanCayCast ? {
    x: WIDTH / 2 + (tuanFace.x - WIDTH / 2) * camera.zoom - camera.x,
    y: HEIGHT / 2 + (tuanFace.y - HEIGHT / 2) * camera.zoom - camera.y,
    headRadius: tuanCayCast.appearance.proportions.headRadius * st.tuan.scale * camera.zoom,
  } : undefined;
  const tuanStage = { ...st.tuan, gesture: 'sit_low_stool' as const };
  const tuanBase = inScene1 ? buildCastState(tuanDefinition, tuanOutfits, tuanStage) : undefined;
  const tableArm = tuanBase ? solveWorldArmTarget(
    tuanBase.appearance, tuanBase.performance, tuanStage, 'left',
    PHONE_REST, -0.65, { palmInset: 5 }
  ) : undefined;
  const acting = inScene1 ? scene1Acting(id, liveCtx, hungEp03Outfit, tableArm) : undefined;
  const phoneOnTable = effectiveTimeSec >= PHONE_SET_DOWN;

  const chuBayCast = (
    <ChuBay
      instanceId="ep03-chu-bay"
      x={st.chu_bay.x}
      y={st.chu_bay.y}
      scale={st.chu_bay.scale}
      view={st.chu_bay.view}
      gesture="sit_low_stool"
      seatDropOverride={0}
      freezePose={isFrozen}
      mouthParams={chuBayLip.mouthParams}
      speechCoupling={chuBayLip.speechCoupling}
      rightArmTarget={{
        x: -64,
        y: -24,
        elbowBend: -1,
        elbowPoint: { x: -72, y: 20 },
      }}
      leftArmTarget={{
        x: 42,
        y: 28,
        elbowBend: 1,
        elbowPoint: { x: 56, y: 6 },
      }}
      customSlots={{
        rightHand: <HandFan scale={0.78} rotationDeg={-12} />,
      }}
      {...chuBayScene4}
    />
  );
  const khaiCast = khaiScene2 && (
    <Khai
      instanceId="ep03-khai"
      {...khaiScene2}
      freezePose={isFrozen}
      mouthParams={khaiLip.mouthParams}
      speechCoupling={khaiLip.speechCoupling}
    />
  );
  const lucCast = (
    <Luc
      instanceId="ep03-luc"
      x={st.luc.x}
      y={st.luc.y}
      scale={st.luc.scale}
      view={st.luc.view}
      outfit={lucEp03Outfit}
      gesture="sit_low_stool"
      freezePose={isFrozen}
      mouthParams={lucLip.mouthParams}
      speechCoupling={lucLip.speechCoupling}
      leftArmTarget={{ x: 24, y: 92, elbowBend: -0.35 }}
      rightArmTarget={{ x: -24, y: 92, elbowBend: 0.35 }}
      {...acting?.luc}
      {...lucScene2}
      {...lucScene3}
    />
  );
  const hungCast = (
    <Hung
      instanceId="ep03-hung"
      x={st.hung.x}
      y={st.hung.y}
      scale={st.hung.scale}
      view={st.hung.view}
      outfit={hungEp03Outfit}
      gesture={isHungHunched ? 'hunched' : 'sit_low_stool'}
      farArmOverFarLeg={false}
      freezePose={isFrozen}
      mouthParams={hungLip.mouthParams}
      speechCoupling={hungLip.speechCoupling}
      backPocketSlot={hungScene3?.book ? undefined : <InstallmentNotebook state="pocket" scale={1.05} />}
      {...acting?.hung}
      {...hungScene2}
      {...hungScene3?.props}
      {...hungScene4}
    />
  );
  const tuanCast = (
    <Tuan
      instanceId="ep03-tuan"
      x={st.tuan.x}
      y={st.tuan.y}
      scale={st.tuan.scale}
      view={st.tuan.view}
      outfit={
        isTuanScarfBack || tuanFlush > 0
          ? {
              ...(isTuanScarfBack ? TUAN_SCARF_THROWN_BACK_OUTFIT : {}),
              faceFlush: tuanFlush,
              faceFlushColor: cayTuan.faceFlushColor,
            }
          : 'default'
      }
      tshirtPrint={{
        component: (
          <DevilFacePrint
            hot={id === 'S34' ? cayTuan.hotDevilPrint : 0}
            distort={tuanDistort}
            timeSec={id === 'S34' ? Math.min(1.1, (effectiveFrame - s34Entry.startFrame) / fps) : effectiveTimeSec}
          />
        ),
        wear: 0.25,
        scale: 0.95,
        offsetY: -6,
      }}
      gesture="sit_low_stool"
      farArmOverFarLeg={false}
      freezePose={isFrozen}
      mouthParams={tuanLip.mouthParams}
      speechCoupling={tuanLip.speechCoupling}
      leftArmTarget={{
        x: -20,
        y: 78,
        elbowBend: -0.65,
      }}
      customSlots={{
        ...(isTuanScarfBack ? TUAN_SCARF_THROWN_BACK_SLOTS : {}),
        leftHand: phoneOnTable ? undefined : <PhoneCase13 scale={0.95} rotationDeg={-25} />,
      }}
      {...acting?.tuan}
      {...tuanScene3}
    />
  );

  const speakerTag = (() => {
    if (isFrozen || isReveal || isEndCard || activeShot.framing.preset === 'INSERT') return null;
    const flashback = id === 'S02';
    const beats = flashback ? [{
      id: 'ep01_b08', speakerId: 'hung' as const, mood: 'smug',
      textVn: FLASHBACK_LINE, pauseAfterSec: 0,
      startSec: activeEntry.startFrame / fps, endSec: activeEntry.endFrame / fps,
    }] : EPISODE.beats.filter((beat) =>
      !beat.inner && !beat.playbackOf && beat.startSec !== undefined && beat.endSec !== undefined &&
      Math.round(beat.startSec * fps) < activeEntry.endFrame &&
      Math.round(beat.endSec * fps) > activeEntry.startFrame
    );
    const active = resolveActiveSpeakerTag(beats, timeSec, fps);
    if (!active) return null;

    const sampleHead = (
      character: CharacterId,
      { worldSockets, appearance }: ReturnType<typeof buildCastState>,
      scale = 1,
      depth: number = PARALLAX_FACTORS.near,
    ) => {
      const zoom = 1 + (camera.zoom - 1) * depth;
      const toX = (x: number) => WIDTH / 2 - camera.x * depth + (x - WIDTH / 2) * zoom;
      const toY = (y: number) => HEIGHT / 2 - camera.y * depth + (y - HEIGHT / 2) * zoom;
      const radius = appearance.proportions.headRadius * scale;
      const headwear = appearance.accessories.hat || appearance.accessories.halfHelmet;
      const top = worldSockets.headTop;
      const face = worldSockets.faceCenter;
      return {
        id: character, cx: toX(face.x), cy: toY(face.y), r: radius * zoom,
        topX: toX(top.x), topY: toY(top.y - radius * (headwear ? 0.5 : 0.22)),
      };
    };

    const hungProps = flashback ? FLASHBACK_HUNG_POSE : hungCast.props;
    const heads = [sampleHead('hung', buildCastState(hungDefinition, hungOutfits, hungProps), hungProps.scale)];
    if (!flashback) {
      heads.push(
        sampleHead('luc', buildCastState(lucDefinition, lucOutfits, lucCast.props), lucCast.props.scale),
        sampleHead('tuan', buildCastState(tuanDefinition, tuanOutfits, tuanCast.props), tuanCast.props.scale),
        sampleHead('chu_bay', buildCastState(chuBayDefinition, chuBayOutfits, chuBayCast.props), chuBayCast.props.scale, PARALLAX_FACTORS.mid),
      );
      if (khaiCast) {
        heads.push(sampleHead('khai', buildCastState(khaiDefinition, khaiOutfits, khaiCast.props), khaiCast.props.scale));
      }
      const taiProps = peek && peek.amount > 0.001 ? bacTaiPeekPose(peek)
        : isBikeOnScreen ? bacTaiRiderPose(ride.x, ride.y, RIDE_SCALE) : undefined;
      if (taiProps) {
        heads.push(sampleHead('bac_tai', buildCastState(bacTaiDefinition, bacTaiOutfits, taiProps), taiProps.scale, PARALLAX_FACTORS.foreground));
      }
    }

    const head = heads.find(({ id }) => id === active.speakerId);
    if (!head || head.cx < -20 || head.cx > WIDTH + 20 || head.cy < -20 || head.cy > HEIGHT + 20) return null;
    const otherFaces = heads.filter(({ id }) => id !== active.speakerId);
    const layout = computeSpeakerTagLayout(
      SPEAKER_NAME_TAGS[active.speakerId].label, head.topX, head.topY, head.cy, head.r, otherFaces
    );
    return <SpeakerNameTag {...active} layout={layout} />;
  })();
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {EP03_USE_AUDIO && (
        <>
          <Audio src={staticFile('quan-tra-da/audio/ep03-tra-gop-diem_master_voice.wav')} />
          {/* S02: reuse ep01_b08 flashback (2.733s = 82f) */}
          <Sequence from={45} durationInFrames={82}>
            <Audio src={staticFile('quan-tra-da/audio/ep01-mua-tai_beats/ep01_b08.wav')} />
          </Sequence>
          <AudioCues shots={EP03_SHOTS} beats={EPISODE.beats} streetGainAtTime={(t) => scene4StreetGain(t, SCENE4_TIMING)} />
          <Sequence from={SCENE4_TIMING.rev} durationInFrames={SCENE4_TIMING.revEnd - SCENE4_TIMING.rev}>
            <Audio src={engineRev} trimBefore={Math.round(0.25 * fps)}
              volume={(f) => 0.36 * easeScene4(f, 0, 3) * (1 - easeScene4(f, SCENE4_TIMING.ride.startFrame - SCENE4_TIMING.rev, SCENE4_TIMING.revEnd - SCENE4_TIMING.rev))} />
          </Sequence>
          {HAS_TEA_CONTACT && (
            <Sequence from={SCENE2_TIMING.hitGlass + 2} durationInFrames={Math.round(0.52 * fps)}>
              <Audio src={pourSpill} trimBefore={Math.round(1.6 * fps)} volume={0.35} />
            </Sequence>
          )}
        </>
      )}

      {isEndCard ? (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          {activeShot.overlays?.map((renderOverlay, idx) => (
            <React.Fragment key={`S45-ov-${idx}`}>
              {renderOverlay(liveCtx)}
            </React.Fragment>
          ))}
        </svg>
      ) : id === 'S02' ? (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height="100%" style={{ display: 'block', backgroundColor: '#A9D6F5' }}>
          <FlashbackFilter timeSec={shotTimeSec}>
            <TraDaStall.Far lighting="day" camera={camera} />
            <g transform={nearTransform}><Pavement lighting="day" /></g>
            <TraDaStall.Mid lighting="day" camera={camera} tvScreen={<FlashbackScoreboard />} counterLayout={EP03_STAGING.counterLayout} />
            <g transform={nearTransform}>
              <LowTable {...EP03_STAGING.teaTable} />
              <SeedPlate {...EP03_STAGING.seedPlate} />
              <PlasticStool x={st.hung.x} y={st.hung.y + 81} color={st.hung.stoolColor} scale={1.3} />
              <PlasticStool x={EP03_STAGING.hungFootstool.x} y={EP03_STAGING.hungFootstool.y} color={EP03_STAGING.hungFootstool.color} scale={EP03_STAGING.hungFootstool.scale} />
              <FlashbackHung timeSec={shotTimeSec} />
            </g>
          </FlashbackFilter>
          {speakerTag}
        </svg>
      ) : activeShot.framing.preset === 'INSERT' ? (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height="100%" style={{ display: 'block', backgroundColor: '#A9D6F5' }}>
          {activeShot.framing.render(liveCtx)}
        </svg>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height="100%"
          style={{ display: 'block', backgroundColor: '#A9D6F5' }}
        >
          {/* 1. Far & Pavement layers */}
          <TraDaStall.Far lighting="day" camera={camera} farBlur={inScene1 || SCENE3_CAMERA[id] || SCENE4_CAMERA[id] || isTuanCayClose ? standardCamera.farBlur : undefined} />
          <g transform={nearTransform}>
            <Pavement lighting="day" />
          </g>

          {/* 2. Chú Bảy and the counter stay on one focal plane. */}
          <g>
          <g transform={midTransform}>
            {chuBayCast}
          </g>

          {/* 2b. Mid layer (daylight + Brentford 1-1 Arsenal TV + counter) */}
          <TraDaStall.Mid
            lighting="day"
            camera={camera}
            fanSpinning={!isFrozen}
            tvScreen={<Ep03TvScoreboard />}
            counterLayout={EP03_STAGING.counterLayout}
          />
          </g>

          {/* 3. Near layer (stools, characters, table) */}
          <g transform={nearTransform}>
            {/* 3b. Blue footstool next to Hùng's chair (used from S26 on) */}
            <PlasticStool
              x={EP03_STAGING.hungFootstool.x}
              y={EP03_STAGING.hungFootstool.y}
              color={EP03_STAGING.hungFootstool.color}
              scale={EP03_STAGING.hungFootstool.scale}
            />

            {/* 5. Khải stands by the tea table from his entrance to the S23 exit. */}
            {khaiCast}
            {effectiveFrame >= SCENE2_TIMING.release && (
              <Scene2DroppedCase frame={effectiveFrame} fps={fps} timing={SCENE2_TIMING} />
            )}

            {/* 6. Lực @ table_slot_back (behind table, hands on knees under table) */}
            <g data-slot="table_slot_back">
              <PlasticStool
                x={st.luc.x}
                y={st.luc.stoolY}
                color={st.luc.stoolColor}
                scale={1.2}
                shadow={false}
              />
              {lucCast}
            </g>

            {/* 7. Low Table + SeedPlate + 4 Tea Glasses */}
            <LowTable {...EP03_STAGING.teaTable} />
            {phoneOnTable && <Scene1TablePhone />}
            <SeedPlate {...EP03_STAGING.seedPlate} />
            {EP03_STAGING.tableGlasses.map((g) => g.id === 'khai' && effectiveFrame >= SCENE2_TIMING.entrance.startFrame
              ? <Scene2TeaGlass key={g.id} frame={effectiveFrame} timing={SCENE2_TIMING} />
              : <TeaGlass key={g.id} x={g.x} y={g.y} scale={g.scale} fill={g.fill} />
            )}

            {hungScene3 && <Scene1TableNewspaper />}
            <Scene3TableProps state={hungScene3} frame={effectiveFrame} timing={SCENE3_TIMING} />
            {/* 8. Hùng @ table_slot_left (red chair, three_quarter_right, ep03 disguise; stands S41+) */}
            <PlasticStool
              x={st.hung.x}
              y={st.hung.y + 81}
              color={st.hung.stoolColor}
              scale={1.3}
            />
            {hungCast}
            {acting?.paper}
            <Scene2Documents frame={effectiveFrame} fps={fps} timing={SCENE2_TIMING} fall={SCENE3_TIMING} />

            {/* 9. Tuấn @ table_slot_right (blue chair, three_quarter_left, phone in CHAR-LEFT hand on left knee) */}
            <PlasticStool
              x={st.tuan.x + 35}
              y={st.tuan.y + 119}
              color={st.tuan.stoolColor}
              scale={1.3}
            />
            {tuanCast}
          </g>

          {/* 10. Foreground: the set's bike front IS Bác Tài's bike (unchanged, shakes once the engine
              is on after S38). From the first frame of S43 it is swapped for the full TaiMotorbike at the
              exact same spot, which rides off SCREEN-LEFT; afterwards the corner stays empty. */}
          <TraDaStall.Foreground
            lighting="day"
            camera={camera}
            showForegroundBike={!isBikeGone}
            foregroundBikeJitter={bikeJitter}
          />
          <g transform={fgTransform}>
            {!isBikeGone && activeShot.id !== 'S01' && activeShot.id !== 'S02' && (
              <g
                transform={`translate(${FOREGROUND_BIKE_ORIGIN.x + (bikeJitter?.x ?? 0)}, ${FOREGROUND_BIKE_ORIGIN.y + (bikeJitter?.y ?? 0)})`}
              >
                <TaiMotorbikeSign
                  {...TAI_MOTORBIKE_FOREGROUND_SIGN_TIE}
                  state="parked"
                  timeSec={effectiveTimeSec}
                  swayOffsetDeg={id === 'S18'
                    ? Math.sin(shotProgress * Math.PI * 2) * 5 * (1 - shotProgress)
                    : scene4Sign(effectiveTimeSec, SCENE4_TIMING) + foregroundSignSway(sinceEngineOn)}
                />
              </g>
            )}
            {peek && (
              <BacTaiPeek
                amount={peek.amount}
                expressionId={peek.expressionId}
                strap={peek.strap}
                armFrom={peek.armFrom}
                armTo={peek.armTo}
                armBlend={peek.armBlend}
                helmetNudge={peek.helmetNudge}
                timeSec={effectiveTimeSec}
                freezePose={isFrozen}
                mouthParams={bacTaiLip.mouthParams}
                speechCoupling={bacTaiLip.speechCoupling}
              />
            )}
            {isBikeOnScreen && (
              <>
                <RidingBikeShadow x={ride.x} y={ride.y} scale={RIDE_SCALE} />
                <BacTaiRider
                  bikeX={ride.x}
                  bikeY={ride.y}
                  bikeScale={RIDE_SCALE}
                  timeSec={effectiveTimeSec}
                  rideTimeSec={rideTimeSec}
                  travelPx={ride.distance}
                  signWindDeg={ride.signWindDeg}
                  headlightGlow={0.55 * easeScene4(rideTimeSec, 0, 0.16)}
                  mouthParams={bacTaiLip.mouthParams}
                  speechCoupling={bacTaiLip.speechCoupling}
                />
              </>
            )}
          </g>
          {(hook || id === 'S43' || isReveal) && (
            <g transform={nearTransform}><SmokeTrail {...SCENE4_SMOKE} timeSec={smokeTimeSec} /></g>
          )}

          {speakerTag}

          {/* 11. Shot overlays (S03 "4 TRẬN SAU…", S44 freeze title card) */}
          {(!isReveal || isFrozen) && activeShot.overlays?.map((renderOverlay, idx) => (
            <React.Fragment key={`${activeShot.id}-ov-${idx}`}>
              {renderOverlay(liveCtx)}
            </React.Fragment>
          ))}
          {tuanFxAnchor && (
            <>
              <CayFx
                anchor={tuanFxAnchor}
                startFrame={s34Entry.startFrame}
                durationFrames={s34Entry.durationFrames}
                variant="tuan"
                frame={effectiveFrame}
                fps={fps}
              />
              <ThoughtBubble
                anchor={tuanFxAnchor}
                headRadius={tuanFxAnchor.headRadius}
                keepOut={[getCayFxBounds(tuanFxAnchor)]}
                side="screen-left"
                text="Cay thế nhỉ…"
                startFrame={s34Entry.startFrame}
                durationFrames={s34Entry.durationFrames}
                frame={effectiveFrame}
                fps={fps}
              />
            </>
          )}
        </svg>
      )}
      {!isEndCard && <EpisodeWatermark topPercent={50} />}
      {showSubtitles && subtitleBeat && (
        <Subtitle text={sceneSubtitle(subtitleBeat, effectiveTimeSec)} translation={subtitleBeat.textEn} />
      )}
    </AbsoluteFill>
  );
};
