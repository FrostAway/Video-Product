import React from 'react';
import { AbsoluteFill } from 'remotion';

export type MeetingRoomAngle = 'whiteboard' | 'table';
export type LaptopState = 'open' | 'closed';

export interface MeetingRoomStageProps {
  roomAngle: MeetingRoomAngle;
  /** Wall clock minutes (e.g. 120 = 2:00 PM, 240 = 4:00 PM). */
  clockMinutes: number;
  /** Smoothly shifts the meeting table + seated characters downward (default: 0). */
  stageOffsetY?: number;
  /** Leo's laptop state on the conference table (default: 'open'). */
  leoLaptop?: LaptopState;
  /** Maya's laptop state on the conference table (default: 'open'). */
  mayaLaptop?: LaptopState;
  /** Layer 2: Standing Richard (whiteboard) or seated cast (`renderLayer="behind_desk"`). */
  children?: React.ReactNode;
  /** Layer 4: Seated cast arms (`renderLayer="arms_front"`) above the wooden tabletop. */
  foregroundArms?: React.ReactNode;
  /** Layer 5: VFX overlays (e.g. floating soul). */
  vfxOverlay?: React.ReactNode;
}

const STROKE = '#1E293B';
const SW = 3.5;

const WallClock: React.FC<{
  cx: number;
  cy: number;
  r: number;
  clockMinutes: number;
}> = ({ cx, cy, r, clockMinutes }) => {
  const hourAngle = ((clockMinutes / 60) % 12) * 30;
  const minuteAngle = (clockMinutes % 60) * 6;
  const secondAngle = ((clockMinutes * 60) % 60) * 6;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle
        cx={0}
        cy={0}
        r={r}
        fill="#FFFFFF"
        stroke={STROKE}
        strokeWidth={SW}
      />
      <circle
        cx={0}
        cy={0}
        r={r - 7}
        fill="none"
        stroke="#CBD5E1"
        strokeWidth={2}
      />
      {/* 12, 3, 6, 9 tick marks */}
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-(r - 12)}
          x2={0}
          y2={-(r - 22)}
          stroke={STROKE}
          strokeWidth={3.5}
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
      {/* Minor hour ticks */}
      {[30, 60, 120, 150, 210, 240, 300, 330].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-(r - 12)}
          x2={0}
          y2={-(r - 17)}
          stroke="#64748B"
          strokeWidth={2.5}
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
      {/* Hour hand */}
      <line
        x1={0}
        y1={4}
        x2={0}
        y2={-(r * 0.48)}
        stroke={STROKE}
        strokeWidth={5}
        strokeLinecap="round"
        transform={`rotate(${hourAngle})`}
      />
      {/* Minute hand */}
      <line
        x1={0}
        y1={6}
        x2={0}
        y2={-(r * 0.72)}
        stroke={STROKE}
        strokeWidth={3.8}
        strokeLinecap="round"
        transform={`rotate(${minuteAngle})`}
      />
      {/* Red second hand */}
      <line
        x1={0}
        y1={10}
        x2={0}
        y2={-(r * 0.78)}
        stroke="#DC2626"
        strokeWidth={2.2}
        strokeLinecap="round"
        transform={`rotate(${secondAngle})`}
      />
      <circle cx={0} cy={0} r={4.5} fill={STROKE} />
    </g>
  );
};

const ErgonomicChair: React.FC<{ cx: number; topY: number }> = ({
  cx,
  topY,
}) => (
  <g transform={`translate(${cx}, ${topY})`}>
    {/* Outer frame */}
    <rect
      x={-98}
      y={0}
      width={196}
      height={260}
      rx={38}
      fill="#334155"
      stroke={STROKE}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    {/* Mesh backrest */}
    <rect
      x={-80}
      y={18}
      width={160}
      height={222}
      rx={28}
      fill="#475569"
      stroke={STROKE}
      strokeWidth={2.8}
      strokeLinejoin="round"
    />
    {/* Subtle mesh lumbar ribs */}
    <line
      x1={-66}
      y1={95}
      x2={66}
      y2={95}
      stroke="#334155"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
    <line
      x1={-66}
      y1={165}
      x2={66}
      y2={165}
      stroke="#334155"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </g>
);

const ConferenceLaptop: React.FC<{
  cx: number;
  baseY: number;
  state: LaptopState;
  tiltDir?: 'left' | 'right' | 'center';
}> = ({ cx, baseY, state, tiltDir = 'center' }) => {
  const skew = tiltDir === 'left' ? -6 : tiltDir === 'right' ? 6 : 0;

  if (state === 'closed') {
    return (
      <g transform={`translate(${cx}, ${baseY})`}>
        <ellipse cx={0} cy={6} rx={58} ry={8} fill="rgba(30,41,59,0.14)" />
        <rect
          x={-54}
          y={-6}
          width={108}
          height={12}
          rx={4}
          fill="#CBD5E1"
          stroke={STROKE}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <line
          x1={-46}
          y1={0}
          x2={46}
          y2={0}
          stroke="#94A3B8"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g transform={`translate(${cx}, ${baseY})`}>
      <ellipse cx={0} cy={10} rx={62} ry={9} fill="rgba(30,41,59,0.15)" />
      {/* Base keyboard deck */}
      <polygon
        points="-54,0 54,0 60,12 -60,12"
        fill="#CBD5E1"
        stroke={STROKE}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Lid / Screen */}
      <polygon
        points={`${-50 + skew},-68 ${50 + skew},-68 54,0 -54,0`}
        fill="#CBD5E1"
        stroke={STROKE}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <polygon
        points={`${-43 + skew * 0.85},-61 ${43 + skew * 0.85},-61 46,-7 -46,-7`}
        fill="#334155"
        stroke={STROKE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Subtle Apple-like badge / camera dot */}
      <circle cx={skew * 0.9} cy={-34} r={5} fill="#94A3B8" opacity={0.55} />
    </g>
  );
};

/**
 * Reusable 6-Layer Meeting Room Stage (1080x1920, 30fps).
 * Two fixed Front angles:
 * - 'whiteboard': Boss presentation view (Q4 ALIGNMENT whiteboard + front head-of-table)
 * - 'table': Long conference table with 3 fixed slots (Leo 20%, Maya 50%, Brad 80%)
 */
export const MeetingRoomStage: React.FC<MeetingRoomStageProps> = ({
  roomAngle,
  clockMinutes,
  stageOffsetY = 0,
  leoLaptop = 'open',
  mayaLaptop = 'open',
  children,
  foregroundArms,
  vfxOverlay,
}) => {
  if (roomAngle === 'whiteboard') {
    const tableRearY = 1344; // 70% of 1920

    return (
      <AbsoluteFill style={{ backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
        {/* ================= LAYER 1: BACKGROUND WALL, FROSTED STRIP, CLOCK & WHITEBOARD ================= */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0 }}
        >
          <rect width={1080} height={1920} fill="#F1F5F9" />

          {/* Far-left frosted glass strip (x: 0%..16% = 0..173) */}
          <rect
            x={0}
            y={320}
            width={172}
            height={1024}
            fill="#E0F2FE"
            fillOpacity={0.55}
            stroke="#CBD5E1"
            strokeWidth={4}
          />
          <line
            x1={172}
            y1={320}
            x2={172}
            y2={1344}
            stroke="#CBD5E1"
            strokeWidth={10}
          />
          <line
            x1={0}
            y1={830}
            x2={172}
            y2={830}
            stroke="#CBD5E1"
            strokeWidth={8}
          />
          <polygon
            points="24,340 68,340 14,560 0,560"
            fill="#FFFFFF"
            opacity={0.4}
          />

          {/* Wall Clock at top-left (x: 10% = 108, y: 25% = 480) */}
          <WallClock cx={108} cy={480} r={62} clockMinutes={clockMinutes} />

          {/* Large Whiteboard (x: 20%..92% = 216..994, y: 22%..54% = 422..1037) */}
          <g>
            {/* Outer aluminum frame */}
            <rect
              x={216}
              y={422}
              width={778}
              height={615}
              rx={10}
              fill="#94A3B8"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            {/* White board surface */}
            <rect
              x={232}
              y={438}
              width={746}
              height={578}
              rx={4}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            {/* Bold header: Q4 ALIGNMENT */}
            <text
              x={272}
              y={518}
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={52}
              fontWeight={900}
              fill={STROKE}
              letterSpacing="1.5"
            >
              Q4 ALIGNMENT
            </text>
            <line
              x1={272}
              y1={536}
              x2={700}
              y2={536}
              stroke="#CBD5E1"
              strokeWidth={4}
              strokeLinecap="round"
            />

            {/* Meaningless blue spiral-up arrow (#3B82F6) */}
            <g>
              <path
                d="M 285 910 C 330 890, 345 815, 315 785 C 285 755, 255 815, 310 835 C 385 860, 425 745, 390 705 C 355 670, 330 730, 395 745 C 470 760, 520 650, 565 595"
                fill="none"
                stroke="#3B82F6"
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon
                points="580,578 542,588 570,618"
                fill="#3B82F6"
                stroke="#3B82F6"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </g>

            {/* Pie Chart (#F59E0B / #10B981) */}
            <g transform="translate(800, 770)">
              <circle
                cx={0}
                cy={0}
                r={112}
                fill="#F59E0B"
                stroke={STROKE}
                strokeWidth={SW}
              />
              {/* Green wedge */}
              <path
                d="M 0 0 L 0 -112 A 112 112 0 0 1 106 35 Z"
                fill="#10B981"
                stroke={STROKE}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
              {/* Blue small wedge */}
              <path
                d="M 0 0 L 106 35 A 112 112 0 0 1 -35 106 Z"
                fill="#3B82F6"
                stroke={STROKE}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
            </g>

            {/* Marker tray (#64748B) with 2 markers & eraser */}
            <rect
              x={440}
              y={1026}
              width={320}
              height={18}
              rx={4}
              fill="#64748B"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Eraser */}
            <rect
              x={468}
              y={1006}
              width={74}
              height={20}
              rx={4}
              fill="#334155"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Blue Marker */}
            <rect
              x={570}
              y={1014}
              width={72}
              height={12}
              rx={3}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            <rect x={624} y={1014} width={18} height={12} rx={2} fill="#2563EB" />
            {/* Red Marker */}
            <rect
              x={660}
              y={1014}
              width={72}
              height={12}
              rx={3}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            <rect x={714} y={1014} width={18} height={12} rx={2} fill="#DC2626" />
          </g>
        </svg>

        {/* ================= LAYER 2: MIDGROUND STANDING CHARACTER ================= */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `polygon(0 0, 100% 0, 100% ${tableRearY + 2}px, 0 ${tableRearY + 2}px)`,
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>

        {/* ================= LAYER 3: FOREGROUND HEAD-OF-TABLE ================= */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {/* Modesty panel */}
          <rect x={0} y={1472} width={1080} height={448} fill="#E2E8F0" />
          <rect x={0} y={1472} width={1080} height={22} fill="#CBD5E1" />
          {/* Wooden tabletop (#E5C29F) & front bevel (#D4A373) */}
          <rect
            x={-10}
            y={tableRearY}
            width={1100}
            height={100}
            fill="#E5C29F"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <rect
            x={-10}
            y={tableRearY + 100}
            width={1100}
            height={28}
            fill="#D4A373"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
        </svg>

        {foregroundArms && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {foregroundArms}
          </div>
        )}

        {vfxOverlay && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {vfxOverlay}
          </div>
        )}
      </AbsoluteFill>
    );
  }

  // ==================== ROOM ANGLE: 'table' ====================
  const tableRearY = 1325; // ~69% of 1920

  return (
    <AbsoluteFill style={{ backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
      {/* ================= LAYER 1: BACKGROUND WALL, FROSTED GLASS, PLANT & CLOCK ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <rect width={1080} height={1920} fill="#F1F5F9" />

        {/* Wide horizontal frosted glass partition (y: 18%..66% = 346..1267) */}
        <g>
          {/* Faint hallway silhouette behind glass */}
          <rect x={0} y={346} width={1080} height={921} fill="#E2E8F0" />
          <rect x={140} y={560} width={180} height={700} fill="#CBD5E1" opacity={0.55} />
          <rect x={760} y={580} width={160} height={680} fill="#CBD5E1" opacity={0.5} />

          {/* Potted office plant (#22C55E / #16A34A) tucked on far-right behind glass */}
          <g transform="translate(975, 1245) scale(1.45)">
            <path
              d="M-20,0 C-40,-72 -46,-160 -24,-218 C-8,-160 -4,-72 -6,0 Z"
              fill="#16A34A"
              stroke={STROKE}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <path
              d="M16,0 C36,-68 48,-152 28,-208 C10,-152 6,-68 6,0 Z"
              fill="#16A34A"
              stroke={STROKE}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <path
              d="M-8,0 C-14,-88 -10,-195 2,-250 C14,-195 16,-88 10,0 Z"
              fill="#22C55E"
              stroke={STROKE}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <path
              d="M-24,4 C-44,-44 -54,-108 -42,-158 C-24,-118 -14,-54 -10,4 Z"
              fill="#22C55E"
              stroke={STROKE}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <polygon
              points="-40,6 40,6 30,78 -30,78"
              fill="#D97706"
              stroke={STROKE}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
          </g>

          {/* Frosted glass overlay (#E0F2FE opacity 0.55) */}
          <rect
            x={0}
            y={346}
            width={1080}
            height={921}
            fill="#E0F2FE"
            fillOpacity={0.55}
          />
          {/* Subtle diagonal white reflections (opacity 0.40) */}
          <polygon
            points="90,346 210,346 40,1267 -80,1267"
            fill="#FFFFFF"
            opacity={0.4}
          />
          <polygon
            points="250,346 310,346 140,1267 80,1267"
            fill="#FFFFFF"
            opacity={0.4}
          />
          <polygon
            points="710,346 820,346 650,1267 540,1267"
            fill="#FFFFFF"
            opacity={0.4}
          />
          {/* Aluminum mullions (#CBD5E1) */}
          <rect x={0} y={346} width={1080} height={14} fill="#CBD5E1" />
          <rect x={0} y={1253} width={1080} height={14} fill="#CBD5E1" />
          <line x1={360} y1={346} x2={360} y2={1267} stroke="#CBD5E1" strokeWidth={10} />
          <line x1={720} y1={346} x2={720} y2={1267} stroke="#CBD5E1" strokeWidth={10} />
        </g>

        {/* Corporate Wall Plaque: SYNERGY INC. (x = 50% = 540, y ~ 8.5% - 14.5% = 165..277) */}
        <g transform="translate(540, 221)">
          {/* Soft architectural drop shadow */}
          <rect
            x={-236}
            y={-50}
            width={480}
            height={110}
            rx={14}
            fill="#CBD5E1"
            opacity={0.75}
          />
          {/* Brushed-plate plaque face */}
          <rect
            x={-240}
            y={-55}
            width={480}
            height={110}
            rx={14}
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Subtle inner bevel border */}
          <rect
            x={-230}
            y={-45}
            width={460}
            height={90}
            rx={10}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={2}
          />
          {/* 4 metallic corner mounting pins */}
          {[
            [-220, -35],
            [220, -35],
            [-220, 35],
            [220, 35],
          ].map(([px, py], idx) => (
            <circle
              key={idx}
              cx={px}
              cy={py}
              r={4.5}
              fill="#94A3B8"
              stroke="#334155"
              strokeWidth={1.5}
            />
          ))}
          {/* Left minimalist corporate upward-arrow / synergy icon */}
          <g transform="translate(-172, 0)">
            <rect
              x={-22}
              y={-22}
              width={44}
              height={44}
              rx={10}
              fill="#1E3A8A"
              stroke="#334155"
              strokeWidth={2.5}
            />
            <polyline
              points="-11,8 -3,-1 3,4 12,-9"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="13,-11 4,-10 11,-3" fill="#3B82F6" />
          </g>
          {/* Bold clean sans-serif lettering: SYNERGY INC. */}
          <text
            x={26}
            y={9}
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize={38}
            fontWeight={900}
            fill="#1E293B"
            letterSpacing="2.5"
          >
            SYNERGY INC.
          </text>
          {/* Subtle thin accent underline */}
          <line
            x1={-114}
            y1={23}
            x2={166}
            y2={23}
            stroke="#3B82F6"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>

        {/* Large round wall clock centered high (x = 50% = 540, y = 22% = 422) */}
        <WallClock cx={540} cy={422} r={74} clockMinutes={clockMinutes} />
      </svg>

      {/* ================= SHIFTED TABLE + CHARACTERS GROUP ================= */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: stageOffsetY ? `translateY(${stageOffsetY}px)` : undefined,
        }}
      >
        {/* LAYER 2A: 3 Fixed Ergonomic Chairs (x = 20%, 50%, 80%), lowered +80px & clipped at tabletop */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `polygon(0 0, 100% 0, 100% ${tableRearY + 2}px, 0 ${tableRearY + 2}px)`,
            pointerEvents: 'none',
          }}
        >
          <ErgonomicChair cx={216} topY={1145} />
          <ErgonomicChair cx={540} topY={1145} />
          <ErgonomicChair cx={864} topY={1145} />
        </svg>

        {/* LAYER 2B: Seated Cast (`renderLayer="behind_desk"`), clipped at tabletop rear edge */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `polygon(0 0, 100% 0, 100% ${tableRearY + 2}px, 0 ${tableRearY + 2}px)`,
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>

        {/* LAYER 3: Conference Table & Fixed Props */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          {/* Modesty panel down to bottom */}
          <rect
            x={0}
            y={tableRearY + 128}
            width={1080}
            height={1920 - (tableRearY + 128) + Math.max(0, stageOffsetY)}
            fill="#E2E8F0"
          />
          <rect
            x={0}
            y={tableRearY + 128}
            width={1080}
            height={22}
            fill="#CBD5E1"
          />
          {/* 2 subtle vertical seams */}
          <line
            x1={360}
            y1={tableRearY + 150}
            x2={360}
            y2={1920 + Math.max(0, stageOffsetY)}
            stroke="#CBD5E1"
            strokeWidth={3.5}
          />
          <line
            x1={720}
            y1={tableRearY + 150}
            x2={720}
            y2={1920 + Math.max(0, stageOffsetY)}
            stroke="#CBD5E1"
            strokeWidth={3.5}
          />

          {/* Full-width Wooden Tabletop (#E5C29F, 100px depth) & Front Edge (#D4A373) */}
          <rect
            x={-10}
            y={tableRearY}
            width={1100}
            height={100}
            fill="#E5C29F"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <rect
            x={-10}
            y={tableRearY + 100}
            width={1100}
            height={28}
            fill="#D4A373"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />

          {/* === LEO SLOT (x = 20% = 216) === */}
          {/* Laptop slightly screen-left (x ~ 11%-15% = 140) leaving center open for slump_desk */}
          <ConferenceLaptop
            cx={136}
            baseY={tableRearY + 46}
            state={leoLaptop}
            tiltDir="left"
          />
          {/* Small water glass (#E0F2FE) at x ~ 27% = 292 */}
          <g transform={`translate(292, ${tableRearY + 46})`}>
            <ellipse cx={0} cy={4} rx={17} ry={5} fill="rgba(30,41,59,0.14)" />
            <polygon
              points="-14,-34 14,-34 11,4 -11,4"
              fill="#E0F2FE"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <polygon
              points="-12,-14 12,-14 10,2 -10,2"
              fill="#BAE6FD"
            />
            <ellipse
              cx={0}
              cy={-34}
              rx={14}
              ry={3.5}
              fill="#F0F9FF"
              stroke={STROKE}
              strokeWidth={2.5}
            />
          </g>

          {/* === MAYA SLOT (x = 50% = 540) === */}
          {/* Open spiral notebook on screen-left (x ~ 42%-47% = 480) */}
          <g transform={`translate(476, ${tableRearY + 48})`}>
            <ellipse cx={0} cy={14} rx={44} ry={7} fill="rgba(30,41,59,0.14)" />
            <polygon
              points="-40,-16 40,-16 44,14 -36,14"
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Ruled lines */}
            <line x1={-24} y1={-7} x2={30} y2={-7} stroke="#CBD5E1" strokeWidth={2} />
            <line x1={-23} y1={0} x2={31} y2={0} stroke="#CBD5E1" strokeWidth={2} />
            <line x1={-22} y1={7} x2={32} y2={7} stroke="#CBD5E1" strokeWidth={2} />
            {/* Steel spiral rings (#64748B) */}
            {[-12, -4, 4, 12].map((ry, i) => (
              <circle
                key={i}
                cx={-37 + i * 1}
                cy={ry}
                r={3}
                fill="none"
                stroke="#64748B"
                strokeWidth={2.5}
              />
            ))}
          </g>
          {/* Maya's silver laptop slightly screen-right (x ~ 55% = 594) */}
          <ConferenceLaptop
            cx={598}
            baseY={tableRearY + 46}
            state={mayaLaptop}
            tiltDir="right"
          />

          {/* === BRAD SLOT (x = 80% = 864) === */}
          {/* Closed navy notebook (#1E3A8A, x ~ 71% = 767) */}
          <g transform={`translate(766, ${tableRearY + 48})`}>
            <ellipse cx={0} cy={12} rx={38} ry={6} fill="rgba(30,41,59,0.14)" />
            <polygon
              points="-34,-14 34,-14 38,12 -30,12"
              fill="#1E3A8A"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <line
              x1={-26}
              y1={-12}
              x2={-22}
              y2={10}
              stroke="#60A5FA"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
          {/* Brad's open silver laptop (x ~ 82% = 886) */}
          <ConferenceLaptop
            cx={888}
            baseY={tableRearY + 46}
            state="open"
            tiltDir="right"
          />
        </svg>

        {/* LAYER 4: Interactive Arms (`renderLayer="arms_front"`) */}
        {foregroundArms && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {foregroundArms}
          </div>
        )}
      </div>

      {/* LAYER 5: VFX Overlay */}
      {vfxOverlay && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {vfxOverlay}
        </div>
      )}
    </AbsoluteFill>
  );
};
