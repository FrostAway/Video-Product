import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  DEFAULT_CHARACTER,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
} from '@pinla/character-kit/types';

const STROKE = '#1E293B';

const SLUMP_CHAR: CharacterAppearance = {
  ...DEFAULT_CHARACTER,
  id: 'slump-desk-6views',
  styles: {
    headShape: 'oval',
    hairStyle: 'wolf_cut',
    outfitStyle: 'hoodie',
  },
  colors: {
    skin: '#F4C5A1',
    hair: '#4A2C20',
    shirt: '#254C85',
    accent: '#1E3A63',
    pants: '#334155',
    shoes: '#475569',
  },
  accessories: {
    hat: null,
    glasses: null,
    necklace: null,
    leftWrist: null,
    rightWrist: null,
  },
};

const SIX_VIEWS: Array<{ view: CharacterView; label: string }> = [
  { view: 'front', label: 'FRONT VIEW' },
  { view: 'back', label: 'BACK VIEW' },
  { view: 'three_quarter_left', label: '3/4 LEFT VIEW' },
  { view: 'three_quarter_right', label: '3/4 RIGHT VIEW' },
  { view: 'side_left', label: 'SIDE LEFT VIEW' },
  { view: 'side_right', label: 'SIDE RIGHT VIEW' },
];

const DeskChairScene: React.FC<{ view: CharacterView; label: string }> = ({
  view,
  label,
}) => {
  const { turnX, isBack } = resolveViewParameters(view);
  const charAppearance: CharacterAppearance = {
    ...SLUMP_CHAR,
    id: `slump-desk-${view}`,
  };
  const pose = resolvePoseForView('slump_desk', turnX, charAppearance.proportions, isBack);
  const perf: CharacterPerformance = {
    view,
    emotion: 'tired_monday',
    mouthOverride: 'sad',
    ...pose,
  };

  const isFront = !isBack && Math.abs(turnX) <= 0.15;
  const isSide = !isBack && Math.abs(turnX) >= 0.85;
  const isTQ = !isBack && !isFront && !isSide;
  const dir = turnX < 0 ? -1 : 1;

  // Character anchor inside 560x400 panel (ground line at y=356)
  const charX = isFront || isBack ? 280 : 280 - dir * (isSide ? 42 : 34);
  const charY = 266;
  const scale = 0.76;

  // Desk top height aligns cleanly right under the slumped face-down head / resting cheek
  const deskTopY = isFront ? 174 : isBack ? 196 : isTQ ? 218 : 224;
  const floorY = 356;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '2px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px 14px',
        overflow: 'hidden',
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 560 400" style={{ display: 'block' }}>
        {/* Horizontal reference guidelines */}
        <line x1={30} y1={floorY} x2={530} y2={floorY} stroke="#CBD5E1" strokeWidth={2.5} />
        <line
          x1={30}
          y1={deskTopY}
          x2={530}
          y2={deskTopY}
          stroke="#E2E8F0"
          strokeWidth={1.5}
          strokeDasharray="6 6"
        />

        {/* BACK VIEW: Desk behind character, Chair backrest in front of character */}
        {isBack && (
          <>
            <g>
              <rect x={125} y={deskTopY} width={310} height={20} rx={3} fill="#925A30" stroke={STROKE} strokeWidth={3} />
              <rect x={142} y={deskTopY + 20} width={16} height={floorY - deskTopY - 20} fill="#784723" stroke={STROKE} strokeWidth={3} />
              <rect x={402} y={deskTopY + 20} width={16} height={floorY - deskTopY - 20} fill="#784723" stroke={STROKE} strokeWidth={3} />
            </g>
            <Character
              appearance={charAppearance}
              performance={perf}
              x={charX}
              y={charY}
              scale={scale}
            />
            {/* Chair behind-body backrest in Back view */}
            <g>
              <rect x={222} y={210} width={116} height={58} rx={10} fill="#A3683B" stroke={STROKE} strokeWidth={3} />
              <rect x={236} y={224} width={88} height={24} rx={6} fill="none" stroke={STROKE} strokeWidth={2.5} />
              <line x1={228} y1={268} x2={218} y2={floorY} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
              <line x1={332} y1={268} x2={342} y2={floorY} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
            </g>
          </>
        )}

        {/* FRONT VIEW: Chair behind, Character body & limp arms, Desk top cutting across chest below cheek */}
        {isFront && (
          <>
            <g>
              <rect x={228} y={258} width={104} height={18} rx={4} fill="#8C542A" stroke={STROKE} strokeWidth={3} />
              <line x1={236} y1={276} x2={228} y2={floorY} stroke="#64748B" strokeWidth={5.5} strokeLinecap="round" />
              <line x1={324} y1={276} x2={332} y2={floorY} stroke="#64748B" strokeWidth={5.5} strokeLinecap="round" />
            </g>
            <Character
              appearance={charAppearance}
              performance={perf}
              x={charX}
              y={charY}
              scale={scale}
            />
            {/* Desk table in front of torso/lap, right below resting cheek */}
            <g>
              <rect x={125} y={deskTopY} width={310} height={18} rx={3} fill="#A3683B" stroke={STROKE} strokeWidth={3} />
              <rect x={140} y={deskTopY + 18} width={280} height={18} fill="#7C4924" stroke={STROKE} strokeWidth={3} />
              <rect x={142} y={deskTopY + 36} width={16} height={floorY - deskTopY - 36} fill="#784723" stroke={STROKE} strokeWidth={3} />
              <rect x={402} y={deskTopY + 36} width={16} height={floorY - deskTopY - 36} fill="#784723" stroke={STROKE} strokeWidth={3} />
            </g>
          </>
        )}

        {/* 3/4 & SIDE VIEWS: Chair behind hip, Desk in front of chest/lap, Character slumped over desk with limp arms hanging down */}
        {(isTQ || isSide) && (
          <>
            {/* Chair on back side of character */}
            <g>
              <path
                d={
                  dir > 0
                    ? `M ${charX - 78} 198 L ${charX - 66} 276 L ${charX + 18} 276 L ${charX + 18} 292 L ${charX - 80} 292 L ${charX - 94} 198 Z`
                    : `M ${charX + 78} 198 L ${charX + 66} 276 L ${charX - 18} 276 L ${charX - 18} 292 L ${charX + 80} 292 L ${charX + 94} 198 Z`
                }
                fill="#A3683B"
                stroke={STROKE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <line x1={charX - dir * 70} y1={292} x2={charX - dir * 82} y2={floorY} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
              <line x1={charX + dir * 10} y1={292} x2={charX + dir * 14} y2={floorY} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
            </g>

            {/* Desk positioned cleanly under the slumped head */}
            <g>
              <rect
                x={dir > 0 ? charX + 46 : charX - 226}
                y={deskTopY}
                width={180}
                height={18}
                rx={3}
                fill="#A3683B"
                stroke={STROKE}
                strokeWidth={3}
              />
              <rect
                x={dir > 0 ? charX + 56 : charX - 216}
                y={deskTopY + 18}
                width={160}
                height={18}
                fill="#7C4924"
                stroke={STROKE}
                strokeWidth={3}
              />
              <rect
                x={dir > 0 ? charX + 58 : charX - 214}
                y={deskTopY + 36}
                width={15}
                height={floorY - deskTopY - 36}
                fill="#784723"
                stroke={STROKE}
                strokeWidth={3}
              />
              <rect
                x={dir > 0 ? charX + 199 : charX - 73}
                y={deskTopY + 36}
                width={15}
                height={floorY - deskTopY - 36}
                fill="#784723"
                stroke={STROKE}
                strokeWidth={3}
              />
            </g>

            <Character
              appearance={charAppearance}
              performance={perf}
              x={charX}
              y={charY}
              scale={scale}
            />
          </>
        )}
      </svg>
      <div
        style={{
          fontSize: 18,
          fontWeight: 900,
          color: '#0F172A',
          fontFamily: 'system-ui, sans-serif',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const SlumpDesk6ViewsDemo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        padding: '22px 32px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        boxSizing: 'border-box',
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
            fontSize: 26,
            fontWeight: 900,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          Character-Kit · slump_desk 6-View Turnaround
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#475569',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          Front · Back · 3/4 Left · 3/4 Right · Side Left · Side Right
        </span>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gridTemplateRows: 'repeat(2, 1fr)',
          gap: 16,
        }}
      >
        {SIX_VIEWS.map((item) => (
          <DeskChairScene key={item.view} view={item.view} label={item.label} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
