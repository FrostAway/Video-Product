import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface DinnerNotebookInsertProps {
  enterFrame?: number;
}

const STROKE = '#1E293B';
const DOODLE_BLUE = '#1E40AF';
const URGENT_RED = '#DC2626';

/**
 * Tier 3 Close-Up Insert for VO_04 ("Oh, these aren't notes. I'm planning my dinner."):
 * Centered strictly in y ~ 22% - 70% over a softly blurred #E5C29F wooden tabletop backdrop.
 * Cream ruled notebook page with red URGENT! header and blue ballpoint dinner doodles.
 */
export const DinnerNotebookInsert: React.FC<DinnerNotebookInsertProps> = ({
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.75 },
  });

  const steamOffset = Math.sin(frame * 0.2) * 4;
  const questionPulse = 1 + Math.sin(frame * 0.25) * 0.04;
  const pageScale = interpolate(pop, [0, 1], [0.94, 1]);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#E5C29F' }}>
      {/* Softly blurred wooden conference table backdrop */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          filter: 'blur(8px)',
          transform: 'scale(1.04)',
        }}
      >
        <rect width={1080} height={1920} fill="#E5C29F" />
        <line x1={0} y1={320} x2={1080} y2={300} stroke="#D4A373" strokeWidth={10} opacity={0.6} />
        <line x1={0} y1={760} x2={1080} y2={785} stroke="#D4A373" strokeWidth={12} opacity={0.55} />
        <line x1={0} y1={1220} x2={1080} y2={1200} stroke="#D4A373" strokeWidth={10} opacity={0.6} />
        <line x1={0} y1={1640} x2={1080} y2={1660} stroke="#D4A373" strokeWidth={14} opacity={0.5} />
      </svg>

      {/* Notebook Page Centered Strictly in y ~ 22% - 70% (y: 422..1344) */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '540px 880px',
          transform: `scale(${pageScale}) rotate(-1.5deg)`,
        }}
      >
        {/* Drop shadow */}
        <rect
          x={138}
          y={452}
          width={816}
          height={882}
          rx={20}
          fill="rgba(30, 41, 59, 0.22)"
        />

        {/* Cream Ruled Notebook Page */}
        <rect
          x={124}
          y={436}
          width={816}
          height={882}
          rx={18}
          fill="#FFFBEB"
          stroke={STROKE}
          strokeWidth={4}
          strokeLinejoin="round"
        />

        {/* Red left margin rule */}
        <line
          x1={232}
          y1={438}
          x2={232}
          y2={1316}
          stroke="#FCA5A5"
          strokeWidth={3}
        />

        {/* Light-blue horizontal ruled lines (#BFDBFE) */}
        {Array.from({ length: 12 }).map((_, i) => {
          const ly = 540 + i * 64;
          return (
            <line
              key={i}
              x1={146}
              y1={ly}
              x2={920}
              y2={ly}
              stroke="#BFDBFE"
              strokeWidth={2.5}
            />
          );
        })}

        {/* Steel Spiral Binding on Left (#475569) */}
        {Array.from({ length: 11 }).map((_, i) => {
          const sy = 486 + i * 76;
          return (
            <g key={i}>
              <circle cx={154} cy={sy} r={9} fill="#1E293B" opacity={0.25} />
              <path
                d={`M 98 ${sy - 4} C 98 ${sy - 16}, 158 ${sy - 16}, 158 ${sy} C 158 ${sy + 14}, 102 ${sy + 14}, 102 ${sy + 4}`}
                fill="none"
                stroke="#475569"
                strokeWidth={7}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Top Header: Bold Red Handwritten URGENT! double-underlined */}
        <text
          x={555}
          y={522}
          textAnchor="middle"
          fontFamily="'Comic Sans MS', 'Segoe Print', Inter, sans-serif"
          fontSize={68}
          fontWeight={900}
          fill={URGENT_RED}
          letterSpacing="3"
        >
          URGENT!
        </text>
        <path
          d="M 380 536 Q 555 528, 730 536"
          fill="none"
          stroke={URGENT_RED}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        <path
          d="M 392 548 Q 555 542, 718 548"
          fill="none"
          stroke={URGENT_RED}
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* === DOODLE 1: Steaming Pho Bowl (top-left) === */}
        <g transform="translate(375, 705)">
          {/* Steam lines */}
          <path
            d={`M -28 ${-58 + steamOffset} Q -38 -74, -24 -90`}
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d={`M 0 ${-64 - steamOffset} Q 10 -80, -4 -96`}
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d={`M 28 ${-56 + steamOffset} Q 38 -72, 24 -88`}
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Chopsticks */}
          <line x1={-12} y1={-46} x2={68} y2={-78} stroke={DOODLE_BLUE} strokeWidth={4.5} strokeLinecap="round" />
          <line x1={-4} y1={-36} x2={72} y2={-62} stroke={DOODLE_BLUE} strokeWidth={4.5} strokeLinecap="round" />
          {/* Bowl */}
          <path
            d="M -68 -28 L 68 -28 C 66 26, 38 46, 0 46 C -38 46, -66 26, -68 -28 Z"
            fill="#DBEAFE"
            fillOpacity={0.35}
            stroke={DOODLE_BLUE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <rect x={-26} y={46} width={52} height={10} rx={3} fill="none" stroke={DOODLE_BLUE} strokeWidth={4} />
          {/* Noodles squiggle */}
          <path
            d="M -46 -28 Q -30 -44, -14 -28 Q 2 -44, 18 -28 Q 34 -44, 48 -28"
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <text
            x={0}
            y={94}
            textAnchor="middle"
            fontFamily="'Comic Sans MS', Inter, sans-serif"
            fontSize={36}
            fontWeight={900}
            fill={DOODLE_BLUE}
          >
            PHO?
          </text>
        </g>

        {/* === DOODLE 2: Boba Milk Tea Cup (top-right) === */}
        <g transform="translate(730, 705)">
          {/* Wide straw */}
          <polygon
            points="-6,-88 8,-88 18,-36 4,-36"
            fill="#DBEAFE"
            fillOpacity={0.45}
            stroke={DOODLE_BLUE}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Lid */}
          <rect
            x={-44}
            y={-42}
            width={88}
            height={12}
            rx={5}
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4.5}
          />
          {/* Cup body */}
          <polygon
            points="-40,-30 40,-30 28,54 -28,54"
            fill="#DBEAFE"
            fillOpacity={0.35}
            stroke={DOODLE_BLUE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Boba pearls */}
          {[-16, 0, 16, -8, 9].map((bx, idx) => (
            <circle
              key={idx}
              cx={bx}
              cy={idx < 3 ? 42 : 30}
              r={5.5}
              fill={DOODLE_BLUE}
            />
          ))}
          <text
            x={0}
            y={94}
            textAnchor="middle"
            fontFamily="'Comic Sans MS', Inter, sans-serif"
            fontSize={36}
            fontWeight={900}
            fill={DOODLE_BLUE}
          >
            BOBA?
          </text>
        </g>

        {/* === DOODLE 3: Pizza Slice (bottom-left) === */}
        <g transform="translate(380, 1070)">
          {/* Crust */}
          <path
            d="M -62 -34 Q 0 -54, 62 -34 L 54 -14 Q 0 -30, -54 -14 Z"
            fill="#DBEAFE"
            fillOpacity={0.35}
            stroke={DOODLE_BLUE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Triangle slice */}
          <polygon
            points="-54,-14 54,-14 0,72"
            fill="none"
            stroke={DOODLE_BLUE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Pepperoni circles */}
          <circle cx={-12} cy={4} r={8} fill="none" stroke={DOODLE_BLUE} strokeWidth={3.5} />
          <circle cx={18} cy={10} r={8} fill="none" stroke={DOODLE_BLUE} strokeWidth={3.5} />
          <circle cx={0} cy={34} r={7} fill="none" stroke={DOODLE_BLUE} strokeWidth={3.5} />
          <text
            x={0}
            y={114}
            textAnchor="middle"
            fontFamily="'Comic Sans MS', Inter, sans-serif"
            fontSize={36}
            fontWeight={900}
            fill={DOODLE_BLUE}
          >
            PIZZA?
          </text>
        </g>

        {/* === Arrows pointing to big red-circled ??? === */}
        <path
          d="M 455 770 Q 560 855, 625 945"
          fill="none"
          stroke={DOODLE_BLUE}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray="10 8"
        />
        <polygon points="634,956 610,946 628,930" fill={DOODLE_BLUE} />

        <path
          d="M 730 825 Q 730 885, 718 935"
          fill="none"
          stroke={DOODLE_BLUE}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray="10 8"
        />
        <polygon points="715,948 706,924 730,928" fill={DOODLE_BLUE} />

        <path
          d="M 465 1080 Q 535 1070, 595 1062"
          fill="none"
          stroke={DOODLE_BLUE}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray="10 8"
        />
        <polygon points="608,1060 584,1050 588,1074" fill={DOODLE_BLUE} />

        {/* Big Red-Circled ??? */}
        <g transform={`translate(725, 1055) scale(${questionPulse})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={98}
            ry={76}
            fill="none"
            stroke={URGENT_RED}
            strokeWidth={6.5}
            transform="rotate(-8)"
          />
          <ellipse
            cx={3}
            cy={2}
            rx={92}
            ry={70}
            fill="none"
            stroke={URGENT_RED}
            strokeWidth={4}
            opacity={0.75}
            transform="rotate(4)"
          />
          <text
            x={0}
            y={26}
            textAnchor="middle"
            fontFamily="'Comic Sans MS', Inter, sans-serif"
            fontSize={78}
            fontWeight={900}
            fill={URGENT_RED}
          >
            ???
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
