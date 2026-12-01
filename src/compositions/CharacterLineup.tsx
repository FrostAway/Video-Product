import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  TEN_CHARACTER_PRESETS,
  TEN_CHARACTER_PRESETS_BATCH_2,
  TEN_CHARACTER_PRESETS_BATCH_3,
} from '@pinla/character-kit/presets/characters';
import {
  blendPoses,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterPerformance,
  CharacterView,
  MouthShape,
} from '@pinla/character-kit/types';

const VIEW_CYCLE: CharacterView[] = [
  'front',
  'three_quarter_left',
  'side_left',
  'back',
  'side_right',
  'three_quarter_right',
];

const LIP_SYNC_CYCLE: MouthShape[] = [
  'talk_a',
  'talk_o',
  'talk_e',
  'neutral',
  'talk_a',
];

export type CharacterLineupProps = {
  batch?: 'batch1' | 'batch2' | 'batch3';
};

export const CharacterLineup: React.FC<CharacterLineupProps> = ({
  batch = 'batch3',
}) => {
  const presets =
    batch === 'batch1'
      ? TEN_CHARACTER_PRESETS
      : batch === 'batch2'
        ? TEN_CHARACTER_PRESETS_BATCH_2
        : TEN_CHARACTER_PRESETS_BATCH_3;
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const framesPerView = Math.floor(durationInFrames / VIEW_CYCLE.length);
  const viewIdx = Math.min(
    VIEW_CYCLE.length - 1,
    Math.floor(frame / framesPerView)
  );
  const view = VIEW_CYCLE[viewIdx];
  const localFrame = frame - viewIdx * framesPerView;

  const prevView =
    VIEW_CYCLE[(viewIdx - 1 + VIEW_CYCLE.length) % VIEW_CYCLE.length];
  const currParams = resolveViewParameters(view);
  const prevParams = resolveViewParameters(prevView);

  // Smooth spring turnX between adjacent non-back views
  let customTurnX: number | undefined = undefined;
  if (!currParams.isBack && !prevParams.isBack) {
    const t = spring({
      frame: localFrame,
      fps,
      config: { damping: 16, stiffness: 95 },
    });
    customTurnX = interpolate(t, [0, 1], [prevParams.turnX, currParams.turnX]);
  }

  const activeTurnX =
    customTurnX !== undefined ? customTurnX : currParams.turnX;
  const isBack = currParams.isBack;

  // Lip-sync cycle for testing beard/mouth clearance on speaking characters (01 Minh, 03 Hùng, 07 Bác Sáu)
  const talkingMouth =
    LIP_SYNC_CYCLE[Math.floor(frame / 8) % LIP_SYNC_CYCLE.length];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F4F6FA',
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      }}
    >
      {/* Header bar */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 40,
          right: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: '#18181B',
          }}
        >
          10-Character Lineup · Systemic 6-View Rig Verification
        </div>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '2px solid #18181B',
            borderRadius: 10,
            padding: '6px 16px',
            fontSize: 16,
            fontWeight: 800,
            color: '#4A7CFF',
            boxShadow: '3px 3px 0px #18181B',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          View: {view} (turnX = {activeTurnX.toFixed(2)}
          {isBack ? ', back' : ''})
        </div>
      </div>

      {/* 5x2 Character Grid */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {presets.map((entry, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const cx = 210 + col * 375;
          const floorY = row === 0 ? 485 : 975;

          // Smooth pose transition across view changes
          const poseBlend = spring({
            frame: localFrame,
            fps,
            config: { damping: 16, stiffness: 100 },
          });
          const prevPose = resolvePoseForView(
            entry.pose,
            prevParams.turnX,
            entry.appearance.proportions,
            prevParams.isBack,
            entry.appearance.accessories
          );
          const currPose = resolvePoseForView(
            entry.pose,
            activeTurnX,
            entry.appearance.proportions,
            isBack,
            entry.appearance.accessories
          );
          const resolvedPose = blendPoses(prevPose, currPose, poseBlend);

          // Offset breathing phase per character so the crowd feels alive
          const breath = Math.sin((frame / fps) * Math.PI * 2 * 0.75 + idx * 0.7);
          const isJumping = entry.pose === 'surprised_jump';
          const jumpY = isJumping
            ? -Math.abs(Math.sin((frame / fps) * Math.PI * 1.5)) * 18
            : 0;

          // Test lip-sync clearance on bearded characters (01 Minh, 03 Hùng, 07 Bác Sáu)
          const isSpeaking = idx === 0 || idx === 2 || idx === 6;

          const perf: CharacterPerformance = {
            view,
            customTurnX,
            emotion: entry.emotion,
            mouthOverride: isSpeaking && !isBack ? talkingMouth : undefined,
            ...resolvedPose,
            squashY: resolvedPose.squashY + breath * 0.025,
            bodyLean: resolvedPose.bodyLean + breath * 0.9,
          };

          const charScale = 0.75;
          const pelvisY =
            floorY -
            entry.appearance.proportions.legLength * charScale -
            12 +
            jumpY;
          const cardTop = row === 0 ? 84 : 574;

          return (
            <g key={entry.appearance.id}>
              {/* Card backdrop */}
              <rect
                x={cx - 165}
                y={cardTop}
                width={330}
                height={448}
                rx={18}
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth={2}
              />

              {/* Subtle Pose + Emotion tag at top of card */}
              <text
                x={cx}
                y={cardTop + 26}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill="#64748B"
              >
                {entry.pose} · {entry.emotion}
                {entry.appearance.styles.beardStyle &&
                entry.appearance.styles.beardStyle !== 'none'
                  ? ` · ${entry.appearance.styles.beardStyle}`
                  : ''}
              </text>

              {/* Ground shadow */}
              <ellipse
                cx={cx}
                cy={floorY}
                rx={isJumping ? 62 : 72}
                ry={11}
                fill="#CBD5E1"
                opacity={0.75}
              />

              <Character
                appearance={entry.appearance}
                performance={perf}
                x={cx}
                y={pelvisY}
                scale={charScale}
              />

              {/* Label */}
              <text
                x={cx}
                y={floorY + 32}
                textAnchor="middle"
                fontSize={18}
                fontWeight={800}
                fill="#18181B"
              >
                {entry.label} · {entry.role}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
