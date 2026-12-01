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

const scene = getSceneById('Scene10-FinalChorus');
const LINEART = scene.palette.lineart; // #4A1C24
const FLOOR_Y = 960;

const GOLDEN_DUST = Array.from({ length: 22 }, (_, i) => {
  const s1 = Math.sin((i + 11) * 17.43) * 43758.5453;
  const s2 = Math.sin((i + 11) * 41.89) * 43758.5453;
  const s3 = Math.sin((i + 11) * 67.13) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  const f3 = s3 - Math.floor(s3);
  return {
    id: i,
    x: 120 + f1 * 1680,
    y: 120 + f2 * 720,
    r: 2 + f3 * 2.5,
    op: 0.18 + f2 * 0.34,
    speedY: 0.3 + f3 * 0.45,
    phase: f1 * Math.PI * 2,
  };
});

/**
 * Shared Golden Sunrise Coastal Backdrop (clipped inside carriage windows in 10.2 & 10.3)
 */
const WindowSunriseBackdrop: React.FC<{
  windowClips: Array<{ x: number; y: number; w: number; h: number }>;
  clipId: string;
}> = ({ windowClips, clipId }) => {
  const frame = useCurrentFrame();
  const poleShift = (frame * 14) % 1920;

  return (
    <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id={`${clipId}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="52%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
          <clipPath id={clipId}>
            {windowClips.map((win, idx) => (
              <rect
                key={idx}
                x={win.x}
                y={win.y}
                width={win.w}
                height={win.h}
                rx={16}
              />
            ))}
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Morning Sky */}
          <rect x={0} y={0} width={1920} height={600} fill={`url(#${clipId}-sky)`} />

          {/* Glowing Rising Sun */}
          <circle cx={980} cy={430} r={95} fill="#FFFBEB" opacity={0.92} />
          <circle cx={980} cy={430} r={175} fill="#FEF08A" opacity={0.34} />

          {/* Shimmering Coastal Ocean */}
          <rect x={0} y={445} width={1920} height={320} fill="#0F4C81" opacity={0.78} />
          <rect x={0} y={445} width={1920} height={110} fill="#FDBA74" opacity={0.38} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const gx = 780 + Math.sin(frame * 0.05 + i * 1.1) * 55;
            const gw = 160 - i * 18;
            return (
              <rect
                key={i}
                x={gx - gw / 2}
                y={465 + i * 24}
                width={gw}
                height={6}
                rx={3}
                fill="#FEF08A"
                opacity={0.75 - i * 0.09}
              />
            );
          })}

          {/* Passing Sunlit Utility Poles & Coastal Trees */}
          {[0, 1920].map((tile) => (
            <g
              key={tile}
              transform={`translate(${(tile - poleShift).toFixed(1)}, 0)`}
            >
              {[180, 740, 1300, 1740].map((px) => (
                <g key={px}>
                  <rect x={px} y={110} width={12} height={620} fill="#3B1D26" opacity={0.55} />
                  <rect x={px - 22} y={165} width={56} height={8} rx={3} fill="#3B1D26" opacity={0.55} />
                </g>
              ))}
              {[420, 1020, 1560].map((tx) => (
                <ellipse
                  key={tx}
                  cx={tx}
                  cy={575}
                  rx={110}
                  ry={68}
                  fill="#7C2D12"
                  opacity={0.45}
                />
              ))}
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Golden Volumetric Sunbeams & Shimmering Dust Motes (zIndex: 5)
 */
const GoldenSunbeamsAndDust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill
        style={{
          zIndex: 5,
          pointerEvents: 'none',
          mixBlendMode: 'screen',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s10-sunbeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.24" />
              <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="360,0 740,0 1320,1080 860,1080" fill="url(#s10-sunbeam)" />
          <polygon points="940,0 1280,0 1840,1080 1420,1080" fill="url(#s10-sunbeam)" />
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ zIndex: 5, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {GOLDEN_DUST.map((m) => {
            const mx = m.x + Math.sin(frame * 0.03 + m.phase) * 24;
            const my = ((m.y - frame * m.speedY) % 860 + 860) % 860 + 80;
            const pulse = 0.72 + 0.28 * Math.sin(frame * 0.06 + m.phase);
            return (
              <circle
                key={m.id}
                cx={mx}
                cy={my}
                r={m.r}
                fill="#FEF08A"
                opacity={m.op * pulse}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    </>
  );
};

/**
 * Shot 10.1 (Local 0–184): Wide Establishing Shot — Train Bursting Out of Tunnel Into Golden Dawn
 */
const Shot101BridgeDawnBreakout: React.FC = () => {
  const frame = useCurrentFrame(); // 0..184 local

  // Seamless entry fade from Scene 9's blinding golden burst (0..22)
  const entryBurstFade = interpolate(frame, [0, 22], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Train bursts out of left tunnel mouth and cruises steadily rightward without decelerating
  const trainX = interpolate(frame, [0, 184], [-680, 1280], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Soaring camera pull-back & pan (scale: 1.08 -> 1.0, translateX: -30 -> +20)
  const camScale = interpolate(frame, [0, 184], [1.08, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const camX = interpolate(frame, [0, 184], [-30, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cloudDrift = frame * 0.35;

  return (
    <AbsoluteFill style={{ backgroundColor: '#FB923C' }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${camX.toFixed(2)}px) scale(${camScale.toFixed(4)})`,
          transformOrigin: '50% 48%',
        }}
      >
        {/* Layer 1 (zIndex: 1): Radiant Sunrise Sky, Sun, Clouds & Shimmering Ocean */}
        <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s10-101-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="48%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#FB923C" />
              </linearGradient>
              <linearGradient id="s10-101-sea" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="35%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>

            <rect x={0} y={0} width={1920} height={660} fill="url(#s10-101-sky)" />

            {/* Soft Drifting Dawn Clouds */}
            <g transform={`translate(${cloudDrift.toFixed(1)}, 0)`} opacity={0.58}>
              <ellipse cx={580} cy={190} rx={190} ry={34} fill="#FFFBEB" />
              <ellipse cx={690} cy={175} rx={120} ry={26} fill="#FEF3C7" />
              <ellipse cx={1360} cy={240} rx={220} ry={36} fill="#FFFBEB" />
              <ellipse cx={1490} cy={225} rx={140} ry={24} fill="#FEF3C7" />
            </g>

            {/* Glowing Rising Sun */}
            <circle cx={1340} cy={520} r={105} fill="#FFFBEB" />
            <circle cx={1340} cy={520} r={210} fill="#FEF08A" opacity={0.35} />

            {/* Calm Shimmering Coastal Ocean */}
            <rect x={0} y={560} width={1920} height={520} fill="url(#s10-101-sea)" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const gx = 1340 + Math.sin(frame * 0.06 + i * 0.9) * 45;
              const gw = 220 - i * 24;
              return (
                <rect
                  key={i}
                  x={gx - gw / 2}
                  y={585 + i * 32}
                  width={gw}
                  height={7}
                  rx={3.5}
                  fill="#FEF08A"
                  opacity={0.82 - i * 0.08}
                />
              );
            })}
          </svg>
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Elevated Concrete Bridge */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {/* Bridge Piers */}
            {[420, 880, 1340, 1780].map((px) => (
              <rect
                key={px}
                x={px}
                y={715}
                width={52}
                height={365}
                fill="#1E293B"
                stroke={LINEART}
                strokeWidth={4}
              />
            ))}
            {/* Bridge Deck & Steel Guardrail */}
            <rect
              x={0}
              y={685}
              width={1920}
              height={46}
              fill="#334155"
              stroke={LINEART}
              strokeWidth={4.5}
            />
            <line x1={0} y1={685} x2={1920} y2={685} stroke="#FEF08A" strokeWidth={4} opacity={0.75} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Moving Sunlit Train + Dark Tunnel Mouth Cliff on Left */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {/* Stylized 2D Night Train Illuminated by Golden Sunrise */}
            <g transform={`translate(${trainX.toFixed(1)}, 0)`}>
              {/* Three Linked Carriages */}
              {[-1960, -980, 0].map((carOffset) => (
                <g key={carOffset} transform={`translate(${carOffset}, 0)`}>
                  <rect
                    x={0}
                    y={495}
                    width={950}
                    height={190}
                    rx={22}
                    fill="#162238"
                    stroke={LINEART}
                    strokeWidth={5}
                  />
                  {/* Golden Sunrise Roof Rim-Light */}
                  <line
                    x1={16}
                    y1={498}
                    x2={934}
                    y2={498}
                    stroke="#FEF08A"
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  {/* Warm Amber Side Stripe */}
                  <rect x={0} y={605} width={950} height={14} fill="#F59E0B" opacity={0.88} />
                  {/* Glowing Sunlit Carriage Windows */}
                  {[65, 240, 415, 590, 765].map((wx) => (
                    <rect
                      key={wx}
                      x={wx}
                      y={525}
                      width={120}
                      height={66}
                      rx={10}
                      fill="#FEF08A"
                      stroke={LINEART}
                      strokeWidth={4}
                    />
                  ))}
                  {/* Bogies / Wheels */}
                  <rect x={110} y={678} width={140} height={16} rx={6} fill="#0F172A" />
                  <rect x={700} y={678} width={140} height={16} rx={6} fill="#0F172A" />
                </g>
              ))}
            </g>

            {/* Dark Arched Tunnel Mouth & Rocky Cliff Silhouette on Left Edge */}
            <path
              d="M -60 0 H 380 L 440 240 L 410 470 L 465 690 L 465 1080 H -60 Z"
              fill="#0B111C"
              stroke={LINEART}
              strokeWidth={5}
            />
            <path
              d="M 190 685 V 510 C 190 435, 340 435, 340 510 V 685 Z"
              fill="#020408"
              stroke="#475569"
              strokeWidth={6}
            />
          </svg>
        </AbsoluteFill>

        {/* Subtle Sunrise Lens Flare Bloom */}
        <AbsoluteFill
          style={{
            zIndex: 4,
            background:
              'radial-gradient(circle at 70% 48%, rgba(254, 240, 138, 0.28) 0%, rgba(251, 146, 60, 0) 55%)',
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>

      {/* Seamless Golden Flare Entry Fade from Scene 9 */}
      {entryBurstFade > 0.005 && (
        <AbsoluteFill
          style={{
            zIndex: 6,
            background:
              'radial-gradient(circle at 50% 42%, #FFFBEB 0%, #FEF08A 48%, #FB923C 100%)',
            opacity: entryBurstFade,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 10.2 (Local 184–384): Medium Two-Shot (Waist-Up, Seated) — Golden Sunlight Floods Carriage
 */
const Shot102SunlitTwoShot: React.FC = () => {
  const frame = useCurrentFrame(); // 0..200 local

  const swayY = Math.sin(frame * 0.7) * 1.3;

  // First half: B's last tear fades (0.4 -> 0) and she shifts to softSmile
  const bTear = interpolate(frame, [0, 80], [0.4, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bExpression = frame >= 68 ? 'softSmile' : 'melancholic';
  const aExpression = frame >= 85 ? 'softSmile' : 'neutral';

  const windows = [{ x: 260, y: 120, w: 1400, h: 495 }];

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B1118' }}>
      <AbsoluteFill style={{ transform: `translateY(${swayY.toFixed(2)}px)` }}>
        <WindowSunriseBackdrop windowClips={windows} clipId="s10-102-win" />

        {/* Layer 2 (zIndex: 2): Warm Sunlit Carriage Interior */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -40 0 H 1960 V 1080 H -40 Z M 260 120 H 1660 V 615 H 260 Z"
              fill="#2B262D"
              fillRule="evenodd"
            />
            {/* Warm Amber Wall Bounce Overlay */}
            <rect x={0} y={0} width={1920} height={1080} fill="#F59E0B" opacity={0.08} />
            <rect
              x={260}
              y={120}
              width={1400}
              height={495}
              rx={16}
              fill="none"
              stroke="#4A2C2A"
              strokeWidth={16}
            />
            <line x1={960} y1={120} x2={960} y2={615} stroke="#4A2C2A" strokeWidth={12} />
            {/* Warm Specular Highlight along Window Sill */}
            <line x1={260} y1={615} x2={1660} y2={615} stroke="#FEF08A" strokeWidth={5} opacity={0.65} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Seated A & B Side-by-Side */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s10-102-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression={aExpression}
              lightingTheme="goldenSunset"
              breathPhase={Math.sin(frame * 0.065)}
              x={780}
              y={790}
              scale={1.85}
            />
            <MVCharacterB
              idSuffix="s10-102-b"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearBeanie={scene.wardrobe.charBWearBeanie}
              hoodieColor={scene.wardrobe.charBHoodieColor}
              tearProgress={bTear}
              lipSyncMode="NONE"
              expression={bExpression}
              lightingTheme="goldenSunset"
              breathPhase={Math.sin(frame * 0.065 + 0.7)}
              x={1120}
              y={798}
              scale={1.8}
            />
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Warm-Lit Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={180}
              y={725}
              width={1560}
              height={355}
              rx={18}
              fill="#2E1B24"
              stroke={LINEART}
              strokeWidth={5}
            />
            <line
              x1={200}
              y1={728}
              x2={1720}
              y2={728}
              stroke="#FDBA74"
              strokeWidth={4}
              opacity={0.45}
            />
          </svg>
        </AbsoluteFill>

        <GoldenSunbeamsAndDust />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 10.3 (Local 384–576): Medium-Wide Environmental Shot — Warm Sunlit Carriage in Full Perspective
 */
const Shot103WideSunlitCarriage: React.FC = () => {
  const frame = useCurrentFrame(); // 0..192 local

  const camX = interpolate(frame, [0, 192], [-25, 25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camScale = interpolate(frame, [0, 192], [1.0, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const swayY = Math.sin(frame * 0.7) * 1.2;

  const windows = [
    { x: 180, y: 185, w: 500, h: 350 },
    { x: 750, y: 185, w: 500, h: 350 },
    { x: 1320, y: 185, w: 460, h: 350 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B1118' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX.toFixed(2)}px, ${swayY.toFixed(2)}px, 0) scale(${camScale.toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <WindowSunriseBackdrop windowClips={windows} clipId="s10-103-win" />

        {/* Layer 2 (zIndex: 2): Warm Sunlit Morning Carriage Interior */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -60 0 H 1980 V 960 H -60 Z M 180 185 H 680 V 535 H 180 Z M 750 185 H 1250 V 535 H 750 Z M 1320 185 H 1780 V 535 H 1320 Z"
              fill="#2B262D"
              fillRule="evenodd"
            />
            <rect x={-60} y={0} width={2040} height={960} fill="#F59E0B" opacity={0.07} />
            <line x1={-60} y1={115} x2={1980} y2={115} stroke="#785240" strokeWidth={8} />

            {windows.map((win, idx) => (
              <rect
                key={idx}
                x={win.x}
                y={win.y}
                width={win.w}
                height={win.h}
                rx={16}
                fill="none"
                stroke="#4A2C2A"
                strokeWidth={12}
              />
            ))}

            {/* Vertical Steel Handrails catching Golden Specular Highlights */}
            {[695, 1280].map((rx) => (
              <g key={rx}>
                <rect x={rx} y={80} width={14} height={880} fill="#5C4438" stroke={LINEART} strokeWidth={3} />
                <line x1={rx + 3} y1={85} x2={rx + 3} y2={955} stroke="#FEF08A" strokeWidth={2.5} opacity={0.65} />
              </g>
            ))}

            {/* Swaying Commuter Straps */}
            {[380, 960, 1520].map((sx, i) => {
              const swayDeg = Math.sin(frame * 0.12 + i * 1.1) * 4;
              return (
                <g key={sx} transform={`rotate(${swayDeg.toFixed(2)} ${sx} 115)`}>
                  <line x1={sx} y1={115} x2={sx} y2={195} stroke="#785240" strokeWidth={5} />
                  <path
                    d={`M ${sx - 20} 195 L ${sx + 20} 195 L ${sx + 26} 240 L ${sx - 26} 240 Z`}
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth={5.5}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

            {/* Background Bench */}
            <rect x={140} y={660} width={1680} height={85} rx={10} fill="#36222B" stroke={LINEART} strokeWidth={4} />

            {/* Carriage Floor + Warm Sunlight Patches */}
            <rect x={-60} y={FLOOR_Y} width={2040} height={1080 - FLOOR_Y} fill="#1E141A" />
            <line x1={-60} y1={FLOOR_Y} x2={1980} y2={FLOOR_Y} stroke={LINEART} strokeWidth={5} />
            {[240, 820, 1380].map((fx) => (
              <polygon
                key={fx}
                points={`${fx},${FLOOR_Y} ${fx + 360},${FLOOR_Y} ${fx + 430},1080 ${fx + 70},1080`}
                fill="#FEF08A"
                opacity={0.16}
              />
            ))}
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Seated A & B in Sunlit Carriage */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s10-103-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression="softSmile"
              lightingTheme="goldenSunset"
              breathPhase={Math.sin(frame * 0.065)}
              x={860}
              y={745}
              scale={1.32}
            />
            <MVCharacterB
              idSuffix="s10-103-b"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearBeanie={scene.wardrobe.charBWearBeanie}
              hoodieColor={scene.wardrobe.charBHoodieColor}
              lipSyncMode="NONE"
              expression="softSmile"
              lightingTheme="goldenSunset"
              breathPhase={Math.sin(frame * 0.065 + 0.6)}
              x={1080}
              y={755}
              scale={1.28}
            />
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Warm Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={740}
              y={695}
              width={480}
              height={265}
              rx={16}
              fill="#2E1B24"
              stroke={LINEART}
              strokeWidth={4.5}
            />
            <line
              x1={758}
              y1={698}
              x2={1202}
              y2={698}
              stroke="#FDBA74"
              strokeWidth={3.5}
              opacity={0.45}
            />
          </svg>
        </AbsoluteFill>

        <GoldenSunbeamsAndDust />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 10.4 (Local 576–738): Medium Two-Shot (Waist-Up, Seated) — Leaning Head on Shoulder
 */
const Shot104HeadOnShoulder: React.FC = () => {
  const frame = useCurrentFrame(); // 0..162 local

  const swayY = Math.sin(frame * 0.65) * 1.1;

  // First 60% (0..97): B shifts closer (-42px) and tilts head gently (-11deg) onto A's right shoulder
  const bShiftX = interpolate(frame, [0, 97], [0, -42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const bTiltDeg = interpolate(frame, [0, 97], [0, -11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  // Final 40% (97..162): A responds with a subtle protective tilt (+5deg) toward B
  const aTiltDeg = interpolate(frame, [97, 145], [0, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const windows = [{ x: 260, y: 120, w: 1400, h: 495 }];

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B1118' }}>
      <AbsoluteFill style={{ transform: `translateY(${swayY.toFixed(2)}px)` }}>
        <WindowSunriseBackdrop windowClips={windows} clipId="s10-104-win" />

        {/* Layer 2 (zIndex: 2): Serene Morning Carriage Interior */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <path
              d="M -40 0 H 1960 V 1080 H -40 Z M 260 120 H 1660 V 615 H 260 Z"
              fill="#2B262D"
              fillRule="evenodd"
            />
            <rect x={0} y={0} width={1920} height={1080} fill="#F59E0B" opacity={0.08} />
            <rect
              x={260}
              y={120}
              width={1400}
              height={495}
              rx={16}
              fill="none"
              stroke="#4A2C2A"
              strokeWidth={16}
            />
            <line x1={960} y1={120} x2={960} y2={615} stroke="#4A2C2A" strokeWidth={12} />
            <line x1={260} y1={615} x2={1660} y2={615} stroke="#FEF08A" strokeWidth={5} opacity={0.65} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Seated A & B Leaning Together */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform={`rotate(${aTiltDeg.toFixed(2)} 820 710)`}>
              <MVCharacterA
                idSuffix="s10-104-a"
                angle="3/4"
                facing="right"
                locomotion="idle"
                wearJacket={scene.wardrobe.charAWearJacket}
                lipSyncMode="NONE"
                expression="softSmile"
                lightingTheme="goldenSunset"
                breathPhase={Math.sin(frame * 0.06)}
                x={820}
                y={790}
                scale={1.85}
              />
            </g>

            <g
              transform={`translate(${bShiftX.toFixed(2)}, 0) rotate(${bTiltDeg.toFixed(2)} 1090 710)`}
            >
              <MVCharacterB
                idSuffix="s10-104-b"
                angle="3/4"
                facing="right"
                locomotion="idle"
                wearBeanie={scene.wardrobe.charBWearBeanie}
                hoodieColor={scene.wardrobe.charBHoodieColor}
                lipSyncMode="NONE"
                expression="softSmile"
                lightingTheme="goldenSunset"
                breathPhase={Math.sin(frame * 0.06 + 0.5)}
                x={1090}
                y={798}
                scale={1.8}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Warm-Lit Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={180}
              y={725}
              width={1560}
              height={355}
              rx={18}
              fill="#2E1B24"
              stroke={LINEART}
              strokeWidth={5}
            />
            <line
              x1={200}
              y1={728}
              x2={1720}
              y2={728}
              stroke="#FDBA74"
              strokeWidth={4}
              opacity={0.45}
            />
          </svg>
        </AbsoluteFill>

        <GoldenSunbeamsAndDust />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 10: Breaking Out Into Golden Dawn — Final Chorus (738 frames @ 30fps)
 */
export const Scene10FinalChorus: React.FC = () => {
  return (
    <CinematicCamera intensity={0.6}>
      <Sequence from={0} durationInFrames={184}>
        <Shot101BridgeDawnBreakout />
      </Sequence>
      <Sequence from={184} durationInFrames={200}>
        <Shot102SunlitTwoShot />
      </Sequence>
      <Sequence from={384} durationInFrames={192}>
        <Shot103WideSunlitCarriage />
      </Sequence>
      <Sequence from={576} durationInFrames={162}>
        <Shot104HeadOnShoulder />
      </Sequence>
    </CinematicCamera>
  );
};
