import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from 'remotion';
import { MVCharacterA } from '../characters/MVCharacterA';
import { MVCharacterB } from '../characters/MVCharacterB';
import { CinematicCamera } from '../components/CinematicCamera';
import { getSceneById } from '../timeline';

const scene = getSceneById('Scene08-Rap');
const ORANGE = scene.palette.accent; // #FF6B35
const LINEART = scene.palette.lineart; // #14141F
const FLOOR_Y = 960;

const SKYLINE_BUILDINGS = [
  { x: 0, w: 150, h: 320 },
  { x: 165, w: 120, h: 410 },
  { x: 300, w: 180, h: 270 },
  { x: 495, w: 140, h: 450 },
  { x: 650, w: 200, h: 340 },
  { x: 865, w: 130, h: 480 },
  { x: 1010, w: 170, h: 300 },
  { x: 1195, w: 155, h: 420 },
  { x: 1365, w: 190, h: 350 },
  { x: 1570, w: 140, h: 460 },
  { x: 1725, w: 195, h: 310 },
];

const STREAKING_LIGHTS = [
  { id: 0, x: 120, y: 310, w: 210, color: '#FF6B35', op: 0.72 },
  { id: 1, x: 460, y: 250, w: 160, color: '#FBBF24', op: 0.65 },
  { id: 2, x: 780, y: 360, w: 240, color: '#FF6B35', op: 0.78 },
  { id: 3, x: 1130, y: 280, w: 140, color: '#38BDF8', op: 0.55 },
  { id: 4, x: 1440, y: 340, w: 230, color: '#FBBF24', op: 0.7 },
  { id: 5, x: 1740, y: 245, w: 180, color: '#FF6B35', op: 0.68 },
];

/**
 * Shared Exterior Night City + Streaking Neon/Amber Lights (strictly clipped inside carriage windows)
 */
const ExteriorNightCity: React.FC<{
  windowClips: Array<{ x: number; y: number; w: number; h: number }>;
  clipId: string;
  tunnelWallX?: number;
}> = ({ windowClips, clipId, tunnelWallX = 1920 }) => {
  const frame = useCurrentFrame();
  const cityShift = (frame * 9) % 1920;
  const streakShift = (frame * 28) % 1920;

  return (
    <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <clipPath id={clipId}>
            {windowClips.map((win, idx) => (
              <rect
                key={idx}
                x={win.x}
                y={win.y}
                width={win.w}
                height={win.h}
                rx={14}
              />
            ))}
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Deep Midnight Indigo/Black Sky */}
          <rect x={0} y={0} width={1920} height={800} fill="#05070D" />

          {/* Fast-scrolling Dark City Skyline */}
          {[0, 1920].map((tile) => (
            <g
              key={tile}
              transform={`translate(${(tile - cityShift).toFixed(1)}, 0)`}
            >
              {SKYLINE_BUILDINGS.map((b, i) => (
                <rect
                  key={i}
                  x={b.x}
                  y={640 - b.h}
                  width={b.w}
                  height={b.h + 100}
                  fill="#0B111E"
                />
              ))}
            </g>
          ))}

          {/* Rhythmic Orange/Amber & Cyan Streetlight Streaks */}
          {[0, 1920].map((tile) => (
            <g
              key={tile}
              transform={`translate(${(tile - streakShift).toFixed(1)}, 0)`}
            >
              {STREAKING_LIGHTS.map((l) => (
                <g key={l.id} opacity={l.op}>
                  <rect
                    x={l.x}
                    y={l.y}
                    width={l.w}
                    height={9}
                    rx={4.5}
                    fill={l.color}
                  />
                  <rect
                    x={l.x + 28}
                    y={l.y + 42}
                    width={l.w * 0.65}
                    height={5}
                    rx={2.5}
                    fill={l.color}
                    opacity={0.55}
                  />
                </g>
              ))}
            </g>
          ))}

          {/* Solid Dark Tunnel Wall sweeping right-to-left on Tunnel Entry */}
          {tunnelWallX < 1920 && (
            <rect
              x={tunnelWallX}
              y={0}
              width={1920 - tunnelWallX + 40}
              height={820}
              fill="#030408"
            />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Shared Sweeping Diagonal Amber Streetlight Shafts (zIndex: 5, mix-blend-mode: screen)
 */
const SweepingStreetlightShafts: React.FC<{
  opacityMultiplier?: number;
}> = ({ opacityMultiplier = 1 }) => {
  const frame = useCurrentFrame();
  if (opacityMultiplier <= 0.01) return null;

  // Sweeps swiftly right-to-left every 24 frames in sync with Rap cadence
  const cycle = (frame % 24) / 24;
  const shaftX = interpolate(cycle, [0, 1], [2180, -480]);
  const shaft2X = interpolate(((frame + 12) % 24) / 24, [0, 1], [2180, -480]);

  return (
    <AbsoluteFill
      style={{
        zIndex: 5,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: opacityMultiplier,
      }}
    >
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="s08-amber-shaft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={ORANGE} stopOpacity="0" />
            <stop offset="45%" stopColor="#FF8A3C" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#FBBF24" stopOpacity="0.2" />
            <stop offset="100%" stopColor={ORANGE} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          points={`${shaftX},0 ${shaftX + 260},0 ${shaftX - 240},1080 ${shaftX - 500},1080`}
          fill="url(#s08-amber-shaft)"
        />
        <polygon
          points={`${shaft2X},0 ${shaft2X + 140},0 ${shaft2X - 360},1080 ${shaft2X - 500},1080`}
          fill="url(#s08-amber-shaft)"
          opacity={0.55}
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Swaying Overhead Commuter Strap Helper
 */
const CommuterStrap: React.FC<{ x: number; y?: number; phaseOffset?: number }> = ({
  x,
  y = 115,
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const swayDeg = Math.sin(frame * 0.14 + phaseOffset) * 5;
  return (
    <g transform={`rotate(${swayDeg.toFixed(2)} ${x} ${y})`}>
      <line x1={x} y1={y} x2={x} y2={y + 82} stroke="#475569" strokeWidth={5} />
      <path
        d={`M ${x - 20} ${y + 82} L ${x + 20} ${y + 82} L ${x + 26} ${y + 128} L ${x - 26} ${y + 128} Z`}
        fill="none"
        stroke="#94A3B8"
        strokeWidth={6}
        strokeLinejoin="round"
      />
    </g>
  );
};

/**
 * Shot 8.1 (Local 0–150): Medium-Wide Grounded Shot — A Inside Closed Train Doorway
 */
const Shot81DoorwayCatchingBreath: React.FC = () => {
  const frame = useCurrentFrame(); // 0..150 local

  const entryFade = interpolate(frame, [0, 14], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 0..85: catchingBreath; 85..150: straightens up and spots B down carriage
  const breathActionProgress =
    frame < 72
      ? interpolate(frame, [0, 14], [0.85, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [72, 92], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const breath =
    frame < 85
      ? Math.sin(frame * 0.34) * 1.45
      : Math.sin(frame * 0.1) * 0.85;
  const aExpression = frame < 85 ? 'panting' : 'melancholic';

  const swayY = Math.sin(frame * 0.85) * 1.6;
  const swayX = Math.sin(frame * 0.12) * 2.0;

  const windows = [
    { x: 740, y: 190, w: 460, h: 350 },
    { x: 1270, y: 190, w: 460, h: 350 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#05070D' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${swayX.toFixed(2)}px, ${swayY.toFixed(2)}px, 0)`,
        }}
      >
        <ExteriorNightCity windowClips={windows} clipId="s08-81-win" />

        {/* Layer 2 (zIndex: 2): Carriage Interior + Closed Twin Train Doors */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s08-81-wall" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0E1420" />
                <stop offset="100%" stopColor="#090D16" />
              </linearGradient>
            </defs>

            {/* Interior Wall with Window Cutouts */}
            <path
              d="M -40 0 H 1960 V 960 H -40 Z M 740 190 H 1200 V 540 H 740 Z M 1270 190 H 1730 V 540 H 1270 Z"
              fill="url(#s08-81-wall)"
              fillRule="evenodd"
            />

            {/* Overhead Fluorescent Strip */}
            <rect x={160} y={42} width={1600} height={14} rx={7} fill="#CBD5E1" opacity={0.35} />
            <line x1={0} y1={115} x2={1920} y2={115} stroke="#334155" strokeWidth={8} />

            {/* Closed Twin Metallic Train Doors (x: 260..600, y: 200..960) */}
            <rect x={252} y={192} width={356} height={768} fill="#0F172A" stroke={LINEART} strokeWidth={5} />
            <rect x={260} y={200} width={168} height={760} fill="#1E293B" stroke={LINEART} strokeWidth={4} />
            <rect x={432} y={200} width={168} height={760} fill="#1E293B" stroke={LINEART} strokeWidth={4} />
            <rect x={290} y={250} width={108} height={260} rx={10} fill="#05070D" stroke="#334155" strokeWidth={4} />
            <rect x={462} y={250} width={108} height={260} rx={10} fill="#05070D" stroke="#334155" strokeWidth={4} />
            {/* Rubber Center Seal */}
            <rect x={426} y={200} width={8} height={760} fill="#090D16" />

            {/* Dark Window Frames & Glass Reflection Streaks */}
            {windows.map((win, idx) => (
              <g key={idx}>
                <rect
                  x={win.x}
                  y={win.y}
                  width={win.w}
                  height={win.h}
                  rx={14}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth={12}
                />
                <line
                  x1={win.x + 50}
                  y1={win.y + 30}
                  x2={win.x + 150}
                  y2={win.y + win.h - 30}
                  stroke="#94A3B8"
                  strokeWidth={3}
                  opacity={0.14}
                />
              </g>
            ))}

            {/* Dark Bench Seats on Right */}
            <rect x={710} y={715} width={1140} height={190} rx={14} fill="#1E293B" stroke={LINEART} strokeWidth={4} />
            <rect x={710} y={660} width={1140} height={85} rx={10} fill="#162032" stroke={LINEART} strokeWidth={4} />

            {/* Vertical Brushed-Steel Handrail */}
            <rect x={685} y={80} width={14} height={880} fill="#334155" stroke={LINEART} strokeWidth={3} />

            {/* Swaying Commuter Straps */}
            <CommuterStrap x={840} phaseOffset={0.2} />
            <CommuterStrap x={1150} phaseOffset={1.4} />
            <CommuterStrap x={1460} phaseOffset={2.6} />

            {/* Carriage Floor Line y=960 */}
            <rect x={-40} y={FLOOR_Y} width={2000} height={1080 - FLOOR_Y} fill="#070B12" />
            <line x1={-40} y1={FLOOR_Y} x2={2000} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Character A Grounded at y=960 */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s08-81-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              armAction={breathActionProgress > 0.02 ? 'catching_breath' : 'none'}
              armActionProgress={breathActionProgress}
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression={aExpression}
              lightingTheme="neonNoir"
              breathPhase={breath}
              windStrength={0.18}
              x={560}
              y={740}
              scale={1.3}
            />
          </svg>
        </AbsoluteFill>

        <SweepingStreetlightShafts />
      </AbsoluteFill>

      {/* Seamless entry fade from Scene 7's slamming doors */}
      {entryFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: entryFade,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 8.2 (Local 150–300): Medium Shot (Waist-Up, Seated) — B by the Night Window
 */
const Shot82BSeatedByWindow: React.FC = () => {
  const frame = useCurrentFrame(); // 0..150 local

  // 0..55: watches window right; 55..105: startled glance left; 105..150: back to window right
  const bFacing: 'left' | 'right' =
    frame >= 55 && frame < 105 ? 'left' : 'right';
  const bExpression =
    frame >= 55 && frame < 105 ? 'emotionalBrows' : 'melancholic';
  const startleLiftY =
    frame >= 55 && frame < 105
      ? interpolate(frame, [55, 68, 105], [0, -3, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;

  const swayY = Math.sin(frame * 0.85) * 1.4;
  const swayX = Math.sin(frame * 0.12) * 1.8;

  const windows = [{ x: 340, y: 140, w: 1240, h: 520 }];

  return (
    <AbsoluteFill style={{ backgroundColor: '#05070D' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${swayX.toFixed(2)}px, ${swayY.toFixed(2)}px, 0)`,
        }}
      >
        <ExteriorNightCity windowClips={windows} clipId="s08-82-win" />

        {/* Layer 2 (zIndex: 2): Carriage Window Wall + Bench Backrest */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -40 0 H 1960 V 1080 H -40 Z M 340 140 H 1580 V 660 H 340 Z"
              fill="#0B111C"
              fillRule="evenodd"
            />
            <rect
              x={340}
              y={140}
              width={1240}
              height={520}
              rx={18}
              fill="none"
              stroke="#1E293B"
              strokeWidth={16}
            />
            {/* Window Center Mullion & Glass Reflections */}
            <line x1={960} y1={140} x2={960} y2={660} stroke="#1E293B" strokeWidth={12} />
            <line x1={480} y1={180} x2={660} y2={620} stroke="#94A3B8" strokeWidth={4} opacity={0.14} />
            <line x1={1160} y1={180} x2={1340} y2={620} stroke="#94A3B8" strokeWidth={4} opacity={0.12} />

            {/* Overhead Steel Rail + Commuter Straps */}
            <line x1={0} y1={75} x2={1920} y2={75} stroke="#334155" strokeWidth={8} />
            <CommuterStrap x={520} y={75} phaseOffset={0.5} />
            <CommuterStrap x={1420} y={75} phaseOffset={1.9} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Seated Character B (Waist-Up, cropped behind foreground seatback) */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform={`translate(0, ${startleLiftY.toFixed(2)})`}>
              <MVCharacterB
                idSuffix="s08-82-b"
                angle="3/4"
                facing={bFacing}
                locomotion="idle"
                armAction="arms_crossed"
                wearBeanie={scene.wardrobe.charBWearBeanie}
                hoodieColor={scene.wardrobe.charBHoodieColor}
                lipSyncMode="NONE"
                expression={bExpression}
                lightingTheme="neonNoir"
                breathPhase={Math.sin(frame * 0.08)}
                x={1140}
                y={745}
                scale={1.92}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Foreground Seatback & Armrest Mask covering B's lower body */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={0}
              y={745}
              width={1920}
              height={335}
              fill="#111927"
              stroke={LINEART}
              strokeWidth={5}
            />
            {/* Foreground Seatback Divider Silhouette on Left */}
            <path
              d="M 180 1080 L 210 675 C 214 635, 250 615, 310 615 L 430 615 C 470 615, 495 640, 500 680 L 520 1080 Z"
              fill="#182234"
              stroke={LINEART}
              strokeWidth={5}
            />
            {/* Right Armrest / Window Ledge Silhouette */}
            <rect
              x={1360}
              y={715}
              width={560}
              height={365}
              rx={16}
              fill="#182234"
              stroke={LINEART}
              strokeWidth={5}
            />
          </svg>
        </AbsoluteFill>

        <SweepingStreetlightShafts />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 8.3 (Local 300–465): Medium-Wide Grounded Shot — A Walking Down the Swaying Aisle
 */
const Shot83AWalkingAisle: React.FC = () => {
  const frame = useCurrentFrame(); // 0..165 local

  const aX = interpolate(frame, [0, 165], [420, 1080], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const camX = interpolate(frame, [0, 165], [0, -85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const swayY = Math.sin(frame * 0.85) * 1.6;
  const swayX = Math.sin(frame * 0.12) * 2.0;

  const windows = [
    { x: 160, y: 185, w: 480, h: 350 },
    { x: 720, y: 185, w: 480, h: 350 },
    { x: 1280, y: 185, w: 480, h: 350 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#05070D' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${(camX + swayX).toFixed(2)}px, ${swayY.toFixed(2)}px, 0)`,
        }}
      >
        <ExteriorNightCity windowClips={windows} clipId="s08-83-win" />

        {/* Layer 2 (zIndex: 2): Long Carriage Aisle Interior */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -120 0 H 2080 V 960 H -120 Z M 160 185 H 640 V 535 H 160 Z M 720 185 H 1200 V 535 H 720 Z M 1280 185 H 1760 V 535 H 1280 Z"
              fill="#0B111C"
              fillRule="evenodd"
            />
            <rect x={80} y={42} width={1800} height={14} rx={7} fill="#CBD5E1" opacity={0.35} />
            <line x1={-120} y1={115} x2={2080} y2={115} stroke="#334155" strokeWidth={8} />

            {windows.map((win, idx) => (
              <rect
                key={idx}
                x={win.x}
                y={win.y}
                width={win.w}
                height={win.h}
                rx={14}
                fill="none"
                stroke="#1E293B"
                strokeWidth={12}
              />
            ))}

            {/* Bench Seats along Background Wall */}
            <rect x={120} y={715} width={1700} height={190} rx={14} fill="#1E293B" stroke={LINEART} strokeWidth={4} />
            <rect x={120} y={660} width={1700} height={85} rx={10} fill="#162032" stroke={LINEART} strokeWidth={4} />

            {/* Vertical Brushed-Steel Handrails */}
            <rect x={675} y={80} width={14} height={880} fill="#334155" stroke={LINEART} strokeWidth={3} />
            <rect x={1235} y={80} width={14} height={880} fill="#334155" stroke={LINEART} strokeWidth={3} />

            {/* Swaying Overhead Straps */}
            <CommuterStrap x={340} phaseOffset={0.1} />
            <CommuterStrap x={600} phaseOffset={1.1} />
            <CommuterStrap x={960} phaseOffset={2.1} />
            <CommuterStrap x={1320} phaseOffset={3.1} />
            <CommuterStrap x={1620} phaseOffset={4.1} />

            {/* Carriage Floor Line y=960 */}
            <rect x={-120} y={FLOOR_Y} width={2200} height={1080 - FLOOR_Y} fill="#070B12" />
            <line x1={-120} y1={FLOOR_Y} x2={2080} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Character A Walking Grounded on y=960 */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s08-83-a"
              angle="3/4"
              facing="right"
              locomotion="slow_walk"
              distanceTraveled={Math.abs(aX - 420) / 1.3}
              armAction="none"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression="melancholic"
              lightingTheme="neonNoir"
              breathPhase={Math.sin(frame * 0.08)}
              x={aX}
              y={740}
              scale={1.3}
            />
          </svg>
        </AbsoluteFill>

        <SweepingStreetlightShafts />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 8.4 (Local 465–612): Medium-Wide Two-Shot — Sharing the Quiet Carriage & Entering the Dark Tunnel
 */
const Shot84TwoShotTunnelBlackout: React.FC = () => {
  const frame = useCurrentFrame(); // 0..147 local

  // 0..55: A takes final two slow steps (640 -> 780) and halts into idle near handrail
  const aX = interpolate(frame, [0, 55], [640, 780], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const aLocomotion = frame < 48 ? 'slow_walk' : 'idle';
  const aLocomotionBlend = interpolate(frame, [41, 48], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 80..115: Train plunges into pitch-black tunnel — tunnel wall sweeps 1920 -> 0
  const tunnelWallX = interpolate(frame, [80, 98], [1920, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const shaftsOpacity = interpolate(frame, [80, 96], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 115..147: Overhead cabin lights flicker once then dim to #000000 by frame 147
  const flickerDip =
    frame >= 115 && frame <= 125
      ? 1 - Math.sin(((frame - 115) / 10) * Math.PI) * 0.55
      : 1;
  const blackoutOverlay = interpolate(frame, [118, 146], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const cabinStripOpacity =
    0.35 *
    flickerDip *
    interpolate(frame, [115, 142], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const swayY = Math.sin(frame * 0.85) * 1.5;
  const swayX = Math.sin(frame * 0.12) * 1.8;

  const windows = [
    { x: 180, y: 185, w: 500, h: 350 },
    { x: 750, y: 185, w: 500, h: 350 },
    { x: 1320, y: 185, w: 460, h: 350 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${swayX.toFixed(2)}px, ${swayY.toFixed(2)}px, 0)`,
        }}
      >
        <ExteriorNightCity
          windowClips={windows}
          clipId="s08-84-win"
          tunnelWallX={tunnelWallX}
        />

        {/* Layer 2 (zIndex: 2): Carriage Interior + Bench */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -40 0 H 1960 V 960 H -40 Z M 180 185 H 680 V 535 H 180 Z M 750 185 H 1250 V 535 H 750 Z M 1320 185 H 1780 V 535 H 1320 Z"
              fill="#0B111C"
              fillRule="evenodd"
            />
            <rect
              x={140}
              y={42}
              width={1640}
              height={14}
              rx={7}
              fill="#CBD5E1"
              opacity={cabinStripOpacity}
            />
            <line x1={-40} y1={115} x2={1960} y2={115} stroke="#334155" strokeWidth={8} />

            {windows.map((win, idx) => (
              <rect
                key={idx}
                x={win.x}
                y={win.y}
                width={win.w}
                height={win.h}
                rx={14}
                fill="none"
                stroke="#1E293B"
                strokeWidth={12}
              />
            ))}

            {/* Bench Seat Backrest */}
            <rect x={140} y={660} width={1680} height={85} rx={10} fill="#162032" stroke={LINEART} strokeWidth={4} />
            <rect x={140} y={715} width={1680} height={190} rx={14} fill="#1E293B" stroke={LINEART} strokeWidth={4} />

            {/* Vertical Steel Handrail near A (x=865) */}
            <rect x={860} y={80} width={14} height={880} fill="#334155" stroke={LINEART} strokeWidth={3} />

            {/* Swaying Overhead Straps */}
            <CommuterStrap x={440} phaseOffset={0.3} />
            <CommuterStrap x={1020} phaseOffset={1.5} />
            <CommuterStrap x={1520} phaseOffset={2.7} />

            {/* Carriage Floor Line y=960 */}
            <rect x={-40} y={FLOOR_Y} width={2000} height={1080 - FLOOR_Y} fill="#070B12" />
            <line x1={-40} y1={FLOOR_Y} x2={2000} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Seated B on Right-Center & Standing A on Left-Center */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            {/* Seated B (x=1320, upper body visible cleanly above foreground seatback mask) */}
            <MVCharacterB
              idSuffix="s08-84-b"
              angle="3/4"
              facing="right"
              locomotion="idle"
              armAction="arms_crossed"
              wearBeanie={scene.wardrobe.charBWearBeanie}
              hoodieColor={scene.wardrobe.charBHoodieColor}
              lipSyncMode="NONE"
              expression="melancholic"
              lightingTheme="neonNoir"
              breathPhase={Math.sin(frame * 0.08)}
              x={1320}
              y={745}
              scale={1.32}
            />

            {/* Foreground Seatback/Armrest Mask covering B's lower body (zIndex: 4 equivalent in SVG order) */}
            <rect
              x={1160}
              y={695}
              width={440}
              height={265}
              rx={16}
              fill="#182234"
              stroke={LINEART}
              strokeWidth={4.5}
            />
            <rect
              x={1135}
              y={685}
              width={42}
              height={275}
              rx={10}
              fill="#1E293B"
              stroke={LINEART}
              strokeWidth={4}
            />

            {/* Standing/Walking Character A Grounded on y=960 */}
            <MVCharacterA
              idSuffix="s08-84-a"
              angle="3/4"
              facing="right"
              locomotion={aLocomotion}
              locomotionBlend={aLocomotionBlend}
              distanceTraveled={Math.abs(aX - 640) / 1.3}
              armAction="none"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression="melancholic"
              lightingTheme="neonNoir"
              breathPhase={Math.sin(frame * 0.08)}
              x={aX}
              y={740}
              scale={1.3}
            />
          </svg>
        </AbsoluteFill>

        <SweepingStreetlightShafts opacityMultiplier={shaftsOpacity} />
      </AbsoluteFill>

      {/* Pure #000000 Tunnel Blackout Overlay landing cleanly at local frame 147 */}
      {blackoutOverlay > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: blackoutOverlay,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Scene 8: Inside the Moving Night Train — Neon Noir Rhythm (612 frames @ 30fps)
 */
export const Scene08Rap: React.FC = () => {
  return (
    <CinematicCamera intensity={0.75}>
      <Sequence from={0} durationInFrames={150}>
        <Shot81DoorwayCatchingBreath />
      </Sequence>
      <Sequence from={150} durationInFrames={150}>
        <Shot82BSeatedByWindow />
      </Sequence>
      <Sequence from={300} durationInFrames={165}>
        <Shot83AWalkingAisle />
      </Sequence>
      <Sequence from={465} durationInFrames={147}>
        <Shot84TwoShotTunnelBlackout />
      </Sequence>
    </CinematicCamera>
  );
};
