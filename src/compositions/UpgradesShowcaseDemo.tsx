import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  DEFAULT_CHARACTER,
  blendPosesArc,
  computeTurnBlink,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { CharacterAppearance, CharacterPerformance } from '@pinla/character-kit/types';

interface CardProps {
  title: string;
  subtitle: string;
  tag: string;
  children: React.ReactNode;
}

const DemoCard: React.FC<CardProps> = ({ title, subtitle, tag, children }) => (
  <div
    style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 20,
      border: '2px solid #E2E8F0',
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      position: 'relative',
    }}
  >
    <div
      style={{
        padding: '14px 18px 8px',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <div
          style={{
            fontSize: 18,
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
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: '#2563EB',
          backgroundColor: '#EFF6FF',
          padding: '4px 10px',
          borderRadius: 999,
          fontFamily: 'ui-monospace, monospace',
        }}
      >
        {tag}
      </div>
    </div>
    <div style={{ flex: 1, position: 'relative' }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 430 375"
        style={{ display: 'block' }}
      >
        <ellipse cx={215} cy={346} rx={72} ry={9} fill="#E2E8F0" opacity={0.75} />
        {children}
      </svg>
    </div>
  </div>
);

export const UpgradesShowcaseDemo: React.FC = () => {
  const frame = useCurrentFrame();

  // Animated gaze & blend curves
  const lookX = Math.sin(frame * 0.1) * 0.85;
  const lookY = Math.cos(frame * 0.07) * 0.45;
  const bowT = Math.max(0, Math.min(1, (frame - 30) / 45));
  const crouchT = Math.max(0, Math.min(1, (frame - 40) / 45));
  const turnSweep = Math.sin(frame * 0.05) * 0.65;
  const turnBlink = computeTurnBlink(Math.abs(turnSweep));

  // 1. Gaze + Blush + Tears
  const gazeChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-gaze',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'wolf_cut',
      outfitStyle: 'tshirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#1E293B',
      shirt: '#38BDF8',
      pants: '#334155',
    },
  };
  const gazePerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'happy',
    mouthOverride: 'smile',
    eyeLookX: lookX,
    eyeLookY: lookY,
    blushIntensity: 0.85,
    tearLevel: 0.8,
    ...resolvePoseForView('wave_right', 0.5, gazeChar.proportions),
  };

  // 2. 2-Bone IK + sit_chair
  const sitChairChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-sit-chair',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'pompadour',
      outfitStyle: 'hoodie',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#451A03',
      shirt: '#10B981',
      pants: '#1E293B',
    },
  };
  const sitChairPerf: CharacterPerformance = {
    view: 'side_right',
    emotion: 'neutral',
    mouthOverride: 'neutral',
    ...resolvePoseForView('sit_chair', 1.0, sitChairChar.proportions),
  };

  // 3. crouch <-> sit_floor (blendPosesArc)
  const crouchChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-crouch',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'short_spiky',
      outfitStyle: 'turtleneck',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#0F172A',
      shirt: '#F97316',
      pants: '#334155',
    },
  };
  const crouchPose = blendPosesArc(
    resolvePoseForView('crouch', -0.5, crouchChar.proportions),
    resolvePoseForView('sit_floor', -0.5, crouchChar.proportions),
    crouchT,
    14
  );
  const crouchPerf: CharacterPerformance = {
    view: 'three_quarter_left',
    emotion: 'dreamy',
    mouthOverride: 'neutral',
    ...crouchPose,
  };

  // 4. crossed_arms <-> bow + computeTurnBlink
  const bowChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-bow',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'side_part',
      outfitStyle: 'suit_jacket',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#3F271E',
      shirt: '#334155',
      accent: '#F8FAFC',
      pants: '#1E293B',
    },
  };
  const bowPose = blendPosesArc(
    resolvePoseForView('crossed_arms', turnSweep, bowChar.proportions),
    resolvePoseForView('bow', turnSweep, bowChar.proportions),
    bowT,
    12
  );
  const bowPerf: CharacterPerformance = {
    view: 'front',
    customTurnX: turnSweep,
    emotion: 'neutral',
    mouthOverride: 'smile',
    blinkOverride: turnBlink,
    ...bowPose,
  };

  // 5. Outfit: skirt
  const skirtChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-skirt',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'long_wavy',
      outfitStyle: 'skirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#7C2D12',
      shirt: '#F472B6',
      pants: '#4F46E5',
      shoes: '#BE185D',
    },
    accessories: {
      ...DEFAULT_CHARACTER.accessories,
      earring: 'hoop_left',
    },
  };
  const skirtPerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'happy',
    mouthOverride: 'smile',
    ...resolvePoseForView('crossed_arms', 0.5, skirtChar.proportions),
  };

  // 6. Outfit: dress + laptop
  const dressChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-dress',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'bob_cut',
      outfitStyle: 'dress',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#1E293B',
      shirt: '#8B5CF6',
      accent: '#FDE68A',
      shoes: '#4C1D95',
    },
    accessories: {
      ...DEFAULT_CHARACTER.accessories,
      twoHandProp: 'laptop',
    },
  };
  const dressPerf: CharacterPerformance = {
    view: 'front',
    emotion: 'dreamy',
    mouthOverride: 'neutral',
    eyeLookY: 0.35,
    ...resolvePoseForView('carry_two_hands', 0.0, dressChar.proportions),
  };

  // 7. Outfit: collared_shirt + box
  const shirtBoxChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-shirt-box',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'side_part',
      outfitStyle: 'collared_shirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#292524',
      shirt: '#BAE6FD',
      accent: '#FFFFFF',
      pants: '#334155',
    },
    accessories: {
      ...DEFAULT_CHARACTER.accessories,
      twoHandProp: 'box',
    },
  };
  const shirtBoxPerf: CharacterPerformance = {
    view: 'three_quarter_left',
    emotion: 'neutral',
    mouthOverride: 'smile',
    ...resolvePoseForView('carry_two_hands', -0.5, shirtBoxChar.proportions),
  };

  // 8. Outfit: coat + guitar
  const coatGuitarChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'upg-coat-guitar',
    styles: {
      ...DEFAULT_CHARACTER.styles,
      hairStyle: 'middle_part',
      outfitStyle: 'coat',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#0F172A',
      shirt: '#92400E',
      accent: '#FEF3C7',
      pants: '#1E293B',
    },
    accessories: {
      ...DEFAULT_CHARACTER.accessories,
      twoHandProp: 'guitar',
    },
  };
  const coatGuitarPerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'happy',
    mouthOverride: 'laugh',
    blushIntensity: 0.35,
    ...resolvePoseForView('carry_two_hands', 0.5, coatGuitarChar.proportions),
  };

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
        <div>
          <span
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: '#0F172A',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            Character-Kit · Priority 1 & Priority 3 Upgrades Showcase
          </span>
        </div>
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: '#475569',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          Frame {frame} / 180 · 6-View Analytic IK · Outfits · Two-Hand Props
        </span>
      </div>

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridTemplateRows: 'repeat(2, 1fr)',
          gap: 18,
        }}
      >
        <DemoCard
          title="1. Eye Gaze + Blush + Tears"
          subtitle="eyeLookX/Y · blushIntensity · tearLevel"
          tag="Priority 1+3"
        >
          <Character appearance={gazeChar} performance={gazePerf} x={215} y={214} scale={0.82} />
        </DemoCard>

        <DemoCard
          title="2. 2-Bone IK · sit_chair"
          subtitle="Exact analytic knee & elbow joint"
          tag="Priority 1"
        >
          {/* Simple studio chair prop */}
          <g transform="translate(160, 232) scale(0.92)">
            <rect x={-16} y={-78} width={12} height={88} rx={4} fill="#CBD5E1" stroke="#334155" strokeWidth={2.5} />
            <rect x={-14} y={8} width={66} height={11} rx={4} fill="#94A3B8" stroke="#334155" strokeWidth={2.5} />
            <line x1={-6} y1={19} x2={-6} y2={98} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
            <line x1={42} y1={19} x2={42} y2={98} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
          </g>
          <Character appearance={sitChairChar} performance={sitChairPerf} x={200} y={244} scale={0.88} />
        </DemoCard>

        <DemoCard
          title="3. crouch ↔ sit_floor"
          subtitle="blendPosesArc + deep IK"
          tag="Priority 1"
        >
          <Character appearance={crouchChar} performance={crouchPerf} x={215} y={266} scale={0.88} />
        </DemoCard>

        <DemoCard
          title="4. crossed_arms ↔ bow"
          subtitle="computeTurnBlink + turn sweep"
          tag="Priority 1"
        >
          <Character appearance={bowChar} performance={bowPerf} x={215} y={214} scale={0.82} />
        </DemoCard>

        <DemoCard
          title="5. Outfit: skirt"
          subtitle="A-line flared skirt + crossed_arms"
          tag="Priority 3"
        >
          <Character appearance={skirtChar} performance={skirtPerf} x={215} y={214} scale={0.82} />
        </DemoCard>

        <DemoCard
          title="6. Outfit: dress + laptop"
          subtitle="Seamless dress + twoHandProp"
          tag="Priority 3"
        >
          <Character appearance={dressChar} performance={dressPerf} x={215} y={214} scale={0.82} />
        </DemoCard>

        <DemoCard
          title="7. collared_shirt + box"
          subtitle="Folded collar + carry_two_hands"
          tag="Priority 3"
        >
          <Character appearance={shirtBoxChar} performance={shirtBoxPerf} x={215} y={214} scale={0.82} />
        </DemoCard>

        <DemoCard
          title="8. coat + guitar"
          subtitle="Long trench coat + acoustic guitar"
          tag="Priority 3"
        >
          <Character appearance={coatGuitarChar} performance={coatGuitarPerf} x={215} y={214} scale={0.82} />
        </DemoCard>
      </div>
    </AbsoluteFill>
  );
};
