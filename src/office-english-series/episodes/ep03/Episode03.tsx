import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BilingualSubtitle, CharacterBridge } from '../../components';
import {
  CubiclePeekStage,
  OfficeDeskStage,
  WarRoomHookStage,
} from '../../components/stages';
import {
  BossEmailCard,
  EmailComposer,
  FlashcardRecap,
  HrPolicyBanner,
  ReplyAllAlertBanner,
  ReplyAllStormOverlay,
  VocabPopCard,
} from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import {
  EP03_DATA,
  EP03_FLASHCARDS,
  EP03_VOCAB_CARDS,
} from './scriptData';

export const Episode03: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats, sfxCues } = EP03_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const activeSpeakerName =
    activeBeat && activeBeat.speakerId !== 'narrator'
      ? cast[activeBeat.speakerId]?.displayName
      : undefined;

  const activeVocab = EP03_VOCAB_CARDS.find(
    (v) => timeSec >= v.startSec && timeSec < v.endSec
  );

  // Scene flags (68.467s total)
  const inHook = timeSec < 7.25;
  const inAccidental = timeSec >= 7.25 && timeSec < 22.2;
  const inDamageControl = timeSec >= 22.2 && timeSec < 42.3;
  const inTwist = timeSec >= 42.3 && timeSec < 61.1;
  const inRecap = timeSec >= 61.1;

  // Scene 1: Hook button pulse on "Reply." (4.2s) and "All." (5.1s), white flash wipe (6.35s -> 7.25s)
  const replyPulse =
    timeSec >= 4.2 && timeSec < 4.75
      ? Math.sin(((timeSec - 4.2) / 0.55) * Math.PI)
      : timeSec >= 5.1 && timeSec < 5.75
        ? Math.sin(((timeSec - 5.1) / 0.65) * Math.PI)
        : 0;
  const hookWipe = interpolate(timeSec, [6.35, 7.25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene 2: ReplyAllAlert slam shake (15.41s -> 16.11s) & slow zoom (17.45s -> 22.20s)
  const alertAge = Math.max(0, timeSec - 15.41);
  const isAlertShaking = timeSec >= 15.41 && timeSec < 16.11;
  const alertShakeX = isAlertShaking
    ? Math.sin(frame * 2.9) * 16 * Math.max(0, 1 - alertAge / 0.7)
    : 0;
  const alertShakeY = isAlertShaking
    ? Math.cos(frame * 3.4) * 12 * Math.max(0, 1 - alertAge / 0.7)
    : 0;
  const shot2bZoom =
    timeSec >= 17.45 && timeSec < 22.2
      ? interpolate(timeSec, [17.45, 22.2], [1.0, 1.06], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Scene 3A: subtle shake during red alert panic (22.20s -> 28.90s)
  const panicShakeX =
    timeSec >= 22.2 && timeSec < 28.9 ? Math.sin(frame * 2.1) * 4.5 : 0;

  // Scene 4A: Victoria native walk entrance from right (42.30s -> 43.39s)
  const isVictoriaWalking = timeSec >= 42.3 && timeSec < 43.39;
  const victoriaX =
    timeSec < 43.39
      ? interpolate(timeSec, [42.3, 43.39], [1140, 820], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 820;
  const victoriaWalkBlend = isVictoriaWalking
    ? interpolate(timeSec, [43.24, 43.39], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const victoriaDist = isVictoriaWalking
    ? Math.abs(1140 - victoriaX) / 2.05
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F172A',
        transform: `translate(${alertShakeX + panicShakeX}px, ${alertShakeY}px)`,
      }}
    >
      {/* Master Voiceover (safe-gated by useAudio) */}
      {masterAudio.useAudio && masterAudio.src && (
        <Audio
          src={staticFile(masterAudio.src)}
          volume={masterAudio.volume ?? 1}
        />
      )}

      {/* SFX Timeline (70% volume balance) */}
      {sfxCues.map((cue) => {
        const durationInFrames =
          cue.id === 'sfx-ep03-fanfare'
            ? Math.max(1, secondsToFrames(60.5 - cue.startSec, fps))
            : undefined;
        return (
          <Sequence
            key={cue.id}
            from={secondsToFrames(cue.startSec, fps)}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <Audio
              src={staticFile(getSfxStaticPath(cue.type))}
              volume={(cue.volume ?? 0.8) * 0.7}
            />
          </Sequence>
        );
      })}

      {/* ================= SCENE 1: THE HOOK (0.0 - 6.2s) ================= */}
      {inHook && (
        <WarRoomHookStage
          buttonLabel="REPLY ALL"
          disableMorphToSend={true}
          buttonPulse={replyPulse}
        >
          <CharacterBridge
            character={cast.leo!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={540}
            y={1210}
            scale={2.6}
            view="front"
            pose="idle"
            mood="panicked"
          />
          {hookWipe > 0 && (
            <AbsoluteFill
              style={{
                backgroundColor: '#F8FAFC',
                opacity: hookWipe,
              }}
            />
          )}
        </WarRoomHookStage>
      )}

      {/* ================= SCENE 2: THE ACCIDENTAL REPLY ALL (7.25 - 22.20s) ================= */}
      {inAccidental && (
        <AbsoluteFill
          style={{
            transform: `scale(${shot2bZoom})`,
            transformOrigin: '50% 60%',
          }}
        >
          <OfficeDeskStage
            cameraFraming="wide"
            chairX={365}
            deskMood="calm"
            steamCoffee
            stageOffsetY={75}
            foregroundArms={
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={365}
                y={1160}
                scale={1.98}
                view="front"
                pose="sit_typing"
                mood={
                  timeSec >= 20.95
                    ? 'panicked'
                    : timeSec >= 17.45
                      ? 'surprised'
                      : 'angry'
                }
                renderLayer="near_arm_front"
                freezePose={timeSec >= 17.45}
              />
            }
            foregroundFarArm={
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={365}
                y={1160}
                scale={1.98}
                view="front"
                pose="sit_typing"
                mood={
                  timeSec >= 20.95
                    ? 'panicked'
                    : timeSec >= 17.45
                      ? 'surprised'
                      : 'angry'
                }
                renderLayer="far_arm_front"
                freezePose={timeSec >= 17.45}
              />
            }
            sideCharacter={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={820}
                y={1085}
                scale={2.05}
                view="three_quarter_left"
                pose={timeSec >= 17.45 ? 'point_forward' : 'idle'}
                mood={timeSec >= 15.41 ? 'panicked' : 'surprised'}
                rightHandPropOverride="coffee_cup"
              />
            }
          >
            <CharacterBridge
              character={cast.brad!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={365}
              y={1160}
              scale={1.98}
              view="front"
              pose="sit_typing"
              mood={
                timeSec >= 20.95
                  ? 'panicked'
                  : timeSec >= 17.45
                    ? 'surprised'
                    : 'angry'
              }
              renderLayer="behind_desk"
              eyeGaze="right"
              freezePose={timeSec >= 17.45}
            />
          </OfficeDeskStage>

          {timeSec < 15.41 && (
            <HrPolicyBanner enterFrame={secondsToFrames(7.25, fps)} />
          )}
          {timeSec >= 15.41 && (
            <ReplyAllAlertBanner enterFrame={secondsToFrames(15.41, fps)} />
          )}
        </AbsoluteFill>
      )}

      {/* ================= SCENE 3: DISASTROUS DAMAGE CONTROL (22.20 - 42.30s) ================= */}
      {inDamageControl && (
        <>
          {/* Shot 3A & 3B (22.20 - 35.55s): Brad at workstation */}
          {timeSec < 35.55 && (
            <>
              <OfficeDeskStage
                cameraFraming="medium"
                deskMood={timeSec < 28.9 ? 'angry' : 'calm'}
                steamCoffee
                stageOffsetY={75}
                foregroundArms={
                  <CharacterBridge
                    character={cast.brad!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={540}
                    y={1178}
                    scale={2.22}
                    view="front"
                    pose={timeSec >= 34.56 ? 'thumbs_up' : 'sit_typing'}
                    mood={
                      timeSec < 28.9
                        ? 'panicked'
                        : timeSec >= 34.56
                          ? 'smug'
                          : 'happy'
                    }
                    renderLayer="near_arm_front"
                    freezePose={timeSec < 27.45}
                  />
                }
                foregroundFarArm={
                  <CharacterBridge
                    character={cast.brad!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={540}
                    y={1178}
                    scale={2.22}
                    view="front"
                    pose={timeSec >= 34.56 ? 'thumbs_up' : 'sit_typing'}
                    mood={
                      timeSec < 28.9
                        ? 'panicked'
                        : timeSec >= 34.56
                          ? 'smug'
                          : 'happy'
                    }
                    renderLayer="far_arm_front"
                    freezePose={timeSec < 27.45}
                  />
                }
              >
                <CharacterBridge
                  character={cast.brad!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={540}
                  y={1178}
                  scale={2.22}
                  view="front"
                  pose={timeSec >= 34.56 ? 'thumbs_up' : 'sit_typing'}
                  mood={
                    timeSec < 28.9
                      ? 'panicked'
                      : timeSec >= 34.56
                        ? 'smug'
                        : 'happy'
                  }
                  renderLayer="behind_desk"
                  eyeGaze="right"
                  freezePose={timeSec < 27.45}
                />
              </OfficeDeskStage>

              {/* Subtle red alert tint during Shot 3A */}
              {timeSec < 28.9 && (
                <AbsoluteFill
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(239,68,68,0) 48%, rgba(239,68,68,0.2) 100%)',
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Lower-Header Tier (top: 20% - 36%): Compact EmailComposer cleanly separated below VocabPopCard */}
              {timeSec >= 27.45 && timeSec < 34.8 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 384,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      padding: '6px 20px',
                      borderRadius: 999,
                      backgroundColor: '#DC2626',
                      border: '2.5px solid #FACC15',
                      fontFamily: 'Inter, system-ui, sans-serif',
                      fontSize: 22,
                      fontWeight: 900,
                      color: '#FFFFFF',
                      opacity: frame % 12 < 7 ? 1 : 0.65,
                    }}
                  >
                    To: ALL STAFF (200)
                  </div>
                  <div
                    style={{
                      transform: 'scale(0.84)',
                      transformOrigin: 'top center',
                    }}
                  >
                    <EmailComposer
                      to="ALL STAFF (200)"
                      subject="Re: Re: HR Coffee Policy"
                      body="Please disregard my last email. My cat walked on my keyboard."
                      bodyColor="#0F172A"
                      typewriterProgress={interpolate(
                        timeSec,
                        [27.45, 33.8],
                        [0, 1],
                        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                      )}
                      stampText={timeSec >= 34.56 ? 'SENT!' : undefined}
                      stampFrame={secondsToFrames(34.56, fps)}
                      compact
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* Shot 3C (35.55 - 42.30s): Maya behind Cubicle shaking phone */}
          {timeSec >= 35.55 && (
            <>
              <CubiclePeekStage>
                <CharacterBridge
                  character={cast.maya!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={540}
                  y={1145}
                  scale={2.05}
                  view="front"
                  pose="shake_phone"
                  mood="angry"
                  leftHandPropOverride="smartphone"
                />
              </CubiclePeekStage>
              {timeSec >= 40.54 && (
                <ReplyAllStormOverlay startFrame={secondsToFrames(40.54, fps)} />
              )}
            </>
          )}
        </>
      )}

      {/* ================= SCENE 4: VICTORIA'S ADVICE & RICHARD'S PLOT TWIST (42.30 - 61.10s) ================= */}
      {inTwist && (
        <>
          {timeSec < 57.6 ? (
            <OfficeDeskStage
              cameraFraming="wide"
              chairX={365}
              deskMood="calm"
              steamCoffee
              stageOffsetY={75}
              sideCharacter={
                <CharacterBridge
                  character={cast.victoria!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={victoriaX}
                  y={1085}
                  scale={2.05}
                  view="three_quarter_left"
                  pose={
                    timeSec >= 43.39 && timeSec < 48.74
                      ? 'point_forward'
                      : 'hands_on_hips'
                  }
                  mood={
                    timeSec >= 56.27
                      ? 'smug'
                      : timeSec >= 48.74 && timeSec < 50.42
                        ? 'surprised'
                        : 'cold_pro'
                  }
                  eyeGaze="center"
                  locomotion={isVictoriaWalking ? 'walk' : undefined}
                  locomotionBlend={victoriaWalkBlend}
                  locomotionDistanceTraveled={victoriaDist}
                />
              }
            >
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={365}
                y={1160}
                scale={1.98}
                view="front"
                pose="sit_chair"
                mood={timeSec >= 56.27 ? 'happy' : 'panicked'}
              />
            </OfficeDeskStage>
          ) : (
            /* Shot 4C (57.60 - 61.10s): Victory Desk + Sunglasses Brad */
            <OfficeDeskStage deskMood="victory" steamCoffee stageOffsetY={75}>
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1178}
                scale={2.22}
                view="front"
                pose="thumbs_up"
                mood="smug"
                glassesOverride="sunglasses"
              />
            </OfficeDeskStage>
          )}

          {/* Shot 4B (50.10 - 57.60s): Subtle dim + BossEmailCard with live Richard lip-sync */}
          {timeSec >= 50.1 && timeSec < 57.6 && (
            <>
              <AbsoluteFill
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.22)',
                  pointerEvents: 'none',
                }}
              />
              <BossEmailCard
                richard={cast.richard!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                enterFrame={secondsToFrames(50.1, fps)}
              />
            </>
          )}
        </>
      )}

      {/* ================= SCENE 5: RAPID RECAP & HOLD (61.10 - 68.467s) ================= */}
      {inRecap && (
        <>
          <OfficeDeskStage
            cameraFraming="wide"
            chairX={365}
            deskMood="calm"
            steamCoffee
            stageOffsetY={75}
            sideCharacter={
              <CharacterBridge
                character={cast.victoria!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={815}
                y={1075}
                scale={2.04}
                view="front"
                pose="hands_on_hips"
                mood="smug"
              />
            }
          >
            <CharacterBridge
              character={cast.brad!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={365}
              y={1160}
              scale={1.98}
              view="front"
              pose="thumbs_up"
              mood="smug"
              glassesOverride="sunglasses"
            />
          </OfficeDeskStage>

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
              cards={EP03_FLASHCARDS}
              startFrame={secondsToFrames(61.1, fps)}
              staggerSec={0.35}
            />
          </div>
        </>
      )}

      {/* Upper Tier VocabPopCard (strictly top: 6% - 16%) */}
      {activeVocab && (
        <div
          style={{
            position: 'absolute',
            top: -52,
            left: 0,
            right: 0,
            pointerEvents: 'none',
          }}
        >
          <VocabPopCard
            key={activeVocab.id}
            phraseEn={activeVocab.phraseEn}
            meaningVn={activeVocab.meaningVn}
            subNote={activeVocab.subNote}
            enterFrame={secondsToFrames(activeVocab.startSec, fps)}
          />
        </div>
      )}

      {/* Bilingual Subtitles (hidden after 65.85s hold; zero EpisodeBadge, zero Follow CTA) */}
      <BilingualSubtitle
        beat={timeSec <= 65.85 ? activeBeat : null}
        speakerName={activeSpeakerName}
      />
    </AbsoluteFill>
  );
};
