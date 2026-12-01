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
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { DEFAULT_CHARACTER, resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import type { CharacterAppearance, CharacterPerformance } from '@pinla/character-kit/types';
import { BilingualSubtitle, CharacterBridge } from '../../components';
import {
  CubiclePeekStage,
  OfficeDeskStage,
  OfficeHallwayStage,
  PantryStage,
} from '../../components/stages';
import {
  EnergyBatteryHUD,
  FlashcardRecap,
  RadarPulseOverlay,
  VocabPopCard,
} from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import { KaleBobaCloseupInsert } from './KaleBobaCloseupInsert';
import { KaleBobaCup } from './KaleBobaCup';
import {
  EP04_DATA,
  EP04_FLASHCARDS,
  EP04_VOCAB_CARDS,
} from './scriptData';

const STROKE = '#1E293B';

/**
 * Helper to build a minimal CharacterAppearance + base CharacterPerformance
 * for `solveWorldArmTarget` in Scene-layer Tier 2 interactions.
 */
function buildBaseForSolve(
  scale: number,
  view: CharacterPerformance['view'],
  poseName: Parameters<typeof resolvePoseForView>[0],
  emotion: CharacterPerformance['emotion'] = 'neutral'
): { appearance: CharacterAppearance; performance: CharacterPerformance } {
  const appearance: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: `solve-${scale}`,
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

/** Coral #FB7185 Smartphone Tier-2 Scene SVG prop for Maya in Scene 2. */
const CoralSmartphoneProp: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale}) rotate(-10)`}>
    <rect
      x={-16}
      y={-30}
      width={32}
      height={58}
      rx={7}
      fill="#FB7185"
      stroke={STROKE}
      strokeWidth={3.2}
    />
    <rect
      x={-12}
      y={-23}
      width={24}
      height={42}
      rx={4}
      fill="#F0FDF4"
      stroke={STROKE}
      strokeWidth={2}
    />
    <circle cx={0} cy={-4} r={7} fill="#22C55E" opacity={0.85} />
    <circle cx={0} cy={-4} r={3} fill="#FFFFFF" />
    <circle cx={0} cy={23} r={2.2} fill={STROKE} />
  </g>
);

/** Translucent 2D white soul floating above Leo's head during VO_11. */
const FloatingSoulOverlay: React.FC<{
  startFrame: number;
  x: number;
  y: number;
}> = ({ startFrame, x, y }) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);
  const floatY = y - elapsed * 3.8;
  const swayX = x + Math.sin(elapsed * 0.16) * 14;
  const opacity = interpolate(elapsed, [0, 10, 95, 130], [0, 0.65, 0.62, 0], {
    extrapolateLeft: 'clamp',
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
          d="M0,-64 C32,-64 48,-34 44,0 C40,30 26,50 16,66 C8,50 -8,50 -16,66 C-26,50 -40,30 -44,0 C-48,-34 -32,-64 0,-64 Z"
          fill="#F8FAFC"
          stroke="#64748B"
          strokeWidth={3.5}
        />
        <circle cx={-14} cy={-18} r={5.5} fill="#334155" />
        <circle cx={14} cy={-18} r={5.5} fill="#334155" />
        <ellipse cx={0} cy={2} rx={8} ry={11} fill="#334155" />
      </g>
    </svg>
  );
};

export const Episode04: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats, sfxCues } = EP04_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const activeSpeakerName =
    activeBeat && activeBeat.speakerId !== 'narrator'
      ? cast[activeBeat.speakerId]?.displayName
      : undefined;

  const activeVocab = EP04_VOCAB_CARDS.find(
    (v) => timeSec >= v.startSec && timeSec < v.endSec
  );

  // Exact timeline boundaries synced from ep04_timeline.json
  const inScene1 = timeSec < 9.05;
  const inScene2 = timeSec >= 9.05 && timeSec < 19.79;
  const inScene3 = timeSec >= 19.79 && timeSec < 39.56;
  const inScene4 = timeSec >= 39.56 && timeSec < 64.64;
  const inScene5 = timeSec >= 64.64;

  // Scene 1: Slow zoom + slack ping flash
  const scene1Zoom = interpolate(timeSec, [0, 9.05], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scene1Flash =
    timeSec >= 8.15 && timeSec < 8.6
      ? Math.sin(((timeSec - 8.15) / 0.45) * Math.PI) * 0.55
      : 0;

  // Scene 1 Leo forearm solve resting on desk (#E5C29F surface at y ≈ 1232)
  const s1Base = buildBaseForSolve(1.98, 'front', 'slump_desk', 'sad');
  const s1LeftArm = solveWorldArmTarget(
    s1Base.appearance,
    s1Base.performance,
    { x: 540, y: 1160, scale: 1.98 },
    'left',
    { x: 430, y: 1222 },
    0.55
  );
  const s1RightArm = solveWorldArmTarget(
    s1Base.appearance,
    s1Base.performance,
    { x: 540, y: 1160, scale: 1.98 },
    'right',
    { x: 650, y: 1222 },
    -0.55
  );

  // Scene 2 Maya blocking (y=1245 so shoulders sit cleanly above cubicle rail y=1090):
  // - rightArm (screen-LEFT, x < 540): raises coral smartphone beside head/shoulder
  // - leftArm  (screen-RIGHT, x > 540): rests on cubicle rim in VO_02, gestures outward right in VO_03
  const s2Base = buildBaseForSolve(2.05, 'front', 'idle', 'happy');
  const s2PhoneBounceY =
    timeSec >= 9.05 && timeSec < 14.35 ? Math.sin(frame * 0.45) * 9 : 0;
  const s2MayaRight = solveWorldArmTarget(
    s2Base.appearance,
    s2Base.performance,
    { x: 540, y: 1245, scale: 2.05 },
    'right',
    { x: 355, y: 845 + s2PhoneBounceY },
    -0.55
  );
  const s2LeftGestureT =
    timeSec >= 14.35
      ? interpolate(timeSec, [14.35, 14.6], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const s2MayaLeft = solveWorldArmTarget(
    s2Base.appearance,
    s2Base.performance,
    { x: 540, y: 1245, scale: 2.05 },
    'left',
    {
      x: interpolate(s2LeftGestureT, [0, 1], [695, 765]),
      y: interpolate(s2LeftGestureT, [0, 1], [1088, 925]),
    },
    0.45
  );

  // Scene 3A (19.79 -> 27.58s on OfficeDeskStage) & Scene 3B (27.58 -> 39.56s on OfficeHallwayStage)
  const inScene3A = timeSec >= 19.79 && timeSec < 27.58;
  const inScene3B = timeSec >= 27.58 && timeSec < 39.56;

  // Shot 3A burst exit during post-VO_05 pause (26.88 -> 27.58s)
  const isS3ASprintingOut = timeSec >= 26.88 && timeSec < 27.58;
  const s3aLeoX = isS3ASprintingOut
    ? interpolate(timeSec, [26.88, 27.58], [325, 1220], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 325;
  const s3aKevinX = isS3ASprintingOut
    ? interpolate(timeSec, [26.88, 27.58], [670, 1320], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 670;

  // Shot 3B Hallway: run-in from left (27.58 -> 28.18s), hold for VO_06-07, sprint past Victoria (38.06 -> 39.56s)
  const isS3BSprintingIn = timeSec >= 27.58 && timeSec < 28.18;
  const isSprintingOut = timeSec >= 38.06 && timeSec < 39.56;
  const s3bRunBlend = isS3BSprintingIn
    ? interpolate(timeSec, [28.05, 28.18], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isSprintingOut
      ? 1
      : 0;
  const s3bLeoX = isS3BSprintingIn
    ? interpolate(timeSec, [27.58, 28.18], [-140, 260], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isSprintingOut
      ? interpolate(timeSec, [38.06, 39.08], [260, 1240], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 260;
  const s3bKevinX = isS3BSprintingIn
    ? interpolate(timeSec, [27.58, 28.18], [-260, 486], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isSprintingOut
      ? interpolate(timeSec, [38.06, 39.15], [486, 1340], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 486;
  const s3bKevinBounceY =
    timeSec >= 34.27 && timeSec < 38.06
      ? -Math.abs(Math.sin(frame * 0.52)) * 10
      : 0;

  // Scene 3 Leo palm_push on desk (y = 1235 in wide stage space)
  const s3LeoBase = buildBaseForSolve(1.9, 'front', 'idle', 'surprised');
  const s3LeoLeft = solveWorldArmTarget(
    s3LeoBase.appearance,
    s3LeoBase.performance,
    { x: 375, y: 1185, scale: 1.9 },
    'left',
    { x: 300, y: 1225 },
    0.4
  );

  // Scene 4: Pantry sprint-in (39.56 -> 40.35), Parent-Switching (46.13 -> 47.43),
  // VO_10 Chunk 2 Closeup Insert (50.45 -> 53.23), Richard sip (58.81 -> 62.94)
  const isPantrySprintIn = timeSec >= 39.56 && timeSec < 40.35;
  const s4LeoX = isPantrySprintIn
    ? interpolate(timeSec, [39.56, 40.35], [-140, 410], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 410;
  const s4KevinX = isPantrySprintIn
    ? interpolate(timeSec, [39.56, 40.42], [-260, 615], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 615;
  const s4SprintBlend = isPantrySprintIn
    ? interpolate(timeSec, [40.22, 40.35], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Parent-Switching for Leo & Kevin: Counter (<= 46.50s) -> rightPalm (> 46.50s)
  const boysHaveCupsInHand = timeSec >= 46.5;
  const boysReaching = timeSec >= 46.13 && timeSec < 46.5;
  const boysFrozenGreen = timeSec >= 46.9 && timeSec < 62.94;
  const boysSadCrash = timeSec >= 62.94;

  const s4CupGrabT =
    timeSec >= 46.13 && timeSec < 46.5
      ? interpolate(timeSec, [46.13, 46.5], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : timeSec >= 46.5 && timeSec < 46.9
        ? interpolate(timeSec, [46.5, 46.9], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;

  // Leo & Kevin solved arm targets for reach (counter y=1268) -> sip (mouth y≈1015)
  const s4LeoBase = buildBaseForSolve(1.76, 'three_quarter_right', 'idle', 'neutral');
  const s4LeoArmTarget = boysReaching
    ? solveWorldArmTarget(
        s4LeoBase.appearance,
        s4LeoBase.performance,
        { x: s4LeoX, y: 1285, scale: 1.76 },
        'right',
        { x: 465, y: 1265 },
        0.45
      )
    : boysHaveCupsInHand
      ? solveWorldArmTarget(
          s4LeoBase.appearance,
          s4LeoBase.performance,
          { x: s4LeoX, y: 1285, scale: 1.76 },
          'right',
          {
            x: interpolate(
              timeSec >= 46.9 ? 1 : s4CupGrabT,
              [0, 1],
              [465, 452],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
            y: interpolate(
              timeSec >= 46.9 ? 1 : s4CupGrabT,
              [0, 1],
              [1265, timeSec >= 46.9 ? 1118 : 1020],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
          },
          0.85
        )
      : undefined;

  const s4KevinBase = buildBaseForSolve(1.76, 'three_quarter_right', 'idle', 'neutral');
  const s4KevinArmTarget = boysReaching
    ? solveWorldArmTarget(
        s4KevinBase.appearance,
        s4KevinBase.performance,
        { x: s4KevinX, y: 1285, scale: 1.76 },
        'right',
        { x: 660, y: 1265 },
        0.45
      )
    : boysHaveCupsInHand
      ? solveWorldArmTarget(
          s4KevinBase.appearance,
          s4KevinBase.performance,
          { x: s4KevinX, y: 1285, scale: 1.76 },
          'right',
          {
            x: interpolate(
              timeSec >= 46.9 ? 1 : s4CupGrabT,
              [0, 1],
              [660, 650],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
            y: interpolate(
              timeSec >= 46.9 ? 1 : s4CupGrabT,
              [0, 1],
              [1265, timeSec >= 46.9 ? 1118 : 1020],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
          },
          0.85
        )
      : undefined;

  // Richard Parent-Switching (Counter -> leftPalm, NEAR arm in front of torso/beard)
  const richardHasCup = timeSec >= 59.5;
  const richardReaching = timeSec >= 58.81 && timeSec < 59.5;
  const richardSipT =
    timeSec >= 62.94 && timeSec < 64.64
      ? interpolate(timeSec, [62.94, 63.35], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const s4RichardBase = buildBaseForSolve(1.88, 'three_quarter_left', 'idle', 'cold_pro');
  const s4RichardArmTarget = richardReaching
    ? solveWorldArmTarget(
        s4RichardBase.appearance,
        s4RichardBase.performance,
        { x: 895, y: 1295, scale: 1.88 },
        'left',
        { x: 740, y: 1265 },
        -0.45
      )
    : richardHasCup
      ? solveWorldArmTarget(
          s4RichardBase.appearance,
          s4RichardBase.performance,
          { x: 895, y: 1295, scale: 1.88 },
          'left',
          {
            x: interpolate(richardSipT, [0, 1], [842, 848]),
            y: interpolate(richardSipT, [0, 1], [1148, 1072]),
          },
          -0.85
        )
      : undefined;

  // VO_10 Chunk 2 Closeup Insert (50.45 -> 53.23)
  const inCloseupInsert = timeSec >= 50.45 && timeSec < 53.23;
  // VO_10 Chunk 1 push-in (47.43 -> 50.45)
  const scene4CameraScale =
    timeSec >= 47.43 && timeSec < 50.45
      ? interpolate(timeSec, [47.43, 50.45], [1.0, 1.06], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1.0;

  // Brad (far left x=160, front view) holding 2 KaleBobaCups at upper-chest height (above y=1120 espresso machine)
  const bradTrembleX =
    timeSec >= 43.28 && timeSec < 46.13 ? Math.sin(frame * 2.2) * 3 : 0;
  const bradTrembleY =
    timeSec >= 43.28 && timeSec < 46.13 ? Math.cos(frame * 2.6) * 2 : 0;
  const bradCupY = (boysSadCrash ? 1090 : 1082) + bradTrembleY;
  const s4BradBase = buildBaseForSolve(1.72, 'front', 'idle', 'disgusted_green');
  const s4BradRightArm = solveWorldArmTarget(
    s4BradBase.appearance,
    s4BradBase.performance,
    { x: 160, y: 1285, scale: 1.72 },
    'right',
    { x: 96 + bradTrembleX, y: bradCupY },
    -0.8
  );
  const s4BradLeftArm = solveWorldArmTarget(
    s4BradBase.appearance,
    s4BradBase.performance,
    { x: 160, y: 1285, scale: 1.72 },
    'left',
    { x: 224 + bradTrembleX, y: bradCupY },
    0.8
  );

  const bradMood = boysSadCrash ? 'sad' : 'disgusted_green';
  const boysMood = boysSadCrash
    ? 'sad'
    : boysFrozenGreen
      ? 'disgusted_green'
      : 'happy';

  // Counter Tray Overlay for PantryStage (hides grabbed cups cleanly on Parent-Switch)
  const pantryTrayOverlay = (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {/* Sleek silver serving tray on #E5C29F counter */}
      <rect
        x={336}
        y={1294}
        width={420}
        height={16}
        rx={6}
        fill="#CBD5E1"
        stroke={STROKE}
        strokeWidth={3.5}
      />
      {[
        { x: 378, taken: false },
        { x: 438, taken: boysHaveCupsInHand },
        { x: 498, taken: false },
        { x: 558, taken: false },
        { x: 618, taken: boysHaveCupsInHand },
        { x: 678, taken: false },
        { x: 732, taken: richardHasCup },
      ].map((cup, idx) =>
        cup.taken ? null : (
          <KaleBobaCup key={idx} x={cup.x} y={1262} scale={0.95} />
        )
      )}
    </svg>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A' }}>
      {/* Master Voiceover */}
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
            volume={(cue.volume ?? 0.8) * 0.72}
          />
        </Sequence>
      ))}

      {/* ================= SCENE 1: THE HOOK (0.00 - 9.05s) ================= */}
      {inScene1 && (
        <AbsoluteFill
          style={{
            transform: `scale(${scene1Zoom})`,
            transformOrigin: '50% 55%',
          }}
        >
          <OfficeDeskStage
            cameraFraming="medium"
            chairX={540}
            deskMood="calm"
            steamCoffee={false}
            stageOffsetY={75}
            foregroundArms={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1160}
                scale={1.98}
                view="front"
                pose="slump_desk"
                mood="sad"
                renderLayer="near_arm_front"
                armOverride={{
                  leftArmTarget: s1LeftArm,
                  rightArmTarget: s1RightArm,
                  leftHand: 'palm_push',
                  rightHand: 'palm_push',
                }}
              />
            }
            foregroundFarArm={
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={540}
                y={1160}
                scale={1.98}
                view="front"
                pose="slump_desk"
                mood="sad"
                renderLayer="far_arm_front"
                armOverride={{
                  leftArmTarget: s1LeftArm,
                  rightArmTarget: s1RightArm,
                }}
              />
            }
          >
            <CharacterBridge
              character={cast.leo!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={540}
              y={1160}
              scale={1.98}
              view="front"
              pose="slump_desk"
              mood="sad"
              renderLayer="behind_desk"
            />
          </OfficeDeskStage>

          {/* Subtle late-afternoon 3 PM dim */}
          <AbsoluteFill
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.18)',
              pointerEvents: 'none',
            }}
          />
          {scene1Flash > 0 && (
            <AbsoluteFill
              style={{
                backgroundColor: `rgba(255, 255, 255, ${scene1Flash})`,
                pointerEvents: 'none',
              }}
            />
          )}

          <EnergyBatteryHUD mode="low_1" startFrame={0} />
        </AbsoluteFill>
      )}

      {/* ================= SCENE 2: FREE FOOD ALERT (9.05 - 19.79s) ================= */}
      {inScene2 && (
        <CubiclePeekStage>
          <CharacterBridge
            character={cast.maya!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={540}
            y={1245}
            scale={2.05}
            view="front"
            pose="idle"
            mood="happy"
            armOverride={{
              leftArmTarget: s2MayaLeft,
              rightArmTarget: s2MayaRight,
              leftHand: timeSec < 14.35 ? 'palm_push' : 'point',
              rightHand: 'hold',
            }}
            customSlots={{
              rightHand: <CoralSmartphoneProp scale={0.92} />,
            }}
          />

          {timeSec >= 18.79 && (
            <RadarPulseOverlay
              startFrame={secondsToFrames(18.79, fps)}
              originX={355}
              originY={845}
            />
          )}
        </CubiclePeekStage>
      )}

      {/* ================= SCENE 3: POWER-UP (3A DESK) & HALLWAY INTERCEPT (3B) (19.79 - 39.56s) ================= */}
      {inScene3 && (
        <>
          {inScene3A && (
            <OfficeDeskStage
              cameraFraming="wide"
              chairX={540}
              deskMood="calm"
              steamCoffee={false}
              stageOffsetY={75}
              sideCharacter={
                <>
                  <CharacterBridge
                    character={cast.leo!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={s3aLeoX}
                    y={1090}
                    scale={1.9}
                    view={timeSec < 23.4 ? 'front' : 'three_quarter_right'}
                    pose="idle"
                    mood={timeSec < 23.5 ? 'surprised' : 'excited_gossip'}
                    locomotion={isS3ASprintingOut ? 'run' : undefined}
                    locomotionBlend={isS3ASprintingOut ? 1 : 0}
                    locomotionSpeed={1.65}
                  />
                  <CharacterBridge
                    character={cast.kevin!}
                    activeBeat={activeBeat}
                    masterAudio={masterAudio}
                    x={s3aKevinX}
                    y={1090}
                    scale={1.9}
                    view={
                      timeSec < 23.72
                        ? 'three_quarter_left'
                        : 'three_quarter_right'
                    }
                    pose={
                      !isS3ASprintingOut && timeSec >= 23.72
                        ? 'point_forward'
                        : 'idle'
                    }
                    mood={timeSec < 20.2 ? 'tired_monday' : 'panicked'}
                    locomotion={isS3ASprintingOut ? 'run' : undefined}
                    locomotionBlend={isS3ASprintingOut ? 1 : 0}
                    locomotionSpeed={1.7}
                    locomotionPhaseOffset={0.35}
                  />
                </>
              }
            />
          )}

          {inScene3B && (
            <OfficeHallwayStage signLabel="PANTRY">
              {/* Victoria standing grounded on right side (x ≈ 76%) */}
              <CharacterBridge
                character={cast.victoria!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={820}
                y={1110}
                scale={1.9}
                view="three_quarter_left"
                pose={
                  timeSec >= 28.45 && timeSec < 38.06
                    ? 'crossed_arms'
                    : 'hands_on_hips'
                }
                mood={
                  timeSec >= 28.45 && timeSec < 34.27
                    ? 'cold_pro'
                    : 'suspicious'
                }
                headTiltOffset={
                  isSprintingOut ? Math.sin(frame * 0.45) * 4.5 : 0
                }
              />

              {/* Leo & Kevin sprint in from left, pause for warning, then sprint past Victoria */}
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={s3bLeoX}
                y={1110}
                scale={1.9}
                view="three_quarter_right"
                pose={
                  !isS3BSprintingIn &&
                  !isSprintingOut &&
                  timeSec >= 34.27 &&
                  timeSec < 38.06
                    ? 'thumbs_up'
                    : 'idle'
                }
                mood={timeSec >= 34.27 ? 'happy' : 'excited_gossip'}
                locomotion={s3bRunBlend > 0.01 ? 'run' : undefined}
                locomotionBlend={s3bRunBlend}
                locomotionSpeed={1.65}
              />
              <CharacterBridge
                character={cast.kevin!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={s3bKevinX}
                y={1110 + s3bKevinBounceY}
                scale={1.9}
                view="three_quarter_right"
                pose="idle"
                mood={timeSec >= 34.27 ? 'excited_gossip' : 'panicked'}
                locomotion={s3bRunBlend > 0.01 ? 'run' : undefined}
                locomotionBlend={s3bRunBlend}
                locomotionSpeed={1.7}
                locomotionPhaseOffset={0.35}
              />
            </OfficeHallwayStage>
          )}

          {/* Speed dust streaks during sprint exit */}
          {isSprintingOut && (
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            >
              {[0, 1, 2].map((i) => (
                <line
                  key={i}
                  x1={140 + i * 90}
                  y1={1010 + i * 48}
                  x2={480 + i * 110}
                  y2={1010 + i * 48}
                  stroke="#94A3B8"
                  strokeWidth={8 - i * 1.5}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              ))}
            </svg>
          )}

          {inScene3A && (
            <EnergyBatteryHUD
              mode="full_100"
              startFrame={secondsToFrames(19.79, fps)}
            />
          )}
        </>
      )}

      {/* ================= SCENE 4 & 5: PANTRY TWIST & RECAP (39.56 - 72.86s) ================= */}
      {(inScene4 || inScene5) && (
        <>
          {inCloseupInsert ? (
            <KaleBobaCloseupInsert />
          ) : (
            <PantryStage
              cameraScale={scene4CameraScale}
              clockTime="3:05"
              counterOverlay={pantryTrayOverlay}
            >
              {/* Brad (Left, holding 2 KaleBobaCups cleanly at chest height above espresso machine) */}
              <CharacterBridge
                character={cast.brad!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={160}
                y={1285}
                scale={1.72}
                view="front"
                pose="idle"
                mood={bradMood}
                headTiltOffset={boysSadCrash ? 4 : 0}
                armOverride={{
                  leftArmTarget: s4BradLeftArm,
                  rightArmTarget: s4BradRightArm,
                  leftHand: 'hold',
                  rightHand: 'hold',
                }}
                customSlots={{
                  leftHand: <KaleBobaCup x={6} y={-8} scale={0.78} />,
                  rightHand: <KaleBobaCup x={-6} y={-8} scale={0.78} />,
                }}
              />

              {/* Leo (Center-Left) */}
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={s4LeoX}
                y={1285}
                scale={1.76}
                view="three_quarter_right"
                pose="idle"
                mood={
                  inScene5
                    ? 'sad'
                    : timeSec >= 53.63 && timeSec < 58.31
                      ? 'angry'
                      : boysMood
                }
                locomotion={isPantrySprintIn ? 'run' : undefined}
                locomotionBlend={s4SprintBlend}
                locomotionSpeed={1.65}
                armOverride={
                  s4LeoArmTarget
                    ? {
                        rightArmTarget: s4LeoArmTarget,
                        rightHand: boysReaching ? 'grab_pull' : 'hold',
                      }
                    : undefined
                }
                customSlots={
                  boysHaveCupsInHand
                    ? { rightHand: <KaleBobaCup x={6} y={-8} scale={0.82} /> }
                    : undefined
                }
              />

              {/* Kevin (Center-Right) */}
              <CharacterBridge
                character={cast.kevin!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={s4KevinX}
                y={1285}
                scale={1.76}
                view="three_quarter_right"
                pose="idle"
                mood={inScene5 ? 'sad' : boysMood}
                locomotion={isPantrySprintIn ? 'run' : undefined}
                locomotionBlend={s4SprintBlend}
                locomotionSpeed={1.7}
                locomotionPhaseOffset={0.35}
                armOverride={
                  s4KevinArmTarget
                    ? {
                        rightArmTarget: s4KevinArmTarget,
                        rightHand: boysReaching ? 'grab_pull' : 'hold',
                      }
                    : undefined
                }
                customSlots={
                  boysHaveCupsInHand
                    ? { rightHand: <KaleBobaCup x={6} y={-8} scale={0.82} /> }
                    : undefined
                }
              />

              {/* Richard (Right, taller executive — NEAR leftArm holds KaleBobaCup in front of suit) */}
              <CharacterBridge
                character={cast.richard!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={895}
                y={1295}
                scale={1.88}
                view="three_quarter_left"
                pose={
                  richardHasCup || richardReaching || inScene5
                    ? 'idle'
                    : 'crossed_arms'
                }
                mood={
                  inScene5
                    ? 'smug'
                    : timeSec >= 58.81
                      ? 'cold_pro'
                      : 'smug'
                }
                armOverride={
                  s4RichardArmTarget
                    ? {
                        leftArmTarget: s4RichardArmTarget,
                        leftHand: richardReaching ? 'grab_pull' : 'hold',
                      }
                    : undefined
                }
                customSlots={
                  richardHasCup
                    ? { leftHand: <KaleBobaCup x={-6} y={-8} scale={0.82} /> }
                    : undefined
                }
              />

              {/* Leo's floating soul during VO_11 */}
              {timeSec >= 53.63 && timeSec < 58.5 && (
                <FloatingSoulOverlay
                  startFrame={secondsToFrames(53.63, fps)}
                  x={410}
                  y={820}
                />
              )}
            </PantryStage>
          )}

          {/* Crashed 0% Battery HUD during post-VO_12 pause */}
          {timeSec >= 62.94 && timeSec < 64.64 && (
            <EnergyBatteryHUD
              mode="empty_0"
              startFrame={secondsToFrames(62.94, fps)}
            />
          )}

          {/* Scene 5: Rapid Flashcard Recap */}
          {inScene5 && (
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
                cards={EP04_FLASHCARDS}
                startFrame={secondsToFrames(64.64, fps)}
                staggerSec={0.35}
              />
            </div>
          )}
        </>
      )}

      {/* ================= VOCAB POP CARDS (Top Safe Zone) ================= */}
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

      {/* ================= BILINGUAL SUBTITLES (Hidden after VO_13 ends at 70.36s) ================= */}
      <BilingualSubtitle
        beat={timeSec <= 70.36 ? activeBeat : null}
        speakerName={activeSpeakerName}
      />
    </AbsoluteFill>
  );
};
