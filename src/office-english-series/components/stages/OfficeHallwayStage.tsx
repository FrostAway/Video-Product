import React from 'react';
import { AbsoluteFill } from 'remotion';

export interface OfficeHallwayStageProps {
  /** Characters standing/running along the open office hallway floor. */
  children?: React.ReactNode;
  /** Optional directional wall sign text (default: 'PANTRY'). */
  signLabel?: string;
  /** Optional hallway sign text override (without arrow, e.g. 'CASUAL FRIDAY'). */
  wallSignText?: string;
  /** Optional hallway camera angle: 'angle1' (default, Ep04 & Ep05 Scene 2) or 'angle2' (boss door centered at x=50%). */
  hallwayAngle?: 'angle1' | 'angle2';
  /** Optional 0..1 boss door open progress in 'angle2'. */
  bossDoorOpenProgress?: number;
}

const STROKE = '#1E293B';
const SW = 3.5;

/**
 * Reusable 3-layer open office hallway/walkway stage (1080x1920):
 * 1. Background Wall & Depth: `#F1F5F9` wall, ceiling lights, frosted `#E0F2FE` glass
 *    partition, `PANTRY →` directional sign (`y ≈ 30%–35%`), and far-left potted plant.
 * 2. Open Walkable Floor (`y ≈ 64%–100%`): `#DDE3EA` floor with subtle `#CBD5E1`
 *    perspective seams + `{children}` grounded at `y ≈ 72%–76%`.
 * 3. Subtle Foreground Framing: narrow (`< 4%` width) architectural doorway pillars at
 *    extreme left/right edges to frame depth without blocking entries/exits.
 */
export const OfficeHallwayStage: React.FC<OfficeHallwayStageProps> = ({
  children,
  signLabel = 'PANTRY',
  wallSignText,
  hallwayAngle = 'angle1',
  bossDoorOpenProgress = 0,
}) => {
  const isAngle2 = hallwayAngle === 'angle2';
  const effectiveSign = wallSignText ?? signLabel;
  const showArrow = !wallSignText;
  const clampedDoor = Math.max(0, Math.min(1, bossDoorOpenProgress));
  const doorScaleX = 1 - clampedDoor * 0.86;
  return (
    <AbsoluteFill style={{ backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
      {/* ================= LAYER 1: BACKGROUND WALL, FROSTED PARTITION & SIGN ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Clean Office Corridor Wall */}
        <rect x={0} y={0} width={1080} height={1228} fill="#F1F5F9" />

        {/* Ceiling Drop Lights (cleanly above 18% HUD zone) */}
        {[280, 800].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 0)`}>
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={92}
              stroke="#64748B"
              strokeWidth={SW}
            />
            <rect
              x={-84}
              y={92}
              width={168}
              height={22}
              rx={10}
              fill="#334155"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <rect
              x={-68}
              y={114}
              width={136}
              height={10}
              rx={5}
              fill="#FEF9C3"
            />
          </g>
        ))}

        {/* Sleek Frosted Glass Office Partition / Door along Back Wall */}
        {isAngle2 ? (
          <g>
            {/* Outer Doorway Frame centered at x=540 (50%) */}
            <rect
              x={362}
              y={430}
              width={356}
              height={798}
              rx={10}
              fill="#1E293B"
              stroke={STROKE}
              strokeWidth={5}
            />
            {/* Executive Office Interior visible as door swings open */}
            <rect
              x={376}
              y={444}
              width={328}
              height={784}
              fill="#334155"
            />
            <rect
              x={420}
              y={520}
              width={240}
              height={310}
              rx={6}
              fill="#475569"
              opacity={0.7}
            />
            {/* Frosted Glass Boss Door swinging open from left hinge (x=376) */}
            <g
              transform={`translate(376, 444) scale(${doorScaleX}, 1)`}
            >
              <rect
                x={0}
                y={0}
                width={328}
                height={784}
                fill="#E0F2FE"
                stroke="#334155"
                strokeWidth={5}
              />
              <polygon
                points="30,610 210,160 250,160 70,610"
                fill="#FFFFFF"
                opacity={0.45}
              />
              <line
                x1={0}
                y1={392}
                x2={328}
                y2={392}
                stroke="#94A3B8"
                strokeWidth={5}
              />
              {/* Boss Door Handle */}
              <rect
                x={292}
                y={416}
                width={12}
                height={88}
                rx={6}
                fill="#64748B"
                stroke={STROKE}
                strokeWidth={2.5}
              />
              {/* Frosted Boss Nameplate */}
              <rect
                x={74}
                y={220}
                width={180}
                height={46}
                rx={8}
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth={3}
              />
              <text
                x={164}
                y={250}
                textAnchor="middle"
                fontFamily="Inter, system-ui, sans-serif"
                fontSize={22}
                fontWeight={900}
                fill={STROKE}
                letterSpacing="0.08em"
              >
                RICHARD · CEO
              </text>
            </g>
          </g>
        ) : (
          <g>
            <rect
              x={160}
              y={420}
              width={760}
              height={780}
              rx={10}
              fill="#E0F2FE"
              stroke="#CBD5E1"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Subtle diagonal white glass reflection lines */}
            <polygon
              points="210,1040 440,560 490,560 260,1040"
              fill="#FFFFFF"
              opacity={0.45}
            />
            <polygon
              points="300,1040 530,560 562,560 332,1040"
              fill="#FFFFFF"
              opacity={0.35}
            />
            <polygon
              points="660,1040 850,640 886,640 696,1040"
              fill="#FFFFFF"
              opacity={0.4}
            />
            {/* Vertical Mullions */}
            {[350, 540, 730].map((mx) => (
              <line
                key={mx}
                x1={mx}
                y1={420}
                x2={mx}
                y2={1200}
                stroke="#CBD5E1"
                strokeWidth={5}
              />
            ))}
            {/* Horizontal Mid-Transom */}
            <line
              x1={160}
              y1={820}
              x2={920}
              y2={820}
              stroke="#CBD5E1"
              strokeWidth={5}
            />
            {/* Minimalist Door Handles near center */}
            <rect
              x={518}
              y={860}
              width={10}
              height={88}
              rx={5}
              fill="#94A3B8"
            />
            <rect
              x={552}
              y={860}
              width={10}
              height={88}
              rx={5}
              fill="#94A3B8"
            />
          </g>
        )}

        {/* Directional Wall Sign: PANTRY -> or CASUAL FRIDAY */}
        <g transform={`translate(${isAngle2 ? 176 : 540}, ${isAngle2 ? 500 : 516})`}>
          {/* Hanging ceiling/wall brackets */}
          <line
            x1={-120}
            y1={-56}
            x2={-120}
            y2={-34}
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinecap="round"
          />
          <line
            x1={120}
            y1={-56}
            x2={120}
            y2={-34}
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinecap="round"
          />
          {/* Outer Sign Plate */}
          <rect
            x={-172}
            y={-36}
            width={344}
            height={74}
            rx={14}
            fill="#FFFFFF"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {/* Warm Inner Accent Plate */}
          <rect
            x={-162}
            y={-26}
            width={324}
            height={54}
            rx={9}
            fill="#FEF3C7"
          />
          {/* Bold Sign Text */}
          <text
            x={showArrow ? -34 : 0}
            y={11}
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize={showArrow ? 32 : 27}
            fontWeight={900}
            fill={STROKE}
            letterSpacing="0.08em"
          >
            {effectiveSign}
          </text>
          {/* Crisp Green Right Arrow (only when default directional sign) */}
          {showArrow && (
            <path
              d="M 58 0 L 116 0 M 98 -15 L 120 0 L 98 15"
              fill="none"
              stroke="#16A34A"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Wall Baseboard */}
        <rect
          x={0}
          y={1196}
          width={1080}
          height={32}
          fill="#CBD5E1"
          stroke="#94A3B8"
          strokeWidth={2.5}
        />

        {/* ================= LAYER 2 (BASE): OPEN WALKABLE FLOOR (y = 64%..100%) ================= */}
        <rect x={0} y={1228} width={1080} height={692} fill="#DDE3EA" />
        {/* Floor Top Horizon Seam */}
        <line
          x1={0}
          y1={1228}
          x2={1080}
          y2={1228}
          stroke="#CBD5E1"
          strokeWidth={4}
        />
        {/* Subtle Horizontal & Perspective Floor Seams */}
        {[1330, 1465, 1635, 1820].map((fy) => (
          <line
            key={fy}
            x1={0}
            y1={fy}
            x2={1080}
            y2={fy}
            stroke="#CBD5E1"
            strokeWidth={2.5}
          />
        ))}
        {[
          [260, 1228, 120, 1920],
          [540, 1228, 540, 1920],
          [820, 1228, 960, 1920],
        ].map(([x1, y1, x2, y2], idx) => (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#CBD5E1"
            strokeWidth={2.5}
            opacity={0.75}
          />
        ))}

        {/* Large Tall Ornamental Floor Plant (Layer 1 Background — behind all characters, naturally cropped on left) */}
        <g transform="translate(52, 1264)">
          {/* Soft Floor Shadow */}
          <ellipse
            cx={6}
            cy={4}
            rx={86}
            ry={18}
            fill="rgba(30, 41, 59, 0.14)"
          />

          {/* Back Foliage Layer (Deep Forest Greens) */}
          {[
            { cx: -28, cy: -480, rx: 46, ry: 68, rot: -26, fill: '#166534' },
            { cx: 52, cy: -495, rx: 48, ry: 72, rot: 22, fill: '#15803D' },
            { cx: -48, cy: -345, rx: 44, ry: 64, rot: -38, fill: '#15803D' },
            { cx: 74, cy: -360, rx: 46, ry: 66, rot: 34, fill: '#166534' },
            { cx: -32, cy: -220, rx: 42, ry: 58, rot: -42, fill: '#166534' },
            { cx: 68, cy: -225, rx: 44, ry: 58, rot: 38, fill: '#15803D' },
          ].map((leaf, i) => (
            <g
              key={`bg-leaf-${i}`}
              transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.rot})`}
            >
              <path
                d={`M 0 ${leaf.ry} C ${-leaf.rx} ${leaf.ry * 0.4}, ${-leaf.rx * 0.9} ${-leaf.ry * 0.65}, 0 ${-leaf.ry} C ${leaf.rx * 0.9} ${-leaf.ry * 0.65}, ${leaf.rx} ${leaf.ry * 0.4}, 0 ${leaf.ry} Z`}
                fill={leaf.fill}
                stroke={STROKE}
                strokeWidth={2.8}
                strokeLinejoin="round"
              />
              <line
                x1={0}
                y1={leaf.ry * 0.8}
                x2={0}
                y2={-leaf.ry * 0.65}
                stroke={STROKE}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.45}
              />
            </g>
          ))}

          {/* Woody Multi-Stem Trunk */}
          <path
            d="M -6 -110 Q -14 -280, -4 -470"
            fill="none"
            stroke={STROKE}
            strokeWidth={18}
            strokeLinecap="round"
          />
          <path
            d="M -6 -110 Q -14 -280, -4 -470"
            fill="none"
            stroke="#78350F"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <path
            d="M 8 -110 Q 24 -250, 44 -395"
            fill="none"
            stroke={STROKE}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 8 -110 Q 24 -250, 44 -395"
            fill="none"
            stroke="#92400E"
            strokeWidth={8}
            strokeLinecap="round"
          />

          {/* Front Foliage Layer (Vibrant Medium-Bright Greens) */}
          {[
            { cx: 6, cy: -545, rx: 46, ry: 70, rot: -4, fill: '#22C55E' },
            { cx: -34, cy: -415, rx: 42, ry: 62, rot: -32, fill: '#4ADE80' },
            { cx: 54, cy: -420, rx: 44, ry: 64, rot: 28, fill: '#22C55E' },
            { cx: 10, cy: -340, rx: 40, ry: 58, rot: 8, fill: '#4ADE80' },
            { cx: -36, cy: -275, rx: 40, ry: 56, rot: -36, fill: '#22C55E' },
            { cx: 54, cy: -280, rx: 42, ry: 56, rot: 34, fill: '#4ADE80' },
            { cx: 8, cy: -200, rx: 38, ry: 52, rot: -10, fill: '#22C55E' },
          ].map((leaf, i) => (
            <g
              key={`fg-leaf-${i}`}
              transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.rot})`}
            >
              <path
                d={`M 0 ${leaf.ry} C ${-leaf.rx} ${leaf.ry * 0.4}, ${-leaf.rx * 0.9} ${-leaf.ry * 0.65}, 0 ${-leaf.ry} C ${leaf.rx * 0.9} ${-leaf.ry * 0.65}, ${leaf.rx} ${leaf.ry * 0.4}, 0 ${leaf.ry} Z`}
                fill={leaf.fill}
                stroke={STROKE}
                strokeWidth={2.8}
                strokeLinejoin="round"
              />
              <line
                x1={0}
                y1={leaf.ry * 0.8}
                x2={0}
                y2={-leaf.ry * 0.65}
                stroke={STROKE}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.4}
              />
            </g>
          ))}

          {/* Substantial Tapered Terracotta Floor Planter */}
          <ellipse cx={0} cy={-114} rx={64} ry={13} fill="#451A03" />
          <polygon
            points="-72,-112 72,-112 52,0 -52,0"
            fill="#D97706"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {/* Subtle Right-Side Pot Shading */}
          <polygon
            points="24,-112 72,-112 52,0 16,0"
            fill="#B45309"
          />
          <polygon
            points="-72,-112 72,-112 52,0 -52,0"
            fill="none"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {/* Pot Rim Band */}
          <rect
            x={-80}
            y={-128}
            width={160}
            height={24}
            rx={8}
            fill="#F59E0B"
            stroke={STROKE}
            strokeWidth={SW}
          />
        </g>
      </svg>

      {/* ================= LAYER 2 (MIDGROUND): CHARACTERS ================= */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>{children}</AbsoluteFill>

      {/* ================= LAYER 3: SUBTLE FOREGROUND DOORWAY FRAMING (< 4% WIDTH) ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="hallway-vignette-l" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="hallway-vignette-r" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Left doorway pillar (< 3.5% width) */}
        <rect x={0} y={0} width={34} height={1920} fill="#334155" />
        <line
          x1={34}
          y1={0}
          x2={34}
          y2={1920}
          stroke={STROKE}
          strokeWidth={SW}
        />
        <rect x={34} y={0} width={44} height={1920} fill="url(#hallway-vignette-l)" />

        {/* Right doorway pillar (< 3.5% width) */}
        <rect x={1046} y={0} width={34} height={1920} fill="#334155" />
        <line
          x1={1046}
          y1={0}
          x2={1046}
          y2={1920}
          stroke={STROKE}
          strokeWidth={SW}
        />
        <rect x={1002} y={0} width={44} height={1920} fill="url(#hallway-vignette-r)" />
      </svg>
    </AbsoluteFill>
  );
};
