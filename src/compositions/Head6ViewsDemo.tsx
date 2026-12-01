import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  TEN_CHARACTER_PRESETS,
  TEN_CHARACTER_PRESETS_BATCH_2,
  TEN_CHARACTER_PRESETS_BATCH_3,
} from '@pinla/character-kit/presets/characters';
import { DEFAULT_CHARACTER, resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
  HairStyle,
  MouthShape,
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

const MOUTH_CYCLE: MouthShape[] = [
  'neutral',
  'smile',
  'talk_a',
  'talk_e',
  'talk_o',
];

export type Head6ViewsDemoProps = {
  /** Auto-cycle 4 separate characters (Clean, Beard, Glasses, Hat) across frames 0..239 */
  autoShowcase?: boolean;
  /** Index into ALL_CHARACTERS (0 = Default Hero, 1..30 = 30 presets) when autoShowcase is false */
  characterIndex?: number;
  /** Override headShape to inspect 'round' | 'oval' | 'square_jaw', or 'preset' */
  headShapeOverride?: 'preset' | 'round' | 'oval' | 'square_jaw';
  /** Override hairStyle or use 'preset' */
  hairStyleOverride?: 'preset' | HairStyle;
  /** Facial emotion preset */
  emotion?: EmotionType;
  /** Cycle mouth shapes over time to inspect lip-sync & beard clearance */
  animateLipSync?: boolean;
  /** Toggle glasses on/off when autoShowcase is false */
  showGlasses?: boolean;
  /** Toggle hat on/off when autoShowcase is false */
  showHat?: boolean;
  /** Optional vertical eyebrow asymmetry in px (0 = symmetrical, e.g. 2 or 3 for expressive tilt) */
  browAsymmetry?: number;
};

export const DEFAULT_HEAD_6VIEWS_DEMO_PROPS: Head6ViewsDemoProps = {
  autoShowcase: true,
  characterIndex: 0,
  headShapeOverride: 'preset',
  hairStyleOverride: 'preset',
  emotion: 'neutral',
  animateLipSync: false,
  showGlasses: false,
  showHat: false,
  browAsymmetry: 0,
};

const SHOWCASE_SLOTS = [
  {
    frameRange: 'Frames 0–59',
    title: '01 · Clean Base (No Beard / Glasses / Hat)',
    beardStyle: 'none' as const,
    glasses: null,
    hat: null,
    hairStyle: 'side_part' as const,
    headShape: 'oval' as const,
    skin: '#FCD5B5',
    hairColor: '#1E293B',
  },
  {
    frameRange: 'Frames 60–119',
    title: '02 · Beard Character (full_beard)',
    beardStyle: 'full_beard' as const,
    glasses: null,
    hat: null,
    hairStyle: 'short_spiky' as const,
    headShape: 'square_jaw' as const,
    skin: '#F1C27D',
    hairColor: '#3B2F2F',
  },
  {
    frameRange: 'Frames 120–179',
    title: '03 · Glasses Character (round)',
    beardStyle: 'none' as const,
    glasses: 'round' as const,
    hat: null,
    hairStyle: 'side_part' as const,
    headShape: 'round' as const,
    skin: '#FCD5B5',
    hairColor: '#4A2C2A',
  },
  {
    frameRange: 'Frames 180–239',
    title: '04 · Hat Character (cap)',
    beardStyle: 'none' as const,
    glasses: null,
    hat: 'cap' as const,
    hairStyle: 'side_part' as const,
    headShape: 'oval' as const,
    skin: '#F5CBA7',
    hairColor: '#1E293B',
  },
];

export const Head6ViewsDemo: React.FC<Head6ViewsDemoProps> = ({
  autoShowcase = true,
  characterIndex = 0,
  headShapeOverride = 'preset',
  hairStyleOverride = 'preset',
  emotion = 'neutral',
  animateLipSync = false,
  showGlasses = false,
  showHat = false,
  browAsymmetry = 0,
}) => {
  const frame = useCurrentFrame();

  const safeIdx =
    ((characterIndex % ALL_CHARACTERS.length) + ALL_CHARACTERS.length) %
    ALL_CHARACTERS.length;
  const selectedChar = ALL_CHARACTERS[safeIdx];
  const slotIdx = Math.floor(frame / 60) % SHOWCASE_SLOTS.length;
  const activeSlot = SHOWCASE_SLOTS[slotIdx];

  const appearance: CharacterAppearance = useMemo(() => {
    if (autoShowcase) {
      return {
        ...DEFAULT_CHARACTER,
        id: `head-demo-${slotIdx}`,
        colors: {
          ...DEFAULT_CHARACTER.colors,
          skin: activeSlot.skin,
          hair: activeSlot.hairColor,
        },
        styles: {
          ...DEFAULT_CHARACTER.styles,
          headShape:
            headShapeOverride === 'preset'
              ? activeSlot.headShape
              : headShapeOverride,
          hairStyle:
            hairStyleOverride === 'preset'
              ? activeSlot.hairStyle
              : hairStyleOverride,
          beardStyle: activeSlot.beardStyle,
          browAsymmetry,
        },
        accessories: {
          ...DEFAULT_CHARACTER.accessories,
          hat: activeSlot.hat,
          glasses: activeSlot.glasses,
        },
      };
    }

    return {
      ...selectedChar.appearance,
      styles: {
        ...selectedChar.appearance.styles,
        headShape:
          headShapeOverride === 'preset'
            ? selectedChar.appearance.styles.headShape
            : headShapeOverride,
        hairStyle:
          hairStyleOverride === 'preset'
            ? selectedChar.appearance.styles.hairStyle
            : hairStyleOverride,
        browAsymmetry,
      },
      accessories: {
        ...selectedChar.appearance.accessories,
        hat: showHat ? selectedChar.appearance.accessories.hat : null,
        glasses: showGlasses ? selectedChar.appearance.accessories.glasses : null,
      },
    };
  }, [
    autoShowcase,
    slotIdx,
    activeSlot,
    selectedChar,
    headShapeOverride,
    hairStyleOverride,
    showHat,
    showGlasses,
    browAsymmetry,
  ]);

  const mouthOverride: MouthShape | undefined = animateLipSync
    ? MOUTH_CYCLE[Math.floor(frame / 18) % MOUTH_CYCLE.length]
    : undefined;

  const headScale = 2.05;
  const { torsoHeight, headRadius } = appearance.proportions;
  const headOffsetFromPelvis = (torsoHeight + headRadius * 1.22) * headScale;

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
            6-View Head Close-Up ·{' '}
            {autoShowcase
              ? `${activeSlot.title} (${activeSlot.frameRange})`
              : selectedChar.label}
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
            headShape: {appearance.styles.headShape} · hair:{' '}
            {appearance.styles.hairStyle}
            {appearance.styles.beardStyle &&
            appearance.styles.beardStyle !== 'none'
              ? ` · beard: ${appearance.styles.beardStyle}`
              : ''}
            {appearance.accessories.glasses
              ? ` · glasses: ${appearance.accessories.glasses}`
              : ''}
            {appearance.accessories.hat
              ? ` · hat: ${appearance.accessories.hat}`
              : ''}
          </div>
        </div>
      
        {/* 3x2 Head Close-Up Grid */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            {SIX_VIEWS.map((item, idx) => {
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const cx = 340 + col * 620;
              const cardTop = row === 0 ? 84 : 566;
              return (
                <clipPath key={`clip-${item.view}`} id={`head-card-clip-${idx}`}>
                  <rect
                    x={cx - 280}
                    y={cardTop + 56}
                    width={560}
                    height={390}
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
              emotion,
              mouthOverride,
              ...pose,
            };
      
            // Place headCenter right in the middle of the card viewport
            const targetHeadCenterY = cardTop + 266;
            const pelvisY = targetHeadCenterY + headOffsetFromPelvis;
      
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
      
                {/* Subtle center alignment crosshairs behind head */}
                <line
                  x1={cx}
                  y1={cardTop + 66}
                  x2={cx}
                  y2={cardTop + 440}
                  stroke="#E2E8F0"
                  strokeWidth={1.5}
                  strokeDasharray="6 6"
                />
                <line
                  x1={cx - 260}
                  y1={targetHeadCenterY}
                  x2={cx + 260}
                  y2={targetHeadCenterY}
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
      
                {/* Cropped Head-Only Close-Up */}
                <g clipPath={`url(#head-card-clip-${idx})`}>
                  <Character
                    appearance={appearance}
                    performance={performance}
                    x={cx}
                    y={pelvisY}
                    scale={headScale}
                  />
                </g>
              </g>
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};
