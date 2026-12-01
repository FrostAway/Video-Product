import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  CharacterA,
  CharacterAExpression,
  CharacterAOutfit,
  CharacterAPose,
  CharacterView6,
} from './CharacterA';
import {
  CharacterB,
  CharacterBExpression,
  CharacterBHair,
  CharacterBOutfit,
  CharacterBPose,
} from './CharacterB';

const SIX_VIEWS: Array<{ view: CharacterView6; label: string }> = [
  { view: 'front', label: '1 · Front' },
  { view: '3/4-left', label: '2 · 3/4 Left' },
  { view: 'side-left', label: '3 · Side Left' },
  { view: 'back', label: '4 · Back' },
  { view: 'side-right', label: '5 · Side Right' },
  { view: '3/4-right', label: '6 · 3/4 Right' },
];

const CHAR_A_OUTFITS: Array<{ outfit: CharacterAOutfit; label: string }> = [
  { outfit: 'work_commute', label: 'work_commute (Oxford + Trench)' },
  { outfit: 'work_office', label: 'work_office (Oxford Shirt)' },
  { outfit: 'casual_travel', label: 'casual_travel (Cream Tee + Navy Jacket)' },
];

const CHAR_B_LOOKS: Array<{
  outfit: CharacterBOutfit;
  hair: CharacterBHair;
  label: string;
}> = [
  {
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'Hero Outfit: home_oversized_sweater + home_bun',
  },
  {
    outfit: 'home_lounge',
    hair: 'home_bun',
    label: 'home_lounge (Cream Top + Lounge Pants + Socks) + home_bun',
  },
  {
    outfit: 'street_night',
    hair: 'street_down',
    label: 'street_night (Caramel Coat + Turtleneck + Crossbody) + street_down',
  },
];

const CHAR_A_MATRIX: Array<{
  pose: CharacterAPose;
  expression: CharacterAExpression;
  label: string;
}> = [
  { pose: 'standing_idle', expression: 'happy_bright', label: 'standing_idle / happy_bright' },
  { pose: 'walk_cycle', expression: 'relaxed_closed', label: 'walk_cycle / relaxed_closed' },
  { pose: 'train_hold_rail', expression: 'gentle_patient', label: 'train_hold_rail / gentle_patient' },
  { pose: 'sitting_work', expression: 'stressed', label: 'sitting_work / stressed' },
  { pose: 'sitting_lean_wall', expression: 'exhausted', label: 'sitting_lean_wall / exhausted' },
  { pose: 'facepalm', expression: 'stressed', label: 'facepalm / stressed' },
  { pose: 'hug_reunion', expression: 'excited_emotional', label: 'hug_reunion / excited_emotional' },
];

const CHAR_B_MATRIX: Array<{
  pose: CharacterBPose;
  expression: CharacterBExpression;
  outfit: CharacterBOutfit;
  hair: CharacterBHair;
  label: string;
}> = [
  {
    pose: 'standing_idle',
    expression: 'soft_smile',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'standing_idle / soft_smile',
  },
  {
    pose: 'walk_cycle',
    expression: 'radiant_happy',
    outfit: 'street_night',
    hair: 'street_down',
    label: 'walk_cycle / radiant_happy',
  },
  {
    pose: 'sitting_chin_rest',
    expression: 'wistful_sad',
    outfit: 'home_lounge',
    hair: 'home_bun',
    label: 'sitting_chin_rest / wistful_sad',
  },
  {
    pose: 'put_on_earbud',
    expression: 'soft_smile',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'put_on_earbud / soft_smile',
  },
  {
    pose: 'wrap_sweater',
    expression: 'hurt_pouty',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'wrap_sweater / hurt_pouty',
  },
  {
    pose: 'lying_sleep',
    expression: 'peaceful_sleep',
    outfit: 'home_lounge',
    hair: 'home_bun',
    label: 'lying_sleep / peaceful_sleep',
  },
  {
    pose: 'sitting_curled_sofa',
    expression: 'wistful_sad',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'sitting_curled_sofa / wistful_sad',
  },
  {
    pose: 'sitting_floor_hug_knees',
    expression: 'crying_teary',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'sitting_floor_hug_knees / crying_teary',
  },
  {
    pose: 'reach_door_handle',
    expression: 'overwhelmed_joy',
    outfit: 'street_night',
    hair: 'street_down',
    label: 'reach_door_handle / overwhelmed_joy',
  },
  {
    pose: 'hug_reunion',
    expression: 'overwhelmed_joy',
    outfit: 'home_oversized_sweater',
    hair: 'home_bun',
    label: 'hug_reunion / overwhelmed_joy',
  },
];

const GridBackdrop: React.FC = () => (
  <svg
    width="1920"
    height="1080"
    viewBox="0 0 1920 1080"
    style={{ position: 'absolute', inset: 0, zIndex: 0 }}
  >
    <defs>
      <pattern id="allf-grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path
          d="M 48 0 L 0 0 0 48"
          fill="none"
          stroke="rgba(255, 255, 255, 0.06)"
          strokeWidth="1"
        />
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="#2A2E37" />
    <rect width="1920" height="1080" fill="url(#allf-grid)" />
  </svg>
);

const HeaderBar: React.FC<{
  title: string;
  subtitle: string;
  badge: string;
  frame: number;
}> = ({ title, subtitle, badge, frame }) => (
  <div
    style={{
      position: 'absolute',
      top: 30,
      left: 52,
      right: 52,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: '#F7F1E5',
      fontFamily: '"Inter", "Segoe UI", sans-serif',
      zIndex: 10,
    }}
  >
    <div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.01em' }}>
        {title}
      </div>
      <div style={{ fontSize: 18, color: '#DCE6EA', opacity: 0.88, marginTop: 4 }}>
        {subtitle}
      </div>
    </div>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        style={{
          padding: '8px 16px',
          borderRadius: 8,
          backgroundColor: 'rgba(244, 162, 97, 0.16)',
          border: '1px solid #F4A261',
          color: '#F4B860',
          fontSize: 17,
          fontWeight: 600,
        }}
      >
        {badge}
      </div>
      <div style={{ fontSize: 16, color: '#94A3B8', fontWeight: 600 }}>
        F{String(frame).padStart(3, '0')} / 180
      </div>
    </div>
  </div>
);

export const CharacterShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  // Segment 1: 0 - 59 (Character A across all 6 views + 3 outfits)
  if (frame < 60) {
    const outfitIdx = Math.min(2, Math.floor(frame / 20));
    const activeOutfit = CHAR_A_OUTFITS[outfitIdx];

    return (
      <AbsoluteFill style={{ backgroundColor: '#2A2E37' }}>
        <GridBackdrop />
        <HeaderBar
          title="Character A (Male — Daytime City) · 6-View Turnaround"
          subtitle={`Outfit ${outfitIdx + 1}/3: ${activeOutfit.label} | Earbud ON`}
          badge="FRAMES 0–59"
          frame={frame}
        />

        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'relative', zIndex: 1 }}
        >
          <line
            x1={80}
            y1={845}
            x2={1840}
            y2={845}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={2}
          />
          {SIX_VIEWS.map((v, idx) => {
            const cx = 210 + idx * 300;
            return (
              <g key={v.view}>
                <CharacterA
                  view={v.view}
                  outfit={activeOutfit.outfit}
                  expression="gentle_patient"
                  pose="standing_idle"
                  hasEarbud
                  x={cx}
                  y={555}
                  scale={1.12}
                  idSuffix={`showcase-a-${idx}`}
                />
                <text
                  x={cx}
                  y={905}
                  textAnchor="middle"
                  fill="#DCE6EA"
                  fontSize={22}
                  fontWeight={600}
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {v.label}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Segment 2: 60 - 119 (Character B across all 6 views + 3 outfits & 2 hairstyles)
  if (frame < 120) {
    const local = frame - 60;
    const lookIdx = local < 25 ? 0 : local < 42 ? 1 : 2;
    const activeLook = CHAR_B_LOOKS[lookIdx];

    return (
      <AbsoluteFill style={{ backgroundColor: '#2A2E37' }}>
        <GridBackdrop />
        <HeaderBar
          title="Character B (Female — Nighttime City) · 6-View Turnaround"
          subtitle={`Look ${lookIdx + 1}/3: ${activeLook.label} | Earbud ON`}
          badge="FRAMES 60–119"
          frame={frame}
        />

        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'relative', zIndex: 1 }}
        >
          <line
            x1={80}
            y1={845}
            x2={1840}
            y2={845}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={2}
          />
          {SIX_VIEWS.map((v, idx) => {
            const cx = 210 + idx * 300;
            return (
              <g key={v.view}>
                <CharacterB
                  view={v.view}
                  outfit={activeLook.outfit}
                  hair={activeLook.hair}
                  expression="soft_smile"
                  pose="standing_idle"
                  hasEarbud
                  x={cx}
                  y={590}
                  scale={1.12}
                  idSuffix={`showcase-b-${idx}`}
                />
                <text
                  x={cx}
                  y={905}
                  textAnchor="middle"
                  fill="#DCE6EA"
                  fontSize={22}
                  fontWeight={600}
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {v.label}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Segment 3A: 120 - 149 (Character A Expressions & Poses Matrix)
  if (frame < 150) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#2A2E37' }}>
        <GridBackdrop />
        <HeaderBar
          title="Expression & Key Pose Matrix — Character A (7 Poses · 6 Expressions)"
          subtitle="standing_idle, walk_cycle, train_hold_rail, sitting_work, sitting_lean_wall, facepalm, hug_reunion"
          badge="FRAMES 120–149"
          frame={frame}
        />

        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'relative', zIndex: 1 }}
        >
          {CHAR_A_MATRIX.map((item, idx) => {
            const cx = 170 + idx * 260;
            return (
              <g key={item.pose}>
                <rect
                  x={cx - 115}
                  y={145}
                  width={230}
                  height={790}
                  rx={14}
                  fill="rgba(255,255,255,0.03)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={1.5}
                />
                <CharacterA
                  view={idx === 3 ? '3/4-right' : idx % 2 === 0 ? '3/4-right' : 'front'}
                  outfit={idx === 3 ? 'work_office' : idx === 6 ? 'casual_travel' : 'work_commute'}
                  expression={item.expression}
                  pose={item.pose}
                  hasEarbud
                  x={idx === 4 ? cx - 18 : cx}
                  y={idx === 3 || idx === 4 ? 585 : 550}
                  scale={0.95}
                  idSuffix={`matrix-a-${idx}`}
                />
                <text
                  x={cx}
                  y={885}
                  textAnchor="middle"
                  fill="#F7F1E5"
                  fontSize={16}
                  fontWeight={600}
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {item.pose}
                </text>
                <text
                  x={cx}
                  y={912}
                  textAnchor="middle"
                  fill="#F4B860"
                  fontSize={14}
                  fontWeight={500}
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {item.expression}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Segment 3B: 150 - 179 (Character B Expressions & Poses Matrix)
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A2E37' }}>
      <GridBackdrop />
      <HeaderBar
        title="Expression & Key Pose Matrix — Character B (10 Poses · 7 Expressions)"
        subtitle="All 10 poses & 7 expressions across Hero Sweater, Lounge Set, and Street Night outfits"
        badge="FRAMES 150–179"
        frame={frame}
      />

      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'relative', zIndex: 1 }}
      >
        {CHAR_B_MATRIX.map((item, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const cx = 230 + col * 365;
          const cy = row === 0 ? 318 : 753;
          const boxTop = row === 0 ? 125 : 560;
          const isSleeping = item.pose === 'lying_sleep';
          const isSeated =
            item.pose === 'sitting_chin_rest' ||
            item.pose === 'sitting_curled_sofa' ||
            item.pose === 'sitting_floor_hug_knees';
          return (
            <g key={item.pose}>
              <rect
                x={cx - 165}
                y={boxTop}
                width={330}
                height={410}
                rx={14}
                fill="rgba(255,255,255,0.03)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={1.5}
              />
              <CharacterB
                view={isSleeping ? '3/4-left' : idx % 2 === 0 ? '3/4-left' : 'front'}
                outfit={item.outfit}
                hair={item.hair}
                expression={item.expression}
                pose={item.pose}
                hasEarbud
                x={cx}
                y={isSleeping ? cy + 8 : isSeated ? cy + 32 : cy}
                scale={0.64}
                idSuffix={`matrix-b-${idx}`}
              />
              <text
                x={cx}
                y={boxTop + 372}
                textAnchor="middle"
                fill="#F7F1E5"
                fontSize={16}
                fontWeight={600}
                fontFamily="Inter, Segoe UI, sans-serif"
              >
                {item.pose}
              </text>
              <text
                x={cx}
                y={boxTop + 395}
                textAnchor="middle"
                fill="#F4B860"
                fontSize={14}
                fontWeight={500}
                fontFamily="Inter, Segoe UI, sans-serif"
              >
                {item.expression}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
