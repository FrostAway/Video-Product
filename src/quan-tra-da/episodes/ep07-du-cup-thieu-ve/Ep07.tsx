import React, { useMemo } from 'react';
import {
  applySeatDrop,
  solveWorldArmTarget,
  worldToCharacterLocal,
} from '@pinla/character-kit/interaction';
import { computeDoubleQuickBlink } from '@pinla/character-kit/presets/emotions';
import {
  computeLocomotionPose,
  computeScarfWhipOff,
  computeWalkPullObjectPose,
  computeWaveHandsNo,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { computeCharacterRig, resolveViewParameters } from '@pinla/character-kit/rigMath';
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
  bacTaiDefinition,
  bacTaiOutfits,
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  Hung,
  hungDefinition,
  hungOutfits,
  Luc,
  lucDefinition,
  lucOutfits,
  Minh,
  minhDefinition,
  minhOutfits,
  TuanLegacy as Tuan,
  tuanLegacyDefinition as tuanDefinition,
  tuanLegacyOutfits as tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { TraDaStall } from '../../sets/TraDaStall';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import ballNetSfx from '../../assets/sfx/ball_net.wav';
import bigDrumHitSfx from '../../assets/sfx/big_drum_hit.wav';
import caneTapSfx from '../../assets/sfx/cane_tap.wav';
import chestThumpSfx from '../../assets/sfx/chest_thump.wav';
import clothRustleSfx from '../../assets/sfx/cloth_rustle.wav';
import comedicStingSfx from '../../assets/sfx/comedic_sting.wav';
import cricketsSfx from '../../assets/sfx/crickets.wav';
import deflateWhistleSfx from '../../assets/sfx/deflate_whistle.wav';
import footstepsSlowSfx from '../../assets/sfx/footsteps_slow.wav';
import glassSetDownSfx from '../../assets/sfx/glass_set_down.wav';
import glassShatterSfx from '../../assets/sfx/glass_shatter.wav';
import glassSlideSfx from '../../assets/sfx/glass_slide.wav';
import iceClinkSfx from '../../assets/sfx/ice_clink.wav';
import paperMoneySlapSfx from '../../assets/sfx/paper_money_slap.wav';
import phoneCrowdCheerSfx from '../../assets/sfx/phone_crowd_cheer.wav';
import plasticStoolCreakSfx from '../../assets/sfx/plastic_stool_creak.wav';
import popSfx from '../../assets/sfx/pop.wav';
import seedCrackSfx from '../../assets/sfx/seed_crack.wav';
import seedDropSfx from '../../assets/sfx/seed_drop.wav';
import stopClickSfx from '../../assets/sfx/stop_click.wav';
import suitcaseWheelsSfx from '../../assets/sfx/suitcase_wheels.wav';
import tinySlideSfx from '../../assets/sfx/tiny_slide.wav';
import tinyTickSfx from '../../assets/sfx/tiny_tick.wav';
import vehicleHornSfx from '../../assets/sfx/vehicle_horn.wav';
import whipTurnSfx from '../../assets/sfx/whip_turn.wav';
import whooshSmallSfx from '../../assets/sfx/whoosh_small.wav';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { Phong, phongDefinition, phongOutfits } from '../../shared/characters/phong';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { BackrestChair } from '../../shared/props/BackrestChair';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import { SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import {
  TAI_MOTORBIKE_FOREGROUND_SIGN_TIE,
  TaiMotorbikeSign,
} from '../../shared/props/TaiMotorbike';
import { StageSpeakerTag, type StageSpeakerHead } from '../../shared/StageSpeakerTag';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { lowElbowPole, naturalElbowBend, withLowElbowPole } from '../../shared/shots/armIk';
import { atKeyword } from '../../shared/shots/timing';
import type { GeneratedEpisodeTimeline, OutfitSpec, SeriesEpisodeProps } from '../../shared/types';
import { EPISODE, useAudio } from './dialogue';
import { Banknote10 } from './props/Banknote10';
import { PhongTwoFingersOverlay } from './props/HandOverlays';
import { IceCubes, SeedDrop, ShoeSparkles } from './props/MicroProps';
import { DuCupThieuVeTitle, HangXomMoiTitle } from './props/OnScreenText';
import { MirrorPhone } from './props/PhongPhone';
import { SUITCASE_EXTENDED_HANDLE_HEIGHT, Suitcase } from './props/Suitcase';
import {
  buildS01ToS28SfxCues,
  getS01ToS28Viewport,
  NEUTRAL_MOUTH,
  prepareEp07LipSync,
  sampleEp07LipSync,
} from './Scene1Acting';
import { resolveEp07Shots, S31_EXTRA_PAUSE_SEC } from './shots';
import { EP07_STAGING, PHONG_EP07_OUTFIT } from './staging';

export const AUDIO_BASE = `quan-tra-da/audio/${EPISODE.id}`;

const SFX_SRC: Record<string, string> = {
  whoosh_small: whooshSmallSfx,
  big_drum_hit: bigDrumHitSfx,
  seed_drop: seedDropSfx,
  suitcase_wheels: suitcaseWheelsSfx,
  stop_click: stopClickSfx,
  plastic_stool_creak: plasticStoolCreakSfx,
  tiny_tick: tinyTickSfx,
  chest_thump: chestThumpSfx,
  glass_set_down: glassSetDownSfx,
  glass_slide: glassSlideSfx,
  phone_crowd_cheer: phoneCrowdCheerSfx,
  ball_net: ballNetSfx,
  footsteps_slow: footstepsSlowSfx,
  cloth_rustle: clothRustleSfx,
  whip_turn: whipTurnSfx,
  seed_crack: seedCrackSfx,
  crickets: cricketsSfx,
  deflate_whistle: deflateWhistleSfx,
  ice_clink: iceClinkSfx,
  tiny_slide: tinySlideSfx,
  paper_money_slap: paperMoneySlapSfx,
  glass_shatter: glassShatterSfx,
  vehicle_horn: vehicleHornSfx,
  cane_tap: caneTapSfx,
  pop: popSfx,
  comedic_sting: comedicStingSfx,
};

export type Ep07Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
};

const TvContent: React.FC = () => {
  const tv = EP07_STAGING.tvScreen;
  return (
    <g>
      <rect x={0} y={0} width={100} height={68} fill={tv.bgColor} />
      <rect
        x={3}
        y={3}
        width={94}
        height={62}
        fill="none"
        stroke={tv.borderColor}
        strokeWidth={2}
        rx={2}
      />
      <text
        x={50}
        y={25}
        textAnchor="middle"
        fill={tv.line1Color}
        fontSize={20}
        fontWeight={900}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        {tv.line1}
      </text>
      <text
        x={50}
        y={42}
        textAnchor="middle"
        fill={tv.line2Color}
        fontSize={6.8}
        fontWeight={700}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        {tv.line2}
      </text>
      <text
        x={50}
        y={56}
        textAnchor="middle"
        fill={tv.line3Color}
        fontSize={7.2}
        fontWeight={800}
        fontFamily={VIETNAMESE_FONT_FAMILY}
      >
        {tv.line3}
      </text>
    </g>
  );
};

export const Ep07: React.FC<Ep07Props> = ({
  showSubtitles: _showSubtitles = true,
  generated,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { shots, cardStartSec, totalDurationSec } = useMemo(
    () => resolveEp07Shots(generated),
    [generated]
  );

  const cardFrame = Math.round(cardStartSec * fps);
  const totalFrames = Math.round(totalDurationSec * fps);
  const activeShot =
    shots.find((s) => timeSec >= s.startSec && timeSec < s.endSec) ?? shots[shots.length - 1];
  const shotNum = Number(activeShot.id.slice(1));
  const shotTimeSec = Math.max(0, timeSec - activeShot.startSec);
  const shotDurationSec = Math.max(0.05, activeShot.endSec - activeShot.startSec);
  const shotFrame = Math.round(shotTimeSec * fps);

  const beatsWithTiming = useMemo(() => {
    if (!generated) return EPISODE.beats;
    const byId = new Map(generated.beats.map((b) => [b.id, b]));
    return EPISODE.beats.map((b) => {
      if (b.id === 'ep07_h01') return b; // no lip-sync on hum
      const g = byId.get(b.id);
      if (!g) return b;
      const shift = b.id >= 'ep07_b17' ? S31_EXTRA_PAUSE_SEC : 0;
      return { ...b, startSec: g.startSec + shift, endSec: g.endSec + shift };
    });
  }, [generated]);

  // Lip-sync (same system as EP06), also shifting word timings for post-S31 beats
  const generatedShifted = useMemo(() => {
    if (!generated) return undefined;
    return {
      ...generated,
      beats: generated.beats.map((b) => {
        if (b.id === 'ep07_h01' || b.id < 'ep07_b17') return b;
        return {
          ...b,
          startSec: b.startSec + S31_EXTRA_PAUSE_SEC,
          endSec: b.endSec + S31_EXTRA_PAUSE_SEC,
          words: b.words.map((w) => ({
            ...w,
            startSec: w.startSec + S31_EXTRA_PAUSE_SEC,
            endSec: w.endSec + S31_EXTRA_PAUSE_SEC,
          })),
        };
      }),
    };
  }, [generated]);

  const preparedLipSync = useMemo(
    () => prepareEp07LipSync(beatsWithTiming, generatedShifted),
    [beatsWithTiming, generatedShifted]
  );
  const lipSync = sampleEp07LipSync(timeSec, preparedLipSync);

  // SFX cues for S01–S28
  const sfxCues = useMemo(
    () => buildS01ToS28SfxCues(shots, beatsWithTiming),
    [shots, beatsWithTiming]
  );

  // Visibility & state flags per shot
  const isPhongAtEdge = activeShot.id === 'S01';
  const isPhongPresent = activeShot.id !== 'S02';
  const isMinhPresent = shotNum >= 16;
  const isS43To46 = shotNum >= 43 && shotNum <= 46;
  const isBacTaiPeeking = ['S34', 'S35', 'S36'].includes(activeShot.id);
  const hasPhongGlass = shotNum >= 13 && activeShot.id !== 'S27';
  const isPhongPhoneOnTable = shotNum >= 22 && shotNum <= 28;
  const isHungLeanBack = shotNum >= 22;
  const isBillOnTable =
    (activeShot.id === 'S40' && shotTimeSec >= 0.42) || shotNum >= 41;
  const isFrozenS46 = activeShot.id === 'S46';

  // S02 4-frame camera shake on "HÀNG XÓM MỚI" slam
  const s02Shake =
    activeShot.id === 'S02' && shotFrame < 4
      ? {
          x: Math.sin(shotFrame * 2.5) * 9,
          y: Math.cos(shotFrame * 3.1) * 7,
        }
      : { x: 0, y: 0 };

  const activeViewBox = getS01ToS28Viewport(
    activeShot.id,
    shotTimeSec,
    shotDurationSec,
    s02Shake
  );

  // --- Phong sunglasses position (K58) ---
  const wordClassCue = atKeyword(beatsWithTiming, 'ep07_b08', 'world class');
  let phongGlassesPos: 'forehead' | 'normal' | 'low' = 'low';
  let phongForeheadProg = 0;
  let s12PullActive = false;
  if (shotNum <= 11) {
    phongGlassesPos = 'forehead';
    phongForeheadProg = 1;
  } else if (activeShot.id === 'S12') {
    const startT = wordClassCue ?? activeShot.startSec + 0.4;
    const p = Math.max(0, Math.min(1, (timeSec - startT) / 0.2));
    phongForeheadProg = 1 - p;
    phongGlassesPos = p < 1 ? 'forehead' : 'normal';
    s12PullActive = timeSec >= startT && timeSec <= startT + 0.5;
  } else if (shotNum >= 13) {
    phongGlassesPos = 'low';
  }

  const phongFaceFlush =
    activeShot.id === 'S27'
      ? Math.min(0.6, (shotTimeSec / 0.9) * 0.6)
      : activeShot.id === 'S28'
        ? 0.6
        : activeShot.id === 'S29'
          ? Math.max(0, 0.6 * (1 - shotTimeSec / 1.0))
          : 0;

  const phongOutfit: OutfitSpec = {
    ...PHONG_EP07_OUTFIT,
    glassesPosition: phongGlassesPos,
    glassesForeheadProgress: phongForeheadProg,
    faceFlush: phongFaceFlush > 0 ? phongFaceFlush : undefined,
  };

  // --- S03 two-stage walk: (a) pull suitcase to x=105 -> (b) retract & park -> (c) walk behind hung to ep_side_left_mid ---
  const s03P = activeShot.id === 'S03' ? Math.min(1, shotTimeSec / shotDurationSec) : 1;
  const s03PullEnd = 0.46;
  const s03ParkEnd = 0.58;
  const suitcaseParkedX = EP07_STAGING.characters.phong.parkedSuitcase.x;
  const isS03Pulling = activeShot.id === 'S03' && s03P < s03PullEnd;
  const isS03Parking = activeShot.id === 'S03' && s03P >= s03PullEnd && s03P < s03ParkEnd;
  const isS03WalkingToChair = activeShot.id === 'S03' && s03P >= s03ParkEnd;

  const phongS03X = isS03Pulling
    ? -110 + (suitcaseParkedX + 45 + 110) * (s03P / s03PullEnd)
    : isS03Parking
      ? suitcaseParkedX + 45
      : suitcaseParkedX +
        45 +
        (EP07_STAGING.characters.phong.x - (suitcaseParkedX + 45)) *
          ((s03P - s03ParkEnd) / (1 - s03ParkEnd));

  const s03WalkPull = isS03Pulling
    ? computeWalkPullObjectPose(
        shotFrame,
        fps,
        'side_right',
        phongDefinition.baseAppearance.proportions,
        {
          side: 'left',
          handleHeight: SUITCASE_EXTENDED_HANDLE_HEIGHT,
          distanceTraveled: (suitcaseParkedX + 155) * (s03P / s03PullEnd),
        }
      )
    : undefined;

  const s03WalkPlain = isS03WalkingToChair
    ? computeLocomotionPose(
        'walk',
        shotFrame,
        fps,
        1,
        false,
        phongDefinition.baseAppearance.proportions
      )
    : undefined;

  // --- S01 Phong cues ("Hai", "cúp", "KHÔNG CÓ CÁI NÀO") ---
  const s01HaiT = atKeyword(beatsWithTiming, 'ep07_b01', 'Hai');
  const s01CupT = atKeyword(beatsWithTiming, 'ep07_b01', 'cúp');
  const s01KhongT = atKeyword(beatsWithTiming, 'ep07_b01', 'KHÔNG CÓ CÁI NÀO');
  const pulseAt = (t0: number | undefined) => {
    if (t0 === undefined) return 0;
    const dt = timeSec - t0;
    return dt >= 0 && dt <= 0.22 ? Math.sin((dt / 0.22) * Math.PI) : 0;
  };
  const s01Push = Math.max(pulseAt(s01HaiT), pulseAt(s01CupT));
  const s01ChinFlick =
    s01KhongT !== undefined && timeSec >= s01KhongT && timeSec <= s01KhongT + 0.55;

  // --- S04 Phong bow + thumb sideways toward Hùng ---
  const s04ChaoT = atKeyword(beatsWithTiming, 'ep07_b02', 'Chào cả quán');
  const s04HungT = atKeyword(beatsWithTiming, 'ep07_b02', 'Nhà sát vách ông Hùng');
  const s04BowP =
    s04ChaoT !== undefined && timeSec >= s04ChaoT && timeSec <= s04ChaoT + 0.45
      ? Math.sin(((timeSec - s04ChaoT) / 0.45) * Math.PI)
      : 0;
  const s04ThumbActive =
    s04HungT !== undefined && timeSec >= s04HungT && timeSec <= s04HungT + 1.1;

  // --- S06 Phong chair bounce + 1->2 fingers close to Hùng ---
  const s06Bounce =
    activeShot.id === 'S06' && shotTimeSec < 0.28
      ? Math.sin((shotTimeSec / 0.28) * Math.PI) * 14
      : 0;
  const s06HaiT = atKeyword(beatsWithTiming, 'ep07_b04', 'hai');
  const s06FingersUp = s06HaiT !== undefined && timeSec >= s06HaiT ? 2 : 1;

  // --- S10 Phong shoo-fly wave + 2 fingers ---
  const s10TuT = atKeyword(beatsWithTiming, 'ep07_b06', 'để đầy tủ');
  const s10C1T = atKeyword(beatsWithTiming, 'ep07_b06', 'Hỏi C1');
  const s10Wave =
    s10TuT !== undefined && timeSec >= s10TuT && timeSec <= s10TuT + 0.75;
  const s10Fingers =
    s10C1T !== undefined && timeSec >= s10C1T && timeSec <= (beatsWithTiming[5].endSec ?? 99) + 0.3;

  const phongArmLen = phongDefinition.baseAppearance.proportions.armLength;
  const hungArmLen = hungDefinition.baseAppearance.proportions.armLength;
  const lucArmLen = lucDefinition.baseAppearance.proportions.armLength;
  const tuanArmLen = tuanDefinition.baseAppearance.proportions.armLength;

  // S27 ice cube tremble (2px bounce) & Phong mouth twitch
  const iceBouncePx = activeShot.id === 'S27' ? Math.sin(timeSec * 36) * 2 : 0;
  const isS27Twitch =
    activeShot.id === 'S27' &&
    ((shotTimeSec >= 0.5 && shotTimeSec < 0.5 + 4 / fps) ||
      (shotTimeSec >= 0.9 && shotTimeSec < 0.9 + 4 / fps));

  // S26a 4-frame head turn toward Tuấn
  const isS26a = activeShot.id === 'S26' && shotTimeSec < 0.6;
  const s26aTurn = isS26a ? Math.min(1, shotFrame / 4) : 0;

  // S29–S46 Phong cues
  const s29AiBaoT = atKeyword(beatsWithTiming, 'ep07_b16', 'ai bảo');
  const s29DayNayT = atKeyword(beatsWithTiming, 'ep07_b16', 'đây này');
  const s29Standing = activeShot.id === 'S29' && shotTimeSec >= 0.12;
  const s29ReachHung =
    activeShot.id === 'S29' &&
    timeSec >= (s29DayNayT ?? activeShot.startSec + 2.3);
  const s29Nods =
    activeShot.id === 'S29' &&
    s29AiBaoT !== undefined &&
    timeSec >= s29AiBaoT &&
    timeSec <= s29AiBaoT + 0.65
      ? Math.sin(((timeSec - s29AiBaoT) / 0.325) * Math.PI) * 6
      : 0;

  const s45Pat =
    activeShot.id === 'S45'
      ? Math.abs(Math.sin((Math.min(0.5, shotTimeSec) / 0.5) * Math.PI * 2))
      : 0;

  const s35WavePose =
    activeShot.id === 'S35'
      ? computeWaveHandsNo(shotTimeSec, {
          armLength: phongDefinition.baseAppearance.proportions.armLength,
          turnX: 0,
        })
      : undefined;

  const s37Glance1 =
    activeShot.id === 'S37' && shotTimeSec >= 0.28 && shotTimeSec < 0.54;
  const s37Glance2 =
    activeShot.id === 'S37' && shotTimeSec >= 0.65 && shotTimeSec < 0.92;
  const s37Glance = s37Glance1 || s37Glance2;

  const s38DeXemT = atKeyword(beatsWithTiming, 'ep07_b21', 'để xem');
  const s38Glance =
    activeShot.id === 'S38' &&
    timeSec >= (s38DeXemT ?? activeShot.startSec + 2.2);

  const s40HasBillInHand = activeShot.id === 'S40' && shotTimeSec < 0.42;
  const s40VSignUp =
    (activeShot.id === 'S40' && shotTimeSec >= 0.42) ||
    (shotNum >= 41 && shotNum <= 46);
  const s45ThieuVeT = atKeyword(beatsWithTiming, 'ep07_b24', 'thiếu vé');
  const s45FoldP =
    activeShot.id === 'S45'
      ? Math.max(
          0,
          Math.min(
            1,
            (timeSec - Math.max(activeShot.startSec, activeShot.endSec - 0.4, s45ThieuVeT ?? 0)) /
              0.4
          )
        )
      : shotNum >= 46
        ? 1
        : 0;
  const phongVSignFingers = s45FoldP >= 0.5 ? 1 : 2;
  const isPhongStanding =
    isPhongAtEdge ||
    activeShot.id === 'S03' ||
    activeShot.id === 'S04' ||
    s29Standing ||
    activeShot.id === 'S30' ||
    activeShot.id === 'S35' ||
    activeShot.id === 'S36';
  const isPhongSideRight =
    activeShot.id === 'S37' ||
    activeShot.id === 'S38' ||
    activeShot.id === 'S40' ||
    activeShot.id === 'S41';

  // Resolve Phong emotion & acting
  let phongEmotion: CastComponentProps['emotion'] = 'smug';
  let phongHeadPitch = 0;
  if (activeShot.id === 'S01' || activeShot.id === 'S06') {
    phongEmotion = 'smug';
    phongHeadPitch = -4; // provoking = smug + chin up
  } else if (activeShot.id === 'S13') {
    phongEmotion = 'puzzled';
    phongHeadPitch = 6;
  } else if (activeShot.id === 'S14' || activeShot.id === 'S16') {
    phongEmotion = 'ecstatic';
  } else if (activeShot.id === 'S24') {
    phongEmotion = 'frozen_smile';
  } else if (activeShot.id === 'S27') {
    phongEmotion = 'forced_laugh';
  } else if (activeShot.id === 'S29') {
    phongEmotion = s29ReachHung ? 'provoking' : 'forced_laugh';
    phongHeadPitch = s29Nods;
  } else if (activeShot.id === 'S35' || activeShot.id === 'S36') {
    phongEmotion = 'panicked';
  } else if (
    activeShot.id === 'S37' ||
    activeShot.id === 'S40' ||
    activeShot.id === 'S41' ||
    activeShot.id === 'S42'
  ) {
    phongEmotion = 'sulking';
  } else if (activeShot.id === 'S38') {
    phongEmotion = 'dismissive';
    phongHeadPitch = -5;
  } else if (activeShot.id === 'S43' || activeShot.id === 'S44') {
    phongEmotion = 'uneasy';
  } else if (activeShot.id === 'S45' || activeShot.id === 'S46') {
    phongEmotion = 'speechless';
  }

  const s24Blink =
    activeShot.id === 'S24'
      ? computeDoubleQuickBlink(Math.max(0, shotFrame - Math.round(0.3 * fps)), fps)
      : undefined;

  const phongProps: CastComponentProps & { scale?: number } = {
    x: isPhongAtEdge
      ? EP07_STAGING.characters.phong.stallEdge.x
      : activeShot.id === 'S03'
        ? phongS03X
        : isPhongPresent
          ? EP07_STAGING.characters.phong.x
          : EP07_STAGING.characters.phong.offscreenX,
    y: isPhongAtEdge
      ? EP07_STAGING.characters.phong.stallEdge.y
      : activeShot.id === 'S06'
        ? EP07_STAGING.characters.phong.y + s06Bounce
        : EP07_STAGING.characters.phong.y,
    scale:
      (isPhongAtEdge
        ? EP07_STAGING.characters.phong.stallEdge.scale
        : EP07_STAGING.characters.phong.scale) * (1 + 0.08 * s01Push),
    view: isPhongAtEdge
      ? 'front'
      : activeShot.id === 'S03'
        ? 'side_right'
        : isPhongSideRight
          ? 'side_right'
          : EP07_STAGING.characters.phong.view,
    gesture: isPhongStanding ? 'idle' : 'sit_low_stool',
    emotion: phongEmotion,
    headPitchOffset: phongHeadPitch,
    headTiltOffset: s01ChinFlick
      ? 8
      : isS26a
        ? 8 * s26aTurn
        : activeShot.id === 'S35'
          ? Math.sin(shotTimeSec * 28) * 7
          : s37Glance || s38Glance
            ? -8
            : 0,
    browAsymmetry: s01ChinFlick ? 4 : 0,
    bodyLeanOffset:
      activeShot.id === 'S04'
        ? s04BowP * 10
        : activeShot.id === 'S06'
          ? 8
          : activeShot.id === 'S42'
            ? 5
            : 0,
    squashYOffset: activeShot.id === 'S45' ? s45Pat * 4 : 0,
    eyeLookX: isS26a
      ? 0.9 * s26aTurn
      : ['S04', 'S06', 'S07', 'S08', 'S10', 'S29'].includes(activeShot.id)
        ? -0.85
        : activeShot.id === 'S35' || activeShot.id === 'S43'
          ? 0.85
          : s37Glance || s38Glance
            ? -0.9
            : undefined,
    eyeLookY:
      activeShot.id === 'S13'
        ? 0.7
        : s37Glance || activeShot.id === 'S43'
          ? -0.5
          : undefined,
    blinkOverride: s24Blink,
    outfit: phongOutfit,
    freezePose: activeShot.id === 'S24' || isFrozenS46,
    mouthOverride: activeShot.id === 'S46' ? 'talk_o' : undefined,
    mouthParams:
      activeShot.id === 'S27'
        ? { ...NEUTRAL_MOUTH, width: isS27Twitch ? 0.55 : 0.72, tuck: isS27Twitch ? 0.35 : 0, open: 0.12 }
        : activeShot.id === 'S44'
          ? { ...NEUTRAL_MOUTH, width: 0.65, open: 0.04 }
          : lipSync?.speakerId === 'phong'
            ? lipSync.mouthParams
            : NEUTRAL_MOUTH,
    speechCoupling: lipSync?.speakerId === 'phong' ? lipSync.speechCoupling : undefined,
    // S01 count_fingers push
    ...(activeShot.id === 'S01'
      ? {
          handGesture: 'count_fingers' as const,
          rightHandCountFingers: { fingersUp: 2, spread: 0.4 },
          rightArmTarget: withLowElbowPole({ x: -34, y: 12 - s01Push * 12, elbowBend: -0.35 }, phongArmLen, 'right'),
        }
      : s03WalkPull
        ? {
            leftArmTarget: s03WalkPull.pose.leftArmTarget,
            rightArmTarget: s03WalkPull.pose.rightArmTarget,
            leftLegTarget: s03WalkPull.pose.leftLegTarget,
            rightLegTarget: s03WalkPull.pose.rightLegTarget,
            leftHandGesture: s03WalkPull.pose.leftHand,
            handGesture: s03WalkPull.pose.rightHand,
            trailingTransform: s03WalkPull.trailingTransform,
          }
        : s03WalkPlain
          ? {
              leftArmTarget: s03WalkPlain.pose.leftArmTarget,
              rightArmTarget: s03WalkPlain.pose.rightArmTarget,
              leftLegTarget: s03WalkPlain.pose.leftLegTarget,
              rightLegTarget: s03WalkPlain.pose.rightLegTarget,
            }
          : activeShot.id === 'S04' && s04ThumbActive
            ? {
                handGesture: 'thumbs_up' as const,
                rightArmTarget: withLowElbowPole({ x: -48, y: -12, elbowBend: -0.45 }, phongArmLen, 'right'),
              }
            : activeShot.id === 'S06' || activeShot.id === 'S08'
              ? {
                  handGesture: 'count_fingers' as const,
                  rightHandCountFingers: { fingersUp: activeShot.id === 'S08' ? 2 : s06FingersUp, spread: 0.4 },
                  rightArmTarget: withLowElbowPole({ x: -46, y: -34, elbowBend: -0.5 }, phongArmLen, 'right'),
                }
              : activeShot.id === 'S10' && s10Wave
                ? {
                    handGesture: 'open' as const,
                    rightArmTarget: withLowElbowPole(
                      { x: -44 + Math.sin(timeSec * 18) * 12, y: -22, elbowBend: -0.5 },
                      phongArmLen,
                      'right'
                    ),
                  }
                : activeShot.id === 'S10' && s10Fingers
                  ? {
                      handGesture: 'count_fingers' as const,
                      rightHandCountFingers: { fingersUp: 2, spread: 0.4 },
                      rightArmTarget: withLowElbowPole(
                        { x: -46, y: -34 + Math.sin(timeSec * 14) * 5, elbowBend: -0.5 },
                        phongArmLen,
                        'right'
                      ),
                    }
                  : activeShot.id === 'S12' && s12PullActive
                    ? {
                        leftHandGesture: 'hold' as const,
                        leftArmTarget: withLowElbowPole({ x: 18, y: -48, elbowBend: 0.65 }, phongArmLen, 'left'),
                      }
                    : shotNum >= 14 && shotNum <= 21
                      ? {
                          leftHandGesture: 'hold' as const,
                          leftHandGripMode: 'grip_palm_open' as const,
                          leftArmTarget: withLowElbowPole({ x: 26, y: 10, elbowBend: 0.55 }, phongArmLen, 'left'),
                        }
                      : activeShot.id === 'S27'
                        ? {
                            leftHandGesture: 'hold' as const,
                            leftArmTarget: withLowElbowPole(
                              { x: 28, y: -8 + Math.sin(timeSec * 75) * 2, elbowBend: 0.55 },
                              phongArmLen,
                              'left'
                            ),
                          }
                        : activeShot.id === 'S29'
                          ? s29ReachHung
                            ? {
                                handGesture: 'hold' as const,
                                rightHandGripMode: 'grip_palm_open' as const,
                                rightArmTarget: withLowElbowPole(
                                  { x: -58, y: -34, elbowBend: -0.45 },
                                  phongArmLen,
                                  'right'
                                ),
                              }
                            : {
                                leftHandGesture: 'hold' as const,
                                leftHandGripMode: 'grip_palm_open' as const,
                                leftArmTarget: withLowElbowPole(
                                  { x: 26, y: 10, elbowBend: 0.55 },
                                  phongArmLen,
                                  'left'
                                ),
                              }
                          : activeShot.id === 'S30'
                            ? {
                                handGesture: 'hold' as const,
                                rightHandGripMode: 'grip_palm_open' as const,
                                rightArmTarget: withLowElbowPole(
                                  { x: -72, y: -28, elbowBend: -0.35 },
                                  phongArmLen,
                                  'right'
                                ),
                              }
                            : s35WavePose
                              ? {
                                  leftArmTarget: s35WavePose.leftArmTarget,
                                  rightArmTarget: s35WavePose.rightArmTarget,
                                  leftHandGesture: s35WavePose.leftHand,
                                  handGesture: 'hold' as const,
                                  rightHandGripMode: 'grip_palm_open' as const,
                                }
                              : activeShot.id === 'S37' || activeShot.id === 'S38'
                                ? {
                                    leftArmTarget: {
                                      x: 18,
                                      y: 8,
                                      elbowBend: 0.55,
                                      elbowPoint: lowElbowPole({ x: 18, y: 8 }, phongArmLen, 'right', { maxInward: Infinity }),
                                    },
                                    rightArmTarget: {
                                      x: 14,
                                      y: 12,
                                      elbowBend: 0.55,
                                      elbowPoint: lowElbowPole({ x: 14, y: 12 }, phongArmLen, 'right', { maxInward: Infinity }),
                                    },
                                  }
                                : s40HasBillInHand
                                  ? {
                                      handGesture: 'hold' as const,
                                      rightArmTarget: {
                                        x: 38,
                                        y: 16,
                                        elbowBend: 0.55,
                                        elbowPoint: lowElbowPole({ x: 38, y: 16 }, phongArmLen, 'right', { maxInward: Infinity }),
                                      },
                                    }
                                  : s40VSignUp
                                    ? isPhongSideRight
                                      ? {
                                          handGesture: 'count_fingers' as const,
                                          rightHandCountFingers: {
                                            fingersUp: 2,
                                            spread: 0.4,
                                          },
                                          rightArmTarget: {
                                            x: 32,
                                            y: -18,
                                            elbowBend: 0.65,
                                            elbowPoint: lowElbowPole({ x: 32, y: -18 }, phongArmLen, 'right', { maxInward: Infinity }),
                                          },
                                        }
                                      : {
                                          leftHandGesture: 'count_fingers' as const,
                                          leftHandCountFingers: {
                                            fingersUp: phongVSignFingers,
                                            spread: 0.4,
                                          },
                                          leftArmTarget: withLowElbowPole(
                                            { x: 34, y: -16, elbowBend: 0.5 },
                                            phongArmLen,
                                            'left'
                                          ),
                                        }
                                    : {}),
    customSlots: {
      ...(s03WalkPull ? { trailing: <Suitcase handleExtended /> } : {}),
      // Phone held with screen facing camera in Phong's hand (S14–S21, S29, S30 handoff, S35)
      ...((shotNum >= 14 && shotNum <= 21) ||
      (activeShot.id === 'S29' && !s29ReachHung)
        ? { leftHand: <MirrorPhone mode="screen_in_hand" /> }
        : {}),
      ...((activeShot.id === 'S29' && s29ReachHung) ||
      (activeShot.id === 'S30' && shotTimeSec < 0.25) ||
      activeShot.id === 'S35'
        ? { rightHand: <MirrorPhone mode="screen_in_hand" /> }
        : {}),
      ...(s40HasBillInHand
        ? { rightHand: <Banknote10 scale={0.75} rotationDeg={-12} /> }
        : {}),
      ...(activeShot.id === 'S27'
        ? {
            leftHand: (
              <g transform="scale(0.85)">
                <TeaGlass x={0} y={8} scale={1} fill={EP07_STAGING.phongGlassOnTable.fill} />
                <IceCubes x={0} y={8} scale={1} bouncePx={iceBouncePx} />
              </g>
            ),
          }
        : {}),
    },
  };

  // --- Lực outer layer poof (S19 ON->OFF, end of S27 OFF->ON) ---
  const lucPoofS19 =
    activeShot.id === 'S19' ? Math.max(0, Math.min(1, shotTimeSec / 0.4)) : 0;
  const lucPoofS27 =
    activeShot.id === 'S27' && shotTimeSec > shotDurationSec - 0.45
      ? Math.max(0, Math.min(1, (shotTimeSec - (shotDurationSec - 0.45)) / 0.4))
      : 0;
  const lucOuterState: 'on' | 'off' =
    shotNum >= 19 && shotNum <= 27
      ? activeShot.id === 'S19' && lucPoofS19 < 0.5
        ? 'on'
        : activeShot.id === 'S27' && lucPoofS27 >= 0.5
          ? 'on'
          : 'off'
      : 'on';

  const lucOutfit: OutfitSpec = {
    ...lucOutfits.default,
    top: 'layered_tee',
    layeredTeeColors: [
      EP07_STAGING.lucOutfit.middleShirt,
      EP07_STAGING.lucOutfit.middleShirt,
      EP07_STAGING.lucOutfit.outerColor,
    ],
    layeredTeeCollarColors: [
      EP07_STAGING.lucOutfit.middleCollar,
      EP07_STAGING.lucOutfit.middleCollar,
      EP07_STAGING.lucOutfit.outerColor,
    ],
    layeredTeeOuterState: lucOuterState,
    layeredTeePoofProgress:
      lucPoofS19 > 0 && lucPoofS19 < 1
        ? lucPoofS19
        : lucPoofS27 > 0 && lucPoofS27 < 1
          ? lucPoofS27
          : undefined,
    colors: {
      ...lucOutfits.default.colors,
      shirt:
        lucOuterState === 'on'
          ? EP07_STAGING.lucOutfit.outerColor
          : EP07_STAGING.lucOutfit.middleShirt,
      sleeve:
        lucOuterState === 'on' ? EP07_STAGING.lucOutfit.outerSleeveColor : undefined,
    },
  };

  // --- S13 sliding tea glass across table by Lực (0..0.5s slide + overshoot/settle, 0.5..1.0s pull back) ---
  const s13SlideP = activeShot.id === 'S13' ? Math.max(0, Math.min(1, shotTimeSec / 0.5)) : 1;
  const s13Ease = 1 - Math.pow(1 - s13SlideP, 2);
  const s13Overshoot = activeShot.id === 'S13' && s13SlideP < 1 ? Math.sin(s13SlideP * Math.PI) * 8 : 0;
  const s13GlassX =
    activeShot.id === 'S13'
      ? 445 + (EP07_STAGING.phongGlassOnTable.x - 445) * s13Ease - s13Overshoot
      : EP07_STAGING.phongGlassOnTable.x;

  const lucS13RightArm = useMemo(() => {
    if (activeShot.id !== 'S13') return undefined;
    const base = {
      x: EP07_STAGING.characters.luc.x,
      y: EP07_STAGING.characters.luc.y,
      scale: EP07_STAGING.characters.luc.scale,
      view: EP07_STAGING.characters.luc.view,
      gesture: 'sit_low_stool' as const,
      bodyLeanOffset: 8,
    };
    const { appearance, performance } = buildCastState(lucDefinition, lucOutfits, base);
    const rig = computeCharacterRig(appearance, performance);
    const origin = applySeatDrop(base, performance);
    const knee = rig.rightLeg.control;
    const kneeWorld = {
      x: origin.x + knee.x * base.scale,
      y: origin.y + knee.y * base.scale - 7,
    };
    const glassWorld = {
      x: s13GlassX + 12,
      y: EP07_STAGING.phongGlassOnTable.y - 18,
    };
    const pullBackP = shotTimeSec > 0.55 ? Math.max(0, Math.min(1, (shotTimeSec - 0.55) / 0.4)) : 0;
    const targetWorld = {
      x: glassWorld.x + (kneeWorld.x - glassWorld.x) * pullBackP,
      y: glassWorld.y + (kneeWorld.y - glassWorld.y) * pullBackP,
    };
    return solveWorldArmTarget(
      appearance,
      performance,
      base,
      'right',
      targetWorld,
      naturalElbowBend('front', 'right', 0.25),
      { palmInset: 6 }
    );
  }, [activeShot.id, s13GlassX, shotTimeSec]);

  const s20WorldClassT = atKeyword(beatsWithTiming, 'ep07_b11', 'World class');
  const s20Smooth =
    activeShot.id === 'S20' &&
    s20WorldClassT !== undefined &&
    timeSec >= s20WorldClassT &&
    timeSec <= s20WorldClassT + 0.55;

  const lucProps: CastComponentProps & { scale?: number } = {
    x: EP07_STAGING.characters.luc.x,
    y: EP07_STAGING.characters.luc.y,
    scale: EP07_STAGING.characters.luc.scale,
    view: EP07_STAGING.characters.luc.view,
    gesture: 'sit_low_stool',
    emotion: activeShot.id === 'S19' ? 'smug_kind' : 'sleepy_heavy',
    blinkOverride: activeShot.id === 'S13' || activeShot.id === 'S20' ? 0.35 : undefined,
    bodyLeanOffset: activeShot.id === 'S13' ? 8 : 0,
    headPitchOffset:
      activeShot.id === 'S13'
        ? 4
        : activeShot.id === 'S20'
          ? Math.sin(Math.min(1, shotTimeSec / 0.8) * Math.PI) * 5
          : 0,
    headTiltOffset: activeShot.id === 'S03' ? -8 : isS26a ? 8 * s26aTurn : 0,
    eyeLookX: activeShot.id === 'S03' ? -1 : isS26a ? 0.9 * s26aTurn : undefined,
    eyeLookY: activeShot.id === 'S13' ? 0.2 : undefined,
    outfit: lucOutfit,
    freezePose: isFrozenS46,
    mouthParams: lipSync?.speakerId === 'luc' ? lipSync.mouthParams : NEUTRAL_MOUTH,
    speechCoupling: lipSync?.speakerId === 'luc' ? lipSync.speechCoupling : undefined,
    ...(lucS13RightArm
      ? {
          rightArmTarget: lucS13RightArm,
          handGesture: shotTimeSec <= 0.55 ? ('hold' as const) : ('idle' as const),
        }
      : s20Smooth
        ? {
            handGesture: 'open' as const,
            rightArmTarget: withLowElbowPole(
              { x: 16, y: 12 + Math.sin((timeSec - (s20WorldClassT ?? 0)) * 14) * 10, elbowBend: 0.5 },
              lucArmLen,
              'right'
            ),
          }
        : {}),
  };

  // --- Chú Bảy variants (S11 steady fan, S33 push_glasses_up, S39 open palm, S40 nod, S41 V-sign) ---
  const chuBayFanDeg =
    activeShot.id === 'S11' ? -12 + Math.sin(timeSec * 9) * 14 : -12;
  const s39TinhT = atKeyword(beatsWithTiming, 'ep07_b22', 'tính');
  const s39FanTap =
    activeShot.id === 'S39' &&
    s39TinhT !== undefined &&
    timeSec >= s39TinhT &&
    timeSec <= s39TinhT + 0.35;
  const chuBayGlassesLow = activeShot.id === 'S39' || activeShot.id === 'S40';
  const chuBayProps: CastComponentProps & { scale?: number } = {
    ...EP07_STAGING.characters.chu_bay,
    outfit: chuBayGlassesLow
      ? { ...chuBayOutfits.default, glassesPosition: 'low' }
      : chuBayOutfits.default,
    gesture:
      activeShot.id === 'S33'
        ? 'push_glasses_up'
        : EP07_STAGING.characters.chu_bay.gesture,
    emotion: 'tired_monday',
    headPitchOffset:
      activeShot.id === 'S33' && shotTimeSec >= 0.55
        ? Math.sin(((shotTimeSec - 0.55) / 0.5) * Math.PI * 2) * 5
        : activeShot.id === 'S40' && shotTimeSec >= 0.45
          ? Math.sin(Math.min(1, (shotTimeSec - 0.45) / 0.5) * Math.PI) * 6
          : 0,
    eyeLookY:
      activeShot.id === 'S11'
        ? 0.45
        : activeShot.id === 'S39'
          ? -0.6
          : activeShot.id === 'S40'
            ? 0.65
            : undefined,
    freezePose: isFrozenS46,
    mouthParams:
      activeShot.id === 'S33' || activeShot.id === 'S41'
        ? lipSync?.speakerId === 'chu_bay'
          ? lipSync.mouthParams
          : { ...NEUTRAL_MOUTH, width: 0.55 }
        : lipSync?.speakerId === 'chu_bay'
          ? lipSync.mouthParams
          : NEUTRAL_MOUTH,
    speechCoupling:
      lipSync?.speakerId === 'chu_bay' ? lipSync.speechCoupling : undefined,
    leftHandGesture:
      activeShot.id === 'S39'
        ? 'open'
        : activeShot.id === 'S41'
          ? 'count_fingers'
          : undefined,
    leftHandCountFingers:
      activeShot.id === 'S41' ? { fingersUp: 2, spread: 1 } : undefined,
    ...(activeShot.id === 'S39'
      ? {
          leftArmTarget: withLowElbowPole(
            { x: 42, y: 8, elbowBend: 0.5 },
            95,
            'left'
          ),
          ...(s39FanTap
            ? {
                rightArmTarget: withLowElbowPole(
                  { x: -48, y: 32, elbowBend: -0.45 },
                  95,
                  'right'
                ),
              }
            : {}),
        }
      : activeShot.id === 'S41'
        ? {
            leftArmTarget: withLowElbowPole(
              { x: 42, y: -14, elbowBend: 0.55 },
              95,
              'left'
            ),
          }
        : {}),
    customSlots: {
      rightHand:
        activeShot.id === 'S33' || activeShot.id === 'S41' ? undefined : (
          <HandFan
            scale={0.78}
            rotationDeg={s39FanTap ? 28 : chuBayFanDeg}
          />
        ),
    },
  };

  // --- Hùng variants (S02 shocked, S05 suspicious + head turn/eye roll, S06/S07 suspicious, S09 determined + chest tap) ---
  const s09VoDichT = atKeyword(beatsWithTiming, 'ep07_b05', 'vô địch');
  const s09ChestTap =
    s09VoDichT !== undefined && timeSec >= s09VoDichT && timeSec <= s09VoDichT + 0.65;
  const s05HeadTurn =
    activeShot.id === 'S05'
      ? -10 * Math.sin(Math.min(1, shotTimeSec / shotDurationSec) * Math.PI)
      : 0;

  const s23ThuNamT = atKeyword(beatsWithTiming, 'ep07_b13', 'ba giờ sáng thứ Năm');
  const s23WorldClassT = atKeyword(beatsWithTiming, 'ep07_b13', 'đội world class');
  const s23ThumbTv =
    activeShot.id === 'S23' &&
    s23ThuNamT !== undefined &&
    timeSec >= s23ThuNamT &&
    timeSec <= s23ThuNamT + 0.85;
  const s23Mocking =
    activeShot.id === 'S23' &&
    s23WorldClassT !== undefined &&
    timeSec >= s23WorldClassT;
  const s27NgoiNhaT = atKeyword(beatsWithTiming, 'ep07_b15', 'ngồi nhà xem');
  const s27Remote =
    activeShot.id === 'S27' &&
    s27NgoiNhaT !== undefined &&
    timeSec >= s27NgoiNhaT &&
    timeSec <= s27NgoiNhaT + 0.75;

  const s32ThueT = atKeyword(beatsWithTiming, 'ep07_b17', 'thuê');
  const s32Nods =
    activeShot.id === 'S32' &&
    s32ThueT !== undefined &&
    timeSec >= s32ThueT &&
    timeSec <= s32ThueT + 0.8
      ? Math.sin(((timeSec - s32ThueT) / 0.4) * Math.PI) * 5
      : 0;

  let hungEmotion: CastComponentProps['emotion'] = 'neutral';
  if (activeShot.id === 'S02') hungEmotion = 'shocked';
  else if (['S05', 'S06', 'S07'].includes(activeShot.id)) hungEmotion = 'suspicious';
  else if (activeShot.id === 'S08') hungEmotion = shotTimeSec >= 0.9 ? 'speechless' : 'suspicious';
  else if (activeShot.id === 'S09') hungEmotion = 'determined';
  else if (activeShot.id === 'S21') hungEmotion = 'angry';
  else if (activeShot.id === 'S30') hungEmotion = 'puzzled_reading';
  else if (['S22', 'S23', 'S27', 'S32', 'S46'].includes(activeShot.id)) hungEmotion = 'smug';

  const hungS08IsFist = activeShot.id === 'S08' && Math.floor(shotTimeSec / 0.3) % 2 === 1;

  const hungSitSeatDrop = useMemo(
    () =>
      buildCastState(hungDefinition, hungOutfits, {
        x: EP07_STAGING.characters.hung.x,
        y: EP07_STAGING.characters.hung.y,
        scale: EP07_STAGING.characters.hung.scale,
        view: EP07_STAGING.characters.hung.view,
        gesture: 'sit_low_stool',
      }).performance.seatDrop,
    []
  );

  const hungProps: CastComponentProps & { scale?: number } = {
    x: EP07_STAGING.characters.hung.x,
    y: EP07_STAGING.characters.hung.y,
    scale: EP07_STAGING.characters.hung.scale,
    view: EP07_STAGING.characters.hung.view,
    gesture: isHungLeanBack ? 'lean_back_feet_up' : 'sit_low_stool',
    seatDropOverride: isHungLeanBack ? hungSitSeatDrop : undefined,
    farArmOverFarLeg: true,
    emotion: hungEmotion,
    browAsymmetry: s23Mocking ? 5 : 0,
    headTiltOffset: s05HeadTurn || (activeShot.id === 'S21' ? 10 : isS26a ? 8 * s26aTurn : 0),
    headPitchOffset:
      activeShot.id === 'S09' && !s09ChestTap
        ? -5
        : activeShot.id === 'S21'
          ? -5
          : s32Nods,
    eyeLookX:
      activeShot.id === 'S08'
        ? shotTimeSec < 0.4
          ? 0.85
          : 0.25
        : activeShot.id === 'S06' || activeShot.id === 'S07' || activeShot.id === 'S21' || isS26a
          ? 0.9
          : s23Mocking
            ? 0.85
            : activeShot.id === 'S05'
              ? -0.5
              : undefined,
    eyeLookY:
      activeShot.id === 'S08'
        ? shotTimeSec < 0.4
          ? 0
          : 0.55
        : activeShot.id === 'S27'
          ? -0.85
          : s23Mocking || activeShot.id === 'S21'
            ? -0.35
            : activeShot.id === 'S05'
              ? -0.8
              : undefined,
    blinkOverride: activeShot.id === 'S07' ? 0.35 : undefined,
    tshirtPrint: { component: <CannonPrint />, scale: 0.9, wear: 0.25 },
    freezePose: activeShot.id === 'S02' || isFrozenS46,
    mouthParams: lipSync?.speakerId === 'hung' ? lipSync.mouthParams : NEUTRAL_MOUTH,
    speechCoupling: lipSync?.speakerId === 'hung' ? lipSync.speechCoupling : undefined,
    ...(activeShot.id === 'S08'
      ? {
          handGesture: hungS08IsFist ? ('fist' as const) : ('open' as const),
          rightArmTarget: {
            x: 46,
            y: -36,
            elbowBend: 0.55,
            elbowPoint: lowElbowPole({ x: 46, y: -36 }, hungArmLen, 'right', { maxInward: Infinity }),
          },
        }
      : activeShot.id === 'S09' && s09ChestTap
        ? {
            handGesture: 'fist' as const,
            rightArmTarget: {
              x: 18,
              y: 12,
              elbowBend: 0.6,
              elbowPoint: lowElbowPole({ x: 18, y: 12 }, hungArmLen, 'right', { maxInward: Infinity }),
            },
          }
        : activeShot.id === 'S21'
          ? {
              handGesture: 'point' as const,
              rightArmTarget: {
                x: 64,
                y: -10,
                elbowBend: 0.35,
                elbowPoint: lowElbowPole({ x: 64, y: -10 }, hungArmLen, 'right', { maxInward: Infinity }),
              },
            }
          : activeShot.id === 'S22'
            ? {
                rightArmTarget: {
                  x: 24,
                  y: -38,
                  elbowBend: 0.7,
                  elbowPoint: lowElbowPole({ x: 24, y: -38 }, hungArmLen, 'right', { maxInward: Infinity }),
                },
                customSlots: { rightHand: <SunflowerSeeds scale={0.52} /> },
              }
            : s23ThumbTv
              ? {
                  handGesture: 'thumbs_up' as const,
                  rightArmTarget: withLowElbowPole({ x: -38, y: -26, elbowBend: 0.65 }, hungArmLen, 'right'),
                }
              : s27Remote
                ? {
                    handGesture: 'point' as const,
                    rightArmTarget: {
                      x: 48,
                      y: -8,
                      elbowBend: 0.4,
                      elbowPoint: lowElbowPole({ x: 48, y: -8 }, hungArmLen, 'right', { maxInward: Infinity }),
                    },
                  }
                : activeShot.id === 'S30'
                  ? {
                      handGesture: 'pinch' as const,
                      leftHandGesture: 'hold' as const,
                      leftHandGripMode: 'grip_palm_open' as const,
                      leftArmTarget: {
                        x: 44,
                        y: -22,
                        elbowBend: 0.55,
                        elbowPoint: lowElbowPole({ x: 44, y: -22 }, hungArmLen, 'left', { maxInward: Infinity }),
                      },
                      rightArmTarget: {
                        x: 34,
                        y: -16,
                        elbowBend: 0.55,
                        elbowPoint: lowElbowPole({ x: 34, y: -16 }, hungArmLen, 'right', { maxInward: Infinity }),
                      },
                      customSlots:
                        shotTimeSec >= 0.15
                          ? { leftHand: <MirrorPhone mode="screen_in_hand" /> }
                          : undefined,
                    }
                  : activeShot.id === 'S32'
                    ? {
                        leftHandGesture: 'hold' as const,
                        leftHandGripMode: 'grip_palm_open' as const,
                        leftArmTarget: {
                          x: 58,
                          y: -26,
                          elbowBend: 0.45,
                          elbowPoint: lowElbowPole({ x: 58, y: -26 }, hungArmLen, 'left', { maxInward: Infinity }),
                        },
                        customSlots: { leftHand: <MirrorPhone mode="screen_in_hand" /> },
                      }
                    : {
                        customSlots: {
                          rightHand: <SunflowerSeeds scale={0.52} />,
                        },
                      }),
  };

  // --- Tuấn variants (S03 look left, S18 grudging, S25 gloating, S26b deflate) ---
  const isTuanS26b = activeShot.id === 'S26' && shotTimeSec >= 0.6;
  const tuanDeflateP = isTuanS26b
    ? Math.max(0, Math.min(1, (shotTimeSec - 0.6) / 0.3))
    : shotNum > 26
      ? 1
      : 0;
  const tuanEmotion =
    activeShot.id === 'S18'
      ? 'grudging'
      : activeShot.id === 'S25'
        ? 'smug_kind'
        : isTuanS26b || shotNum > 26
          ? 'speechless'
          : 'cold_pro';

  const tuanProps: CastComponentProps & { scale?: number } = {
    x: EP07_STAGING.characters.tuan.x,
    y: EP07_STAGING.characters.tuan.y,
    scale: EP07_STAGING.characters.tuan.scale,
    view: EP07_STAGING.characters.tuan.view,
    gesture: 'sit_low_stool',
    emotion: tuanEmotion,
    headTiltOffset: activeShot.id === 'S03' ? -8 : 0,
    headPitchOffset: activeShot.id === 'S25' ? -5 : 0,
    eyeLookX: activeShot.id === 'S03' || activeShot.id === 'S18' ? -0.9 : undefined,
    squashYOffset:
      activeShot.id === 'S25' ? 0.03 : -0.045 * tuanDeflateP,
    bodyLeanOffset:
      activeShot.id === 'S18'
        ? -8
        : 5 + tuanDeflateP * 4,
    freezePose: isFrozenS46,
    mouthParams: lipSync?.speakerId === 'tuan' ? lipSync.mouthParams : NEUTRAL_MOUTH,
    speechCoupling: lipSync?.speakerId === 'tuan' ? lipSync.speechCoupling : undefined,
    ...(isTuanS26b
      ? {
          // Move scarf & both arms aside so DevilFacePrint 0->1 distortion is clearly visible
          outfit: {
            ...tuanOutfits.default,
            accessories: {
              ...tuanOutfits.default.accessories,
              scarfMode: 'one_hand' as const,
            },
            scarfTailSide: 'left' as const,
          },
          secondary: { scarfSway: 0.85 },
          leftArmTarget: { x: 42, y: 55, elbowBend: 0.3 },
          rightArmTarget: { x: -42, y: 55, elbowBend: -0.3 },
          leftHandGesture: 'idle' as const,
          handGesture: 'idle' as const,
        }
      : activeShot.id === 'S25'
        ? {
            leftArmTarget: {
              x: -24,
              y: -22,
              elbowBend: -0.7,
              elbowPoint: lowElbowPole({ x: -24, y: -22 }, tuanArmLen, 'left', { maxInward: Infinity }),
            },
            leftHandGesture: 'hold' as const,
            leftHandGripMode: 'grip_back' as const,
          }
        : {
            leftArmTarget: { x: -26, y: 80, elbowBend: -0.65 },
            leftHandGesture: 'hold' as const,
            leftHandGripMode: 'grip_back' as const,
          }),
    tshirtPrint: {
      component: <DevilFacePrint />,
      wear: 0.5 + tuanDeflateP * 0.45,
      scale: 0.95 - tuanDeflateP * 0.14,
      offsetY: -6 + tuanDeflateP * 5,
    },
    customSlots: isTuanS26b
      ? undefined
      : {
          leftHand: (
            <rect
              data-placeholder="tuan-phone"
              x={-14}
              y={-8}
              width={28}
              height={16}
              rx={3}
              fill="#7E848C"
              stroke="#1E1A18"
              strokeWidth={2}
            />
          ),
        },
  };

  // --- Minh scarf states (K60–K63, NO trolley speaker) ---
  const isMinhS16 = activeShot.id === 'S16';
  const s16WalkP = isMinhS16 ? Math.min(1, shotTimeSec / 1.15) : 1;
  const s16Frozen = isMinhS16 && shotTimeSec >= 1.15;
  const minhS16X = 1140 + (EP07_STAGING.characters.minh.x - 1140) * s16WalkP;
  const minhS16WalkPose = isMinhS16
    ? computeLocomotionPose(
        'walk',
        s16Frozen ? Math.round(1.15 * fps) : shotFrame,
        fps,
        -1,
        false,
        minhDefinition.baseAppearance.proportions
      )
    : undefined;

  const isMinhS43BackWalk = activeShot.id === 'S43' && shotTimeSec < 0.65;
  const isMinhS43StepDown = activeShot.id === 'S43' && shotTimeSec >= 0.65 && shotTimeSec < 0.9;
  const isMinhS43Walk = isMinhS43BackWalk || isMinhS43StepDown;
  const s43BackP = isMinhS43BackWalk ? Math.min(1, shotTimeSec / 0.65) : 1;
  const s43StepP = isMinhS43StepDown ? Math.min(1, (shotTimeSec - 0.65) / 0.25) : activeShot.id === 'S43' && shotTimeSec >= 0.9 ? 1 : 0;
  const targetBetween = EP07_STAGING.characters.minh.standBetweenLeft;
  const minhPos = isS43To46
    ? isMinhS43BackWalk
      ? {
          x: EP07_STAGING.characters.minh.x + (targetBetween.x - EP07_STAGING.characters.minh.x) * s43BackP,
          y: 1110,
          scale: EP07_STAGING.characters.minh.scale,
          view: 'side_left' as const,
        }
      : isMinhS43StepDown
        ? {
            x: targetBetween.x,
            y: 1110 + (targetBetween.y - 1110) * s43StepP,
            scale: EP07_STAGING.characters.minh.scale + (targetBetween.scale - EP07_STAGING.characters.minh.scale) * s43StepP,
            view: targetBetween.view,
          }
        : targetBetween
    : EP07_STAGING.characters.minh;

  const minhS43WalkPose = isMinhS43Walk
    ? computeLocomotionPose(
        'walk',
        shotFrame,
        fps,
        isMinhS43BackWalk ? -1 : 0.5,
        false,
        minhDefinition.baseAppearance.proportions
      )
    : undefined;

  const s17OverFaceP =
    activeShot.id === 'S17'
      ? Math.max(0, Math.min(1, shotTimeSec / 0.5))
      : shotNum > 17 && shotNum < 42
        ? 1
        : 0;
  const isMinhS17Standing = activeShot.id === 'S17' && shotTimeSec < 0.5;

  const isMinhPeekingS28 = activeShot.id === 'S28';
  const whipOffResult =
    activeShot.id === 'S42'
      ? computeScarfWhipOff(
          Math.max(0, Math.min(1, shotTimeSec / 0.4)),
          'left',
          'three_quarter_left',
          minhDefinition.baseAppearance.proportions
        )
      : undefined;

  const minhSeatedArms = useMemo(() => {
    const base = {
      x: EP07_STAGING.characters.minh.x,
      y: EP07_STAGING.characters.minh.y,
      scale: EP07_STAGING.characters.minh.scale,
      view: EP07_STAGING.characters.minh.view,
      gesture: 'sit_low_stool' as const,
    };
    const { appearance, performance } = buildCastState(minhDefinition, minhOutfits, base);
    const origin = applySeatDrop(base, performance);
    const rig = computeCharacterRig(appearance, performance);
    const handOnKnee = (side: 'left' | 'right') => {
      const knee = (side === 'left' ? rig.leftLeg : rig.rightLeg).control;
      return solveWorldArmTarget(
        appearance,
        performance,
        base,
        side,
        { x: origin.x + knee.x * base.scale, y: origin.y + knee.y * base.scale - 7 },
        naturalElbowBend('front', side, 0.18),
        { palmInset: 6 }
      );
    };
    return {
      leftArmTarget: handOnKnee('left'),
      rightArmTarget: handOnKnee('right'),
      leftHandGesture: 'idle' as const,
      handGesture: 'idle' as const,
    };
  }, []);

  const phongCastState = buildCastState(phongDefinition, phongOutfits, phongProps);
  const phongRig = computeCharacterRig(phongCastState.appearance, phongCastState.performance);
  const phongScale = phongProps.scale ?? 1;
  const phongOrigin = applySeatDrop(
    { x: phongProps.x ?? 0, y: phongProps.y ?? 0, scale: phongScale },
    phongCastState.performance
  );
  const phongFarShoulderWorld = {
    x: phongOrigin.x + phongRig.rightArm.start.x * phongScale,
    y: phongOrigin.y + phongRig.rightArm.start.y * phongScale,
  };
  const minhShoulderTargetLocal = worldToCharacterLocal(phongFarShoulderWorld, {
    x: minhPos.x,
    y: minhPos.y,
    scale: minhPos.scale,
  });

  const s44DaC1T = atKeyword(beatsWithTiming, 'ep07_b24', 'C1');
  const s44HandOnChest =
    activeShot.id === 'S44' &&
    s44DaC1T !== undefined &&
    timeSec >= s44DaC1T &&
    timeSec <= s44DaC1T + 0.9;

  const minhS43Pose = useMemo(() => {
    if (!isS43To46 || isMinhS43Walk) return undefined;
    const { turnX, isBack } = resolveViewParameters(minhPos.view);
    const armOver = resolvePoseForView(
      'arm_over_shoulder',
      turnX,
      minhDefinition.baseAppearance.proportions,
      isBack,
      undefined,
      { side: 'left', targetPoint: minhShoulderTargetLocal, pat: s45Pat }
    );
    if (s44HandOnChest) {
      const chest = resolvePoseForView(
        'hand_on_chest',
        turnX,
        minhDefinition.baseAppearance.proportions,
        isBack,
        undefined,
        { side: 'right' }
      );
      return {
        ...armOver,
        rightArmTarget: chest.rightArmTarget,
        rightHand: chest.rightHand,
      };
    }
    const minhArmLen = minhDefinition.baseAppearance.proportions.armLength;
    return {
      ...armOver,
      rightArmTarget: {
        x: 4,
        y: 118,
        elbowBend: naturalElbowBend('three_quarter_right', 'right', 0.45),
        elbowPoint: lowElbowPole({ x: 4, y: 118 }, minhArmLen, 'right', { maxInward: Infinity }),
      },
      rightHand: 'idle' as const,
    };
  }, [isS43To46, isMinhS43Walk, minhPos.view, minhShoulderTargetLocal.x, minhShoulderTargetLocal.y, s45Pat, s44HandOnChest]);

  const isS17PullingScarf = activeShot.id === 'S17' && shotTimeSec < 0.5;
  const isS42Standing = activeShot.id === 'S42' && shotTimeSec >= 0.48;

  const minhOutfit: OutfitSpec = {
    ...minhOutfits.default,
    scarf: 'scarf_knit',
    accessories: {
      ...minhOutfits.default.accessories,
      scarfMode:
        activeShot.id === 'S42'
          ? 'over_face'
          : isS43To46
            ? 'neck'
            : s17OverFaceP > 0
              ? 'over_face'
              : 'neck',
      scarfOverFaceProgress: whipOffResult
        ? whipOffResult.scarfOverFaceProgress
        : s17OverFaceP,
      scarfPeek: isMinhPeekingS28 ? 'left' : 'none',
      scarfArc: whipOffResult?.scarfArc,
    },
    colors: {
      ...minhOutfits.default.colors,
      scarf: '#D11F2B',
      scarfShadow: '#A9141F',
    },
  };

  const minhProps: CastComponentProps & { scale?: number } = {
    x: isMinhS16
      ? minhS16X
      : isMinhPresent
        ? minhPos.x
        : EP07_STAGING.characters.minh.offscreenX,
    y: minhPos.y,
    scale: minhPos.scale,
    view: isMinhS16 ? 'side_left' : minhPos.view,
    gesture: isS43To46 || isS17PullingScarf || isS42Standing ? 'idle' : 'sit_low_stool',
    ...(isS43To46 || isMinhS16 || isMinhS17Standing || isS42Standing ? { gesture: 'idle' as const } : {}),
    emotion: isMinhS16
      ? s16Frozen
        ? 'frozen_smile'
        : 'cheerful_hum'
      : activeShot.id === 'S42'
        ? 'determined'
        : isS43To46
          ? 'smug_kind'
          : 'neutral',
    headTiltOffset: isMinhS16 && !s16Frozen ? Math.sin(timeSec * 8) * 5 : 0,
    eyeLookX: isMinhPeekingS28 || s16Frozen ? -1 : undefined,
    outfit: minhOutfit,
    tshirtPrint: { component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 },
    freezePose: s16Frozen || isFrozenS46,
    mouthParams: lipSync?.speakerId === 'minh' ? lipSync.mouthParams : NEUTRAL_MOUTH,
    speechCoupling: lipSync?.speakerId === 'minh' ? lipSync.speechCoupling : undefined,
    secondary: whipOffResult ? { fringePop: whipOffResult.fringePop } : undefined,
    ...(minhS16WalkPose
      ? {
          leftArmTarget: minhS16WalkPose.pose.leftArmTarget,
          rightArmTarget: minhS16WalkPose.pose.rightArmTarget,
          leftLegTarget: minhS16WalkPose.pose.leftLegTarget,
          rightLegTarget: minhS16WalkPose.pose.rightLegTarget,
        }
      : minhS43WalkPose
        ? {
            leftArmTarget: minhS43WalkPose.pose.leftArmTarget,
            rightArmTarget: minhS43WalkPose.pose.rightArmTarget,
            leftLegTarget: minhS43WalkPose.pose.leftLegTarget,
            rightLegTarget: minhS43WalkPose.pose.rightLegTarget,
          }
        : whipOffResult
          ? {
              leftArmTarget: whipOffResult.pose.leftArmTarget,
              rightArmTarget: whipOffResult.pose.rightArmTarget,
              leftHandGesture: whipOffResult.pose.leftHand,
              handGesture: whipOffResult.pose.rightHand,
            }
          : isS43To46 && minhS43Pose
            ? {
                leftArmTarget: minhS43Pose.leftArmTarget,
                rightArmTarget: minhS43Pose.rightArmTarget,
                leftHandGesture: minhS43Pose.leftHand,
                handGesture: minhS43Pose.rightHand,
              }
            : !isS17PullingScarf
              ? minhSeatedArms
              : {}),
  };

  // --- Bác Tài (S34 WS peek from SCREEN-RIGHT edge, money_rub on "giá mềm", S36 0.4s slide-out) ---
  const bacTaiPeekTarget = useMemo(() => {
    const p = EP07_STAGING.characters.bac_tai;
    const probe = buildCastState(bacTaiDefinition, bacTaiOutfits, {
      view: p.view,
      gesture: 'idle',
      x: 0,
      y: 0,
      scale: p.scale,
      rotation: p.rotation,
      headTiltOffset: p.headTiltOffset,
    });
    const fc = probe.worldSockets.faceCenter;
    // Place face just above foreground bike handlebar & XE ÔM sign (x≈923, y≈1487), body off SCREEN-RIGHT edge (x>1050)
    const targetFaceX = 925;
    const targetFaceY = 1345;
    return {
      x: targetFaceX - fc.x,
      y: targetFaceY - fc.y,
      faceX: targetFaceX,
      faceY: targetFaceY,
      appearance: probe.appearance,
      performance: probe.performance,
    };
  }, []);

  const s34GiaMemT = atKeyword(beatsWithTiming, 'ep07_b19', 'giá mềm');
  const s34PeekInP =
    activeShot.id === 'S34' ? Math.min(1, shotTimeSec / 0.3) : 1;
  const s36SlideP =
    activeShot.id === 'S36' ? Math.min(1, shotTimeSec / 0.4) : 0;
  const bacTaiPeekAmount =
    activeShot.id === 'S34'
      ? s34PeekInP
      : activeShot.id === 'S35'
        ? 1
        : activeShot.id === 'S36'
          ? 1 - s36SlideP
          : 0;

  const s34HandStart = Math.min(s34GiaMemT ?? activeShot.startSec + 1.8, activeShot.endSec - 0.95);
  const s34HandEnd = Math.max(s34HandStart + 0.55, activeShot.endSec - 0.3);
  const s34HandP =
    activeShot.id === 'S34' && timeSec >= s34HandStart
      ? timeSec <= s34HandEnd
        ? Math.min(1, (timeSec - s34HandStart) / 0.2)
        : Math.max(0, 1 - (timeSec - s34HandEnd) / 0.25)
      : 0;

  const bacTaiOutOffset = 1 - bacTaiPeekAmount;
  const bacTaiX =
    bacTaiPeekTarget.x + EP07_STAGING.characters.bac_tai.withdrawDx * bacTaiOutOffset;
  const bacTaiY =
    bacTaiPeekTarget.y + EP07_STAGING.characters.bac_tai.withdrawDy * bacTaiOutOffset;

  const bacTaiLeftArmTarget = useMemo(() => {
    const r = bacTaiDefinition.baseAppearance.proportions.headRadius * EP07_STAGING.characters.bac_tai.scale;
    const offFrameHand = { x: bacTaiPeekTarget.faceX + r * 1.8, y: bacTaiPeekTarget.faceY + r * 2.6 };
    const chinHand = { x: bacTaiPeekTarget.faceX - r * 1.05, y: bacTaiPeekTarget.faceY + r * 0.72 };
    const handWorld = {
      x: offFrameHand.x + (chinHand.x - offFrameHand.x) * s34HandP + EP07_STAGING.characters.bac_tai.withdrawDx * bacTaiOutOffset,
      y: offFrameHand.y + (chinHand.y - offFrameHand.y) * s34HandP + EP07_STAGING.characters.bac_tai.withdrawDy * bacTaiOutOffset,
    };
    return solveWorldArmTarget(
      bacTaiPeekTarget.appearance,
      bacTaiPeekTarget.performance,
      {
        x: bacTaiX,
        y: bacTaiY,
        scale: EP07_STAGING.characters.bac_tai.scale,
        rotationDeg: EP07_STAGING.characters.bac_tai.rotation,
      },
      'left',
      handWorld,
      naturalElbowBend(EP07_STAGING.characters.bac_tai.view, 'left', 0.45)
    );
  }, [bacTaiPeekTarget, s34HandP, bacTaiOutOffset, bacTaiX, bacTaiY]);

  const bacTaiProps: CastComponentProps & { scale?: number } = {
    x: bacTaiX,
    y: bacTaiY,
    scale: EP07_STAGING.characters.bac_tai.scale,
    view: EP07_STAGING.characters.bac_tai.view,
    rotation: EP07_STAGING.characters.bac_tai.rotation,
    headTiltOffset: EP07_STAGING.characters.bac_tai.headTiltOffset,
    browAsymmetry: activeShot.id === 'S34' ? 2.5 : 0,
    eyeLookX: activeShot.id === 'S34' ? -0.8 : undefined,
    emotion: activeShot.id === 'S34' ? 'happy' : 'neutral',
    mouthParams: lipSync?.speakerId === 'bac_tai' ? lipSync.mouthParams : NEUTRAL_MOUTH,
    speechCoupling:
      lipSync?.speakerId === 'bac_tai' ? lipSync.speechCoupling : undefined,
    leftHandGesture: s34HandP > 0.2 ? 'money_rub' : 'idle',
    leftArmTarget: bacTaiLeftArmTarget,
  };

  const speakerHeads: StageSpeakerHead[] = [
    { id: 'chu_bay', definition: chuBayDefinition, outfits: chuBayOutfits, props: chuBayProps },
    { id: 'luc', definition: lucDefinition, outfits: lucOutfits, props: lucProps },
    { id: 'hung', definition: hungDefinition, outfits: hungOutfits, props: hungProps },
    { id: 'tuan', definition: tuanDefinition, outfits: tuanOutfits, props: tuanProps },
    { id: 'phong', definition: phongDefinition, outfits: phongOutfits, props: phongProps },
    { id: 'minh', definition: minhDefinition, outfits: minhOutfits, props: minhProps },
    { id: 'bac_tai', definition: bacTaiDefinition, outfits: bacTaiOutfits, props: bacTaiProps },
  ];

  // Hide Phong's name tag in S01 (appears first time he speaks inside the quán, S04)
  const tagBeats = useMemo(
    () => (activeShot.id === 'S01' ? beatsWithTiming.filter((b) => b.id !== 'ep07_b01') : beatsWithTiming),
    [activeShot.id, beatsWithTiming]
  );

  const cardTime = (frame - cardFrame) / fps;

  const b16EndSec = beatsWithTiming.find((b) => b.id === 'ep07_b16')?.endSec ?? 69.299;
  const audioSplitFrame = Math.round((b16EndSec + 0.9) * fps);
  const audioShiftFrames = Math.round(S31_EXTRA_PAUSE_SEC * fps);

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {useAudio && (
        <>
          <Sequence from={0} durationInFrames={audioSplitFrame}>
            <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} endAt={audioSplitFrame} />
          </Sequence>
          <Sequence from={audioSplitFrame + audioShiftFrames}>
            <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} startFrom={audioSplitFrame} />
          </Sequence>
        </>
      )}
      {useAudio &&
        sfxCues.map((cue) => (
          <Sequence
            key={cue.id}
            from={Math.round(cue.startSec * fps)}
            durationInFrames={
              cue.durationSec ? Math.max(1, Math.round(cue.durationSec * fps)) : undefined
            }
            layout="none"
          >
            <Audio
              src={SFX_SRC[cue.asset]}
              volume={cue.volume ?? 0.8}
              loop={cue.loop}
            />
          </Sequence>
        ))}

      {frame < cardFrame ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={activeViewBox}>
              {/* 1. Far background & pavement (EP06 baseline) */}
              <TraDaStall.Far lighting={EP07_STAGING.lighting} />
              <Pavement lighting={EP07_STAGING.lighting} />

              {/* 2. Chú Bảy behind counter */}
              <ChuBay instanceId="ep07-chu-bay" {...chuBayProps} />

              {/* 3. Mid background (counter, TV, counter items, fan) + debt ledger */}
              <TraDaStall.Mid
                lighting={EP07_STAGING.lighting}
                fanSpinning={!isFrozenS46}
                counterLayout={EP07_STAGING.counterLayout}
                tvScreen={<TvContent />}
              />
              <DebtLedger x={795} y={895} scale={0.75} />

              {/* 4. Side & rear stools/chairs */}
              <BackrestChair
                x={EP07_STAGING.characters.phong.stoolX}
                chairY={EP07_STAGING.characters.phong.stoolY}
                chairColor={EP07_STAGING.characters.phong.chairColor}
                stoolScale={EP07_STAGING.characters.phong.stoolScale}
                showCushion={false}
                backrestSide="left"
              />
              <PlasticStool
                x={EP07_STAGING.characters.luc.stoolX}
                y={EP07_STAGING.characters.luc.stoolY}
                color={EP07_STAGING.characters.luc.stoolColor}
                scale={EP07_STAGING.characters.luc.stoolScale}
              />
              <PlasticStool
                x={EP07_STAGING.characters.minh.stoolX}
                y={EP07_STAGING.characters.minh.stoolY}
                color={EP07_STAGING.characters.minh.stoolColor}
                scale={EP07_STAGING.characters.minh.stoolScale}
              />
              <PlasticStool
                x={EP07_STAGING.characters.hung.stoolX}
                y={EP07_STAGING.characters.hung.stoolY}
                color={EP07_STAGING.characters.hung.stoolColor}
                scale={EP07_STAGING.characters.hung.stoolScale}
              />
              <PlasticStool
                x={EP07_STAGING.characters.tuan.stoolX}
                y={EP07_STAGING.characters.tuan.stoolY}
                color={EP07_STAGING.characters.tuan.stoolColor}
                scale={EP07_STAGING.characters.tuan.stoolScale}
              />

              {/* 5. Parked suitcase at x≈105 (from S03 park step onward) */}
              {(isS03Parking || isS03WalkingToChair || shotNum >= 4) && (
                <Suitcase
                  x={suitcaseParkedX}
                  y={EP07_STAGING.characters.phong.parkedSuitcase.y}
                  scale={EP07_STAGING.characters.phong.parkedSuitcase.scale}
                  handleExtended={false}
                />
              )}

              {/* S01 background darken rect behind Phong */}
              {activeShot.id === 'S01' && (
                <rect
                  data-fx="ep07-s01-bg-dim"
                  x={-480}
                  y={-220}
                  width={2040}
                  height={2360}
                  fill="#000000"
                  opacity={0.35}
                  pointerEvents="none"
                />
              )}

              {/* 6. Characters behind/flanking the table */}
              {isMinhPresent && isMinhS43BackWalk && <Minh instanceId="ep07-minh" {...minhProps} />}
              {isPhongPresent && <Phong instanceId="ep07-phong" {...phongProps} />}
              {isS03Pulling || isS03WalkingToChair ? (
                <ShoeSparkles x={phongS03X} y={1360} timeSec={timeSec} />
              ) : null}
              <Luc instanceId="ep07-luc" {...lucProps} />
              {isMinhPresent && !isMinhS43BackWalk && <Minh instanceId="ep07-minh" {...minhProps} />}
              {isHungLeanBack && (
                <PlasticStool
                  x={EP07_STAGING.hungFootstool.x}
                  y={EP07_STAGING.hungFootstool.y}
                  color={EP07_STAGING.hungFootstool.color}
                  scale={EP07_STAGING.hungFootstool.scale}
                />
              )}
              <Hung instanceId="ep07-hung" {...hungProps} />

              {/* 7. Low tea table, seed plate & glasses (rear Phong glass before front tableGlasses) */}
              <LowTable {...EP07_STAGING.teaTable} />
              <SeedPlate {...EP07_STAGING.seedPlate} />
              {hasPhongGlass && (
                <>
                  <TeaGlass
                    x={s13GlassX}
                    y={EP07_STAGING.phongGlassOnTable.y}
                    scale={EP07_STAGING.phongGlassOnTable.scale}
                    fill={EP07_STAGING.phongGlassOnTable.fill}
                  />
                  <IceCubes
                    x={s13GlassX}
                    y={EP07_STAGING.phongGlassOnTable.y}
                    scale={EP07_STAGING.phongGlassOnTable.scale}
                    bouncePx={iceBouncePx}
                  />
                </>
              )}
              {EP07_STAGING.tableGlasses.map((g) => (
                <TeaGlass key={g.id} x={g.x} y={g.y} scale={g.scale} fill={g.fill} />
              ))}

              {/* S02 single sunflower seed drop from Hùng's mouth to table */}
              {activeShot.id === 'S02' && (
                <SeedDrop
                  progress01={Math.min(1, shotTimeSec / 0.3)}
                  startX={EP07_STAGING.characters.hung.x + 28}
                  startY={EP07_STAGING.characters.hung.y - 68}
                  tableY={EP07_STAGING.teaTable.y + 8}
                />
              )}

              <Tuan instanceId="ep07-tuan" {...tuanProps} />

              {/* Phong's phone laid face-down on table (S22–S28) */}
              {isPhongPhoneOnTable && (
                <rect
                  data-prop="ep07-phone-on-table"
                  x={405}
                  y={1268}
                  width={26}
                  height={14}
                  rx={3}
                  fill="#D4DCE3"
                  stroke="#1E1A18"
                  strokeWidth={2}
                />
              )}

              {/* Stylised "10" banknote slapped flat on table in front of Phong (S40+) */}
              {isBillOnTable && (
                <Banknote10 x={365} y={1272} scale={0.92} rotationDeg={6} />
              )}

              {/* 8. Foreground: Bác Tài behind bike/sign so body stays hidden, head & hand poke above handlebar */}
              {isBacTaiPeeking && <BacTai instanceId="ep07-bac-tai" {...bacTaiProps} />}
              <TraDaStall.Foreground
                lighting={EP07_STAGING.lighting}
                foregroundBikeJitter={EP07_STAGING.foregroundBikeShift}
              />
              <TaiMotorbikeSign
                x={
                  FOREGROUND_BIKE_ORIGIN.x +
                  EP07_STAGING.foregroundBikeShift.x +
                  TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.x
                }
                y={
                  FOREGROUND_BIKE_ORIGIN.y +
                  EP07_STAGING.foregroundBikeShift.y +
                  TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.y
                }
                state="parked"
                timeSec={timeSec}
                swayOffsetDeg={
                  activeShot.id === 'S36'
                    ? Math.sin(shotTimeSec * 16) * 7 * (1 - shotTimeSec / shotDurationSec)
                    : 0
                }
              />

              {/* S07 Phong's 2 fingers entering from SCREEN-RIGHT edge */}
              {activeShot.id === 'S07' && (
                <PhongTwoFingersOverlay
                  x={EP07_STAGING.characters.hung.x + 135}
                  y={EP07_STAGING.characters.hung.y - 165}
                  scale={0.9}
                  timeSec={timeSec}
                />
              )}

              {/* S15 & S31 Phone screen inserts (70% height, no hands) */}
              {activeShot.id === 'S15' && (
                <MirrorPhone mode="clip_s15" x={540} y={960} scale={4.2} localTimeSec={shotTimeSec} />
              )}
              {activeShot.id === 'S31' && (
                <MirrorPhone mode="text_s31" x={540} y={960} scale={4.2} localTimeSec={shotTimeSec} />
              )}

              {/* On-screen text overlay (S02) */}
              {activeShot.id === 'S02' && <HangXomMoiTitle shotTimeSec={shotTimeSec} />}

              {/* 9. Series speaker name tag (hidden in S01, appears S04+) */}
              <StageSpeakerTag
                beats={tagBeats}
                timeSec={timeSec}
                fps={fps}
                viewBox={activeViewBox}
                heads={speakerHeads}
              />
        </svg>
      ) : (
        <svg width={WIDTH} height={HEIGHT} viewBox={EP07_STAGING.masterViewport}>
          {renderEpisodeEndCard({
            frame,
            timeSec,
            shotFrame: frame - cardFrame,
            shotTimeSec: cardTime,
            shotDurationSec: Math.max(0.05, (totalFrames - cardFrame) / fps),
            shotProgress:
              (frame - cardFrame) / Math.max(1, totalFrames - cardFrame),
            fps: FPS,
            atKeyword: (beat, word) => atKeyword(beatsWithTiming, beat, word),
          })}
        </svg>
      )}

      {activeShot.id === 'S46' && (
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <DuCupThieuVeTitle />
        </svg>
      )}
      {frame < cardFrame && <EpisodeWatermark />}
    </AbsoluteFill>
  );
};
