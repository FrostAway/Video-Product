import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export type OfficeDeskMood = 'calm' | 'angry' | 'victory' | 'grayscale';
export type OfficeDeskCameraFraming = 'medium' | 'wide';

export interface OfficeDeskStageProps {
  /** Seated character behind the desk (`renderLayer="behind_desk"`). */
  children?: React.ReactNode;
  /** Seated character's near arm/hand (`renderLayer="near_arm_front"`). */
  foregroundArms?: React.ReactNode;
  /** Seated character's far arm/hand (`renderLayer="far_arm_front"`), clipped strictly to `y >= deskRearY`. */
  foregroundFarArm?: React.ReactNode;
  /** Optional standing character beside the chair (rendered behind desk in 'wide' mode). */
  sideCharacter?: React.ReactNode;
  /** Horizontal X center for the ergonomic chair & keyboard (default: 540). */
  chairX?: number;
  /** Camera framing: 'medium' (Scene 2/4/6) or 'wide' (Scene 3 zoomed out for both characters). */
  cameraFraming?: OfficeDeskCameraFraming;
  /** Visual lighting/mood of the workstation. */
  deskMood?: OfficeDeskMood;
  /** Show rising steam from the desk coffee mug (default: true). */
  steamCoffee?: boolean;
  /** Knocked-over mug gag for defeated/slumped scenes (default: false). */
  knockedCoffee?: boolean;
  /** Optional vertical shift (px) for the entire cohesive workstation scene (default: 0). */
  stageOffsetY?: number;
}

/**
 * Unified Front-view 6-layer office workstation (`medium` & `wide` camera framing):
 * 1. Background: Main wall, Window -> Wall Clock -> SYNERGY Poster
 * 2. Behind Desk: Ergonomic chair + `children` (+ `sideCharacter` in 'wide' mode), clipped at rear desk edge
 * 3. Desk & Flat Props: `#E2E8F0` modesty panel, `#E5C29F`/`#D4A373` wood top, mug, notes, keyboard, mouse
 * 4. Interactive Arms: `foregroundArms` in exact same coordinate transform so hands/watch rest ON TOP of keyboard
 * 5. Foreground Monitor: Upright 3/4 monitor (+ `sideCharacter` in 'medium' mode for Scene 6 Recap)
 */
export const OfficeDeskStage: React.FC<OfficeDeskStageProps> = ({
  children,
  foregroundArms,
  foregroundFarArm,
  sideCharacter,
  chairX = 540,
  cameraFraming = 'medium',
  deskMood = 'calm',
  steamCoffee = true,
  knockedCoffee = false,
  stageOffsetY = 0,
}) => {
  const frame = useCurrentFrame();

  const isAngry = deskMood === 'angry';
  const isVictory = deskMood === 'victory';
  const isGrayscale = deskMood === 'grayscale';
  const isWide = cameraFraming === 'wide';

  const clockSecAngle = (frame / 30) * 6;
  const clockMinAngle = 72 + frame * 0.05;
  const steamWave1 = Math.sin(frame * 0.14) * 6;
  const steamWave2 = Math.cos(frame * 0.17) * 6;

  const monitorX = chairX + (isWide ? 185 : 235);
  const monitorY = 1152;
  const mouseX = chairX + (isWide ? 150 : 170);
  const miniPlantX = isWide ? 6 : 18;
  const mugX = isWide ? 90 : 126;
  const stickyX = isWide ? 144 : 232;
  const deskRearY = 1280;

  const wallPropsTransform = isWide
    ? 'translate(540, 560) scale(0.88) translate(-540, -560)'
    : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isAngry ? '#F8E8EA' : '#F1F5F9',
        overflow: 'hidden',
        filter: isGrayscale ? 'grayscale(100%) contrast(1.06)' : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: stageOffsetY ? `translateY(${stageOffsetY}px)` : undefined,
        }}
      >
      {/* ================= LAYER 1 & 2A: BACKGROUND WALL, PROPS & CHAIR ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Main Back Wall */}
        <rect
          width={1080}
          height={1380}
          fill={isAngry ? '#F8E8EA' : '#F1F5F9'}
        />

        <g transform={wallPropsTransform}>
          {/* Window (Left) */}
          <g transform="translate(62, 370)">
            <rect
              width={340}
              height={420}
              rx={14}
              fill="#BFDBFE"
              stroke="#1E293B"
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <rect x={24} y={240} width={64} height={176} fill="#93C5FD" />
            <rect x={96} y={190} width={76} height={226} fill="#60A5FA" />
            <rect x={182} y={220} width={58} height={196} fill="#93C5FD" />
            <rect x={248} y={170} width={68} height={246} fill="#60A5FA" />
            <ellipse cx={100} cy={95} rx={48} ry={22} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={245} cy={125} rx={42} ry={18} fill="#FFFFFF" opacity={0.8} />
            <line x1={170} y1={0} x2={170} y2={420} stroke="#1E293B" strokeWidth={3.5} />
            <line x1={0} y1={210} x2={340} y2={210} stroke="#1E293B" strokeWidth={3.5} />
            <rect
              x={-12}
              y={412}
              width={364}
              height={22}
              rx={6}
              fill="#FFFFFF"
              stroke="#1E293B"
              strokeWidth={3.5}
            />
          </g>

          {/* Wall Clock (Center) */}
          <g transform="translate(540, 450)">
            <circle r={54} fill="#FFFFFF" stroke="#1E293B" strokeWidth={3.5} />
            <circle r={44} fill="none" stroke="#E2E8F0" strokeWidth={3} />
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={-28}
              stroke="#1E293B"
              strokeWidth={3.5}
              strokeLinecap="round"
              transform={`rotate(${clockMinAngle})`}
            />
            <line
              x1={0}
              y1={4}
              x2={0}
              y2={-36}
              stroke="#DC2626"
              strokeWidth={3}
              strokeLinecap="round"
              transform={`rotate(${clockSecAngle})`}
            />
            <circle r={5} fill="#1E293B" />
          </g>

          {/* SYNERGY Poster (Right) */}
          <g transform="translate(740, 400)">
            <rect
              width={240}
              height={290}
              rx={10}
              fill="#FFFFFF"
              stroke="#1E293B"
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <rect
              x={18}
              y={18}
              width={204}
              height={254}
              rx={4}
              fill="#FEF3C7"
              stroke="#CBD5E1"
              strokeWidth={2}
            />
            <path
              d="M70 165 L108 122 L134 142 L174 88"
              fill="none"
              stroke="#3B82F6"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="178,80 156,88 172,104" fill="#3B82F6" />
            <text
              x={120}
              y={228}
              textAnchor="middle"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize="26"
              fontWeight="900"
              fill="#1E293B"
              letterSpacing="2"
            >
              SYNERGY
            </text>
          </g>
        </g>

        {/* Mood Lighting */}
        {isAngry && (
          <g>
            <path
              d="M230 820 Q255 790 230 760 Q205 730 230 700"
              fill="none"
              stroke="#DC2626"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.7}
              transform={`translate(0, ${Math.sin(frame * 0.5) * 8})`}
            />
            <path
              d="M850 820 Q825 790 850 760 Q875 730 850 700"
              fill="none"
              stroke="#DC2626"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.7}
              transform={`translate(0, ${Math.cos(frame * 0.5) * 8})`}
            />
          </g>
        )}

        {isVictory && (
          <g transform={`translate(${chairX}, 900)`}>
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
              (deg) => (
                <polygon
                  key={deg}
                  points="0,0 -38,-720 38,-720"
                  fill="#FACC15"
                  opacity={0.18}
                  transform={`rotate(${deg + frame * 0.8})`}
                />
              )
            )}
          </g>
        )}

        {/* Plant #1: Big Lush Office Floor Plant (Layer 1: directly beneath SYNERGY poster on right back wall) */}
        <g transform={`translate(${isWide ? 845 : 865}, 1240) scale(1.8)`}>
          {/* Back/depth leaves (#15803D) */}
          <path
            d="M-22,0 C-44,-78 -52,-175 -28,-238 C-10,-175 -5,-78 -8,0 Z"
            fill="#15803D"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M20,0 C42,-74 56,-165 34,-226 C14,-165 8,-74 8,0 Z"
            fill="#15803D"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M-36,4 C-62,-46 -74,-115 -58,-168 C-34,-128 -22,-56 -18,4 Z"
            fill="#15803D"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Front/highlight leaves (#22C55E) */}
          <path
            d="M-10,0 C-18,-96 -12,-215 2,-276 C16,-215 18,-96 12,0 Z"
            fill="#22C55E"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M-24,4 C-46,-48 -60,-116 -48,-172 C-28,-130 -16,-60 -12,4 Z"
            fill="#22C55E"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M24,4 C46,-44 64,-108 54,-160 C34,-120 20,-55 14,4 Z"
            fill="#22C55E"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M10,2 C26,-56 32,-130 18,-192 C4,-136 2,-62 2,2 Z"
            fill="#22C55E"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Subtle central leaf veins */}
          <line x1={1} y1={-20} x2={2} y2={-220} stroke="#15803D" strokeWidth={1.6} strokeLinecap="round" />
          <line x1={-32} y1={-26} x2={-44} y2={-132} stroke="#15803D" strokeWidth={1.6} strokeLinecap="round" />
          <line x1={34} y1={-24} x2={48} y2={-124} stroke="#15803D" strokeWidth={1.6} strokeLinecap="round" />
          <line x1={14} y1={-24} x2={18} y2={-152} stroke="#15803D" strokeWidth={1.6} strokeLinecap="round" />

          {/* Wide, sturdy terracotta planter (base masked behind deskRearY = 1280) */}
          <polygon
            points="-46,8 46,8 36,90 -36,90"
            fill="#D97706"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
          />
          <rect
            x={-52}
            y={-6}
            width={104}
            height={18}
            rx={6}
            fill="#D97706"
            stroke="#1E293B"
            strokeWidth={2.0}
            strokeLinejoin="round"
          />
          <line
            x1={-44}
            y1={12}
            x2={44}
            y2={12}
            stroke="#B45309"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </g>

        {/* Ergonomic Chair (Layer 2, raised ~32px with Leo) */}
        <g transform={`translate(${chairX}, 1183) scale(${isWide ? 1.0 : 1.13})`}>
          <rect
            x={-18}
            y={80}
            width={36}
            height={140}
            fill="#334155"
            stroke="#1E293B"
            strokeWidth={3.5}
          />
          <rect
            x={-142}
            y={-155}
            width={284}
            height={265}
            rx={50}
            fill="#334155"
            stroke="#1E293B"
            strokeWidth={3.5}
          />
          <rect
            x={-118}
            y={-128}
            width={236}
            height={208}
            rx={36}
            fill="#475569"
            stroke="#1E293B"
            strokeWidth={3}
          />
          <rect
            x={-76}
            y={-228}
            width={152}
            height={56}
            rx={22}
            fill="#334155"
            stroke="#1E293B"
            strokeWidth={3.5}
          />
        </g>
      </svg>

      {/* ================= LAYER 2B: CHARACTERS BEHIND DESK (CLIPPED AT y <= deskRearY) ================= */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `polygon(0 0, 100% 0, 100% ${deskRearY + 2}px, 0 ${deskRearY + 2}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translateY(190px) scale(1.13)',
            transformOrigin: '540px 1122px',
          }}
        >
          {isWide && sideCharacter}
          {children}
        </div>
      </div>

      {/* ================= LAYER 3: DEEPENED DESK (102px WOOD TOP) & FLAT PROPS ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
      >
        {/* Solid Modesty Front Panel (#E2E8F0) */}
        <rect x={0} y={1410} width={1080} height={510 + Math.max(0, stageOffsetY)} fill="#E2E8F0" />
        {/* Soft under-lip shadow (#CBD5E1) */}
        <rect x={0} y={1410} width={1080} height={24} fill="#CBD5E1" />
        {/* 2 subtle vertical seam lines (#CBD5E1) */}
        <line x1={340} y1={1434} x2={340} y2={1920 + Math.max(0, stageOffsetY)} stroke="#CBD5E1" strokeWidth={3.5} />
        <line x1={740} y1={1434} x2={740} y2={1920 + Math.max(0, stageOffsetY)} stroke="#CBD5E1" strokeWidth={3.5} />

        {/* Deepened Desk Wood Top (#E5C29F, 102px depth: y = 1280..1382) & Front Bevel (#D4A373) */}
        <rect
          x={-10}
          y={1280}
          width={1100}
          height={102}
          fill="#E5C29F"
          stroke="#1E293B"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <rect
          x={-10}
          y={1382}
          width={1100}
          height={28}
          fill="#D4A373"
          stroke="#1E293B"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />

        {/* Plant #2: Substantial White Ceramic Desk Plant (~2.4x mug height, native 3.5px strokes) */}
        <g transform={`translate(${miniPlantX}, 1172)`}>
          {/* Soft contact shadow on wood tabletop (bottom at y = 148 -> canvas y = 1320) */}
          <ellipse
            cx={33}
            cy={148}
            rx={34}
            ry={7}
            fill="rgba(30, 41, 59, 0.16)"
          />
          {/* Deeper back leaves (#16A34A) */}
          <path
            d="M28,78 C12,42 2,16 14,4 C28,14 34,46 34,78 Z"
            fill="#16A34A"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M38,78 C54,42 64,18 52,5 C38,15 32,46 32,78 Z"
            fill="#16A34A"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Bright front succulent/leafy fronds (#4ADE80) */}
          <path
            d="M33,80 C23,44 25,10 33,0 C41,10 43,44 33,80 Z"
            fill="#4ADE80"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M25,82 C6,62 -4,40 7,26 C20,34 26,58 29,82 Z"
            fill="#4ADE80"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M41,82 C60,62 70,40 59,26 C46,34 40,58 37,82 Z"
            fill="#4ADE80"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Inner soil/rim hint */}
          <ellipse
            cx={33}
            cy={78}
            rx={28}
            ry={6.5}
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth={3.5}
          />
          {/* Tapered white ceramic pot (72px tall, 66px wide) */}
          <path
            d="M2,78 L64,78 L55,140 C53,146 47,148 33,148 C19,148 13,146 11,140 Z"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Subtle right-side ceramic shade */}
          <path
            d="M44,80 L61,80 L53,139 C51,143 46,145 39,145 Z"
            fill="#E2E8F0"
            stroke="none"
          />
          <path
            d="M2,78 L64,78 L55,140 C53,146 47,148 33,148 C19,148 13,146 11,140 Z"
            fill="none"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        </g>

        {/* Prop 1: Yellow Steaming Mug */}
        {knockedCoffee ? (
          <g transform={`translate(${mugX + 20}, 1308) rotate(82)`}>
            <rect
              x={-28}
              y={-34}
              width={56}
              height={62}
              rx={8}
              fill="#FACC15"
              stroke="#1E293B"
              strokeWidth={3.5}
            />
            <path
              d="M28,-16 C45,-16 45,10 28,10"
              fill="none"
              stroke="#1E293B"
              strokeWidth={3.5}
            />
          </g>
        ) : (
          <g transform={`translate(${mugX}, 1252)`}>
            {steamCoffee && (
              <g opacity={0.6}>
                <path
                  d={`M18,-10 Q${18 + steamWave1},-28 18,-46`}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <path
                  d={`M36,-14 Q${36 + steamWave2},-32 36,-52`}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              </g>
            )}
            <path
              d="M52,14 C70,14 70,46 52,46"
              fill="none"
              stroke="#1E293B"
              strokeWidth={3.5}
            />
            <rect
              x={0}
              y={0}
              width={54}
              height={62}
              rx={8}
              fill="#FACC15"
              stroke="#1E293B"
              strokeWidth={3.5}
            />
          </g>
        )}

        {/* Prop 2: Yellow Sticky Notes */}
        <g transform={`translate(${stickyX}, 1304) scale(${isWide ? 0.66 : 1}, 1)`}>
          <rect
            width={82}
            height={18}
            fill="#FDE047"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <rect
            x={6}
            y={-8}
            width={78}
            height={12}
            fill="#FDE047"
            stroke="#1E293B"
            strokeWidth={3}
            strokeLinejoin="round"
          />
        </g>

        {/* Prop 3: Raised 3D Keyboard (contact shadow + thick front chassis lip + stepped keycap rows) */}
        <g transform={`translate(${chairX - 135}, 1298)`}>
          {/* Grounding contact shadow on wood tabletop */}
          <rect
            x={2}
            y={33}
            width={268}
            height={9}
            rx={4.5}
            fill="rgba(30, 41, 59, 0.18)"
          />
          {/* Thick vertical front chassis lip / elevation (~10px) */}
          <rect
            x={0}
            y={25}
            width={270}
            height={11}
            rx={3}
            fill="#334155"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Angled top chassis deck */}
          <polygon
            points="16,4 254,4 270,26 0,26"
            fill="#475569"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Stepped / beveled raised keycap rows */}
          <polygon
            points="24,6 246,6 250,13 20,13"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <polygon
            points="24,4 246,4 249,10 21,10"
            fill="#CBD5E1"
            stroke="#1E293B"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <polygon
            points="17,15 253,15 258,23 12,23"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <polygon
            points="18,13 252,13 256,19 14,19"
            fill="#CBD5E1"
            stroke="#1E293B"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>

        {/* Prop 4: Wireless Mouse */}
        <ellipse
          cx={mouseX}
          cy={1322}
          rx={24}
          ry={13}
          fill="#475569"
          stroke="#1E293B"
          strokeWidth={3.5}
        />
      </svg>

      {/* ================= LAYER 4A: NEAR ARM / FRONT ARMS (UNCLIPPED) ================= */}
      {foregroundArms && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'translateY(190px) scale(1.13)',
            transformOrigin: '540px 1122px',
            pointerEvents: 'none',
          }}
        >
          {foregroundArms}
        </div>
      )}

      {/* ================= LAYER 4B: FAR ARM OVER DESK (CLIPPED AT y >= deskRearY - 2.5 SO IT OCCLUDES THE 3.5px REAR DESK BORDER) ================= */}
      {foregroundFarArm && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `polygon(0 ${deskRearY - 2.5}px, 100% ${deskRearY - 2.5}px, 100% 100%, 0 100%)`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'translateY(190px) scale(1.13)',
              transformOrigin: '540px 1122px',
            }}
          >
            {foregroundFarArm}
          </div>
        </div>
      )}

      {/* ================= LAYER 5: UPRIGHT 3/4 MONITOR ================= */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Prop 5: Upright 24" 3/4 Monitor scaled 1.5x anchored firmly from stand base (121, 198) */}
        <g
          transform={`translate(${monitorX + 121}, ${monitorY + 198}) scale(1.5) translate(-121, -198)`}
        >
          <ellipse
            cx={2}
            cy={84}
            rx={44}
            ry={76}
            fill="rgba(147, 197, 253, 0.22)"
          />
          <rect
            x={108}
            y={146}
            width={26}
            height={42}
            fill="#64748B"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <polygon
            points="66,184 176,184 190,198 52,198"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <rect x={10} y={6} width={3} height={146} rx={1.5} fill="#BFDBFE" />
          <polygon
            points="13,4 27,8 27,150 13,154"
            fill="#334155"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <polygon
            points="27,8 220,16 220,142 27,150"
            fill="#475569"
            stroke="#1E293B"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <circle
            cx={124}
            cy={72}
            r={8}
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth={2.5}
          />
          <line
            x1={98}
            y1={94}
            x2={150}
            y2={94}
            stroke="#64748B"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      </svg>

      {!isWide && sideCharacter}
      </div>
    </AbsoluteFill>
  );
};
