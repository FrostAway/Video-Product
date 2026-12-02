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
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import {
  DEFAULT_CHARACTER,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';
import { BilingualSubtitle, CharacterBridge } from '../../components';
import { MeetingRoomStage } from '../../components/stages';
import {
  FlashcardRecap,
  VocabPopCard,
  type FlashcardItem,
} from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import { BallpointPenProp } from './components/BallpointPenProp';
import { DinnerNotebookInsert } from './components/DinnerNotebookInsert';
import { MeetingTimerBanner } from './components/MeetingTimerBanner';
import { TimeSkipCard } from './components/TimeSkipCard';
import { WhiteboardMarkerProp } from './components/WhiteboardMarkerProp';
import { EP06_DATA, EP06_VOCAB_CARDS } from './scriptData';

const STROKE = '#1E293B';

function buildBaseForSolve(
  scale: number,
  view: CharacterView,
  poseName: Parameters<typeof resolvePoseForView>[0],
  emotion: EmotionType = 'neutral'
): { appearance: CharacterAppearance; performance: CharacterPerformance } {
  const appearance: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: `ep06-solve-${scale}`,
  };
  const { turnX } = resolveViewParameters(view);
  const resolved = resolvePoseForView(poseName, turnX, appearance.proportions);
  const performance: CharacterPerformance = {
    view,
    emotion,
    bodyLean: resolved.bodyLean,
    squashY: resolved.squashY,
    headTilt: resolved.headTilt,
    leftArmTarget: resolved.leftArmTarget,
    rightArmTarget: resolved.rightArmTarget,
    leftLegTarget: resolved.leftLegTarget,
    rightLegTarget: resolved.rightLegTarget,
    leftHand: resolved.leftHand,
    rightHand: resolved.rightHand,
  };
  return { appearance, performance };
}

/** Translucent white 2D soul SVG floating upward from Leo's head in Scene 4B/5. */
const FloatingSoulVfx: React.FC<{ startSec: number; offsetY?: number }> = ({
  startSec,
  offsetY = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame / fps - startSec);
  const rise = Math.min(260, elapsed * 42);
  const swayX = Math.sin(elapsed * 3.2) * 14;
  const opacity = Math.min(0.65, elapsed * 1.4);

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        transform: offsetY ? `translateY(${offsetY}px)` : undefined,
      }}
    >
      <g
        transform={`translate(${216 + swayX}, ${1090 - rise})`}
        opacity={opacity}
      >
        <path
          d="M 0 -58 C -30 -58, -42 -28, -36 12 C -32 38, -18 58, -8 72 C -2 62, 6 62, 12 72 C 24 54, 34 34, 38 10 C 42 -28, 30 -58, 0 -58 Z"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Gentle sleepy X / dot eyes */}
        <circle cx={-12} cy={-20} r={4} fill="#64748B" />
        <circle cx={12} cy={-20} r={4} fill="#64748B" />
        <ellipse cx={0} cy={-4} rx={6} ry={7} fill="#64748B" />
      </g>
    </svg>
  );
};

interface SfxEvent {
  id: string;
  type: Parameters<typeof getSfxStaticPath>[0];
  startSec: number;
  volume?: number;
}

const EP06_SFX_EVENTS: readonly SfxEvent[] = [
  // Scene 1: Rapid clock ticking + rewind
  { id: 's1-tick-1', type: 'clock_fast_tick', startSec: 0.15, volume: 0.45 },
  { id: 's1-tick-2', type: 'clock_fast_tick', startSec: 1.45, volume: 0.45 },
  { id: 's1-tick-3', type: 'clock_fast_tick', startSec: 2.75, volume: 0.45 },
  { id: 's1-tick-4', type: 'clock_fast_tick', startSec: 4.05, volume: 0.45 },
  { id: 's1-rewind', type: 'rewind_whoosh', startSec: 5.88, volume: 0.78 },

  // Scene 2A: VocabPopCards + TimeSkipCard
  { id: 's2a-pop-1', type: 'pop_ding', startSec: 8.75, volume: 0.72 },
  { id: 's2a-pop-2', type: 'pop_ding', startSec: 11.15, volume: 0.72 },
  { id: 's2a-timeskip-tick', type: 'clock_fast_tick', startSec: 12.72, volume: 0.65 },
  { id: 's2a-timeskip-whoosh', type: 'whoosh_transition', startSec: 13.35, volume: 0.65 },

  // Scene 2B: Pen scribble + DinnerNotebookInsert
  { id: 's2b-scribble-1', type: 'pen_scribble', startSec: 14.3, volume: 0.36 },
  { id: 's2b-scribble-2', type: 'pen_scribble', startSec: 16.5, volume: 0.36 },
  { id: 's2b-dinner-sparkle', type: 'sparkle_ding', startSec: 22.86, volume: 0.72 },

  // Scene 3A-3D
  { id: 's3a-pop-3', type: 'pop_ding', startSec: 27.25, volume: 0.72 },
  { id: 's3b-pop-4', type: 'pop_ding', startSec: 33.3, volume: 0.72 },
  { id: 's3c-boom', type: 'boom_impact', startSec: 36.75, volume: 0.45 },
  { id: 's3d-laptop-slam', type: 'laptop_slam_close', startSec: 46.42, volume: 0.85 },

  // Scene 4A-4B
  { id: 's4a-scratch', type: 'record_scratch', startSec: 47.0, volume: 0.78 },
  { id: 's4a-crickets', type: 'crickets_short', startSec: 51.05, volume: 0.65 },
  { id: 's4b-thud', type: 'desk_thud', startSec: 57.46, volume: 0.9 },
  { id: 's4b-boom', type: 'boom_impact', startSec: 57.48, volume: 0.42 },

  // Scene 5: Smooth glide + 4 Flashcard flips
  { id: 's5-whoosh', type: 'whoosh_transition', startSec: 58.33, volume: 0.62 },
  { id: 's5-flip-1', type: 'card_flip', startSec: 58.65, volume: 0.7 },
  { id: 's5-flip-2', type: 'card_flip', startSec: 59.0, volume: 0.7 },
  { id: 's5-flip-3', type: 'card_flip', startSec: 59.35, volume: 0.7 },
  { id: 's5-flip-4', type: 'card_flip', startSec: 59.7, volume: 0.7 },
];

const RECAP_CARDS: readonly FlashcardItem[] = [
  { phraseEn: 'Touch base', meaningVn: 'Trao đổi nhanh / cập nhật tình hình' },
  {
    phraseEn: 'On the same page',
    meaningVn: 'Cùng chung quan điểm / thống nhất ý hiểu',
  },
  { phraseEn: 'Action items', meaningVn: 'Các đầu việc cần làm' },
  {
    phraseEn: 'Take this offline',
    meaningVn: 'Để bàn riêng sau (ngoài cuộc họp)',
  },
];

export const Episode06: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats } = EP06_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const speakerName = activeBeat
    ? cast[activeBeat.speakerId]?.displayName
    : undefined;

  // Fixed seated coordinates & relative scales (leo 1.00, maya 0.94, brad 1.00, richard 1.08)
  const TABLE_SEAT_Y = 1368;
  const LEO_X = 216;
  const MAYA_X = 540;
  const BRAD_X = 864;
  const LEO_SCALE = 1.92;
  const MAYA_SCALE = 1.92 * 0.94;
  const BRAD_SCALE = 1.92;
  const RICHARD_SCALE = 1.98 * 1.08;

  // ==================== SCENE ROUTING ====================
  const inScene1 = timeSec < 6.68;
  const inScene2A = timeSec >= 6.68 && timeSec < 12.72;
  const inTimeSkip = timeSec >= 12.72 && timeSec < 13.62;
  const inScene2BTable = timeSec >= 13.62 && timeSec < 22.84;
  const inDinnerInsert = timeSec >= 22.84 && timeSec < 23.74;
  const inScene3A = timeSec >= 23.74 && timeSec < 29.83;
  const inScene3B = timeSec >= 29.83 && timeSec < 36.12;
  const inScene3C = timeSec >= 36.12 && timeSec < 41.65;
  const inScene3DWhiteboard = timeSec >= 41.65 && timeSec < 46.4;
  const inScene3DPause = timeSec >= 46.4 && timeSec < 47.0;
  const inScene4A = timeSec >= 47.0 && timeSec < 51.87;
  const inScene4BWhiteboard = timeSec >= 51.87 && timeSec < 57.43;
  const inScene4BTable = timeSec >= 57.43 && timeSec < 58.33;
  const inScene5 = timeSec >= 58.33;

  const isTableScene =
    inScene1 ||
    inScene2BTable ||
    inScene3A ||
    inScene3C ||
    inScene3DPause ||
    inScene4A ||
    inScene4BTable ||
    inScene5;

  const isWhiteboardScene =
    inScene2A || inScene3B || inScene3DWhiteboard || inScene4BWhiteboard;

  // ==================== CLOCK MINUTES ====================
  const s1ClockMinutes =
    timeSec < 5.88
      ? interpolate(timeSec, [0, 5.88], [120, 240], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(timeSec, [5.88, 6.68], [240, 120], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });

  const clockMinutes = inScene1
    ? s1ClockMinutes
    : inScene2A
      ? 120
      : 240;

  // ==================== LAPTOP STATES ====================
  const laptopsClosed =
    inScene3DPause || inScene4A || inScene4BTable || inScene5;
  const leoLaptop = laptopsClosed ? 'closed' : 'open';
  const mayaLaptop = laptopsClosed ? 'closed' : 'open';

  // ==================== SCENE 5 GLIDE & SCENE 4B SHAKE ====================
  const stageOffsetY = inScene5
    ? interpolate(timeSec, [58.33, 58.83], [0, 265], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;

  // Subtle 4-frame camera shake when Leo's forehead hits the table at 57.46s
  const thudFrame = secondsToFrames(57.46, fps);
  const thudShakeY =
    frame >= thudFrame && frame < thudFrame + 4
      ? [10, -7, 5, -2][frame - thudFrame] ?? 0
      : 0;

  // Scene 1 static 1.18x medium close-up centered on Leo's left chair (216, 1200)
  const s1ZoomStyle: React.CSSProperties | undefined = inScene1
    ? {
        transform: 'scale(1.18)',
        transformOrigin: '216px 1200px',
      }
    : thudShakeY !== 0
      ? { transform: `translateY(${thudShakeY}px)` }
      : undefined;

  // ==================== IK ARM TARGETS (STRICTLY NO CROSSED ARMS) ====================
  // Maya scribbling on screen-left notebook (476, 1365) with character rightHand (screen-left)
  const mayaBase = buildBaseForSolve(MAYA_SCALE, 'front', 'sit_chair', 'smug');
  const scribbleOscX = Math.sin(frame * 0.35) * 6;
  const scribbleOscY = Math.cos(frame * 0.7) * 1.5;
  const mayaWriteArm = solveWorldArmTarget(
    mayaBase.appearance,
    mayaBase.performance,
    { x: MAYA_X, y: TABLE_SEAT_Y, scale: MAYA_SCALE },
    'right',
    { x: 476 + scribbleOscX, y: 1332 + scribbleOscY },
    -0.45
  );
  // Keep resting leftArm slightly lower than rightArmTarget.y so rigMath's
  // front-view backswing heuristic (`rightArmTarget.y > leftArmTarget.y + 3`)
  // never flips Maya's writing hand behind her torso.
  const mayaRestLeftArm = {
    ...mayaBase.performance.leftArmTarget,
    y: Math.max(mayaBase.performance.leftArmTarget.y, mayaWriteArm.y + 8),
  };

  // Scene 3A: Leo raises character right arm (screen-left) straight up
  const leoBase = buildBaseForSolve(LEO_SCALE, 'front', 'sit_chair', 'panicked');
  const leoRaiseArm = solveWorldArmTarget(
    leoBase.appearance,
    leoBase.performance,
    { x: LEO_X, y: TABLE_SEAT_Y, scale: LEO_SCALE },
    'right',
    { x: 126, y: 1090 },
    -0.5
  );

  // Scene 4A: Brad raises character left arm (screen-right) high
  const bradBase = buildBaseForSolve(BRAD_SCALE, 'front', 'sit_chair', 'happy');
  const bradRaiseArm = solveWorldArmTarget(
    bradBase.appearance,
    bradBase.performance,
    { x: BRAD_X, y: TABLE_SEAT_Y, scale: BRAD_SCALE },
    'left',
    { x: 955, y: 1085 },
    0.5
  );

  // Scene 2A / 3B / 3D: Richard points to the whiteboard with a low-elbow posture
  const richardBase = buildBaseForSolve(RICHARD_SCALE, 'front', 'idle', 'happy');
  const richardPointArm = solveWorldArmTarget(
    richardBase.appearance,
    richardBase.performance,
    { x: 540, y: 1145, scale: RICHARD_SCALE },
    'right',
    { x: 350, y: 825 },
    -0.6
  );
  // ==================== CHARACTER STATES IN TABLE SCENES ====================
  const leoView: CharacterView =
    inScene2BTable ||
    inScene3C ||
    (inScene4A && timeSec >= 50.97)
      ? 'three_quarter_right'
      : 'front';
  const leoPose =
    inScene4BTable || inScene5 ? 'slump_desk' : 'sit_chair';
  const leoMood: EmotionType = inScene1
    ? 'sad'
    : inScene2BTable
      ? 'awkward_sweat'
      : inScene3A
        ? 'panicked'
        : inScene3C
          ? 'angry'
          : inScene3DPause
            ? 'happy'
            : inScene4A
              ? timeSec >= 50.97
                ? 'angry'
                : 'happy'
              : 'sad';

  const leoArmOverride = inScene3A
    ? { rightArmTarget: leoRaiseArm, rightHand: 'palm_push' as const }
    : undefined;

  // Maya (50%)
  const mayaView: CharacterView =
    inScene4A && timeSec >= 50.97 ? 'three_quarter_right' : 'front';
  const mayaMood: EmotionType = inScene3A
    ? 'neutral'
    : inScene3DPause
      ? 'happy'
      : inScene4A
        ? timeSec >= 50.97
          ? 'angry'
          : 'happy'
        : inScene4BTable
          ? 'sad'
          : 'smug';
  const mayaWriting = inScene2BTable;
  const mayaArmOverride = mayaWriting
    ? {
        leftArmTarget: mayaRestLeftArm,
        rightArmTarget: mayaWriteArm,
        rightHand: 'hold' as const,
      }
    : undefined;
  const mayaHeadTilt =
    inScene2BTable || inScene3C ? Math.sin(frame * 0.25) * 4 : 0;

  // Brad (80%)
  const bradPose =
    inScene4BTable || inScene5 ? 'thumbs_up' : 'sit_chair';
  const bradArmOverride =
    inScene4A && timeSec < 50.97
      ? { leftArmTarget: bradRaiseArm, leftHand: 'palm_push' as const }
      : undefined;

  // ==================== RICHARD IN WHITEBOARD SCENES ====================
  const richardPointing =
    inScene2A ||
    (inScene3B && timeSec >= 30.13 && timeSec < 33.2) ||
    inScene3DWhiteboard;
  const richardPose = inScene4BWhiteboard ? 'thumbs_up' : 'idle';

  const richardMood: EmotionType = inScene2A
    ? 'happy'
    : inScene3B
      ? 'cold_pro'
      : inScene3DWhiteboard
        ? 'happy'
        : 'smug';

  // ==================== ACTIVE VOCAB POP CARD ====================
  const activeVocabCard =
    timeSec >= 8.75 && timeSec < 10.85
      ? { ...EP06_VOCAB_CARDS[0]!, enterFrame: secondsToFrames(8.75, fps) }
      : timeSec >= 11.15 && timeSec < 12.72
        ? { ...EP06_VOCAB_CARDS[1]!, enterFrame: secondsToFrames(11.15, fps) }
        : timeSec >= 27.25 && timeSec < 29.75
          ? { ...EP06_VOCAB_CARDS[2]!, enterFrame: secondsToFrames(27.25, fps) }
          : timeSec >= 33.3 && timeSec < 35.8
            ? { ...EP06_VOCAB_CARDS[3]!, enterFrame: secondsToFrames(33.3, fps) }
            : null;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
      {/* Master ElevenLabs Voiceover */}
      {masterAudio.useAudio && masterAudio.src && (
        <Audio
          src={staticFile(masterAudio.src)}
          volume={masterAudio.volume ?? 1}
        />
      )}

      {/* Programmatic SFX Cues */}
      {EP06_SFX_EVENTS.map((cue) => (
        <Sequence
          key={cue.id}
          from={secondsToFrames(cue.startSec, fps)}
          layout="none"
        >
          <Audio
            src={staticFile(getSfxStaticPath(cue.type))}
            volume={cue.volume ?? 0.7}
          />
        </Sequence>
      ))}

      {/* ================= TABLE SCENES (1, 2B, 3A, 3C, 3D-pause, 4A, 4B-table, 5) ================= */}
      {isTableScene && (
        <div style={{ position: 'absolute', inset: 0, ...s1ZoomStyle }}>
          <MeetingRoomStage
            roomAngle="table"
            clockMinutes={clockMinutes}
            stageOffsetY={stageOffsetY}
            leoLaptop={leoLaptop}
            mayaLaptop={mayaLaptop}
            foregroundArms={
              <>
                {/* Leo arms_front (20%) */}
                <CharacterBridge
                  character={cast.leo!}
                  activeBeat={activeBeat}
                  masterAudio={masterAudio}
                  x={LEO_X}
                  y={TABLE_SEAT_Y}
                  scale={LEO_SCALE}
                  view={leoView}
                  pose={leoPose}
                  mood={leoMood}
                  renderLayer="arms_front"
                  armOverride={leoArmOverride}
                />
                {/* Maya arms_front (50%) — hidden during Scene 1 close-up */}
                {!inScene1 && (
                  <CharacterBridge
                    character={cast.maya!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={MAYA_X}
                    y={TABLE_SEAT_Y}
                    scale={MAYA_SCALE}
                    view={mayaView}
                    pose="sit_chair"
                    mood={mayaMood}
                    headTiltOffset={mayaHeadTilt}
                    renderLayer="arms_front"
                    armOverride={mayaArmOverride}
                    customSlots={
                      mayaWriting
                        ? {
                            rightHand: (
                              <BallpointPenProp scale={1.15} rotation={-24} />
                            ),
                          }
                        : undefined
                    }
                  />
                )}
                {/* Brad arms_front (80%) — hidden during Scene 1 close-up */}
                {!inScene1 && (
                  <CharacterBridge
                    character={cast.brad!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={BRAD_X}
                    y={TABLE_SEAT_Y}
                    scale={BRAD_SCALE}
                    view="front"
                    pose={bradPose}
                    mood="happy"
                    renderLayer="arms_front"
                    armOverride={bradArmOverride}
                  />
                )}
              </>
            }
            vfxOverlay={
              inScene4BTable || inScene5 ? (
                <FloatingSoulVfx startSec={57.55} offsetY={stageOffsetY} />
              ) : undefined
            }
          >
            {/* Leo behind_desk (20%) */}
            <CharacterBridge
              character={cast.leo!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={LEO_X}
              y={TABLE_SEAT_Y}
              scale={LEO_SCALE}
              view={leoView}
              pose={leoPose}
              mood={leoMood}
              bodyLeanOffset={inScene2BTable ? 0.08 : 0}
              headTiltOffset={inScene2BTable ? 4 : 0}
              renderLayer="behind_desk"
              armOverride={leoArmOverride}
            />
            {/* Maya behind_desk (50%) */}
            {!inScene1 && (
              <CharacterBridge
                character={cast.maya!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={MAYA_X}
                y={TABLE_SEAT_Y}
                scale={MAYA_SCALE}
                view={mayaView}
                pose="sit_chair"
                mood={mayaMood}
                eyeGaze={inScene3A ? 'left' : 'center'}
                headTiltOffset={mayaHeadTilt}
                renderLayer="behind_desk"
                armOverride={mayaArmOverride}
              />
            )}
            {/* Brad behind_desk (80%) */}
            {!inScene1 && (
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={BRAD_X}
                y={TABLE_SEAT_Y}
                scale={BRAD_SCALE}
                view="front"
                pose={bradPose}
                mood="happy"
                renderLayer="behind_desk"
                armOverride={bradArmOverride}
              />
            )}
          </MeetingRoomStage>
        </div>
      )}

      {/* ================= WHITEBOARD SCENES (2A, 3B, 3D-VO_08, 4B-VO_10) ================= */}
      {isWhiteboardScene && (
        <MeetingRoomStage roomAngle="whiteboard" clockMinutes={clockMinutes}>
          <CharacterBridge
            character={cast.richard!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={540}
            y={1145}
            scale={RICHARD_SCALE}
            view="front"
            pose={richardPose}
            mood={richardMood}
            armOverride={
              richardPointing
                ? { rightArmTarget: richardPointArm, rightHand: 'hold' }
                : { rightHand: 'hold' }
            }
            customSlots={{
              rightHand: <WhiteboardMarkerProp scale={0.95} rotation={-18} />,
            }}
          />
        </MeetingRoomStage>
      )}

      {/* ================= FULL-SCREEN INSERTS & TRANSITIONS ================= */}
      {inTimeSkip && (
        <TimeSkipCard enterFrame={secondsToFrames(12.72, fps)} />
      )}

      {inDinnerInsert && (
        <DinnerNotebookInsert enterFrame={secondsToFrames(22.84, fps)} />
      )}

      {/* ================= TOP SAFE-ZONE UI ================= */}
      {inScene1 && (
        <MeetingTimerBanner
          enterFrame={0}
          countStartFrame={secondsToFrames(0.35, fps)}
          countDurationFrames={secondsToFrames(4.8, fps)}
        />
      )}

      {activeVocabCard && (
        <VocabPopCard
          phraseEn={activeVocabCard.phraseEn}
          meaningVn={activeVocabCard.meaningVn}
          enterFrame={activeVocabCard.enterFrame}
        />
      )}

      {inScene5 && (
        <div
          style={{
            position: 'absolute',
            top: '6%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <FlashcardRecap
            cards={RECAP_CARDS}
            startFrame={secondsToFrames(58.65, fps)}
            staggerSec={0.35}
          />
        </div>
      )}

      {/* ================= LOWER SAFE-ZONE BILINGUAL SUBTITLES ================= */}
      {/* Hidden cleanly during the final 2.5s Hold (after VO_11 ends at 63.32s) */}
      {!inTimeSkip && timeSec <= 63.32 && (
        <BilingualSubtitle beat={activeBeat} speakerName={speakerName} />
      )}
    </AbsoluteFill>
  );
};
