import React from 'react';
import { AbsoluteFill } from 'remotion';

export interface CubiclePeekStageProps {
  /** Character standing behind the cubicle partition wall (framed waist-up). */
  children?: React.ReactNode;
  /** Optional SlackPopup or notification card anchored above the character. */
  popupSlot?: React.ReactNode;
}

/**
 * Open-plan office stage with distant desks, pendant lights, and a foreground
 * fabric cubicle partition wall where a coworker pops up waist-up.
 */
export const CubiclePeekStage: React.FC<CubiclePeekStageProps> = ({
  children,
  popupSlot,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
      {/* Background Open-Plan Office */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <rect width={1080} height={1920} fill="#EEF2FF" />

        {/* Glass Conference Room Wall (left/center depth) */}
        <rect
          x={60}
          y={200}
          width={960}
          height={760}
          rx={12}
          fill="#E0E7FF"
          stroke="#CBD5E1"
          strokeWidth={4}
        />
        {[300, 540, 780].map((gx) => (
          <line
            key={gx}
            x1={gx}
            y1={200}
            x2={gx}
            y2={960}
            stroke="#CBD5E1"
            strokeWidth={4}
          />
        ))}

        {/* Ceiling Pendant Lights */}
        {[240, 540, 840].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 0)`}>
            <line x1={0} y1={0} x2={0} y2={130} stroke="#64748B" strokeWidth={4} />
            <path
              d="M-42,165 C-42,130 42,130 42,165 Z"
              fill="#334155"
              stroke="#1E293B"
              strokeWidth={4}
            />
            <ellipse cx={0} cy={165} rx={36} ry={8} fill="#FEF08A" />
          </g>
        ))}

        {/* Distant muted desks */}
        <rect
          x={90}
          y={840}
          width={260}
          height={120}
          rx={8}
          fill="#CBD5E1"
          opacity={0.75}
        />
        <rect
          x={730}
          y={840}
          width={260}
          height={120}
          rx={8}
          fill="#CBD5E1"
          opacity={0.75}
        />
      </svg>

      {/* Midground Character (standing waist-up behind divider) */}
      {children}

      {/* Foreground Fabric Cubicle Partition Wall (y = 1090..1920) */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <pattern
            id="cubicle-fabric"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <rect width="16" height="16" fill="#475569" />
            <circle cx="4" cy="4" r="1.5" fill="#64748B" />
            <circle cx="12" cy="12" r="1.5" fill="#64748B" />
          </pattern>
        </defs>

        {/* Fabric wall */}
        <rect
          x={0}
          y={1110}
          width={1080}
          height={810}
          fill="url(#cubicle-fabric)"
        />
        {/* Metallic top rail */}
        <rect
          x={-10}
          y={1090}
          width={1100}
          height={30}
          fill="#94A3B8"
          stroke="#1E293B"
          strokeWidth={5}
        />

        {/* Pinned Sticky Notes (shifted up cleanly above BilingualSubtitle) */}
        <g transform="translate(110, 1142) rotate(-4)">
          <rect
            width={105}
            height={105}
            rx={6}
            fill="#FDE047"
            stroke="#1E293B"
            strokeWidth={4}
          />
          <circle cx={52} cy={16} r={7} fill="#EF4444" />
          <line x1={20} y1={46} x2={85} y2={46} stroke="#1E293B" strokeWidth={4} />
          <line x1={20} y1={68} x2={72} y2={68} stroke="#1E293B" strokeWidth={4} />
        </g>

        <g transform="translate(235, 1155) rotate(5)">
          <rect
            width={96}
            height={96}
            rx={6}
            fill="#F9A8D4"
            stroke="#1E293B"
            strokeWidth={4}
          />
          <circle cx={48} cy={16} r={7} fill="#3B82F6" />
          <line x1={18} y1={50} x2={78} y2={50} stroke="#1E293B" strokeWidth={4} />
        </g>

        {/* Mini Calendar ("Q3") */}
        <g transform="translate(830, 1134)">
          <rect
            width={140}
            height={145}
            rx={10}
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth={4}
          />
          <rect
            width={140}
            height={42}
            rx={8}
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth={4}
          />
          <text
            x={70}
            y={108}
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="44"
            fontWeight="900"
            fill="#1E293B"
          >
            Q3
          </text>
        </g>
      </svg>

      {/* Anchored Slack Popup Slot above Brad's head */}
      {popupSlot && (
        <div
          style={{
            position: 'absolute',
            top: 230,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {popupSlot}
        </div>
      )}
    </AbsoluteFill>
  );
};
