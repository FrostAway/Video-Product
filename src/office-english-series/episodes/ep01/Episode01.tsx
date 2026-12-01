import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BilingualSubtitle,
  CharacterBridge,
} from '../../components';
import {
  CorporateStudioStage,
  CubiclePeekStage,
  OfficeDeskStage,
  WarRoomHookStage,
} from '../../components/stages';
import {
  CorporateTranslator,
  EmailComposer,
  FlashcardRecap,
  MoodMeter,
  NuclearToSendMorph,
  SlackPopup,
} from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import {
  EP01_DATA,
  EP01_FLASHCARDS,
  EP01_TRANSLATOR_RULES,
} from './scriptData';

const FireEyesOverlay: React.FC<{ x: number; y: number; scale: number }> = ({
  x,
  y,
  scale,
}) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame * 0.9) * 0.14;
  // Character headCenter is ~200px above pelvis (0,0) in unscaled kit coordinates
  const eyeOffsetX = 22 * scale;
  const eyeOffsetY = -200 * scale;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {[-1, 1].map((side) => {
        const cx = x + side * eyeOffsetX;
        const cy = y + eyeOffsetY;
        return (
          <g key={side} transform={`translate(${cx}, ${cy}) scale(${flicker})`}>
            <path
              d="M0,-34 C14,-22 18,-4 8,10 C2,18 -10,16 -12,4 C-14,-8 -8,-22 0,-34 Z"
              fill="#F97316"
              stroke="#DC2626"
              strokeWidth={3}
              opacity={0.92}
            />
            <path
              d="M0,-20 C7,-12 9,-2 4,5 C1,9 -5,8 -6,2 C-7,-4 -4,-12 0,-20 Z"
              fill="#FEF08A"
            />
          </g>
        );
      })}
    </svg>
  );
};

const FloatingSoulOverlay: React.FC<{
  startFrame: number;
  x: number;
  y: number;
}> = ({ startFrame, x, y }) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);
  const floatY = y - elapsed * 4.2;
  const swayX = x + Math.sin(elapsed * 0.14) * 18;
  const opacity = interpolate(elapsed, [0, 12, 90, 120], [0, 0.78, 0.7, 0], {
    extrapolateRight: 'clamp',
  });

  if (opacity <= 0.01) return null;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}
    >
      <g transform={`translate(${swayX}, ${floatY})`}>
        <path
          d="M0,-70 C36,-70 54,-38 50,0 C46,34 30,56 18,74 C8,56 -8,56 -18,74 C-30,56 -46,34 -50,0 C-54,-38 -36,-70 0,-70 Z"
          fill="rgba(255, 255, 255, 0.92)"
          stroke="#64748B"
          strokeWidth={4}
        />
        <circle cx={-16} cy={-20} r={6} fill="#334155" />
        <circle cx={16} cy={-20} r={6} fill="#334155" />
        <ellipse cx={0} cy={2} rx={9} ry={12} fill="#334155" />
      </g>
    </svg>
  );
};

export const Episode01: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats, sfxCues } = EP01_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const activeSpeakerName =
    activeBeat && activeBeat.speakerId !== 'narrator'
      ? cast[activeBeat.speakerId]?.displayName
      : undefined;

  // Scene flags
  const inHook = timeSec < 6.55;
  const inTrigger = timeSec >= 6.55 && timeSec < 24.35;
  const inIntervention = timeSec >= 24.35 && timeSec < 33.4;
  const inLesson = timeSec >= 33.4 && timeSec < 59.3;
  const inClimax = timeSec >= 59.3 && timeSec < 75.2;
  const inRecap = timeSec >= 75.2;

  const inCubicleBrad =
    (timeSec >= 7.86 && timeSec < 13.84) ||
    (timeSec >= 62.7 && timeSec < 69.8);

  // Hook wipe transition (5.95s -> 6.55s)
  const hookWipe = interpolate(timeSec, [5.95, 6.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Climax SEND slam camera shake (59.90s)
  const slamAge = Math.max(0, timeSec - 59.9);
  const isSlamming = timeSec >= 59.9 && timeSec < 60.6;
  const slamShakeX = isSlamming
    ? Math.sin(frame * 2.8) * 18 * Math.max(0, 1 - slamAge / 0.7)
    : 0;
  const slamShakeY = isSlamming
    ? Math.cos(frame * 3.3) * 14 * Math.max(0, 1 - slamAge / 0.7)
    : 0;

  // MoodMeter percentage in Trigger
  const moodPercent =
    timeSec < 13.84
      ? 100
      : interpolate(timeSec, [13.84, 14.24], [100, 12], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  // Victoria slide-in for Intervention (24.35s)
  const victoriaSlide = spring({
    frame: Math.max(0, frame - secondsToFrames(24.35, fps)),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  // Active Translator rule in Lesson (33.40s -> 55.80s)
  const activeRule = EP01_TRANSLATOR_RULES.find(
    (r) => timeSec >= r.startSec && timeSec < r.endSec
  );

  // Leo sunglasses drop in Climax (60.10s -> 62.70s)
  const leoHasSunglasses = timeSec >= 60.1 && timeSec < 62.7;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F172A',
        transform: `translate(${slamShakeX}px, ${slamShakeY}px)`,
      }}
    >
      {/* Master Voiceover (safe-gated by useAudio) */}
      {masterAudio.useAudio && masterAudio.src && (
        <Audio
          src={staticFile(masterAudio.src)}
          volume={masterAudio.volume ?? 1}
        />
      )}

      {/* SFX Timeline */}
      {sfxCues.map((cue) => {
        const startFrame = secondsToFrames(cue.startSec, fps);
        const durationInFrames =
          cue.id === 'sfx-victory-fanfare'
            ? Math.max(1, secondsToFrames(62.7 - cue.startSec, fps))
            : undefined;
        return (
          <Sequence
            key={cue.id}
            from={startFrame}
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

      {/* ================= SCENE 1: THE HOOK (0.0 - 6.55s) ================= */}
      {inHook && (
        <WarRoomHookStage
          consoleProps={
            <NuclearToSendMorph
              morphStartFrame={secondsToFrames(5.25, fps)}
              nuclearLabel="NUKE REPLY"
              sendLabel="SEND"
            />
          }
        >
          <CharacterBridge
            character={cast.leo!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={540}
            y={1210}
            scale={2.6}
            view="front"
            pose={timeSec < 5.25 ? 'surprised_jump' : 'idle'}
            mood={timeSec < 5.25 ? 'panicked' : 'smug'}
          />

          {hookWipe > 0 && (
            <AbsoluteFill
              style={{
                backgroundColor: '#F1F5F9',
                opacity: hookWipe,
              }}
            />
          )}
        </WarRoomHookStage>
      )}

      {/* ================= SCENE 2: THE TRIGGER (6.55 - 24.35s) ================= */}
      {inTrigger && (
        <>
          {/* 6.55 - 7.86s: Peaceful Leo seated at workstation */}
          {timeSec < 7.86 && (
            <OfficeDeskStage
              deskMood="calm"
              steamCoffee
              foregroundArms={
                <CharacterBridge
                  character={cast.leo!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={515}
                  y={1150}
                  scale={2.25}
                  view="three_quarter_right"
                  pose="sit_chair"
                  mood="neutral"
                  renderLayer="near_arm_front"
                />
              }
              foregroundFarArm={
                <CharacterBridge
                  character={cast.leo!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={515}
                  y={1150}
                  scale={2.25}
                  view="three_quarter_right"
                  pose="sit_chair"
                  mood="neutral"
                  renderLayer="far_arm_front"
                />
              }
            >
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={515}
                y={1150}
                scale={2.25}
                view="three_quarter_right"
                pose="sit_chair"
                mood="neutral"
                renderLayer="behind_desk"
                eyeGaze="right"
              />
            </OfficeDeskStage>
          )}

          {/* 7.86 - 13.84s: Cut to Brad popping up behind cubicle wall */}
          {timeSec >= 7.86 && timeSec < 13.84 && (
            <CubiclePeekStage
              popupSlot={
                <SlackPopup
                  sender="Brad"
                  meta="Slack • #q3-budget"
                  message="Hey Leo! Quick question! Can you send me the Q3 budget? ASAP!"
                  enterFrame={secondsToFrames(7.86, fps)}
                />
              }
            >
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1145}
                scale={2.15}
                view="front"
                pose="wave_right"
                mood="happy"
              />
            </CubiclePeekStage>
          )}

          {/* 13.84 - 24.35s: Cut back to Leo's angry workstation */}
          {timeSec >= 13.84 && (
            <OfficeDeskStage
              deskMood="angry"
              steamCoffee
              foregroundArms={
                <CharacterBridge
                  character={cast.leo!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={540}
                  y={1178}
                  scale={timeSec >= 15.52 && timeSec < 21.76 ? 2.35 : 2.22}
                  view="front"
                  pose="sit_typing"
                  mood="angry"
                  renderLayer="near_arm_front"
                />
              }
              foregroundFarArm={
                <CharacterBridge
                  character={cast.leo!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={540}
                  y={1178}
                  scale={timeSec >= 15.52 && timeSec < 21.76 ? 2.35 : 2.22}
                  view="front"
                  pose="sit_typing"
                  mood="angry"
                  renderLayer="far_arm_front"
                />
              }
            >
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1178}
                scale={timeSec >= 15.52 && timeSec < 21.76 ? 2.35 : 2.22}
                view="front"
                pose="sit_typing"
                mood="angry"
                renderLayer="behind_desk"
                eyeGaze="right"
              />
              {timeSec >= 15.52 && timeSec < 21.76 && (
                <FireEyesOverlay x={540} y={1178} scale={2.35} />
              )}
            </OfficeDeskStage>
          )}

          {/* MoodMeter HUD — HIDDEN whenever CubiclePeekStage (Brad) is on screen */}
          {!inCubicleBrad && (
            <div
              style={{
                position: 'absolute',
                top: 96,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <MoodMeter
                percent={moodPercent}
                mode="peace"
                shakeStartFrame={secondsToFrames(13.84, fps)}
              />
            </div>
          )}

          {/* 13.84 - 15.52s: Stamped old email cards */}
          {timeSec >= 13.84 && timeSec < 15.52 && (
            <div
              style={{
                position: 'absolute',
                top: 250,
                left: 0,
                right: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
                pointerEvents: 'none',
              }}
            >
              <EmailComposer
                to="Brad <brad@company.com>"
                subject="Q3 Budget Deck"
                body="Hi Brad, attached is the Q3 budget file."
                stampText="SENT MONDAY"
                stampFrame={secondsToFrames(14.0, fps)}
              />
              <EmailComposer
                to="Brad <brad@company.com>"
                subject="Re: Q3 Budget Deck"
                body="Bumping this up — Q3 budget attached again!"
                stampText="SENT WEDNESDAY"
                stampFrame={secondsToFrames(14.4, fps)}
              />
            </div>
          )}

          {/* 21.76 - 24.35s: Furious red typewriter EmailComposer */}
          {timeSec >= 21.76 && (
            <div
              style={{
                position: 'absolute',
                top: 265,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <EmailComposer
                to="Brad <brad@company.com>"
                subject="Re: Re: Q3 Budget"
                body="Brad, do your eyes actually work?"
                bodyColor="#DC2626"
                typewriterProgress={interpolate(
                  timeSec,
                  [21.76, 23.9],
                  [0, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                )}
              />
            </div>
          )}
        </>
      )}

      {/* ================= SCENE 3: THE INTERVENTION (24.35 - 33.40s) ================= */}
      {inIntervention && (
        <>
          <OfficeDeskStage
            cameraFraming="wide"
            chairX={365}
            deskMood="calm"
            steamCoffee
            foregroundArms={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={365}
                y={1160}
                scale={1.98}
                view="front"
                pose="sit_typing"
                mood="surprised"
                renderLayer="near_arm_front"
                freezePose={true}
              />
            }
            foregroundFarArm={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={365}
                y={1160}
                scale={1.98}
                view="front"
                pose="sit_typing"
                mood="surprised"
                renderLayer="far_arm_front"
                freezePose={true}
              />
            }
            sideCharacter={
              <CharacterBridge
                character={cast.victoria!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={interpolate(victoriaSlide, [0, 1], [1220, 855])}
                y={
                  1080 -
                  (timeSec < 25.21
                    ? Math.abs(Math.sin(frame * 0.55)) *
                      10 *
                      (1 - victoriaSlide)
                    : 0)
                }
                scale={1.98}
                view="three_quarter_left"
                pose={timeSec < 25.21 ? 'idle' : 'point_forward'}
                mood="suspicious"
                rightHandPropOverride="water_cup"
              />
            }
          >
            {/* Seated Leo in Front view behind desk looking right toward monitor */}
            <CharacterBridge
              character={cast.leo!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={365}
              y={1160}
              scale={1.98}
              view="front"
              pose="sit_typing"
              mood="surprised"
              renderLayer="behind_desk"
              eyeGaze="right"
              freezePose={true}
            />
          </OfficeDeskStage>

          {/* Layer 6: Compact upper-safe EmailComposer (~3.2% top, 0.9x scale) cleanly above heads */}
          <div
            style={{
              position: 'absolute',
              top: 62,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              transform: 'scale(0.9)',
              transformOrigin: 'top center',
              pointerEvents: 'none',
            }}
          >
            <EmailComposer
              to="Brad <brad@company.com>"
              subject="Re: Re: Q3 Budget"
              body="Brad, do your eyes actually work?"
              bodyColor="#DC2626"
              typewriterProgress={1}
              stampText="FROZEN!"
              stampFrame={secondsToFrames(24.35, fps)}
              compact
            />
          </div>
        </>
      )}

      {/* ================= SCENE 4: LESSON IN ACTION (33.40 - 59.30s) ================= */}
      {inLesson &&
        (timeSec < 55.8 ? (
          <CorporateStudioStage>
            {activeRule && (
              <div
                style={{
                  position: 'absolute',
                  top: 130,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <CorporateTranslator
                  key={activeRule.id}
                  rawPhrase={activeRule.rawPhrase}
                  corporatePhrase={activeRule.corporatePhrase}
                  meaningVn={activeRule.meaningVn}
                  realMeaningVn={activeRule.realMeaningVn}
                  enterFrame={secondsToFrames(activeRule.startSec, fps)}
                />
              </div>
            )}
            <CharacterBridge
              character={cast.victoria!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={775}
              y={1320}
              scale={1.92}
              view="three_quarter_left"
              pose="hands_on_hips"
              mood={activeBeat?.mood ?? 'smug'}
            />
          </CorporateStudioStage>
        ) : (
          <OfficeDeskStage
            deskMood="calm"
            steamCoffee
            foregroundArms={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1178}
                scale={2.25}
                view="front"
                pose="thumbs_up"
                mood="smug"
                renderLayer="near_arm_front"
              />
            }
            foregroundFarArm={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1178}
                scale={2.25}
                view="front"
                pose="thumbs_up"
                mood="smug"
                renderLayer="far_arm_front"
              />
            }
          >
            <CharacterBridge
              character={cast.leo!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={540}
              y={1178}
              scale={2.25}
              view="front"
              pose="thumbs_up"
              mood="smug"
              renderLayer="behind_desk"
            />
          </OfficeDeskStage>
        ))}

      {/* ================= SCENE 5: CLIMAX & PLOT TWIST (59.30 - 75.20s) ================= */}
      {inClimax && (
        <>
          {/* 59.30 - 62.70s: Victory Desk + Sunglasses Drop */}
          {timeSec < 62.7 && (
            <OfficeDeskStage
              deskMood={timeSec >= 60.1 ? 'victory' : 'calm'}
              steamCoffee
            >
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1178}
                scale={2.22}
                view="front"
                pose="hands_clasped"
                mood="smug"
                glassesOverride={leoHasSunglasses ? 'sunglasses' : undefined}
              />

              <div
                style={{
                  position: 'absolute',
                  top: 96,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                }}
              >
                <MoodMeter
                  percent={100}
                  mode={timeSec >= 60.1 ? 'victory' : 'peace'}
                />
              </div>

              {timeSec >= 59.9 && timeSec < 60.8 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 500,
                    left: '50%',
                    width: interpolate(timeSec, [59.9, 60.8], [160, 1100]),
                    height: interpolate(timeSec, [59.9, 60.8], [160, 1100]),
                    borderRadius: 999,
                    border: '14px solid #38BDF8',
                    transform: 'translate(-50%, -50%)',
                    opacity: interpolate(timeSec, [59.9, 60.8], [0.95, 0]),
                    pointerEvents: 'none',
                  }}
                />
              )}

              <div
                style={{
                  position: 'absolute',
                  top: 265,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                }}
              >
                <EmailComposer
                  to="Brad <brad@company.com>"
                  subject="Re: Q3 Budget"
                  body="Per my last email, as previously mentioned — just a kind reminder to check the thread below."
                  bodyColor="#0F172A"
                  stampText={timeSec >= 59.9 ? 'SENT!' : undefined}
                  stampFrame={secondsToFrames(59.9, fps)}
                />
              </div>
            </OfficeDeskStage>
          )}

          {/* 62.70 - 69.80s: HARD CUT to Brad behind Cubicle (no MoodMeter) */}
          {timeSec >= 62.7 && timeSec < 69.8 && (
            <CubiclePeekStage
              popupSlot={
                <SlackPopup
                  sender="Brad"
                  meta="Slack • just now"
                  message="Thanks bro! You’re a lifesaver! Oh, by the way... you forgot to attach the file."
                  enterFrame={secondsToFrames(62.7, fps)}
                />
              }
            >
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1145}
                scale={2.15}
                view="front"
                pose="idle"
                mood="laugh"
              />
            </CubiclePeekStage>
          )}

          {/* 69.80 - 75.20s: HARD CUT to Grayscale Slumped Leo + Soul */}
          {timeSec >= 69.8 && (
            <OfficeDeskStage deskMood="grayscale" knockedCoffee>
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1185}
                scale={2.25}
                view="front"
                pose="slump_desk"
                mood="sad"
              />
              <FloatingSoulOverlay
                startFrame={secondsToFrames(69.8, fps)}
                x={540}
                y={840}
              />
              {timeSec >= 72.1 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 340,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      padding: '22px 42px',
                      borderRadius: 999,
                      backgroundColor: '#18181B',
                      border: '4px solid #FFFFFF',
                      boxShadow: '0 14px 0 #000000',
                      fontFamily: 'Inter, system-ui, sans-serif',
                      fontSize: 42,
                      fontWeight: 900,
                      color: '#FFFFFF',
                    }}
                  >
                    My bad = Lỗi của tôi
                  </div>
                </div>
              )}
            </OfficeDeskStage>
          )}
        </>
      )}

      {/* ================= SCENE 6: RAPID RECAP & HOLD (75.20 - 85.473s) ================= */}
      {inRecap && (
        <>
          <OfficeDeskStage
            cameraFraming="wide"
            chairX={335}
            deskMood={timeSec < 77.79 ? 'grayscale' : 'calm'}
            knockedCoffee
            sideCharacter={
              timeSec >= 77.79 ? (
                <CharacterBridge
                  character={cast.victoria!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={805}
                  y={1135}
                  scale={2.02}
                  view="three_quarter_left"
                  pose="hands_on_hips"
                  mood="smug"
                />
              ) : undefined
            }
          >
            {/* Slumped Leo clearly visible seated at left of desk next to knocked mug */}
            <div style={{ opacity: 0.78, filter: 'grayscale(100%)' }}>
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={335}
                y={1185}
                scale={2.05}
                view="front"
                pose="slump_desk"
                mood="sad"
              />
            </div>
          </OfficeDeskStage>

          {/* Compact 4-card FlashcardRecap in upper zone cleanly above Victoria's head */}
          <div
            style={{
              position: 'absolute',
              top: 72,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <FlashcardRecap
              cards={EP01_FLASHCARDS}
              startFrame={secondsToFrames(75.4, fps)}
              staggerSec={0.4}
            />
          </div>
        </>
      )}

      {/* Bilingual Kinetic Subtitles (clean header — no EpisodeBadge) */}
      <BilingualSubtitle beat={activeBeat} speakerName={activeSpeakerName} />
    </AbsoluteFill>
  );
};
