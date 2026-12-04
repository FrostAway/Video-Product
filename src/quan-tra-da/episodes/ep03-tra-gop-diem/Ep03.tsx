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
  BacTai,
  ChuBay,
  Hung,
  Khai,
  Luc,
  Tuan,
  type CharacterId,
} from '../../characters';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { TraDaStall } from '../../sets/TraDaStall';
import {
  getParallaxTransform,
  PARALLAX_FACTORS,
} from '../../sets/tra_da_stall/anchors';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { BackrestChair } from '../../shared/props/BackrestChair';
import { HandFan } from '../../shared/props/HandFan';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { LeatherBriefcase } from '../../shared/props/LeatherBriefcase';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import {
  AudioCues,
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
import { CayFx, computeCayFxState } from './fx/CayFx';
import { ThoughtBubble } from './fx/ThoughtBubble';
import { ExhaustSmoke, TaiMotorbike } from './props/TaiMotorbike';
import { Ep03TvScoreboard } from './screens/TvScoreboard';
import { EP03_SHOT_META, EP03_SHOTS } from './shots';
import { EP03_STAGING } from './staging';

export const EP03_USE_AUDIO = true;

export const EP03_RESOLVED_SHOTS: readonly ResolvedShot[] =
  resolveAndValidateShots(EP03_SHOTS, EPISODE.beats, EP03_TOTAL_DURATION_SEC, FPS);

const EP03_AT_KEYWORD = createAtKeyword(EPISODE.beats);

const EP03_STAGE_ANCHORS: Record<CharacterId, CharacterStageAnchor> = {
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
    x: EP03_STAGING.characters.bac_tai.x,
    y: EP03_STAGING.characters.bac_tai.y,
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
    if (beat.inner) continue; // Inner monologue beats: mouth stays closed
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
      !b.inner &&
      b.startSec !== undefined &&
      b.endSec !== undefined &&
      timeSec >= b.startSec &&
      timeSec <= b.endSec
  );
}

/**
 * Episode 3 ("Trả góp điểm") — placeholder visual composition (1080x1920, 30fps).
 * All shots currently render the master wide shot (WS) of the staged scene
 * (plus opening text, S44 freeze title card, and S45 1.5s black end card).
 */
export const Ep03: React.FC<SeriesEpisodeProps> = ({
  showSubtitles: _showSubtitles = true,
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
  const isFrozen = Boolean(activeMeta?.freezeAll);
  const effectiveFrame = isFrozen ? activeEntry.startFrame : frame;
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

  const { camera } = computeShotCamera(
    activeShot.framing,
    undefined,
    EP03_STAGE_ANCHORS,
    shotTimeSec,
    shotDurationSec
  );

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

  const hungLip = sampleLipSync('hung');
  const tuanLip = sampleLipSync('tuan');
  const lucLip = sampleLipSync('luc');
  const chuBayLip = sampleLipSync('chu_bay');
  const khaiLip = sampleLipSync('khai');
  const bacTaiLip = sampleLipSync('bac_tai');

  const st = EP03_STAGING.characters;
  const fgBike = EP03_STAGING.characters.foregroundBike;
  const midTransform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);
  const nearTransform = getParallaxTransform(camera, PARALLAX_FACTORS.near);
  const fgTransform = getParallaxTransform(camera, PARALLAX_FACTORS.foreground);

  const s19Entry = EP03_RESOLVED_SHOTS.find((s) => s.shot.id === 'S19');
  const s25Entry = EP03_RESOLVED_SHOTS.find((s) => s.shot.id === 'S25');
  const s34Entry = EP03_RESOLVED_SHOTS.find((s) => s.shot.id === 'S34');
  const s38Entry = EP03_RESOLVED_SHOTS.find((s) => s.shot.id === 'S38');
  const s43Entry = EP03_RESOLVED_SHOTS.find((s) => s.shot.id === 'S43');

  const isKhaiVisible = s19Entry ? effectiveFrame >= s19Entry.startFrame : false;
  const isHungHunched = s25Entry ? effectiveFrame < s25Entry.startFrame : true;
  const isHungStanding = activeShot.id === 'S41' || activeShot.id === 'S42' || activeShot.id === 'S43' || activeShot.id === 'S44';
  const isHungSmoked = s43Entry ? effectiveFrame >= s43Entry.startFrame : false;

  const isBacTaiPeeking = activeShot.id === 'S09' || activeShot.id === 'S42';
  const isBacTaiRiding = activeShot.id === 'S43';
  const isBikeIdle = s38Entry ? effectiveFrame >= s38Entry.startFrame : false;
  const isTuanScarfBack = activeShot.id === 'S33' || activeShot.id === 'S34';
  const isEndCard = activeShot.id === 'S45';

  const cayTuan = s34Entry
    ? computeCayFxState(effectiveFrame, s34Entry.startFrame, s34Entry.durationFrames, fps, 'tuan')
    : { active: false, useCayEmotion: false, faceFlush: 0, faceFlushColor: '#E53935', hotDevilPrint: 0 };

  const hungEp03Outfit = useMemo(
    () =>
      buildHungEp03Outfit(
        isHungSmoked
          ? {
              maskPosition: 'chin',
              glassesPosition: 'askew',
              soot: 1,
              hairFrazzled: 1,
            }
          : HUNG_EP03_DEFAULT_STATE
      ),
    [isHungSmoked]
  );
  const lucEp03Outfit = useMemo(() => buildLucEp03Outfit('on'), []);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {EP03_USE_AUDIO && (
        <>
          <Audio src={staticFile('quan-tra-da/audio/ep03-tra-gop-diem_master_voice.wav')} />
          {/* S01: reuse inner monologue ep03_b07 (1.5s) */}
          <Sequence from={0} durationInFrames={45}>
            <Audio src={staticFile('quan-tra-da/audio/ep03-tra-gop-diem_beats/ep03_b07.wav')} />
          </Sequence>
          {/* S02: reuse ep01_b08 flashback (2.733s = 82f) */}
          <Sequence from={45} durationInFrames={82}>
            <Audio src={staticFile('quan-tra-da/audio/ep01-mua-tai_beats/ep01_b08.wav')} />
          </Sequence>
          <AudioCues shots={EP03_SHOTS} beats={EPISODE.beats} />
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
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height="100%"
          style={{ display: 'block', backgroundColor: '#A9D6F5' }}
        >
          {/* 1. Far & Pavement layers */}
          <TraDaStall.Far lighting="day" camera={camera} />
          <g transform={nearTransform}>
            <Pavement lighting="day" />
          </g>

          {/* 2. Chú Bảy behind counter (mid parallax) */}
          <g transform={midTransform}>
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
            />
          </g>

          {/* 2b. Mid layer (daylight + Brentford 1-1 Arsenal TV + counter) */}
          <TraDaStall.Mid
            lighting="day"
            camera={camera}
            fanSpinning={!isFrozen}
            tvScreen={<Ep03TvScoreboard />}
            counterLayout={EP03_STAGING.counterLayout}
          />

          {/* 3. Near layer (stools, characters, table) */}
          <g transform={nearTransform}>
            {/* 3b. Blue footstool next to Hùng's chair (used from S26 on) */}
            <PlasticStool
              x={EP03_STAGING.hungFootstool.x}
              y={EP03_STAGING.hungFootstool.y}
              color={EP03_STAGING.hungFootstool.color}
              scale={EP03_STAGING.hungFootstool.scale}
            />

            {/* 5. Khải @ ep_side_right_mid (off-screen until S19) */}
            {isKhaiVisible && (
              <g data-slot="ep_side_right_mid">
                <BackrestChair
                  x={st.khai.x}
                  chairY={st.khai.chairY}
                  chairColor={st.khai.chairColor}
                  cushionColor={st.khai.cushionColor}
                  cushionShade={st.khai.cushionShade}
                />
                <Khai
                  instanceId="ep03-khai"
                  x={st.khai.x}
                  y={st.khai.y}
                  scale={st.khai.scale}
                  view={st.khai.view}
                  gesture="sit_low_stool"
                  farArmOverFarLeg={false}
                  freezePose={isFrozen}
                  mouthParams={khaiLip.mouthParams}
                  speechCoupling={khaiLip.speechCoupling}
                  leftArmTarget={{
                    x: 18,
                    y: 96,
                    elbowBend: 1,
                    elbowPoint: { x: 30, y: 50 },
                  }}
                  customSlots={{
                    leftHand: <LeatherBriefcase scale={0.95} />,
                  }}
                />
              </g>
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
                leftArmTarget={{ x: 26, y: 78, elbowBend: 1 }}
                rightArmTarget={{ x: -26, y: 78, elbowBend: -1 }}
              />
            </g>

            {/* 7. Low Table + SeedPlate + 4 Tea Glasses */}
            <LowTable x={495} y={1285} scale={1.3} />
            <SeedPlate x={495} y={1204} scale={1.25} />
            {EP03_STAGING.tableGlasses.map((g) => (
              <TeaGlass key={g.id} x={g.x} y={g.y} scale={g.scale} fill={g.fill} />
            ))}

            {/* 8. Hùng @ table_slot_left (red chair, three_quarter_right, ep03 disguise; stands S41+) */}
            <PlasticStool
              x={st.hung.x}
              y={st.hung.y + 81}
              color={st.hung.stoolColor}
              scale={1.3}
            />
            <Hung
              instanceId="ep03-hung"
              x={st.hung.x}
              y={isHungStanding ? st.hung.y + 45 : st.hung.y}
              scale={st.hung.scale}
              view={st.hung.view}
              outfit={hungEp03Outfit}
              gesture={
                isHungStanding
                  ? 'cup_hands_shout'
                  : isHungHunched
                    ? 'hunched'
                    : 'sit_low_stool'
              }
              farArmOverFarLeg={false}
              freezePose={isFrozen}
              mouthParams={hungLip.mouthParams}
              speechCoupling={hungLip.speechCoupling}
              backPocketSlot={<InstallmentNotebook state="pocket" scale={1.05} />}
            />

            {/* 9. Tuấn @ table_slot_right (blue chair, three_quarter_left, phone in CHAR-LEFT hand on left knee) */}
            <PlasticStool
              x={st.tuan.x + 35}
              y={st.tuan.y + 119}
              color={st.tuan.stoolColor}
              scale={1.3}
            />
            <Tuan
              instanceId="ep03-tuan"
              x={st.tuan.x}
              y={st.tuan.y}
              scale={st.tuan.scale}
              view={st.tuan.view}
              outfit={
                isTuanScarfBack || cayTuan.active
                  ? {
                      scarf: isTuanScarfBack ? null : undefined,
                      faceFlush: cayTuan.faceFlush,
                      faceFlushColor: cayTuan.faceFlushColor,
                    }
                  : 'default'
              }
              emotion={cayTuan.useCayEmotion ? 'cay' : undefined}
              tshirtPrint={{
                component: (
                  <DevilFacePrint
                    hot={cayTuan.hotDevilPrint}
                    timeSec={effectiveTimeSec}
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
                x: 40,
                y: 88,
                elbowBend: 1,
                elbowPoint: { x: 46, y: 46 },
              }}
              customSlots={{
                behindBody: isTuanScarfBack ? (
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
                torsoFront: isTuanScarfBack ? (
                  <path
                    d="M -22 -2 Q 0 10, 22 -2 Q 0 2, -22 -2 Z"
                    fill="#B5332E"
                    stroke="#1E1A18"
                    strokeWidth={3}
                  />
                ) : undefined,
                leftHand: <PhoneCase13 scale={0.95} rotationDeg={-25} />,
              }}
            />
            {s34Entry && cayTuan.active && (
              <>
                <CayFx
                  anchor={{
                    x: st.tuan.x,
                    y: st.tuan.y - 220,
                    headRadius: 52 * st.tuan.scale,
                  }}
                  startFrame={s34Entry.startFrame}
                  durationFrames={s34Entry.durationFrames}
                  variant="tuan"
                  frame={effectiveFrame}
                  fps={fps}
                />
                <ThoughtBubble
                  anchor={{ x: st.tuan.x, y: st.tuan.y - 220 }}
                  side="screen-left"
                  text="Cay thế nhỉ…"
                  startFrame={s34Entry.startFrame}
                  durationFrames={s34Entry.durationFrames}
                  frame={effectiveFrame}
                  fps={fps}
                />
              </>
            )}
          </g>

          {/* 10. Foreground layer: set's generic bike hidden; TaiMotorbike parked at bottom SCREEN-RIGHT */}
          <TraDaStall.Foreground
            lighting="day"
            camera={camera}
            showForegroundBike={EP03_STAGING.showForegroundBike}
          />
          <g transform={fgTransform}>
            {!isBacTaiRiding && (
              <TaiMotorbike
                x={fgBike.x}
                y={fgBike.y}
                scale={fgBike.scale}
                facing={fgBike.facing}
                state={isBikeIdle ? 'idle' : 'parked'}
                timeSec={effectiveTimeSec}
              />
            )}
            {isBacTaiPeeking && (
              <BacTai
                instanceId="ep03-bac-tai-peek"
                x={st.bac_tai.x}
                y={st.bac_tai.y}
                scale={st.bac_tai.scale}
                view={st.bac_tai.view}
                gesture="idle"
                expressionId={
                  activeShot.id === 'S09' ? 'curious_hopeful' : 'squint'
                }
                outfit={{
                  halfHelmet: {
                    strap: activeShot.id === 'S42' ? 'buckled' : 'unbuckled',
                    shellColor: '#E6DCC3',
                    rimColor: '#2A2A2A',
                  },
                }}
                freezePose={isFrozen}
                mouthParams={bacTaiLip.mouthParams}
                speechCoupling={bacTaiLip.speechCoupling}
              />
            )}
            {isBacTaiRiding && (() => {
              const rideT = Math.min(1, shotTimeSec / 0.8);
              const rideX = 1140 - rideT * 1440;
              return (
                <>
                  <ExhaustSmoke
                    x={st.hung.x + 120}
                    y={st.hung.y - 40}
                    timeSec={shotTimeSec}
                    drift={{ x: -240, y: -60 }}
                    scale={1.8}
                  />
                  <BacTai
                    instanceId="ep03-bac-tai-ride"
                    x={rideX}
                    y={1560}
                    scale={1.45}
                    view="side_left"
                    gesture="ride_straddle"
                    expressionId="squint"
                    outfit={{
                      halfHelmet: {
                        strap: 'buckled',
                        shellColor: '#E6DCC3',
                        rimColor: '#2A2A2A',
                      },
                    }}
                    handGesture="hold"
                    leftHandGesture="hold"
                    leftHandGripMode="grip_back"
                    rightHandGripMode="grip_back"
                    leftArmTarget={{ x: -124, y: 72, elbowBend: -0.6 }}
                    rightArmTarget={{ x: -108, y: 78, elbowBend: -0.6 }}
                    mouthParams={bacTaiLip.mouthParams}
                    speechCoupling={bacTaiLip.speechCoupling}
                    customSlots={{
                      betweenLegs: (
                        <TaiMotorbike
                          x={-14}
                          y={102}
                          scale={1.0}
                          facing="left"
                          state="riding"
                          timeSec={effectiveTimeSec}
                          rideTimeSec={shotTimeSec}
                        />
                      ),
                    }}
                  />
                </>
              );
            })()}
          </g>

          {/* 11. Shot overlays (S03 "4 TRẬN SAU…", S44 freeze title card) */}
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
