import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  DEFAULT_CHARACTER,
  computeLocomotionPose,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import { CharacterAppearance, CharacterPerformance } from '@pinla/character-kit/types';

interface PanelProps {
  title: string;
  subtitle: string;
  badge: string;
  lAngle: number;
  rAngle: number;
  children: React.ReactNode;
}

const AnklePanel: React.FC<PanelProps> = ({
  title,
  subtitle,
  badge,
  lAngle,
  rAngle,
  children,
}) => (
  <div
    style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 22,
      border: '2px solid #E2E8F0',
      boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        padding: '16px 22px 12px',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 13,
            color: '#64748B',
            fontFamily: 'system-ui, sans-serif',
            marginTop: 2,
          }}
        >
          {subtitle}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#2563EB',
            backgroundColor: '#EFF6FF',
            padding: '4px 10px',
            borderRadius: 999,
            fontFamily: 'ui-monospace, monospace',
            display: 'inline-block',
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#334155',
            fontFamily: 'ui-monospace, monospace',
            marginTop: 6,
          }}
        >
          L: {lAngle.toFixed(1)}° · R: {rAngle.toFixed(1)}°
        </div>
      </div>
    </div>
    <div style={{ flex: 1, position: 'relative' }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 860 400"
        style={{ display: 'block' }}
      >
        <line
          x1={120}
          y1={362}
          x2={740}
          y2={362}
          stroke="#CBD5E1"
          strokeWidth={3}
          strokeDasharray="8 8"
        />
        <ellipse cx={430} cy={362} rx={110} ry={12} fill="#E2E8F0" opacity={0.8} />
        {children}
      </svg>
    </div>
  </div>
);

export const DynamicAnkleDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const walkChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'ankle-walk',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'side_part',
      outfitStyle: 'collared_shirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#BAE6FD',
      accent: '#FFFFFF',
      pants: '#1E293B',
      shoes: '#B45309',
    },
  };

  const runChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'ankle-run',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'short_spiky',
      outfitStyle: 'hoodie',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#10B981',
      pants: '#0F172A',
      shoes: '#DC2626',
    },
  };

  const freezeChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'ankle-freeze',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'wolf_cut',
      outfitStyle: 'tshirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#F97316',
      pants: '#334155',
      shoes: '#1D4ED8',
    },
  };

  const manualChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'ankle-manual',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'pompadour',
      outfitStyle: 'open_jacket',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#6366F1',
      accent: '#F8FAFC',
      pants: '#1E293B',
      shoes: '#7C3AED',
    },
  };

  // 1. Live Walk (side_right)
  const walkRes = computeLocomotionPose(
    'walk',
    frame,
    fps,
    1.0,
    false,
    walkChar.proportions
  );
  const walkPerf: CharacterPerformance = {
    view: 'side_right',
    emotion: 'happy',
    mouthOverride: 'smile',
    ...walkRes.pose,
  };
  const walkRig = computeCharacterRig(walkChar, walkPerf);

  // 2. Live Run (three_quarter_right)
  const runRes = computeLocomotionPose(
    'run',
    frame,
    fps,
    0.5,
    false,
    runChar.proportions
  );
  const runPerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'neutral',
    mouthOverride: 'smile',
    ...runRes.pose,
  };
  const runRig = computeCharacterRig(runChar, runPerf);

  // 3. Frozen Peak Stride (side_left, heel-strike vs push-off)
  const freezeRes = computeLocomotionPose(
    'run',
    0,
    fps,
    -1.0,
    false,
    freezeChar.proportions,
    undefined,
    0.25
  );
  const freezePerf: CharacterPerformance = {
    view: 'side_left',
    emotion: 'happy',
    mouthOverride: 'smile',
    ...freezeRes.pose,
  };
  const freezeRig = computeCharacterRig(freezeChar, freezePerf);

  // 4. Manual Ankle Override (sit_chair with animated foot tap / toe flex)
  const tapWave = Math.sin(frame * 0.16);
  const manualBase = resolvePoseForView(
    'sit_chair',
    1.0,
    manualChar.proportions
  );
  const manualPerf: CharacterPerformance = {
    view: 'side_right',
    emotion: 'dreamy',
    mouthOverride: 'smile',
    ...manualBase,
    leftAnkleRotationOverride: tapWave * 24,
    rightAnkleRotationOverride: -tapWave * 18,
  };
  const manualRig = computeCharacterRig(manualChar, manualPerf);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        padding: '28px 36px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <span
          style={{
            fontSize: 28,
            fontWeight: 900,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          Character-Kit · Dynamic Ankle Rotation Demo (Góc xoay cổ chân động)
        </span>
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: '#475569',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          Frame {frame} / 180 · Heel-Strike · Push-Off · Override
        </span>
      </div>

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridTemplateRows: 'repeat(2, 1fr)',
          gap: 20,
        }}
      >
        <AnklePanel
          title="1. Walk Cycle (Side Right)"
          subtitle="Heel-strike (-14° toe up) → Mid-stance (0°) → Push-off (+18° toe down)"
          badge="Auto Gait"
          lAngle={walkRig.sockets.leftAnkle.rotation}
          rAngle={walkRig.sockets.rightAnkle.rotation}
        >
          <Character
            appearance={walkChar}
            performance={walkPerf}
            x={430}
            y={220 + walkRes.bounceY}
            scale={0.82}
          />
        </AnklePanel>

        <AnklePanel
          title="2. Run Cycle (3/4 Right)"
          subtitle="High-energy sprint with (-20°..+26°) dynamic plantarflexion/dorsiflexion"
          badge="Auto Sprint"
          lAngle={runRig.sockets.leftAnkle.rotation}
          rAngle={runRig.sockets.rightAnkle.rotation}
        >
          <Character
            appearance={runChar}
            performance={runPerf}
            x={430}
            y={220 + runRes.bounceY}
            scale={0.82}
          />
        </AnklePanel>

        <AnklePanel
          title="3. Peak Stride Freeze (Side Left)"
          subtitle="Front leg: Heel-strike toe lift · Rear leg: Push-off heel lift"
          badge="Freeze Anatomy"
          lAngle={freezeRig.sockets.leftAnkle.rotation}
          rAngle={freezeRig.sockets.rightAnkle.rotation}
        >
          <Character
            appearance={freezeChar}
            performance={freezePerf}
            x={430}
            y={220 + freezeRes.bounceY}
            scale={0.82}
          />
        </AnklePanel>

        <AnklePanel
          title="4. Seated Foot Tap (Ankle Override)"
          subtitle="Explicit leftAnkleRotationOverride & rightAnkleRotationOverride"
          badge="Manual Override"
          lAngle={manualRig.sockets.leftAnkle.rotation}
          rAngle={manualRig.sockets.rightAnkle.rotation}
        >
          <g transform="translate(372, 244) scale(0.88)">
            <rect
              x={-16}
              y={-78}
              width={12}
              height={88}
              rx={4}
              fill="#CBD5E1"
              stroke="#334155"
              strokeWidth={2.5}
            />
            <rect
              x={-14}
              y={8}
              width={66}
              height={11}
              rx={4}
              fill="#94A3B8"
              stroke="#334155"
              strokeWidth={2.5}
            />
            <line
              x1={-6}
              y1={19}
              x2={-6}
              y2={120}
              stroke="#334155"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <line
              x1={42}
              y1={19}
              x2={42}
              y2={120}
              stroke="#334155"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
          <Character
            appearance={manualChar}
            performance={manualPerf}
            x={410}
            y={256}
            scale={0.84}
          />
        </AnklePanel>
      </div>
    </AbsoluteFill>
  );
};
