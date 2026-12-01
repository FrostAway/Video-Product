import React from 'react';
import {
  AbsoluteFill,
  interpolate,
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
  computeLocomotionPose,
  DEFAULT_CHARACTER,
  LocomotionGait,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
} from '@pinla/character-kit/types';

const SIX_VIEWS: Array<{
  view: CharacterView;
  label: string;
  tag: string;
}> = [
  { view: 'front', label: '1 · Front', tag: 'turnX = 0.00' },
  {
    view: 'three_quarter_left',
    label: '2 · 3/4 Left',
    tag: 'turnX = -0.50',
  },
  { view: 'side_left', label: '3 · Side Left', tag: 'turnX = -1.00' },
  { view: 'back', label: '4 · Back', tag: 'turnX = 0.00, isBack' },
  { view: 'side_right', label: '5 · Side Right', tag: 'turnX = +1.00' },
  {
    view: 'three_quarter_right',
    label: '6 · 3/4 Right',
    tag: 'turnX = +0.50',
  },
];

const ALL_CHARACTERS: Array<{
  label: string;
  appearance: CharacterAppearance;
}> = [
  { label: '00 · Default Hero', appearance: DEFAULT_CHARACTER },
  ...TEN_CHARACTER_PRESETS,
  ...TEN_CHARACTER_PRESETS_BATCH_2,
  ...TEN_CHARACTER_PRESETS_BATCH_3,
];

export type WalkRunDemoProps = {
  /** 'auto' switches smoothly from Walk (first half) to Run (second half); or lock to 'walk' / 'run' */
  mode?: 'auto' | 'walk' | 'run';
  /** Index into ALL_CHARACTERS (0 = Default Hero, 1..30 = 30 presets) */
  characterIndex?: number;
};

export const DEFAULT_WALK_RUN_DEMO_PROPS: WalkRunDemoProps = {
  mode: 'auto',
  characterIndex: 0,
};

export const WalkRunDemo: React.FC<WalkRunDemoProps> = ({
  mode = 'auto',
  characterIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const safeIdx =
    ((characterIndex % ALL_CHARACTERS.length) + ALL_CHARACTERS.length) %
    ALL_CHARACTERS.length;
  const selectedChar = ALL_CHARACTERS[safeIdx];
  const { appearance } = selectedChar;

  const halfDuration = Math.floor(durationInFrames / 2);

  // Smooth blend factor from Walk (0) to Run (1) when mode === 'auto'
  const runBlend =
    mode === 'walk'
      ? 0
      : mode === 'run'
        ? 1
        : interpolate(
            frame,
            [halfDuration - 12, halfDuration + 12],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

  const activeGait: LocomotionGait = runBlend >= 0.5 ? 'run' : 'walk';
  const scrollSpeed = activeGait === 'run' ? 6.5 : 3.2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F4F6FA',
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      }}
    >
      {/* Top Header Banner */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              fontSize: 25,
              fontWeight: 800,
              color: '#18181B',
            }}
          >
            6-View Walk & Run Cycle Demo · {selectedChar.label}
          </div>
          <div
            style={{
              backgroundColor: activeGait === 'run' ? '#EA580C' : '#2563EB',
              color: '#FFFFFF',
              border: '2px solid #18181B',
              borderRadius: 999,
              padding: '4px 14px',
              fontSize: 14,
              fontWeight: 800,
              boxShadow: '2px 2px 0px #18181B',
              textTransform: 'uppercase',
              letterSpacing: 0.6,
            }}
          >
            {activeGait === 'run' ? '🏃 Chạy (Run Cycle · 2.35 Hz)' : '🚶 Đi bộ (Walk Cycle · 1.35 Hz)'}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '2px solid #18181B',
            borderRadius: 10,
            padding: '6px 16px',
            fontSize: 15,
            fontWeight: 800,
            color: '#18181B',
            boxShadow: '3px 3px 0px #18181B',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          Frame {frame} / {durationInFrames} · Mode: {mode.toUpperCase()}
        </div>
      </div>

      {/* 3x2 Grid Showing All 6 Canonical Views Simultaneously */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {SIX_VIEWS.map((item, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const cx = 340 + col * 620;
          const cardTop = row === 0 ? 86 : 566;
          const floorY = row === 0 ? 472 : 952;

          const { turnX, isBack } = resolveViewParameters(item.view);

          const walkState = computeLocomotionPose(
            'walk',
            frame,
            fps,
            turnX,
            isBack,
            appearance.proportions,
            appearance.accessories
          );
          const runState = computeLocomotionPose(
            'run',
            frame,
            fps,
            turnX,
            isBack,
            appearance.proportions,
            appearance.accessories
          );

          const blendedPose =
            runBlend <= 0
              ? walkState.pose
              : runBlend >= 1
                ? runState.pose
                : blendPoses(walkState.pose, runState.pose, runBlend);

          const bounceY =
            walkState.bounceY * (1 - runBlend) + runState.bounceY * runBlend;

          const performance: CharacterPerformance = {
            view: item.view,
            emotion: activeGait === 'run' ? 'happy' : 'neutral',
            ...blendedPose,
          };

          const charScale = 0.74;
          const pelvisY =
            floorY -
            appearance.proportions.legLength * charScale -
            12 +
            bounceY * charScale;

          // Dynamic ground shadow scales with bounce height and stride spread
          const shadowRx =
            (activeGait === 'run' ? 80 : 70) *
            Math.max(0.7, 1 + bounceY / 95);

          // Animated floor treadmill dashes moving opposite to the character's facing direction
          const dir = turnX < -0.1 ? -1 : turnX > 0.1 ? 1 : 0;
          const treadOffset =
            dir !== 0 ? ((frame * scrollSpeed * -dir) % 48 + 48) % 48 : 0;

          return (
            <g key={item.view}>
              {/* Card container */}
              <rect
                x={cx - 285}
                y={cardTop}
                width={570}
                height={452}
                rx={20}
                fill="#FFFFFF"
                stroke="#18181B"
                strokeWidth={2.5}
              />

              {/* View Title Pill */}
              <rect
                x={cx - 265}
                y={cardTop + 16}
                width={175}
                height={32}
                rx={8}
                fill="#18181B"
              />
              <text
                x={cx - 177}
                y={cardTop + 37}
                textAnchor="middle"
                fontSize={15}
                fontWeight={800}
                fill="#FFFFFF"
              >
                {item.label}
              </text>

              {/* View Parameter Badge */}
              <text
                x={cx + 260}
                y={cardTop + 37}
                textAnchor="end"
                fontSize={14}
                fontWeight={700}
                fill="#64748B"
              >
                {item.tag}
              </text>

              {/* Treadmill ground track line */}
              <line
                x1={cx - 230}
                y1={floorY}
                x2={cx + 230}
                y2={floorY}
                stroke="#E2E8F0"
                strokeWidth={3}
                strokeLinecap="round"
              />

              {/* Moving ground speed markers for turned views */}
              {dir !== 0 &&
                [-3, -2, -1, 0, 1, 2, 3].map((tick) => {
                  const tx = cx + tick * 48 + treadOffset - 24;
                  if (tx < cx - 210 || tx > cx + 210) return null;
                  return (
                    <line
                      key={tick}
                      x1={tx}
                      y1={floorY + 12}
                      x2={tx + 16}
                      y2={floorY + 12}
                      stroke="#CBD5E1"
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  );
                })}

              {/* Ground contact shadow */}
              <ellipse
                cx={cx}
                cy={floorY}
                rx={shadowRx}
                ry={11}
                fill="#CBD5E1"
                opacity={0.78}
              />

              {/* Character Rig Instance */}
              <Character
                appearance={appearance}
                performance={performance}
                x={cx}
                y={pelvisY}
                scale={charScale}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
