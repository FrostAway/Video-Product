import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BilingualSubtitle, CharacterBridge } from '../../components';
import { PantryStage, type PantryCameraFraming, type PantryMood } from '../../components/stages';
import { FlashcardRecap, VocabPopCard } from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import {
  EP02_DATA,
  EP02_FLASHCARDS,
  EP02_VOCAB_CARDS,
} from './scriptData';

export const Episode02: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats, sfxCues } = EP02_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const activeSpeakerName =
    activeBeat && activeBeat.speakerId !== 'narrator'
      ? cast[activeBeat.speakerId]?.displayName
      : undefined;

  const activeVocab = EP02_VOCAB_CARDS.find(
    (v) => timeSec >= v.startSec && timeSec < v.endSec
  );

  // Camera framing & pantry mood across 5 scenes
  const cameraFraming: PantryCameraFraming =
    timeSec < 5.75 || (timeSec >= 28.03 && timeSec < 32.18)
      ? 'closeup'
      : timeSec < 32.18
        ? 'medium'
        : 'wide';

  const pantryMood: PantryMood =
    timeSec < 5.75
      ? 'spy_hook'
      : timeSec >= 26.72 && timeSec < 31.06
        ? 'red_alert'
        : timeSec >= 31.06 && timeSec < 44.5
          ? 'corporate_on'
          : 'normal';

  const isBrewing = timeSec >= 13.66 && timeSec < 20.04;
  const showCounterMugs = timeSec >= 32.18;

  // Actual Richard walking behind the frosted corridor glass toward the right doorway (26.72s -> 37.43s)
  const showCorridorRichard = timeSec >= 26.72 && timeSec < 37.43;
  const corridorRichardX = interpolate(timeSec, [26.72, 34.5], [740, 1005], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isCorridorWalking = timeSec >= 26.72 && timeSec < 34.5;
  const corridorDist = isCorridorWalking
    ? Math.abs(corridorRichardX - 740) / 1.88
    : 0;

  // Smooth nervous step-aside + camera pull-back during Richard's entrance (43.50s -> 44.50s)
  const isSteppingAside = timeSec >= 43.5 && timeSec < 44.5;
  const stepAsideT = interpolate(timeSec, [43.5, 44.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const stepAsideWalkBlend = isSteppingAside
    ? interpolate(timeSec, [43.5, 43.65, 44.35, 44.5], [0, 0.72, 0.72, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const cameraScale =
    timeSec >= 43.5
      ? interpolate(timeSec, [43.5, 44.5], [1.0, 0.94], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : undefined;
  const corporatePillOpacity = interpolate(timeSec, [44.2, 44.5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Kevin shuffles in from off-screen right using native slow walk cycle (5.75s -> 7.05s)
  const showKevin = timeSec >= 5.75;
  const isKevinWalking = timeSec >= 5.75 && timeSec < 7.05;
  const kevinBaseX =
    timeSec >= 44.5
      ? 545
      : timeSec >= 43.5
        ? interpolate(stepAsideT, [0, 1], [675, 545])
        : timeSec >= 26.72 && timeSec < 32.18
          ? 735
          : timeSec >= 21.32
            ? 675
            : 700;
  const kevinX =
    timeSec < 7.05
      ? interpolate(timeSec, [5.75, 7.05], [1160, 700], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : kevinBaseX;
  const kevinWalkBlend = isKevinWalking
    ? interpolate(timeSec, [6.88, 7.05], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isSteppingAside
      ? stepAsideWalkBlend
      : 0;
  const kevinDistanceTraveled = isKevinWalking
    ? Math.abs(1160 - kevinX) / 2.05
    : isSteppingAside
      ? Math.abs(675 - kevinX) / 2.05
      : 0;

  // Richard walks in steadily from right open doorway (43.50s -> 44.50s), then steps closer during VO_09 (54.39s -> 55.60s)
  const showRichard = timeSec >= 43.5;
  const isRichardEntering = timeSec >= 43.5 && timeSec < 44.5;
  const isRichardStepping = timeSec >= 54.39 && timeSec < 55.6;
  const richardX =
    timeSec < 44.5
      ? interpolate(timeSec, [43.5, 44.5], [1160, 820], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : timeSec < 54.39
        ? 820
        : timeSec < 55.6
          ? interpolate(timeSec, [54.39, 55.6], [820, 745], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : 745;
  const richardEnterBlend = isRichardEntering
    ? interpolate(timeSec, [44.35, 44.5], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const richardStepBlend = isRichardStepping
    ? interpolate(timeSec, [55.45, 55.6], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const richardDistanceTraveled = isRichardEntering
    ? Math.abs(1160 - richardX) / 2.21
    : isRichardStepping
      ? Math.abs(820 - richardX) / 2.21
      : 0;

  // Maya X position (centered in solo Hook, smoothly steps aside 365 -> 275 during 43.50s -> 44.50s)
  const mayaX =
    timeSec < 5.75
      ? 540
      : timeSec >= 44.5
        ? 275
        : timeSec >= 43.5
          ? interpolate(stepAsideT, [0, 1], [365, 275])
          : 365;
  const mayaStepAsideDist = isSteppingAside
    ? Math.abs(365 - mayaX) / 1.93
    : 0;

  // Subtle idle chatter bobbing during final hold (62.25s -> 64.758s)
  const holdBobMaya =
    timeSec >= 62.25 ? Math.sin(frame * 0.28) * 3.5 : 0;
  const holdBobKevin =
    timeSec >= 62.25 ? Math.cos(frame * 0.25) * 3.5 : 0;
  const holdBobRichard =
    timeSec >= 62.25 ? Math.sin(frame * 0.22 + 1) * 3.5 : 0;

  // Maya state
  const mayaView =
    timeSec < 5.75 || (timeSec >= 28.03 && timeSec < 32.18)
      ? 'front'
      : 'three_quarter_right';
  const mayaPose =
    timeSec < 5.75
      ? 'whisper_secret'
      : timeSec < 7.05
        ? 'idle'
        : timeSec < 21.32
          ? 'hands_on_hips'
          : timeSec < 26.72
            ? 'show_phone'
            : timeSec < 31.06
              ? 'hide_behind_back'
              : timeSec < 32.18
                ? 'idle'
                : timeSec < 37.43
                  ? 'point_forward'
                  : timeSec < 54.39
                    ? 'idle'
                    : 'show_phone';
  const mayaMood =
    timeSec < 5.75
      ? 'smug'
      : timeSec < 7.05
        ? 'happy'
        : timeSec < 21.32
          ? 'smug'
          : timeSec < 26.72
            ? 'excited_gossip'
            : timeSec < 31.06
              ? 'panicked'
              : timeSec < 43.5
                ? 'smug'
                : timeSec < 53.92
                  ? 'surprised'
                  : 'excited_gossip';
  const mayaHasPhone =
    (timeSec >= 21.32 && timeSec < 31.06) || timeSec >= 54.39;
  const mayaEyeGaze =
    timeSec >= 26.72 && timeSec < 32.18 ? 'right' : 'center';

  // Kevin state
  const kevinShudder = timeSec >= 17.6 && timeSec < 18.8;
  const kevinView =
    timeSec >= 26.72 && timeSec < 32.18 ? 'front' : 'three_quarter_left';
  const kevinPose =
    timeSec < 13.66
      ? 'zombie_slouch'
      : timeSec < 15.1
        ? 'reach'
        : timeSec < 21.32
          ? 'zombie_slouch'
          : timeSec < 26.72
            ? 'idle'
            : timeSec < 31.06
              ? 'catching_breath'
              : timeSec < 37.43
                ? 'idle'
                : timeSec < 43.47
                  ? 'thumbs_up'
                  : 'idle';
  const kevinMood =
    kevinShudder
      ? 'panicked'
      : timeSec < 21.32
        ? 'tired_monday'
        : timeSec < 26.72
          ? 'surprised'
          : timeSec < 31.06
            ? 'panicked'
            : timeSec < 43.47
              ? 'awkward_sweat'
              : timeSec < 53.92
                ? 'surprised'
                : 'happy';
  const kevinHasMug = timeSec < 7.2;
  const kevinEyeGaze =
    timeSec >= 26.72 && timeSec < 32.18
      ? 'right'
      : timeSec >= 37.43 && timeSec < 43.47
        ? 'left'
        : 'center';

  // Richard state
  const richardView = timeSec >= 59.0 ? 'front' : 'three_quarter_left';
  const richardPose =
    timeSec >= 44.5 && timeSec < 46.68
      ? 'sip_cup'
      : timeSec >= 59.32
        ? 'toast_cup'
        : timeSec < 44.5
          ? 'crossed_arms'
          : 'idle';
  const richardMood =
    timeSec < 52.0
      ? 'suspicious'
      : timeSec < 59.32
        ? 'smug'
        : 'wink_smug';

  return (
    <AbsoluteFill style={{ backgroundColor: '#F8FAFC' }}>
      {/* Master Voiceover (safe-gated by useAudio) */}
      {masterAudio.useAudio && masterAudio.src && (
        <Audio
          src={staticFile(masterAudio.src)}
          volume={masterAudio.volume ?? 1}
        />
      )}

      {/* SFX Timeline */}
      {sfxCues.map((cue) => (
        <Sequence
          key={cue.id}
          from={secondsToFrames(cue.startSec, fps)}
          layout="none"
        >
          <Audio
            src={staticFile(getSfxStaticPath(cue.type))}
            volume={(cue.volume ?? 0.8) * 0.7}
          />
        </Sequence>
      ))}

      {/* ================= UNIFIED 3-LAYER PANTRY STAGE ================= */}
      <PantryStage
        cameraFraming={cameraFraming}
        cameraScale={cameraScale}
        pantryMood={pantryMood}
        corporatePillOpacity={corporatePillOpacity}
        isBrewing={isBrewing}
        showCounterMugs={showCounterMugs}
        corridorCharacter={
          showCorridorRichard ? (
            <CharacterBridge
              character={cast.richard!}
              masterAudio={masterAudio}
              x={corridorRichardX}
              y={1195}
              scale={1.88}
              view="three_quarter_right"
              pose="idle"
              mood="suspicious"
              rightHandPropOverride="coffee_mug"
              locomotion={isCorridorWalking ? 'walk' : undefined}
              locomotionBlend={isCorridorWalking ? 1 : 0}
              locomotionDistanceTraveled={corridorDist}
            />
          ) : undefined
        }
      >
        {/* Maya (0.94x relative scale -> 1.93) */}
        <CharacterBridge
          character={cast.maya!}
          activeBeat={activeBeat}
          masterAudio={masterAudio}
          x={mayaX}
          y={1350 + holdBobMaya}
          scale={1.93}
          view={mayaView}
          pose={mayaPose}
          mood={mayaMood}
          eyeGaze={mayaEyeGaze}
          leftHandPropOverride={mayaHasPhone ? 'smartphone' : null}
          locomotion={isSteppingAside ? 'walk' : undefined}
          locomotionBlend={isSteppingAside ? stepAsideWalkBlend : 0}
          locomotionDistanceTraveled={mayaStepAsideDist}
        />

        {/* Kevin (1.00x relative scale -> 2.05) */}
        {showKevin && (
          <CharacterBridge
            character={cast.kevin!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={kevinX}
            y={1345 + holdBobKevin}
            scale={2.05}
            view={kevinView}
            pose={kevinPose}
            mood={kevinMood}
            eyeGaze={kevinEyeGaze}
            rightHandPropOverride={kevinHasMug ? 'coffee_mug' : null}
            locomotion={isKevinWalking || isSteppingAside ? 'walk' : undefined}
            locomotionBlend={kevinWalkBlend}
            locomotionDistanceTraveled={kevinDistanceTraveled}
          />
        )}

        {/* Richard (1.08x relative scale -> 2.21) */}
        {showRichard && (
          <CharacterBridge
            character={cast.richard!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={richardX}
            y={1340 + holdBobRichard}
            scale={2.21}
            view={richardView}
            pose={richardPose}
            mood={richardMood}
            rightHandPropOverride="coffee_mug"
            locomotion={
              isRichardEntering || isRichardStepping ? 'walk' : undefined
            }
            locomotionBlend={
              isRichardEntering ? richardEnterBlend : richardStepBlend
            }
            locomotionDistanceTraveled={richardDistanceTraveled}
          />
        )}
      </PantryStage>

      {/* Upper Safe-Zone Vocabulary Pop-up Cards */}
      {activeVocab && (
        <VocabPopCard
          key={activeVocab.id}
          phraseEn={activeVocab.phraseEn}
          meaningVn={activeVocab.meaningVn}
          subNote={activeVocab.subNote}
          enterFrame={secondsToFrames(activeVocab.startSec, fps)}
        />
      )}

      {/* Scene 5: Rapid Recap Flashcards cleanly stacked in top: 6%..44% (zero overlap with heads) */}
      {timeSec >= 57.4 && (
        <div
          style={{
            position: 'absolute',
            top: 112,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <FlashcardRecap
            cards={EP02_FLASHCARDS}
            startFrame={secondsToFrames(57.4, fps)}
            staggerSec={0.35}
          />
        </div>
      )}

      {/* Compact Bilingual Subtitles (hidden after 62.5s hold; zero EpisodeBadge, zero Follow CTA) */}
      <BilingualSubtitle
        beat={timeSec <= 62.5 ? activeBeat : null}
        speakerName={activeSpeakerName}
      />
    </AbsoluteFill>
  );
};
