import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { DEFAULT_CHARACTER, resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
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
  {
    view: 'three_quarter_right',
    label: '6 · 3/4 Right',
    tag: 'turnX = +0.50',
  },
];

const DEMO_CHARACTERS: Array<{
  frameRange: string;
  name: string;
  tag: string;
  emotion: EmotionType;
  appearance: CharacterAppearance;
}> = [
  {
    frameRange: 'Frames 0–59',
    name: '01 · Minh (Street)',
    tag: 'oval · side_part · cap · tshirt · watch',
    emotion: 'neutral',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'three-chars-minh',
      colors: {
        skin: '#FCD5B5',
        hair: '#1E293B',
        shirt: '#2563EB',
        accent: '#FACC15',
        pants: '#1E293B',
        shoes: '#FFFFFF',
      },
      styles: {
        headShape: 'oval',
        hairStyle: 'side_part',
        beardStyle: 'none',
        outfitStyle: 'tshirt',
      },
      accessories: {
        hat: 'cap',
        glasses: null,
        leftWrist: 'watch',
      },
    },
  },
  {
    frameRange: 'Frames 60–119',
    name: '02 · Linh (Creative)',
    tag: 'round · long_wavy · round glasses · hoodie · backpack',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'three-chars-linh',
      colors: {
        skin: '#FDE0C8',
        hair: '#4A2C2A',
        shirt: '#EC4899',
        accent: '#FDF2F8',
        pants: '#334155',
        shoes: '#F43F5E',
      },
      styles: {
        headShape: 'round',
        hairStyle: 'long_wavy',
        beardStyle: 'none',
        outfitStyle: 'hoodie',
      },
      accessories: {
        hat: null,
        glasses: 'round',
        backpack: 'school',
      },
    },
  },
  {
    frameRange: 'Frames 120–179',
    name: '03 · Bảo (Architect)',
    tag: 'square_jaw · short_spiky · chin_strap · square glasses · suit_jacket · tie',
    emotion: 'neutral',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'three-chars-bao',
      colors: {
        skin: '#E8B892',
        hair: '#27272A',
        beard: '#27272A',
        shirt: '#334155',
        accent: '#F8FAFC',
        pants: '#18181B',
        shoes: '#451A03',
      },
      styles: {
        headShape: 'square_jaw',
        hairStyle: 'short_spiky',
        beardStyle: 'chin_strap',
        outfitStyle: 'suit_jacket',
      },
      accessories: {
        hat: null,
        glasses: 'square',
        necklace: 'tie',
        rightWrist: 'watch',
      },
    },
  },
];

export const ThreeChars6ViewsDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const slotIdx = Math.floor(frame / 60) % DEMO_CHARACTERS.length;
  const activeChar = DEMO_CHARACTERS[slotIdx];
  const charScale = 0.88;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F4F6FA',
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 800, color: '#18181B' }}>
          Full-Body 6-View Turnaround · {activeChar.name} ({activeChar.frameRange})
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
          }}
        >
          {activeChar.tag}
        </div>
      </div>

      {/* 3x2 Full-Body Grid */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          {SIX_VIEWS.map((item, idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const cx = 340 + col * 620;
            const cardTop = row === 0 ? 84 : 566;
            return (
              <clipPath key={`clip-${item.view}`} id={`fullbody-card-clip-${idx}`}>
                <rect
                  x={cx - 280}
                  y={cardTop + 44}
                  width={560}
                  height={404}
                  rx={14}
                />
              </clipPath>
            );
          })}
        </defs>

        {SIX_VIEWS.map((item, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const cx = 340 + col * 620;
          const cardTop = row === 0 ? 84 : 566;
          const pelvisY = cardTop + 286;
          const footBottomY =
            pelvisY + (activeChar.appearance.proportions.legLength + 12) * charScale;

          const { turnX, isBack } = resolveViewParameters(item.view);
          const pose = resolvePoseForView(
            'idle',
            turnX,
            activeChar.appearance.proportions,
            isBack,
            activeChar.appearance.accessories
          );
          const performance: CharacterPerformance = {
            view: item.view,
            emotion: activeChar.emotion,
            ...pose,
          };

          return (
            <g key={item.view}>
              {/* Card Frame */}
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

              {/* Subtle center alignment line */}
              <line
                x1={cx}
                y1={cardTop + 56}
                x2={cx}
                y2={cardTop + 440}
                stroke="#E2E8F0"
                strokeWidth={1.5}
                strokeDasharray="6 6"
              />

              {/* View Title Pill */}
              <rect
                x={cx - 265}
                y={cardTop + 14}
                width={175}
                height={32}
                rx={8}
                fill="#18181B"
              />
              <text
                x={cx - 177}
                y={cardTop + 35}
                textAnchor="middle"
                fontSize={15}
                fontWeight={800}
                fill="#FFFFFF"
              >
                {item.label}
              </text>
              <text
                x={cx + 260}
                y={cardTop + 35}
                textAnchor="end"
                fontSize={14}
                fontWeight={700}
                fill="#64748B"
              >
                {item.tag}
              </text>

              {/* Ground Shadow (lowest layer at exact shoe sole footBottomY) + Full-Body Character */}
              <g clipPath={`url(#fullbody-card-clip-${idx})`}>
                <ellipse
                  cx={cx}
                  cy={footBottomY}
                  rx={54}
                  ry={9}
                  fill="#CBD5E1"
                  opacity={0.75}
                />
                <Character
                  appearance={activeChar.appearance}
                  performance={performance}
                  x={cx}
                  y={pelvisY}
                  scale={charScale}
                />
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
