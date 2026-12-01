import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

export type PantryCameraFraming = 'closeup' | 'medium' | 'wide';
export type PantryMood = 'spy_hook' | 'normal' | 'red_alert' | 'corporate_on';

export interface PantryStageProps {
  cameraFraming?: PantryCameraFraming;
  /** Optional explicit continuous camera zoom override (e.g. smooth 1.0 -> 0.94 pull-back) */
  cameraScale?: number;
  pantryMood?: PantryMood;
  /** Optional opacity (0..1) for smooth fade-out of the CORPORATE MODE: ON pill */
  corporatePillOpacity?: number;
  showBossSilhouette?: boolean;
  /** 0 -> 1 glide progress across the frosted glass corridor window */
  bossSilhouetteProgress?: number;
  isBrewing?: boolean;
  showCounterMugs?: boolean;
  /** Optional character walking behind the frosted corridor glass partition */
  corridorCharacter?: React.ReactNode;
  /** Optional wall clock time ('9:05' default for Ep02, '3:05' for Ep04). */
  clockTime?: '9:05' | '3:05';
  /** Optional SVG/UI overlay rendered on top of the pantry counter (e.g. tray of cups). */
  counterOverlay?: React.ReactNode;
  /** Midground characters grounded behind the foreground counter (y ≈ 68% = 1306px) */
  children?: React.ReactNode;
}

const STROKE = '#1E293B';
const SW = 3.5;

const PALM_BACK_ANGLES = [-198, -172, -148, -124, -98, -72, -46, -18, 8];
const PALM_FRONT_ANGLES = [-182, -156, -132, -106, -80, -54, -28, -2];

function renderPalmCrown(cx: number, cy: number, leafScale: number) {
  const blade = (
    deg: number,
    len: number,
    droop: number,
    fill: string,
    key: string
  ) => {
    const rad = (deg * Math.PI) / 180;
    const tipX = Math.cos(rad) * len;
    // Gravity droop pulls horizontal/outer tips gracefully downward
    const tipY = Math.sin(rad) * len + Math.abs(Math.cos(rad)) * droop;
    const perpX = -Math.sin(rad);
    const perpY = Math.cos(rad);
    const archUp = -24 * leafScale;
    const ctrlX = tipX * 0.48;
    const ctrlY = Math.sin(rad) * len * 0.42 + archUp;
    const w = 11.5 * leafScale;
    const d = `M ${(perpX * w * 0.35).toFixed(1)} ${(perpY * w * 0.35).toFixed(1)}
      Q ${(ctrlX + perpX * w).toFixed(1)} ${(ctrlY + perpY * w * 0.85).toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}
      Q ${(ctrlX - perpX * w * 0.35).toFixed(1)} ${(ctrlY - perpY * w * 0.35).toFixed(1)}, ${(-perpX * w * 0.35).toFixed(1)} ${(-perpY * w * 0.35).toFixed(1)} Z`;
    return (
      <path
        key={key}
        d={d}
        fill={fill}
        stroke={STROKE}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
    );
  };

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {PALM_BACK_ANGLES.map((deg, idx) =>
        blade(
          deg,
          (118 + (idx % 3) * 16) * leafScale,
          34 * leafScale,
          idx % 2 === 0 ? '#166534' : '#3F6212',
          `pb-${idx}`
        )
      )}
      {PALM_FRONT_ANGLES.map((deg, idx) =>
        blade(
          deg,
          (106 + (idx % 3) * 14) * leafScale,
          26 * leafScale,
          idx % 3 === 0 ? '#4D7C0F' : idx % 3 === 1 ? '#65A30D' : '#22C55E',
          `pf-${idx}`
        )
      )}
    </g>
  );
}

export const PantryStage: React.FC<PantryStageProps> = ({
  cameraFraming = 'wide',
  cameraScale,
  pantryMood = 'normal',
  corporatePillOpacity = 1,
  showBossSilhouette = false,
  bossSilhouetteProgress = 0,
  isBrewing = false,
  showCounterMugs = false,
  corridorCharacter,
  clockTime = '9:05',
  counterOverlay,
  children,
}) => {
  const frame = useCurrentFrame();

  const zoomScale =
    cameraScale ??
    (cameraFraming === 'closeup' ? 1.15 : cameraFraming === 'medium' ? 1.06 : 1);
  const zoomOrigin =
    cameraFraming === 'closeup' ? '45% 55%' : '50% 60%';

  const redPulse =
    pantryMood === 'red_alert' ? 0.22 + Math.sin(frame * 0.45) * 0.09 : 0;
  const shakeX =
    pantryMood === 'red_alert' ? Math.sin(frame * 1.9) * 5.5 : 0;
  const shakeY =
    pantryMood === 'red_alert' ? Math.cos(frame * 2.3) * 4 : 0;

  const steamPhase = (frame % 45) / 45;
  const steamOffset = steamPhase * 28;
  const steamOpacity = Math.sin(steamPhase * Math.PI) * 0.6;

  const pourPulse = isBrewing ? 0.85 + Math.sin(frame * 0.8) * 0.15 : 0;

  // Richard silhouette glide from x=780 to x=965 behind the frosted glass pane
  const bossX = interpolate(
    Math.max(0, Math.min(1, bossSilhouetteProgress)),
    [0, 1],
    [775, 965]
  );

  // Subway tile grid rows (y = 520..1290)
  const tileRows: number[] = [];
  for (let ty = 520; ty < 1300; ty += 64) {
    tileRows.push(ty);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#F8FAFC', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoomScale})`,
          transformOrigin: zoomOrigin,
        }}
      >
        {/* ================= LAYER 1: BACKGROUND (WALL, GLASS PARTITION & DOORWAY) ================= */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          <defs>
            <clipPath id="pantry-frosted-clip">
              <rect x={765} y={370} width={205} height={936} rx={4} />
            </clipPath>
          </defs>

          {/* Upper Warm Pantry Wall (overscanned for 0.94x pull-back) */}
          <rect x={-160} y={-150} width={1400} height={1460} fill="#F8FAFC" />

          {/* Mid-Band Horizontal Subway Tiles (y = 520..1306) */}
          <rect x={-160} y={520} width={920} height={786} fill="#F1F5F9" />
          {tileRows.map((ty, rIdx) => {
            const offset = rIdx % 2 === 0 ? 0 : 75;
            return (
              <g key={`row-${ty}`}>
                <line
                  x1={-160}
                  y1={ty}
                  x2={760}
                  y2={ty}
                  stroke="#E2E8F0"
                  strokeWidth={2.5}
                />
                {[0, 150, 300, 450, 600, 750].map((tx) => {
                  const x = tx + offset;
                  if (x <= 0 || x >= 760) return null;
                  return (
                    <line
                      key={`col-${ty}-${x}`}
                      x1={x}
                      y1={ty}
                      x2={x}
                      y2={Math.min(1306, ty + 64)}
                      stroke="#E2E8F0"
                      strokeWidth={2.5}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Far-Left Tall 3-Stem Indoor Palm / Dracaena Floor Plant (Layer 1 Background — pot 100% hidden below y=1306 counter) */}
          <g data-part="pantry-floor-palm">
            {/* Tapered Warm Ochre/Terracotta Planter (strictly below counterRearY=1306 so zero pot shows above counter) */}
            <polygon
              points="52,1322 158,1322 144,1420 66,1420"
              fill="#D97706"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <rect
              x={46}
              y={1310}
              width={118}
              height={18}
              rx={5}
              fill="#EAB308"
              stroke={STROKE}
              strokeWidth={SW}
            />

            {/* 3 Staggered Textured Woody Stems emerging from behind counter */}
            {/* Short lower-left stem */}
            <path
              d="M 88 1318 Q 70 1205, 52 1100"
              fill="none"
              stroke={STROKE}
              strokeWidth={18}
              strokeLinecap="round"
            />
            <path
              d="M 88 1318 Q 70 1205, 52 1100"
              fill="none"
              stroke="#92400E"
              strokeWidth={11}
              strokeLinecap="round"
            />
            {/* Medium right stem */}
            <path
              d="M 118 1318 Q 140 1132, 156 938"
              fill="none"
              stroke={STROKE}
              strokeWidth={20}
              strokeLinecap="round"
            />
            <path
              d="M 118 1318 Q 140 1132, 156 938"
              fill="none"
              stroke="#78350F"
              strokeWidth={13}
              strokeLinecap="round"
            />
            {/* Main tall center stem */}
            <path
              d="M 104 1318 Q 98 1030, 102 768"
              fill="none"
              stroke={STROKE}
              strokeWidth={22}
              strokeLinecap="round"
            />
            <path
              d="M 104 1318 Q 98 1030, 102 768"
              fill="none"
              stroke="#92400E"
              strokeWidth={15}
              strokeLinecap="round"
            />
            {/* Subtle lighter bark diamond accents along trunks */}
            {[1240, 1165, 1090, 1015, 940, 865, 795].map((by, idx) => (
              <path
                key={`bark-c-${idx}`}
                d={`M ${99 + (idx % 2) * 3} ${by} L ${104 + (idx % 2) * 3} ${by - 9} L ${108 + (idx % 2) * 3} ${by} Z`}
                fill="#D97706"
              />
            ))}
            {[1230, 1150, 1080, 1010, 960].map((by, idx) => (
              <path
                key={`bark-r-${idx}`}
                d={`M ${128 + idx * 5} ${by} L ${133 + idx * 5} ${by - 8} L ${137 + idx * 5} ${by} Z`}
                fill="#B45309"
              />
            ))}

            {/* 3 Lush, Dense, Arching Leaf Crowns (17 fronds each) */}
            {renderPalmCrown(52, 1100, 0.86)}
            {renderPalmCrown(156, 938, 0.96)}
            {renderPalmCrown(102, 768, 1.12)}
          </g>

          {/* Wood Wall Shelf (y ≈ 28%..34% -> 538..652, left side) */}
          <g>
            {/* Shelf plank & brackets */}
            <rect
              x={84}
              y={590}
              width={256}
              height={20}
              rx={5}
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <path
              d="M 114 610 L 114 636 M 310 610 L 310 636"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinecap="round"
            />
            {/* Glass Jar 1 (Cream Sugar/Oats) */}
            <rect
              x={110}
              y={516}
              width={56}
              height={74}
              rx={8}
              fill="#FEF3C7"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <rect
              x={116}
              y={502}
              width={44}
              height={14}
              rx={4}
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Glass Jar 2 (Matcha/Green Tea) */}
            <rect
              x={182}
              y={526}
              width={52}
              height={64}
              rx={8}
              fill="#86EFAC"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <rect
              x={188}
              y={512}
              width={40}
              height={14}
              rx={4}
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Trailing Mini Shelf Plant */}
            <rect
              x={258}
              y={542}
              width={52}
              height={48}
              rx={7}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <path
              d="M 272 542 C 254 510, 282 492, 286 542 M 286 542 C 296 498, 322 512, 298 542"
              fill="#22C55E"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <path
              d="M 304 560 C 324 574, 326 608, 314 632"
              fill="none"
              stroke="#15803D"
              strokeWidth={5}
              strokeLinecap="round"
            />
            <ellipse
              cx={320}
              cy={592}
              rx={9}
              ry={6}
              fill="#22C55E"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            <ellipse
              cx={314}
              cy={626}
              rx={8}
              ry={6}
              fill="#22C55E"
              stroke={STROKE}
              strokeWidth={2.5}
            />
          </g>

          {/* Café-style Dark Board: MONDAY FUEL */}
          <g>
            <rect
              x={385}
              y={476}
              width={215}
              height={128}
              rx={10}
              fill="#334155"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <rect
              x={397}
              y={488}
              width={191}
              height={104}
              rx={6}
              fill="none"
              stroke="#64748B"
              strokeWidth={2}
            />
            {/* Coffee bean icon */}
            <ellipse
              cx={492}
              cy={514}
              rx={13}
              ry={9}
              transform="rotate(-25 492 514)"
              fill="#D97706"
              stroke="#FEF3C7"
              strokeWidth={2}
            />
            <text
              x={492}
              y={552}
              textAnchor="middle"
              fill="#FEF3C7"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={22}
              fontWeight={900}
              letterSpacing={1.5}
            >
              MONDAY
            </text>
            <text
              x={492}
              y={578}
              textAnchor="middle"
              fill="#FACC15"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={22}
              fontWeight={900}
              letterSpacing={2}
            >
              FUEL
            </text>
          </g>

          {/* Round Wall Clock fixed at 9:05 */}
          <g>
            <circle
              cx={676}
              cy={530}
              r={48}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <circle cx={676} cy={530} r={4} fill={STROKE} />
            {/* Hour hand (9 o'clock left or 3 o'clock right) */}
            <line
              x1={676}
              y1={530}
              x2={clockTime === '3:05' ? 704 : 648}
              y2={530}
              stroke={STROKE}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {/* :05 minute hand */}
            <line
              x1={676}
              y1={530}
              x2={694}
              y2={498}
              stroke={STROKE}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          </g>

          {/* RIGHT SIDE: Frosted Glass Partition + Open Doorway */}
          {/* Corridor backdrop visible through frosted pane & doorway (overscanned right +160px for pull-back) */}
          <rect x={765} y={370} width={475} height={936} fill="#CBD5E1" />
          {/* Subtle corridor horizon & baseboard */}
          <rect x={765} y={1180} width={475} height={126} fill="#94A3B8" />
          <line
            x1={765}
            y1={1180}
            x2={1240}
            y2={1180}
            stroke="#64748B"
            strokeWidth={3}
          />

          {/* Fallback silhouette only if no real corridorCharacter is supplied */}
          {!corridorCharacter && showBossSilhouette && (
            <g clipPath="url(#pantry-frosted-clip)" opacity={0.55}>
              <g transform={`translate(${bossX}, 1050)`}>
                <circle cx={0} cy={-210} r={54} fill="#1E293B" />
                <path
                  d="M -68 -148 L 68 -148 L 58 60 L -58 60 Z"
                  fill="#1E293B"
                />
                <rect x={-48} y={55} width={40} height={210} fill="#1E293B" />
                <rect x={8} y={55} width={40} height={210} fill="#1E293B" />
              </g>
            </g>
          )}
        </svg>

        {/* Sub-layer 2: Clipped & realistically blurred corridorCharacter behind frosted glass */}
        {corridorCharacter && (
          <div
            style={{
              position: 'absolute',
              left: 768,
              top: 374,
              width: 200,
              height: 932,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 1080,
                height: 1920,
                transform: 'translate(-768px, -374px)',
                filter: 'blur(4.5px)',
                opacity: 0.82,
              }}
            >
              {corridorCharacter}
            </div>
          </div>
        )}

        {/* Sub-layers 3 & 4: Frosted Glass Tint + Sheen + Aluminum Frame/Mullion ON TOP of corridorCharacter */}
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
          <defs>
            <clipPath id="pantry-frosted-overlay-clip">
              <rect x={765} y={370} width={205} height={936} rx={4} />
            </clipPath>
          </defs>

          {/* Translucent frosted glass tint */}
          <rect
            x={765}
            y={370}
            width={205}
            height={936}
            fill="rgba(224, 242, 254, 0.42)"
          />
          {/* Diagonal white reflective glass streaks */}
          <g clipPath="url(#pantry-frosted-overlay-clip)">
            <polygon
              points="765,540 970,370 970,470 765,640"
              fill="#FFFFFF"
              opacity={0.42}
            />
            <polygon
              points="765,860 970,690 970,745 765,915"
              fill="#FFFFFF"
              opacity={0.4}
            />
          </g>

          {/* Dark Aluminum Frame around Frosted Pane & Doorway Header */}
          <rect
            x={754}
            y={358}
            width={14}
            height={948}
            fill="#334155"
            stroke={STROKE}
            strokeWidth={SW}
          />
          <rect
            x={968}
            y={358}
            width={14}
            height={948}
            fill="#334155"
            stroke={STROKE}
            strokeWidth={SW}
          />
          <rect
            x={754}
            y={358}
            width={486}
            height={16}
            fill="#334155"
            stroke={STROKE}
            strokeWidth={SW}
          />
          {/* Horizontal mid-transom / mullion bar on frosted glass */}
          <rect
            x={765}
            y={820}
            width={205}
            height={10}
            fill="#334155"
            stroke={STROKE}
            strokeWidth={2.5}
          />
        </svg>

        {/* ================= LAYER 2: MIDGROUND CHARACTERS ================= */}
        <AbsoluteFill style={{ pointerEvents: 'none' }}>{children}</AbsoluteFill>

        {/* ================= LAYER 3: FOREGROUND COUNTER & 5 STORY PROPS ================= */}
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
          {/* Clean Light-Slate Cabinet Doors (y = 1382..1920+, overscanned for 0.94x pull-back) */}
          <rect x={-160} y={1382} width={1400} height={680} fill="#E2E8F0" />
          {/* Soft under-lip shadow */}
          <rect x={-160} y={1382} width={1400} height={24} fill="#CBD5E1" />
          {/* Subtle vertical cabinet door seams */}
          {[270, 540, 810].map((cx) => (
            <line
              key={`cab-${cx}`}
              x1={cx}
              y1={1406}
              x2={cx}
              y2={1920}
              stroke="#CBD5E1"
              strokeWidth={3}
            />
          ))}
          {/* Minimal cabinet handles */}
          {[242, 298, 782, 838].map((hx) => (
            <rect
              key={`hdl-${hx}`}
              x={hx - 4}
              y={1444}
              width={8}
              height={46}
              rx={4}
              fill="#94A3B8"
            />
          ))}

          {/* Full-Width Oak Countertop (y = 1306..1382, overscanned for pull-back) */}
          <rect
            x={-160}
            y={1306}
            width={1400}
            height={48}
            fill="#E5C29F"
            stroke={STROKE}
            strokeWidth={SW}
          />
          <rect
            x={-160}
            y={1354}
            width={1400}
            height={28}
            fill="#D4A373"
            stroke={STROKE}
            strokeWidth={SW}
          />

          {/* 1. Espresso Machine (x ≈ 14%..30% -> 148..324) */}
          <g transform="translate(152, 1110)">
            {/* Rising steam */}
            <path
              d={`M 42 ${-12 - steamOffset} Q 34 ${-26 - steamOffset}, 44 ${-40 - steamOffset}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={steamOpacity}
            />
            <path
              d={`M 122 ${-8 - steamOffset} Q 130 ${-24 - steamOffset}, 120 ${-38 - steamOffset}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={steamOpacity}
            />
            {/* Brushed steel chassis */}
            <rect
              x={0}
              y={24}
              width={168}
              height={178}
              rx={12}
              fill="#94A3B8"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Top cup warmer tray */}
            <rect
              x={10}
              y={10}
              width={148}
              height={16}
              rx={5}
              fill="#64748B"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Upper black control panel */}
            <rect
              x={12}
              y={34}
              width={144}
              height={44}
              rx={6}
              fill="#1E293B"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Status LEDs */}
            <circle cx={34} cy={56} r={6} fill="#22C55E" />
            <circle cx={56} cy={56} r={6} fill="#EF4444" />
            <rect x={98} y={48} width={44} height={16} rx={4} fill="#334155" />
            {/* Brew alcove */}
            <rect
              x={22}
              y={84}
              width={124}
              height={96}
              rx={6}
              fill="#475569"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Portafilter group head */}
            <rect
              x={62}
              y={84}
              width={44}
              height={20}
              rx={4}
              fill="#1E293B"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <line
              x1={106}
              y1={94}
              x2={138}
              y2={98}
              stroke="#1E293B"
              strokeWidth={8}
              strokeLinecap="round"
            />
            {/* Animated dark coffee pour stream */}
            {isBrewing && (
              <line
                x1={84}
                y1={104}
                x2={84}
                y2={156}
                stroke="#451A03"
                strokeWidth={5.5}
                strokeLinecap="round"
                opacity={pourPulse}
              />
            )}
            {/* Drip tray */}
            <rect
              x={16}
              y={168}
              width={136}
              height={16}
              rx={4}
              fill="#64748B"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Cup under group head */}
            <rect
              x={67}
              y={136}
              width={34}
              height={32}
              rx={4}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={3}
            />
          </g>

          {/* 2. DARK ROAST Coffee Bag (x ≈ 33%..41% -> 352..444) */}
          <g transform="translate(352, 1188)">
            <polygon
              points="10,0 82,0 90,124 2,124"
              fill="#78350F"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            {/* Bag top fold */}
            <rect
              x={8}
              y={-8}
              width={76}
              height={16}
              rx={4}
              fill="#92400E"
              stroke={STROKE}
              strokeWidth={SW}
            />
            {/* Cream label */}
            <rect
              x={11}
              y={26}
              width={70}
              height={68}
              rx={6}
              fill="#FEF3C7"
              stroke={STROKE}
              strokeWidth={3}
            />
            <text
              x={46}
              y={54}
              textAnchor="middle"
              fill="#1E293B"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={16}
              fontWeight={900}
            >
              DARK
            </text>
            <text
              x={46}
              y={76}
              textAnchor="middle"
              fill="#1E293B"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize={15}
              fontWeight={900}
            >
              ROAST
            </text>
          </g>

          {/* 3. Two Counter Mugs (x ≈ 46%..62% -> 496..668, toggled via showCounterMugs) */}
          {showCounterMugs && (
            <g>
              {/* Maya's Mustard Mug */}
              <g transform="translate(500, 1252)">
                <path
                  d={`M 24 ${-8 - steamOffset * 0.6} Q 18 ${-20 - steamOffset * 0.6}, 26 ${-30 - steamOffset * 0.6}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={steamOpacity}
                />
                <path
                  d="M 48 14 C 64 14, 64 46, 48 46"
                  fill="none"
                  stroke={STROKE}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d="M 48 14 C 64 14, 64 46, 48 46"
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <rect
                  x={0}
                  y={0}
                  width={50}
                  height={60}
                  rx={6}
                  fill="#FACC15"
                  stroke={STROKE}
                  strokeWidth={SW}
                />
                <ellipse
                  cx={25}
                  cy={0}
                  rx={25}
                  ry={5.5}
                  fill="#451A03"
                  stroke={STROKE}
                  strokeWidth={3}
                />
              </g>

              {/* Kevin's Sky-Blue Mug */}
              <g transform="translate(596, 1252)">
                <path
                  d={`M 24 ${-8 - steamOffset * 0.6} Q 30 ${-20 - steamOffset * 0.6}, 22 ${-30 - steamOffset * 0.6}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={steamOpacity}
                />
                <path
                  d="M 48 14 C 64 14, 64 46, 48 46"
                  fill="none"
                  stroke={STROKE}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d="M 48 14 C 64 14, 64 46, 48 46"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <rect
                  x={0}
                  y={0}
                  width={50}
                  height={60}
                  rx={6}
                  fill="#60A5FA"
                  stroke={STROKE}
                  strokeWidth={SW}
                />
                <ellipse
                  cx={25}
                  cy={0}
                  rx={25}
                  ry={5.5}
                  fill="#451A03"
                  stroke={STROKE}
                  strokeWidth={3}
                />
              </g>
            </g>
          )}

          {/* 4. Sugar Jar & Wooden Stirrers (x ≈ 72%..78% -> 778..846) */}
          <g transform="translate(778, 1244)">
            {/* Wooden stirrers */}
            <rect
              x={14}
              y={-22}
              width={7}
              height={46}
              rx={3}
              transform="rotate(-12 14 0)"
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            <rect
              x={28}
              y={-26}
              width={7}
              height={48}
              rx={3}
              transform="rotate(8 28 0)"
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            <rect
              x={40}
              y={-20}
              width={7}
              height={44}
              rx={3}
              transform="rotate(18 40 0)"
              fill="#D4A373"
              stroke={STROKE}
              strokeWidth={2.5}
            />
            {/* White glass jar */}
            <rect
              x={0}
              y={4}
              width={62}
              height={64}
              rx={10}
              fill="#F8FAFC"
              stroke={STROKE}
              strokeWidth={SW}
            />
            <rect
              x={8}
              y={26}
              width={46}
              height={20}
              rx={4}
              fill="#E2E8F0"
            />
          </g>

          {/* 5. Mini Ceramic Potted Plant (x ≈ 86%..94% -> 928..1016) */}
          <g transform="translate(928, 1242)">
            {/* Back dark-green leaves */}
            <path
              d="M 38 14 C 12 -24, -12 -10, 20 18 Z"
              fill="#16A34A"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <path
              d="M 46 14 C 72 -24, 96 -10, 64 18 Z"
              fill="#16A34A"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            {/* Front bright-green leaves */}
            <path
              d="M 42 16 C 32 -34, 52 -34, 42 16 Z"
              fill="#4ADE80"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <path
              d="M 36 18 C 8 -8, 16 -30, 42 14 Z"
              fill="#4ADE80"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <path
              d="M 48 18 C 76 -8, 68 -30, 42 14 Z"
              fill="#4ADE80"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            {/* White Ceramic Pot */}
            <polygon
              points="14,14 70,14 62,70 22,70"
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            <polygon
              points="52,14 70,14 62,70 46,70"
              fill="#E2E8F0"
              stroke="none"
            />
            <polygon
              points="14,14 70,14 62,70 22,70"
              fill="none"
              stroke={STROKE}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      {counterOverlay && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {counterOverlay}
        </AbsoluteFill>
      )}

      {/* ================= MOOD OVERLAYS ================= */}
      {pantryMood === 'spy_hook' && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.45) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {pantryMood === 'red_alert' && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 50%, rgba(239,68,68,0) 48%, rgba(239,68,68,${redPulse}) 100%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 120,
              right: 56,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: '#DC2626',
              border: '3px solid #FEF2F2',
              boxShadow: '0 6px 0 #7F1D1D',
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: '#FEF08A',
                opacity: frame % 12 < 6 ? 1 : 0.35,
              }}
            />
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 22,
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: 1.5,
              }}
            >
              RADAR ALERT
            </span>
          </div>
        </AbsoluteFill>
      )}

      {pantryMood === 'corporate_on' && (
        <div
          style={{
            position: 'absolute',
            top: 118,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            opacity: corporatePillOpacity,
            transform: `translateY(${(1 - corporatePillOpacity) * -10}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: '#0F172A',
              border: '3px solid #38BDF8',
              boxShadow: '0 0 24px rgba(37, 99, 235, 0.75)',
            }}
          >
            <div
              style={{
                width: 48,
                height: 26,
                borderRadius: 999,
                backgroundColor: '#2563EB',
                padding: 3,
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                }}
              />
            </div>
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 24,
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: 1.5,
              }}
            >
              CORPORATE MODE: <span style={{ color: '#38BDF8' }}>ON</span>
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
