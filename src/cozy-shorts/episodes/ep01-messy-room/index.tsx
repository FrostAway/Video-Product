import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CharacterAdapter } from '../../shared/CharacterAdapter';
import { CozyCaption } from '../../shared/components/CozyCaption';
import { MoodOverlay } from '../../shared/components/MoodOverlay';
import {
  BedroomBackdrop,
  ChairWithClothes,
  ClutterFloorProps,
  DeskWithLampAndLaptop,
  GoldenDustMotes,
  HeroCeramicMug,
  OverwhelmedThoughtIcons,
} from './BedroomProps';
import {
  ENABLE_VOICEOVER,
  SFX_FILES,
  VOICEOVER_FILE,
  isLipSyncActiveAtFrame,
  isVoiceoverSpeakingAtFrame,
} from './audioConfig';
import { MAIN_CHAR_ID, TINY_COMPANION_APPEARANCE } from './characters';

export const Ep01MessyRoom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lampOn = frame >= 585;
  const warmth = interpolate(frame, [480, 585], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Camera motion per scene
  let camScale = 1;
  let camY = 0;
  if (frame < 120) {
    // Scene 1: slow zoom-out 1.08 -> 1.0
    camScale = interpolate(frame, [0, 120], [1.08, 1.0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 120 && frame < 300) {
    // Scene 2: closer shot on overwhelmed MainChar
    camScale = interpolate(frame, [120, 150], [1.0, 1.18], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camY = interpolate(frame, [120, 150], [0, -70], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 720 && frame < 900) {
    // Scene 5: slow gentle upward drift (18px over 180 frames)
    camY = interpolate(frame, [720, 900], [0, -18], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Hero ceramic mug trajectory: floor (460, 1315) -> nudge at 390 -> desk (845, 1054) during 500-575
  const nudgeSpring =
    frame >= 390
      ? spring({
          frame: frame - 390,
          fps,
          config: { damping: 10, stiffness: 180 },
        })
      : 0;
  const mugNudgeRot =
    frame >= 390 && frame < 500 ? Math.sin(nudgeSpring * Math.PI) * 6 : 0;

  const pickProgress = interpolate(frame, [500, 575], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mugArcY = Math.sin(pickProgress * Math.PI) * -140;
  const mugX = interpolate(pickProgress, [0, 1], [460, 845]);
  const mugY = interpolate(pickProgress, [0, 1], [1315, 1054]) + mugArcY;

  // Thought icons (Scene 2 -> fade out 400..460)
  const thoughtOpacity =
    frame < 120
      ? 0
      : frame < 145
        ? interpolate(frame, [120, 145], [0, 1])
        : frame < 400
          ? 1
          : interpolate(frame, [400, 460], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
  const thoughtDriftY =
    frame >= 400
      ? interpolate(frame, [400, 460], [0, -60], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // MainChar state across 0..1080
  const breatheY = Math.sin(frame * 0.06) * 3.5;
  const isWarmEmotion = frame >= 480;
  const isRestingScene = frame >= 720;
  const lipSyncActive = isLipSyncActiveAtFrame(frame);

  const mainCharPose = isRestingScene
    ? 'sit_floor'
    : frame >= 480 && frame < 595
      ? 'reach'
      : isWarmEmotion
        ? 'hands_clasped'
        : 'idle';

  const mainCharEmotion =
    frame >= 765
      ? 'happy'
      : isWarmEmotion
        ? 'dreamy'
        : frame >= 120 && frame < 300
          ? 'sad'
          : 'neutral';

  const mainCharX =
    frame < 120 ? 310 : frame < 480 ? 520 : frame < 720 ? 580 : 420;
  const mainCharY = isRestingScene ? 1230 + breatheY : 1140 + breatheY;

  // TinyCompanion hop-in (frames 300..390) + snuggle (720..1080)
  const showCompanion = frame >= 300;
  const hopProgress = interpolate(frame, [300, 385], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hopBounce =
    frame >= 300 && frame < 385
      ? -Math.abs(Math.sin(hopProgress * Math.PI * 3)) * 55
      : Math.sin(frame * 0.08) * 3;
  const companionX =
    frame < 480
      ? interpolate(hopProgress, [0, 1], [-80, 360])
      : frame < 720
        ? 380
        : frame < 900
          ? 560
          : 540;
  const companionY =
    frame < 720 ? 1260 + hopBounce : frame < 900 ? 1275 + breatheY : 1140 + breatheY;

  // Ambient bed dynamic volume
  const ambientVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 45], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const fadeOut = interpolate(f, [1050, 1080], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const baseVol = f >= 720 ? 0.28 : 0.18;
    const duck = isVoiceoverSpeakingAtFrame(f) ? 0.52 : 1;
    return baseVol * fadeIn * fadeOut * duck;
  };

  const isOutro = frame >= 900;

  return (
    <AbsoluteFill style={{ backgroundColor: '#24293E', overflow: 'hidden' }}>
      {/* Master Voiceover (single file at frame 0 when enabled) */}
      {ENABLE_VOICEOVER && <Audio src={staticFile(VOICEOVER_FILE)} />}

      {/* Ambient Bed + Procedural SFX */}
      <Audio src={staticFile(SFX_FILES.ambientBed)} volume={ambientVolume} />
      <Sequence from={10} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.doorClose)} volume={0.55} />
      </Sequence>
      <Sequence from={120} durationInFrames={160}>
        <Audio src={staticFile(SFX_FILES.clockTick)} volume={0.22} />
      </Sequence>
      <Sequence from={390} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.tinyNudge)} volume={0.7} />
      </Sequence>
      <Sequence from={410} durationInFrames={80}>
        <Audio src={staticFile(SFX_FILES.warmChime)} volume={0.35} />
      </Sequence>
      <Sequence from={575} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.mugPlace)} volume={0.65} />
      </Sequence>
      <Sequence from={585} durationInFrames={15}>
        <Audio src={staticFile(SFX_FILES.lampClick)} volume={0.7} />
      </Sequence>
      <Sequence from={910} durationInFrames={80}>
        <Audio src={staticFile(SFX_FILES.warmChime)} volume={0.3} />
      </Sequence>

      {/* Main Visual Stage (blurred softly during Scene 6 Outro) */}
      <AbsoluteFill
        style={{
          transform: `scale(${camScale}) translateY(${camY}px)`,
          filter: isOutro ? 'blur(6px)' : undefined,
        }}
      >
        <BedroomBackdrop warmth={warmth} />
        <ChairWithClothes />
        <DeskWithLampAndLaptop lampOn={lampOn} lampTurnOnFrame={585} />
        <ClutterFloorProps />
        <HeroCeramicMug x={mugX} y={mugY} rotationDeg={mugNudgeRot} />

        {/* Scene 2 slight dim */}
        {frame >= 120 && frame < 300 && (
          <AbsoluteFill
            style={{
              backgroundColor: 'rgba(20, 25, 45, 0.22)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* MainChar */}
        <CharacterAdapter
          characterId={MAIN_CHAR_ID}
          view={
            frame < 480
              ? 'three_quarter_left'
              : frame < 720
                ? 'three_quarter_right'
                : 'front'
          }
          pose={mainCharPose}
          emotion={mainCharEmotion}
          x={mainCharX}
          y={mainCharY}
          scale={1.95}
          bodyLeanOffset={frame < 480 ? 4 : 0}
          headTiltOffset={frame >= 300 && frame < 480 ? 8 : 0}
          lipSync={{
            active: lipSyncActive,
            audioSrc: ENABLE_VOICEOVER ? staticFile(VOICEOVER_FILE) : undefined,
            useAudio: ENABLE_VOICEOVER,
          }}
        />

        {/* TinyCompanion in Scenes 3–5 */}
        {showCompanion && !isOutro && (
          <CharacterAdapter
            appearance={TINY_COMPANION_APPEARANCE}
            view="three_quarter_right"
            pose={isRestingScene ? 'sit_floor' : 'idle'}
            emotion={isWarmEmotion ? 'happy' : 'neutral'}
            x={companionX}
            y={companionY}
            scale={1.4}
          />
        )}

        <OverwhelmedThoughtIcons
          opacity={thoughtOpacity}
          driftY={thoughtDriftY}
        />

        <GoldenDustMotes opacity={lampOn ? 1 : 0} />

        <MoodOverlay
          startFrame={480}
          endFrame={585}
          fromColor="rgba(43, 48, 68, 0.42)"
          toColor="rgba(255, 183, 3, 0.22)"
          lampGlowOpacity={0.5}
        />
      </AbsoluteFill>

      {/* Scene 2 Caption (Upper safe zone) */}
      <Sequence from={140} durationInFrames={150} name="Scene 2 Caption">
        <CozyCaption
          en="I'm so tired... where do I even start?"
          vi="Mệt quá... biết dọn từ đâu bây giờ?"
          position="top"
        />
      </Sequence>

      {/* Scene 4 Caption */}
      <Sequence from={520} durationInFrames={180} name="Scene 4 Caption">
        <CozyCaption
          en="You don't have to clean it all today."
          vi="Hôm nay không cần dọn hết đâu."
          position="top"
        />
      </Sequence>

      {/* Scene 5 Caption */}
      <Sequence from={760} durationInFrames={130} name="Scene 5 Caption">
        <CozyCaption
          en="Just one thing."
          vi="Chỉ một món thôi."
          position="top"
        />
      </Sequence>

      {/* Scene 6 Outro: Vignette + TinyCompanion + Centered Quotes */}
      {isOutro && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(35, 28, 24, 0.22) 0%, rgba(20, 16, 14, 0.68) 100%)',
          }}
        >
          <CharacterAdapter
            appearance={TINY_COMPANION_APPEARANCE}
            view="front"
            pose="sit_floor"
            emotion="dreamy"
            x={540}
            y={1220 + breatheY}
            scale={1.55}
          />
          <Sequence from={905} durationInFrames={175}>
            <AbsoluteFill style={{ top: 180 }}>
              <CozyCaption
                en="Just one thing."
                vi="Chỉ một món thôi."
                position="top"
                variant="outro"
              />
            </AbsoluteFill>
          </Sequence>
          <Sequence from={930} durationInFrames={150}>
            <AbsoluteFill style={{ top: 430 }}>
              <CozyCaption
                en="That's enough for today."
                vi="Thế là đủ cho hôm nay rồi."
                position="top"
                variant="outro"
              />
            </AbsoluteFill>
          </Sequence>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
