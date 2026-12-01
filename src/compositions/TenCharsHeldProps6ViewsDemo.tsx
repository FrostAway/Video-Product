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
  DEFAULT_CHARACTER,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';

const VIEW_CYCLE: Array<{
  view: CharacterView;
  label: string;
}> = [
  { view: 'front', label: '1 · Front' },
  { view: 'three_quarter_left', label: '2 · 3/4 Left' },
  { view: 'side_left', label: '3 · Side Left' },
  { view: 'back', label: '4 · Back' },
  { view: 'side_right', label: '5 · Side Right' },
  { view: 'three_quarter_right', label: '6 · 3/4 Right' },
];

const HELD_PROP_CHARACTERS: Array<{
  name: string;
  propLabel: string;
  pose: PosePresetName;
  emotion: EmotionType;
  appearance: CharacterAppearance;
}> = [
  {
    name: '01 · Minh',
    propLabel: 'coffee_cup (R)',
    pose: 'idle',
    emotion: 'neutral',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-01',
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
        outfitStyle: 'tshirt',
      },
      accessories: {
        hat: 'cap',
        rightHandProp: 'coffee_cup',
        leftWrist: 'watch',
      },
    },
  },
  {
    name: '02 · Linh',
    propLabel: 'paintbrush (R)',
    pose: 'wave_right',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-02',
      colors: {
        skin: '#FDE0C8',
        hair: '#4A2C2A',
        shirt: '#F43F5E',
        accent: '#FEF3C7',
        pants: '#334155',
        shoes: '#FFFFFF',
      },
      styles: {
        headShape: 'round',
        hairStyle: 'long_wavy',
        outfitStyle: 'apron',
      },
      accessories: {
        hat: 'beret',
        rightHandProp: 'paintbrush',
      },
    },
  },
  {
    name: '03 · Bảo',
    propLabel: 'phone (L)',
    pose: 'thinking',
    emotion: 'neutral',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-03',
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
        glasses: 'square',
        necklace: 'tie',
        leftHandProp: 'phone',
      },
    },
  },
  {
    name: '04 · Lan',
    propLabel: 'umbrella (R)',
    pose: 'idle',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-04',
      colors: {
        skin: '#FCD5B5',
        hair: '#3B2F2F',
        shirt: '#8B5CF6',
        accent: '#EDE9FE',
        pants: '#1E293B',
        shoes: '#EC4899',
      },
      styles: {
        headShape: 'oval',
        hairStyle: 'bob_cut',
        outfitStyle: 'hoodie',
      },
      accessories: {
        glasses: 'round',
        rightHandProp: 'umbrella',
      },
    },
  },
  {
    name: '05 · Hùng',
    propLabel: 'microphone (R)',
    pose: 'point_forward',
    emotion: 'laugh',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-05',
      colors: {
        skin: '#E0AC69',
        hair: '#18181B',
        beard: '#18181B',
        shirt: '#DC2626',
        accent: '#FDE047',
        pants: '#0F172A',
        shoes: '#FFFFFF',
      },
      styles: {
        headShape: 'square_jaw',
        hairStyle: 'pompadour',
        beardStyle: 'goatee',
        outfitStyle: 'tshirt',
      },
      accessories: {
        glasses: 'sunglasses',
        rightHandProp: 'microphone',
        leftWrist: 'bracelet',
      },
    },
  },
  {
    name: '06 · Thảo',
    propLabel: 'camera (L)',
    pose: 'idle',
    emotion: 'surprised',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-06',
      colors: {
        skin: '#FDE0C8',
        hair: '#7C2D12',
        shirt: '#10B981',
        accent: '#ECFDF5',
        pants: '#334155',
        shoes: '#F59E0B',
      },
      styles: {
        headShape: 'round',
        hairStyle: 'bun',
        outfitStyle: 'hoodie',
      },
      accessories: {
        hat: 'beanie',
        backpack: 'school',
        leftHandProp: 'camera',
      },
    },
  },
  {
    name: '07 · Khánh',
    propLabel: 'book (L)',
    pose: 'idle',
    emotion: 'smug',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-07',
      colors: {
        skin: '#F5CBA7',
        hair: '#312E81',
        beard: '#312E81',
        shirt: '#0D9488',
        accent: '#CCFBF1',
        pants: '#1E293B',
        shoes: '#78350F',
      },
      styles: {
        headShape: 'oval',
        hairStyle: 'side_part',
        beardStyle: 'mustache',
        outfitStyle: 'turtleneck',
      },
      accessories: {
        glasses: 'round',
        leftHandProp: 'book',
      },
    },
  },
  {
    name: '08 · Vy',
    propLabel: 'tennis_racket (R)',
    pose: 'wave_right',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-08',
      colors: {
        skin: '#FCD5B5',
        hair: '#1E293B',
        shirt: '#F97316',
        accent: '#FFFFFF',
        pants: '#0F172A',
        shoes: '#22C55E',
      },
      styles: {
        headShape: 'round',
        hairStyle: 'twin_tails',
        outfitStyle: 'tshirt',
      },
      accessories: {
        hat: 'headband',
        rightHandProp: 'tennis_racket',
        leftWrist: 'bracelet',
      },
    },
  },
  {
    name: '09 · Tuấn',
    propLabel: 'coffee_mug (R)',
    pose: 'idle',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-09',
      colors: {
        skin: '#D2A679',
        hair: '#18181B',
        shirt: '#475569',
        accent: '#E2E8F0',
        propColor: '#F59E0B',
        pants: '#18181B',
        shoes: '#334155',
      },
      styles: {
        headShape: 'square_jaw',
        hairStyle: 'short_spiky',
        outfitStyle: 'hoodie',
      },
      accessories: {
        hat: 'cap',
        rightHandProp: 'coffee_mug',
        leftWrist: 'watch',
      },
    },
  },
  {
    name: '10 · Mai',
    propLabel: 'shopping_bag (L)',
    pose: 'idle',
    emotion: 'happy',
    appearance: {
      ...DEFAULT_CHARACTER,
      id: 'prop-demo-10',
      colors: {
        skin: '#FDE0C8',
        hair: '#581C87',
        shirt: '#E11D48',
        accent: '#FFF1F2',
        pants: '#1E293B',
        shoes: '#BE123C',
      },
      styles: {
        headShape: 'oval',
        hairStyle: 'bob_cut',
        outfitStyle: 'suit_jacket',
      },
      accessories: {
        hat: 'fedora',
        necklace: 'pendant',
        leftHandProp: 'shopping_bag',
      },
    },
  },
];

export const TenCharsHeldProps6ViewsDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const framesPerView = Math.floor(durationInFrames / VIEW_CYCLE.length);
  const viewIdx = Math.min(
    VIEW_CYCLE.length - 1,
    Math.floor(frame / framesPerView)
  );
  const current = VIEW_CYCLE[viewIdx];
  const prev =
    VIEW_CYCLE[(viewIdx - 1 + VIEW_CYCLE.length) % VIEW_CYCLE.length];
  const localFrame = frame - viewIdx * framesPerView;

  const currParams = resolveViewParameters(current.view);
  const prevParams = resolveViewParameters(prev.view);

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
          top: 18,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 800, color: '#18181B' }}>
          10 Characters Holding Props · 6-View Turnaround Demo
        </div>
        <div
          style={{
            backgroundColor: '#18181B',
            color: '#FFFFFF',
            borderRadius: 10,
            padding: '7px 18px',
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          View {current.label} (turnX = {activeTurnX.toFixed(2)}
          {isBack ? ', isBack' : ''})
        </div>
      </div>

      {/* 2x5 Grid */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {HELD_PROP_CHARACTERS.map((entry, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const cx = 220 + col * 370;
          const cardTop = row === 0 ? 78 : 566;
          const charScale = 0.88;
          const pelvisY = cardTop + 312;
          const footBottomY =
            pelvisY + (entry.appearance.proportions.legLength + 12) * charScale;

          const poseConfig = resolvePoseForView(
            entry.pose,
            activeTurnX,
            entry.appearance.proportions,
            isBack,
            entry.appearance.accessories
          );

          const performance: CharacterPerformance = {
            view: current.view,
            customTurnX,
            emotion: entry.emotion,
            ...poseConfig,
          };

          return (
            <g key={entry.appearance.id}>
              <rect
                x={cx - 170}
                y={cardTop}
                width={340}
                height={464}
                rx={18}
                fill="#FFFFFF"
                stroke="#18181B"
                strokeWidth={2.5}
              />

              {/* Name & Held Prop Badge */}
              <rect
                x={cx - 156}
                y={cardTop + 12}
                width={134}
                height={26}
                rx={7}
                fill="#18181B"
              />
              <text
                x={cx - 89}
                y={cardTop + 30}
                textAnchor="middle"
                fontSize={13}
                fontWeight={800}
                fill="#FFFFFF"
              >
                {entry.name}
              </text>
              <text
                x={cx + 154}
                y={cardTop + 30}
                textAnchor="end"
                fontSize={12}
                fontWeight={700}
                fill="#2563EB"
              >
                {entry.propLabel}
              </text>

              {/* Ground Shadow at exact shoe sole */}
              <ellipse
                cx={cx}
                cy={footBottomY}
                rx={48}
                ry={8}
                fill="#CBD5E1"
                opacity={0.75}
              />

              <Character
                appearance={entry.appearance}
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
