import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, Solid } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  MouthShape,
} from '@pinla/character-kit/types';

const SIX_VIEWS: Array<{
  view: CharacterView;
  label: string;
  tag: string;
}> = [
  { view: 'front', label: '1 · Front', tag: 'turnX = 0.00' },
  { view: 'three_quarter_left', label: '2 · 3/4 Left', tag: 'turnX = -0.50' },
  { view: 'side_left', label: '3 · Side Left', tag: 'turnX = -1.00' },
  { view: 'back', label: '4 · Back', tag: 'turnX = 0.00, isBack' },
  { view: 'side_right', label: '5 · Side Right', tag: 'turnX = +1.00' },
  { view: 'three_quarter_right', label: '6 · 3/4 Right', tag: 'turnX = +0.50' },
];

const SINGING_MOUTHS: MouthShape[] = [
  'smirk',
  'smirk',
  'talk_e',
  'talk_a',
  'talk_o',
  'smirk',
];

export type RomanticMV6ViewsDemoProps = {
  /** Toggle warm amber-tinted thin round glasses */
  showTintedGlasses?: boolean;
  /** Toggle light masculine stubble */
  showStubble?: boolean;
  /** Toggle subtle singing lip-sync cycle */
  singingCycle?: boolean;
};

export const DEFAULT_ROMANTIC_MV_6VIEWS_PROPS: RomanticMV6ViewsDemoProps = {
  showTintedGlasses: false,
  showStubble: false,
  singingCycle: false,
};

export const RomanticMV6ViewsDemo: React.FC<RomanticMV6ViewsDemoProps> = ({
  showTintedGlasses = false,
  showStubble = false,
  singingCycle = false,
}) => {
  const frame = useCurrentFrame();

  const appearance: CharacterAppearance = useMemo(
    () => ({
      id: 'romantic-mv-dreamy-scholar',
      strokeWidth: 3,
      strokeColor: '#18181B',
      colors: {
        skin: '#EFC2A0',
        hair: '#221C1A',
        beard: '#221C1A',
        shirt: '#1E2430',
        pants: '#111827',
        shoes: '#3B2F2F',
        accent: '#F4F4F0',
      },
      proportions: {
        headRadius: 54,
        torsoHeight: 134,
        shoulderWidth: 88,
        armLength: 132,
        legLength: 162,
      },
      styles: {
        headShape: 'square_jaw',
        hairStyle: 'middle_part',
        beardStyle: showStubble ? 'stubble' : 'none',
        outfitStyle: 'open_jacket',
        browAsymmetry: 2.5,
        beautyMark: 'under_eye_left',
      },
      accessories: {
        hat: null,
        glasses: showTintedGlasses ? 'tinted_round' : null,
        earring: 'hoop_left',
        necklace: 'pendant',
        leftWrist: 'watch',
        rightWrist: null,
        leftHandProp: null,
        rightHandProp: null,
      },
    }),
    [showTintedGlasses, showStubble]
  );

  const mouthOverride: MouthShape = singingCycle
    ? SINGING_MOUTHS[Math.floor(frame / 22) % SINGING_MOUTHS.length]
    : 'smirk';

  const gentleHeadTilt = Math.sin(frame / 28) * 1.8;
  const gentleBreath = 1 + Math.sin(frame / 24) * 0.012;

  return (
    <>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 55%, #E2E8F0 100%)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Header */}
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
          <div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: -0.4,
              }}
            >
              Thư Sinh Mơ Màng · MV Ballad 6-View Turnaround
            </div>
            <div style={{ fontSize: 15, color: '#475569', marginTop: 3 }}>
              middle_part (chẻ mái ngắn) · dreamy (half-lidded) · beautyMark (under_eye_left) · earring (hoop_left) · open_jacket (Tee + Open Jacket)
              {showTintedGlasses ? ' · tinted_round' : ''}
            </div>
          </div>
          <div
            style={{
              background: '#1E293B',
              color: '#F8FAFC',
              padding: '8px 16px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            6 Canonical Views · 100% Modular Rig
          </div>
        </div>
      
        {/* 3x2 Grid of all 6 views */}
        <div
          style={{
            position: 'absolute',
            top: 98,
            left: 36,
            right: 36,
            bottom: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(2, 1fr)',
            gap: 20,
          }}
        >
          {SIX_VIEWS.map((item) => {
            const { turnX, isBack } = resolveViewParameters(item.view);
            const pose = resolvePoseForView(
              'idle',
              turnX,
              appearance.proportions,
              isBack,
              appearance.accessories
            );
      
            const performance: CharacterPerformance = {
              view: item.view,
              emotion: 'dreamy',
              mouthOverride,
              bodyLean: pose.bodyLean,
              squashY: pose.squashY * gentleBreath,
              headTilt: pose.headTilt + gentleHeadTilt,
              leftArmTarget: pose.leftArmTarget,
              rightArmTarget: pose.rightArmTarget,
              leftLegTarget: pose.leftLegTarget,
              rightLegTarget: pose.rightLegTarget,
              leftHand: pose.leftHand,
              rightHand: pose.rightHand,
            };
      
            return (
              <div
                key={item.view}
                style={{
                  position: 'relative',
                  background: '#FFFFFF',
                  borderRadius: 20,
                  border: '2px solid #CBD5E1',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 14,
                    background: '#0F172A',
                    color: '#FFFFFF',
                    padding: '5px 12px',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    zIndex: 2,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 14,
                    color: '#64748B',
                    fontSize: 12,
                    fontWeight: 600,
                    zIndex: 2,
                  }}
                >
                  {item.tag}
                </div>
      
                <svg
                  width="100%"
                  height="100%"
                  viewBox="-220 -290 440 500"
                  style={{ display: 'block' }}
                >
                  <ellipse cx={0} cy={170} rx={64} ry={12} fill="#CBD5E1" opacity={0.55} />
                  <Character
                    appearance={appearance}
                    performance={performance}
                    x={0}
                    y={10}
                    scale={0.96}
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{ position: 'absolute' }}
        hidden
      />
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{ position: 'absolute' }}
        hidden
      />
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{ position: 'absolute' }}
        hidden
      />
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{ position: 'absolute' }}
        hidden
      />
    </>
  );
};
