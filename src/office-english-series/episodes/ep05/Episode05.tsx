import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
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
} from '@pinla/character-kit/types';
import { BilingualSubtitle, CharacterBridge } from '../../components';
import {
  OfficeDeskStage,
  OfficeHallwayStage,
} from '../../components/stages';
import {
  FlashcardRecap,
  VocabPopCard,
  type FlashcardItem,
} from '../../components/ui';
import { getActiveDialogueBeat, secondsToFrames } from '../../config';
import { getSfxStaticPath } from '../../sfx/sfxGenerator';
import { HoneycombSandalInsert } from './HoneycombSandalInsert';
import { EP05_DATA, EP05_VOCAB_CARDS } from './scriptData';

const STROKE = '#1E293B';

function buildBaseForSolve(
  scale: number,
  view: CharacterPerformance['view'],
  poseName: Parameters<typeof resolvePoseForView>[0],
  emotion: CharacterPerformance['emotion'] = 'neutral'
): { appearance: CharacterAppearance; performance: CharacterPerformance } {
  const appearance: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: `ep05-solve-${scale}`,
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

/** Scene 1 Top Hook Card (`top: 8%–18%`): HR "Smart Casual" email alert. */
const HrEmailHookCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '8%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        transform: `scale(${0.88 + pop * 0.12}) translateY(${(1 - pop) * -16}px)`,
        opacity: Math.min(1, pop * 1.4),
      }}
    >
      <div
        style={{
          width: 780,
          padding: '18px 26px',
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '4px solid #1E293B',
          boxShadow: '0 12px 28px rgba(15, 23, 42, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            backgroundColor: '#581C87',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          HR
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: '#64748B',
              letterSpacing: '0.06em',
            }}
          >
            FROM: HR DEPARTMENT · POLICY UPDATE
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: '#1E293B',
            }}
          >
            Subject: Friday is{' '}
            <span style={{ color: '#DC2626' }}>&ldquo;Smart Casual&rdquo;</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Tier 2 Prop: Thick 12-page HR Dress Code PDF stack held by Leo. */
const PdfStackProp: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale}) rotate(-6)`}>
    <rect
      x={-18}
      y={-24}
      width={38}
      height={48}
      rx={4}
      fill="#E2E8F0"
      stroke={STROKE}
      strokeWidth={3}
    />
    <rect
      x={-22}
      y={-28}
      width={38}
      height={48}
      rx={4}
      fill="#FFFFFF"
      stroke={STROKE}
      strokeWidth={3.2}
    />
    <rect x={-16} y={-22} width={26} height={11} rx={2} fill="#DC2626" />
    <text
      x={-3}
      y={-13.5}
      textAnchor="middle"
      fontFamily="Inter, system-ui, sans-serif"
      fontSize={8.5}
      fontWeight={900}
      fill="#FFFFFF"
    >
      12P
    </text>
    <line x1={-15} y1={-4} x2={9} y2={-4} stroke="#64748B" strokeWidth={2.5} />
    <line x1={-15} y1={3} x2={9} y2={3} stroke="#64748B" strokeWidth={2.5} />
    <line x1={-15} y1={10} x2={4} y2={10} stroke="#64748B" strokeWidth={2.5} />
  </g>
);

/** Tier 2 Prop: HR Clipboard held by Clara (anchored at bottom-right corner so sleeve never pierces face). */
const ClipboardProp: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`translate(-12, -20) scale(${scale}) rotate(-8)`}>
    <rect
      x={-18}
      y={-26}
      width={36}
      height={50}
      rx={5}
      fill="#92400E"
      stroke={STROKE}
      strokeWidth={3}
    />
    <rect
      x={-13}
      y={-18}
      width={26}
      height={36}
      rx={2}
      fill="#FFFFFF"
      stroke={STROKE}
      strokeWidth={2}
    />
    <rect
      x={-8}
      y={-29}
      width={16}
      height={8}
      rx={3}
      fill="#94A3B8"
      stroke={STROKE}
      strokeWidth={2.5}
    />
    <line x1={-8} y1={-9} x2={8} y2={-9} stroke="#581C87" strokeWidth={2.5} />
    <line x1={-8} y1={-1} x2={8} y2={-1} stroke="#64748B" strokeWidth={2} />
    <line x1={-8} y1={7} x2={5} y2={7} stroke="#64748B" strokeWidth={2} />
  </g>
);

/** Tier 2 Prop: Giant insulated tumbler carried by Dave (offset forward/down so lid & straw clear forearm). */
const GiantTumblerProp: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`translate(14, 10) scale(${scale})`}>
    <rect
      x={-2}
      y={-48}
      width={6}
      height={24}
      rx={2}
      fill={STROKE}
    />
    <polygon
      points="-16,-24 16,-24 12,32 -12,32"
      fill="#0F766E"
      stroke={STROKE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    <rect
      x={-18}
      y={-30}
      width={36}
      height={8}
      rx={4}
      fill="#CBD5E1"
      stroke={STROKE}
      strokeWidth={3}
    />
    <rect
      x={14}
      y={-12}
      width={8}
      height={24}
      rx={4}
      fill="none"
      stroke={STROKE}
      strokeWidth={3}
    />
  </g>
);

/** Tier 2 Floor Prop: Scattered 12-page HR PDF sheets at Leo's feet in Scene 4D–5. */
const PdfScatteredFloor: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
  >
    {[
      { dx: -95, dy: 12, rot: -18 },
      { dx: -35, dy: 28, rot: 11 },
      { dx: 42, dy: 8, rot: -9 },
      { dx: 98, dy: 26, rot: 22 },
      { dx: -8, dy: -4, rot: -4 },
    ].map((p, i) => (
      <g
        key={i}
        transform={`translate(${x + p.dx}, ${y + p.dy}) rotate(${p.rot})`}
      >
        <polygon
          points="-32,-12 32,-16 42,12 -22,16"
          fill="#FFFFFF"
          stroke={STROKE}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <line x1={-18} y1={-4} x2={18} y2={-6} stroke="#94A3B8" strokeWidth={2.5} />
        <line x1={-14} y1={4} x2={16} y2={2} stroke="#94A3B8" strokeWidth={2.5} />
      </g>
    ))}
  </svg>
);

const EP05_RECAP_CARDS: readonly FlashcardItem[] = [
  EP05_VOCAB_CARDS[0]!,
  EP05_VOCAB_CARDS[1]!,
  EP05_VOCAB_CARDS[2]!,
  {
    phraseEn: EP05_VOCAB_CARDS[3]!.phraseEn,
    meaningVn: `${EP05_VOCAB_CARDS[3]!.meaningVn} (Số nhiều: pull them off)`,
  },
];

export const Episode05: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const { cast, masterAudio, beats } = EP05_DATA;
  const activeBeat = getActiveDialogueBeat(beats, timeSec);
  const activeSpeakerName =
    activeBeat && activeBeat.speakerId !== 'narrator'
      ? cast[activeBeat.speakerId]?.displayName
      : undefined;

  // Timeline boundaries synced to ep05_timeline.json
  const inScene1 = timeSec < 8.77;
  const inScene2 = timeSec >= 8.77 && timeSec < 36.75;
  const inSandalInsert = timeSec >= 36.75 && timeSec < 39.2;
  // Continuous Angle 2 container covering Scene 3 (VO_06–VO_07) through VO_10
  const inAngle2Hallway = timeSec >= 39.2 && timeSec < 70.34;
  // Continuous Angle 3 container covering Scene 4D (VO_11) & Scene 5 (VO_12 + 2.5s hold)
  const inAngle3Reaction = timeSec >= 70.34;

  // ================= SCENE 1: HOOK ARM SOLVE (Leo sitting at desk) =================
  const s1TrembleX = timeSec < 7.97 ? Math.sin(frame * 2.1) * 3 : 0;
  const s1Base = buildBaseForSolve(1.98, 'front', 'sit_chair', 'panicked');
  const s1RightCollarArm = solveWorldArmTarget(
    s1Base.appearance,
    s1Base.performance,
    { x: 540, y: 1160, scale: 1.98 },
    'right',
    { x: 492, y: 842 },
    -0.85
  );
  const s1LeftPdfArm = solveWorldArmTarget(
    s1Base.appearance,
    s1Base.performance,
    { x: 540, y: 1160, scale: 1.98 },
    'left',
    { x: 675 + s1TrembleX, y: 1030 },
    0.75
  );

  // ================= SCENE 2: HALLWAY PARADOX (22% - 52% - 80%) =================
  const claraS2Entered = timeSec >= 23.57;
  const claraS2Walking = timeSec >= 23.57 && timeSec < 24.57;
  const claraS2X = claraS2Walking
    ? interpolate(timeSec, [23.57, 24.57], [1242, 864], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 864;
  const claraS2WalkBlend = claraS2Walking
    ? interpolate(timeSec, [24.42, 24.57], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const claraS2Dist = claraS2Walking ? Math.abs(1242 - claraS2X) / 1.94 : 0;

  const s2HeadTurnLeft = timeSec >= 32.15;
  const s2LeoShakeY =
    timeSec >= 14.78 && timeSec < 23.87 ? Math.sin(frame * 1.4) * 8 : 0;
  const s2LeoBase = buildBaseForSolve(
    1.94,
    s2HeadTurnLeft ? 'three_quarter_left' : 'three_quarter_right',
    'idle',
    'awkward_sweat'
  );
  const s2LeoPdfArm = solveWorldArmTarget(
    s2LeoBase.appearance,
    s2LeoBase.performance,
    { x: 238, y: 1110, scale: 1.94 },
    'left',
    { x: 325, y: 970 + s2LeoShakeY },
    0.75
  );

  // ================= SCENE 3: ANGLE 2 BOSS DOOR HALLWAY (20% - 50% - 80%) =================
  const s3WalkIn = timeSec >= 39.2 && timeSec < 40.3;
  const s3WalkBlend = s3WalkIn
    ? interpolate(timeSec, [40.15, 40.3], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const s3DaveX = s3WalkIn
    ? interpolate(timeSec, [39.2, 40.3], [-162, 216], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 216;
  const s3ClaraX = s3WalkIn
    ? interpolate(timeSec, [39.2, 40.3], [1242, 864], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 864;
  const s3DaveDist = s3WalkIn ? Math.abs(s3DaveX - -162) / 1.94 : 0;
  const s3ClaraDist = s3WalkIn ? Math.abs(1242 - s3ClaraX) / 1.94 : 0;

  // Boss door slam & Richard burst into center slot (x = 50% = 540) at 54.56 -> 55.16s
  const bossDoorOpenProgress =
    timeSec >= 54.56
      ? interpolate(timeSec, [54.56, 54.96], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const richardPresent = timeSec >= 54.62;
  const richardBursting = timeSec >= 54.62 && timeSec < 55.16;
  const richardScale = richardBursting
    ? interpolate(timeSec, [54.62, 55.16], [1.55, 2.02], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 2.02;
  const richardY = richardBursting
    ? interpolate(timeSec, [54.62, 55.16], [1075, 1110], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1110;
  const richardRunBlend = richardBursting
    ? interpolate(timeSec, [55.02, 55.16], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // ================= SCENE 4A–4C: BOSS FLIP & WALK-OFF (55.16 - 70.34s) =================
  const isS4WalkOff = timeSec >= 69.44 && timeSec < 70.34;
  const s4WalkOffT = isS4WalkOff
    ? interpolate(timeSec, [69.44, 70.34], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const angle2DaveX = isS4WalkOff
    ? interpolate(s4WalkOffT, [0, 1], [216, 756])
    : s3DaveX;
  const angle2RichardX = isS4WalkOff
    ? interpolate(s4WalkOffT, [0, 1], [540, 1134])
    : 540;
  const angle2ClaraX = isS4WalkOff
    ? interpolate(s4WalkOffT, [0, 1], [864, 1296])
    : s3ClaraX;

  // Richard Chunk 1 palm_push arm toward Clara (55.16 -> 57.75s)
  const s4RichardBase = buildBaseForSolve(2.02, 'three_quarter_right', 'idle', 'happy');
  const s4RichardPalmPushArm =
    timeSec >= 55.16 && timeSec < 57.75
      ? solveWorldArmTarget(
          s4RichardBase.appearance,
          s4RichardBase.performance,
          { x: 540, y: 1110, scale: 2.02 },
          'left',
          { x: 690, y: 925 },
          0.4
        )
      : undefined;

  // Clara fast scribble on ClipboardProp in VO_09 (62.78 -> 67.77s)
  const s4ClaraScribbling = timeSec >= 62.78 && timeSec < 67.77;
  const s4ClaraBase = buildBaseForSolve(1.94, 'three_quarter_left', 'idle', 'awkward_sweat');
  const s4ClaraScribbleArm = s4ClaraScribbling
    ? solveWorldArmTarget(
        s4ClaraBase.appearance,
        s4ClaraBase.performance,
        { x: 864, y: 1110, scale: 1.94 },
        'right',
        {
          x: 785 + Math.sin(frame * 2.2) * 10,
          y: 995 + Math.cos(frame * 2.7) * 8,
        },
        -0.75
      )
    : undefined;

  const s4DaveNod =
    timeSec >= 68.37 && timeSec < 69.0
      ? Math.sin(((timeSec - 68.37) / 0.63) * Math.PI) * 8
      : 0;

  // ================= SCENE 4D & 5: REACTION & RECAP (70.34 - 83.04s) =================
  const s5VerticalGlideY =
    timeSec >= 76.49
      ? interpolate(timeSec, [76.49, 76.99], [0, 285], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;

  const s4DMayaBase = buildBaseForSolve(1.9, 'three_quarter_left', 'idle', 'smug');
  const s4DMayaPatArm =
    timeSec >= 70.34 && timeSec < 76.49
      ? solveWorldArmTarget(
          s4DMayaBase.appearance,
          s4DMayaBase.performance,
          { x: 734, y: 1110, scale: 1.9 },
          'right',
          { x: 462, y: 905 + Math.sin(frame * 0.45) * 6 },
          -0.4
        )
      : undefined;

  // Active VocabPopCard (Scenes 2–4)
  const activeVocab =
    timeSec >= 10.5 && timeSec < 13.0
      ? { ...EP05_VOCAB_CARDS[0]!, enterSec: 10.5, id: 'ep05-v1' }
      : timeSec >= 20.5 && timeSec < 23.0
        ? { ...EP05_VOCAB_CARDS[1]!, enterSec: 20.5, id: 'ep05-v2' }
        : timeSec >= 43.2 && timeSec < 45.7
          ? { ...EP05_VOCAB_CARDS[2]!, enterSec: 43.2, id: 'ep05-v3' }
          : timeSec >= 59.5 && timeSec < 62.0
            ? {
                ...EP05_VOCAB_CARDS[3]!,
                subNote: 'Số nhiều: pull them off',
                enterSec: 59.5,
                id: 'ep05-v4',
              }
            : null;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A' }}>
      {/* Master Voiceover */}
      {masterAudio.useAudio && masterAudio.src && (
        <Audio
          src={staticFile(masterAudio.src)}
          volume={masterAudio.volume ?? 1}
        />
      )}

      {/* Scene 1–3 SFX Cues */}
      {[
        { id: 'sfx-email', type: 'email_ping', startSec: 0.0, vol: 0.8 },
        { id: 'sfx-whoosh-s1', type: 'whoosh_transition', startSec: 8.35, vol: 0.7 },
        { id: 'sfx-pop-1', type: 'pop_ding', startSec: 10.5, vol: 0.75 },
        { id: 'sfx-pop-2', type: 'pop_ding', startSec: 20.5, vol: 0.75 },
        { id: 'sfx-heels-1', type: 'heels_footsteps', startSec: 23.57, vol: 0.7 },
        { id: 'sfx-slap-1', type: 'sandal_slap', startSec: 32.15, vol: 0.75 },
        { id: 'sfx-slap-2', type: 'sandal_slap', startSec: 32.55, vol: 0.75 },
        { id: 'sfx-scratch', type: 'record_scratch', startSec: 36.75, vol: 0.85 },
        { id: 'sfx-slap-3', type: 'sandal_slap', startSec: 37.2, vol: 0.85 },
        { id: 'sfx-slap-4', type: 'sandal_slap', startSec: 37.85, vol: 0.85 },
        { id: 'sfx-heels-2', type: 'heels_footsteps', startSec: 39.2, vol: 0.7 },
        { id: 'sfx-pop-3', type: 'pop_ding', startSec: 43.2, vol: 0.75 },
        { id: 'sfx-sip', type: 'coffee_sip', startSec: 46.0, vol: 0.8 },
        { id: 'sfx-crickets', type: 'crickets_short', startSec: 54.18, vol: 0.65 },
        { id: 'sfx-door', type: 'door_slam_open', startSec: 54.56, vol: 0.9 },
        { id: 'sfx-whoosh-s3', type: 'whoosh_transition', startSec: 54.65, vol: 0.7 },
        { id: 'sfx-pop-4', type: 'pop_ding', startSec: 59.5, vol: 0.75 },
        { id: 'sfx-switch', type: 'switch_click', startSec: 62.78, vol: 0.85 },
        { id: 'sfx-walkoff-slap', type: 'sandal_slap', startSec: 69.55, vol: 0.55 },
        { id: 'sfx-walkoff-heels', type: 'heels_footsteps', startSec: 69.55, vol: 0.5 },
        { id: 'sfx-paper-drop', type: 'paper_drop', startSec: 70.34, vol: 0.85 },
        { id: 'sfx-whoosh-s4', type: 'whoosh_transition', startSec: 76.1, vol: 0.7 },
        { id: 'sfx-flip-1', type: 'card_flip', startSec: 76.49, vol: 0.75 },
        { id: 'sfx-flip-2', type: 'card_flip', startSec: 76.84, vol: 0.75 },
        { id: 'sfx-flip-3', type: 'card_flip', startSec: 77.19, vol: 0.75 },
        { id: 'sfx-flip-4', type: 'card_flip', startSec: 77.54, vol: 0.75 },
      ].map((cue) => (
        <Sequence
          key={cue.id}
          from={secondsToFrames(cue.startSec, fps)}
          layout="none"
        >
          <Audio
            src={staticFile(getSfxStaticPath(cue.type))}
            volume={cue.vol * 0.72}
          />
        </Sequence>
      ))}

      {/* ================= SCENE 1: THE HOOK (0.00 - 8.77s) ================= */}
      {inScene1 && (
        <>
          <OfficeDeskStage
            cameraFraming="medium"
            chairX={540}
            deskMood="calm"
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
                pose="sit_chair"
                mood="panicked"
                renderLayer="near_arm_front"
                armOverride={{
                  leftArmTarget: s1LeftPdfArm,
                  rightArmTarget: s1RightCollarArm,
                  leftHand: 'hold',
                  rightHand: 'pinch',
                }}
                customSlots={{
                  leftHand: <PdfStackProp scale={0.95} />,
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
                pose="sit_chair"
                mood="panicked"
                renderLayer="far_arm_front"
                armOverride={{
                  leftArmTarget: s1LeftPdfArm,
                  rightArmTarget: s1RightCollarArm,
                  leftHand: 'hold',
                  rightHand: 'pinch',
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
              pose="sit_chair"
              mood="panicked"
              renderLayer="behind_desk"
            />
          </OfficeDeskStage>
          <HrEmailHookCard />
        </>
      )}

      {/* ================= SCENE 2: HALLWAY PARADOX (8.77 - 36.75s) ================= */}
      {inScene2 && (
        <OfficeHallwayStage wallSignText="CASUAL FRIDAY" hallwayAngle="angle1">
          {/* Slot 1 (x = 22% = 238): Leo */}
          <CharacterBridge
            character={cast.leo!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={238}
            y={1110}
            scale={1.94}
            view={s2HeadTurnLeft ? 'three_quarter_left' : 'three_quarter_right'}
            pose={
              timeSec >= 33.04
                ? 'point_forward'
                : 'idle'
            }
            mood={
              s2HeadTurnLeft
                ? 'surprised'
                : timeSec >= 24.57
                  ? 'sad'
                  : timeSec >= 18.0
                    ? 'panicked'
                    : 'awkward_sweat'
            }
            headTiltOffset={timeSec >= 24.57 && !s2HeadTurnLeft ? 6 : 0}
          />

          {/* Slot 2 (x = 52% = 562): Maya (stays planted across VO_02–VO_05!) */}
          <CharacterBridge
            character={cast.maya!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={562}
            y={1110}
            scale={1.9}
            view="three_quarter_left"
            pose={
              timeSec >= 14.78
                ? 'crossed_arms'
                : timeSec >= 10.2
                  ? 'point_forward'
                  : 'hands_on_hips'
            }
            mood={s2HeadTurnLeft ? 'surprised' : 'smug'}
          />

          {/* Slot 3 (x = 80% = 864): Clara walks in at 23.57s */}
          {claraS2Entered && (
            <CharacterBridge
              character={cast.clara!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={claraS2X}
              y={1110}
              scale={1.94}
              view="three_quarter_left"
              pose={
                !claraS2Walking && !s2HeadTurnLeft && timeSec >= 24.57
                  ? 'point_forward'
                  : 'idle'
              }
              mood={s2HeadTurnLeft ? 'surprised' : 'cold_pro'}
              locomotion={claraS2Walking ? 'walk' : undefined}
              locomotionBlend={claraS2WalkBlend}
              locomotionDistanceTraveled={claraS2Dist}
              armOverride={{ leftHand: 'hold' }}
              customSlots={{ leftHand: <ClipboardProp scale={1.2} /> }}
            />
          )}
        </OfficeHallwayStage>
      )}

      {/* ================= TIER 3 INSERT: HONEYCOMB SANDALS (36.75 - 39.20s) ================= */}
      {inSandalInsert && <HoneycombSandalInsert />}

      {/* ================= SCENE 3 (& 4A–4C CONTAINER): ANGLE 2 BOSS DOOR HALLWAY (39.20 - 70.34s) ================= */}
      {inAngle2Hallway && (
        <OfficeHallwayStage
          wallSignText="CASUAL FRIDAY"
          hallwayAngle="angle2"
          bossDoorOpenProgress={bossDoorOpenProgress}
        >
          {/* Center Slot (x = 50% = 540): Richard bursts out of Boss Door at 54.62s */}
          {richardPresent && (
            <CharacterBridge
              character={cast.richard!}
              activeBeat={activeBeat}
              masterAudio={masterAudio}
              x={angle2RichardX}
              y={richardY}
              scale={richardScale}
              view={
                isS4WalkOff
                  ? 'three_quarter_right'
                  : timeSec >= 57.75
                    ? 'three_quarter_left'
                    : timeSec >= 55.16
                      ? 'three_quarter_right'
                      : 'front'
              }
              pose={
                !isS4WalkOff && timeSec >= 57.75 && timeSec < 62.78
                  ? 'thumbs_up'
                  : 'idle'
              }
              mood="happy"
              locomotion={richardBursting ? 'run' : isS4WalkOff ? 'walk' : undefined}
              locomotionBlend={richardBursting ? richardRunBlend : isS4WalkOff ? 1 : 0}
              locomotionSpeed={richardBursting ? 1.5 : 1.25}
              armOverride={
                s4RichardPalmPushArm
                  ? { leftArmTarget: s4RichardPalmPushArm, leftHand: 'palm_push' }
                  : undefined
              }
            />
          )}

          {/* Slot 1 (x = 20% = 216): Dave */}
          <CharacterBridge
            character={cast.dave!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={angle2DaveX}
            y={1110}
            scale={1.94}
            view="three_quarter_right"
            pose={
              timeSec >= 45.89 && timeSec < 46.69 ? 'sip_cup' : 'idle'
            }
            mood={
              timeSec >= 68.37
                ? 'smug'
                : timeSec >= 55.16
                  ? 'neutral'
                  : timeSec >= 40.3
                    ? 'cold_pro'
                    : 'neutral'
            }
            headTiltOffset={s4DaveNod}
            locomotion={s3WalkIn || isS4WalkOff ? 'walk' : undefined}
            locomotionBlend={isS4WalkOff ? 1 : s3WalkBlend}
            locomotionDistanceTraveled={
              isS4WalkOff ? Math.abs(angle2DaveX - 216) / 1.94 : s3DaveDist
            }
            armOverride={{ rightHand: 'hold' }}
            customSlots={{ rightHand: <GiantTumblerProp scale={0.9} /> }}
          />

          {/* Slot 3 (x = 80% = 864): Clara */}
          <CharacterBridge
            character={cast.clara!}
            activeBeat={activeBeat}
            masterAudio={masterAudio}
            x={angle2ClaraX}
            y={1110}
            scale={1.94}
            view={isS4WalkOff ? 'three_quarter_right' : 'three_quarter_left'}
            pose={!s3WalkIn && timeSec < 46.69 ? 'point_forward' : 'idle'}
            mood={
              timeSec >= 62.78
                ? 'awkward_sweat'
                : timeSec >= 55.16
                  ? 'surprised'
                  : timeSec >= 51.8
                    ? 'panicked'
                    : timeSec >= 50.2
                      ? 'surprised'
                      : 'angry'
            }
            locomotion={s3WalkIn || isS4WalkOff ? 'walk' : undefined}
            locomotionBlend={isS4WalkOff ? 1 : s3WalkBlend}
            locomotionDistanceTraveled={
              isS4WalkOff ? Math.abs(angle2ClaraX - 864) / 1.94 : s3ClaraDist
            }
            customSlots={{ leftHand: <ClipboardProp scale={1.2} /> }}
          />
        </OfficeHallwayStage>
      )}

      {/* ================= SCENE 4D & 5: REACTION SHOT & RAPID RECAP (70.34 - 83.04s) ================= */}
      {inAngle3Reaction && (
        <>
          <AbsoluteFill
            style={{
              transform: `translateY(${s5VerticalGlideY}px)`,
            }}
          >
            <OfficeHallwayStage wallSignText="CASUAL FRIDAY" hallwayAngle="angle1">
              {/* Scattered HR PDF pages around Leo's feet */}
              <PdfScatteredFloor x={367} y={1425} />

              {/* Leo (x = 34% = 367): limp & defeated */}
              <CharacterBridge
                character={cast.leo!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={367}
                y={1110}
                scale={1.94}
                view="front"
                pose="idle"
                mood="sad"
                headTiltOffset={5}
              />

              {/* Maya (x = 68% = 734): pats Leo's shoulder in 4D, crosses arms in Scene 5 */}
              <CharacterBridge
                character={cast.maya!}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                x={734}
                y={1110}
                scale={1.9}
                view={timeSec >= 76.49 ? 'front' : 'three_quarter_left'}
                pose={timeSec >= 76.49 ? 'crossed_arms' : 'idle'}
                mood="smug"
                armOverride={
                  s4DMayaPatArm
                    ? { rightArmTarget: s4DMayaPatArm, rightHand: 'open' }
                    : undefined
                }
              />
            </OfficeHallwayStage>
          </AbsoluteFill>

          {/* Scene 5: Rapid Recap Flashcards (top: 6%–44%, 0.35s stagger) */}
          {timeSec >= 76.49 && (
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
                cards={EP05_RECAP_CARDS}
                startFrame={secondsToFrames(76.49, fps)}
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
            subNote={'subNote' in activeVocab ? activeVocab.subNote : undefined}
            enterFrame={secondsToFrames(activeVocab.enterSec, fps)}
          />
        </div>
      )}

      {/* ================= BILINGUAL SUBTITLES (Hidden during final 2.5s hold after 80.54s) ================= */}
      <BilingualSubtitle
        beat={timeSec <= 80.54 ? activeBeat : null}
        speakerName={activeSpeakerName}
      />
    </AbsoluteFill>
  );
};
