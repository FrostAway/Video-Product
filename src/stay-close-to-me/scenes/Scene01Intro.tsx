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

const scene = getSceneById('Scene01-Intro');

// Window opening bounds: x: 80..720, y: 120..760
const WIN_X = 80;
const WIN_Y = 120;
const WIN_W = 640;
const WIN_H = 640;
const FLOOR_Y = 960;

interface BokehLight {
  id: number;
  cx: number;
  cy: number;
  r: number;
  color: string;
  phase: number;
}

const CITY_BOKEH: BokehLight[] = [
  { id: 1, cx: 150, cy: 360, r: 28, color: '#E09F3E', phase: 0.0 },
  { id: 2, cx: 255, cy: 485, r: 22, color: '#38BDF8', phase: 1.1 },
  { id: 3, cx: 360, cy: 390, r: 34, color: '#E09F3E', phase: 2.0 },
  { id: 4, cx: 465, cy: 525, r: 24, color: '#38BDF8', phase: 0.6 },
  { id: 5, cx: 565, cy: 410, r: 30, color: '#E09F3E', phase: 1.8 },
  { id: 6, cx: 655, cy: 495, r: 22, color: '#38BDF8', phase: 2.7 },
  { id: 7, cx: 215, cy: 615, r: 26, color: '#E09F3E', phase: 0.9 },
  { id: 8, cx: 515, cy: 640, r: 28, color: '#E09F3E', phase: 2.3 },
  { id: 9, cx: 320, cy: 270, r: 20, color: '#38BDF8', phase: 1.5 },
];

// 14 deterministic diagonal rain streaks outside the window
const OUTSIDE_RAIN = Array.from({ length: 14 }, (_, i) => {
  const s1 = Math.sin((i + 1) * 15.73) * 43758.5453;
  const s2 = Math.sin((i + 1) * 43.19) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: WIN_X + 20 + f1 * (WIN_W - 40),
    y: WIN_Y + f2 * WIN_H,
    len: 36 + (i % 3) * 18,
    speed: 9 + f2 * 6,
  };
});

// 12 deterministic translucent raindrops sliding slowly down the glass pane
const GLASS_DROPS = Array.from({ length: 12 }, (_, i) => {
  const s1 = Math.sin((i + 5) * 19.37) * 43758.5453;
  const s2 = Math.sin((i + 5) * 67.41) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: WIN_X + 35 + f1 * (WIN_W - 70),
    y: WIN_Y + 25 + f2 * (WIN_H - 60),
    r: 2.2 + (i % 3) * 1.1,
    speed: 0.22 + f2 * 0.32,
  };
});

/**
 * Layer 1 (zIndex: 1) — Outside Rainy Night City clipped strictly to window cutout
 */
const RainyCityWindowLayer: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="s01-window-clip">
            <rect x={WIN_X} y={WIN_Y} width={WIN_W} height={WIN_H} />
          </clipPath>
          <linearGradient id="s01-night-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#060E1A" />
            <stop offset="100%" stopColor="#0F1F35" />
          </linearGradient>
          <filter id="s01-bokeh-blur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <g clipPath="url(#s01-window-clip)">
          <rect
            x={WIN_X}
            y={WIN_Y}
            width={WIN_W}
            height={WIN_H}
            fill="url(#s01-night-sky)"
          />

          {/* Distant dark city building silhouettes */}
          <rect x={95} y={430} width={100} height={330} fill="#081322" />
          <rect x={202} y={345} width={125} height={415} fill="#0A1728" />
          <rect x={335} y={455} width={95} height={305} fill="#081322" />
          <rect x={438} y={315} width={135} height={445} fill="#0B192C" />
          <rect x={580} y={395} width={125} height={365} fill="#081322" />

          {/* Blurred circular city bokeh lights */}
          <g filter="url(#s01-bokeh-blur)">
            {CITY_BOKEH.map((b) => {
              const pulse = 0.42 + Math.sin(frame * 0.08 + b.phase) * 0.12;
              return (
                <circle
                  key={b.id}
                  cx={b.cx}
                  cy={b.cy}
                  r={b.r}
                  fill={b.color}
                  opacity={pulse}
                />
              );
            })}
          </g>

          {/* Animated diagonal rain streaks outside */}
          {OUTSIDE_RAIN.map((r) => {
            const dy =
              WIN_Y + ((r.y - WIN_Y + frame * r.speed) % (WIN_H + 80)) - 40;
            return (
              <line
                key={r.id}
                x1={r.x}
                y1={dy}
                x2={r.x - 10}
                y2={dy + r.len}
                stroke="#93C5FD"
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.32}
              />
            );
          })}

          {/* 12 translucent raindrops sliding slowly down glass */}
          {GLASS_DROPS.map((d) => {
            const dy = WIN_Y + ((d.y - WIN_Y + frame * d.speed) % (WIN_H - 20));
            return (
              <g key={d.id}>
                <ellipse
                  cx={d.x}
                  cy={dy}
                  rx={d.r}
                  ry={d.r * 1.35}
                  fill="rgba(226, 232, 240, 0.28)"
                  stroke="rgba(148, 163, 184, 0.52)"
                  strokeWidth={0.8}
                />
                <circle
                  cx={d.x - d.r * 0.3}
                  cy={dy - d.r * 0.3}
                  r={0.8}
                  fill="#FFFFFF"
                  opacity={0.75}
                />
              </g>
            );
          })}

          {/* Translucent glass pane tint */}
          <rect
            x={WIN_X}
            y={WIN_Y}
            width={WIN_W}
            height={WIN_H}
            fill="rgba(15, 30, 50, 0.20)"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Layer 2 (zIndex: 2) — Apartment Interior Architecture (Window cutout, Floor y=960, Console + Red Beanie, Door)
 */
const ApartmentInteriorLayer: React.FC = () => (
  <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="s01-wall-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#152030" />
          <stop offset="100%" stopColor="#0C1420" />
        </linearGradient>
        <radialGradient id="s01-lamp-pool" cx="18%" cy="80%" r="38%">
          <stop offset="0%" stopColor="#E09F3E" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#E09F3E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Interior wall with TRANSPARENT cutout for window (x: 80..720, y: 120..760) */}
      <path
        d={`M 0 0 H 1920 V ${FLOOR_Y} H 0 Z M ${WIN_X} ${WIN_Y} H ${WIN_X + WIN_W} V ${WIN_Y + WIN_H} H ${WIN_X} Z`}
        fill="url(#s01-wall-grad)"
        fillRule="evenodd"
      />

      {/* Soft warm amber lamp light pool on bottom-left wall */}
      <rect x={0} y={420} width={960} height={FLOOR_Y - 420} fill="url(#s01-lamp-pool)" />

      {/* Slate window trim, thin mullions & solid wooden windowsill at y=760 */}
      <rect
        x={WIN_X}
        y={WIN_Y}
        width={WIN_W}
        height={WIN_H}
        fill="none"
        stroke="#1E2B3E"
        strokeWidth={14}
      />
      <line
        x1={WIN_X + WIN_W / 2}
        y1={WIN_Y}
        x2={WIN_X + WIN_W / 2}
        y2={WIN_Y + WIN_H}
        stroke="#1E2B3E"
        strokeWidth={6}
      />
      <line
        x1={WIN_X}
        y1={WIN_Y + WIN_H * 0.52}
        x2={WIN_X + WIN_W}
        y2={WIN_Y + WIN_H * 0.52}
        stroke="#1E2B3E"
        strokeWidth={6}
      />
      <rect
        x={WIN_X - 24}
        y={760}
        width={WIN_W + 48}
        height={24}
        rx={4}
        fill="#3B281E"
        stroke="#1B263B"
        strokeWidth={3.5}
      />

      {/* Dark wood floor (y: 960..1080) + crisp horizontal baseboard line at y: 960 */}
      <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#0A101A" />
      <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />

      {/* Right wooden apartment door (x: 1340..1720, y: 200..960) */}
      <g>
        <rect
          x={1328}
          y={188}
          width={404}
          height={FLOOR_Y - 188}
          fill="#181415"
          stroke="#0B111A"
          strokeWidth={4}
        />
        <rect
          x={1340}
          y={200}
          width={380}
          height={FLOOR_Y - 200}
          fill="#2A1F1B"
          stroke="#181415"
          strokeWidth={4}
        />
        <rect
          x={1382}
          y={248}
          width={296}
          height={260}
          rx={4}
          fill="#231916"
          stroke="#181415"
          strokeWidth={3}
        />
        <rect
          x={1382}
          y={550}
          width={296}
          height={340}
          rx={4}
          fill="#231916"
          stroke="#181415"
          strokeWidth={3}
        />
        {/* Brass doorknob on left edge of door */}
        <circle
          cx={1376}
          cy={590}
          r={11}
          fill="#D4A359"
          stroke="#181415"
          strokeWidth={3}
        />
      </g>

      {/* Waist-height wooden entryway console cabinet resting on floor y=960 (x: 1095..1315, y: 660..960) */}
      <g>
        <rect
          x={1095}
          y={660}
          width={220}
          height={18}
          rx={3}
          fill="#4A3224"
          stroke="#1B263B"
          strokeWidth={3.5}
        />
        <rect
          x={1108}
          y={678}
          width={194}
          height={282}
          fill="#332219"
          stroke="#1B263B"
          strokeWidth={3.5}
        />
        <line x1={1108} y1={748} x2={1302} y2={748} stroke="#1B263B" strokeWidth={3} />
        <circle cx={1205} cy={713} r={5} fill="#D4A359" />

        {/* Subtle folded note on clean console tabletop */}
        <polygon
          points="1175,658 1235,658 1242,649 1182,649"
          fill="#CBD5E1"
          stroke="#1B263B"
          strokeWidth={2}
          opacity={0.78}
        />
      </g>
    </svg>
  </AbsoluteFill>
);

/**
 * Shot 1.1 (Frames 0–175): Wide Environmental Shot of Silent Distance
 * Both characters grounded cleanly with shoes on y=960.
 */
const Shot11WideApartment: React.FC = () => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Slow, quiet horizontal camera drift & subtle scale
  const camX = interpolate(frame, [0, 175], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camScale = interpolate(frame, [0, 175], [1.0, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // A's heavy sigh (frames 40..140): shoulders rise 3px then drop 5px, slight head dip
  const sighY = interpolate(frame, [40, 76, 140], [0, -3, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const sighTiltDeg = interpolate(frame, [40, 140], [0, 3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // B shifts weight subtly 18px toward the red beanie on the console table (frames 55..155)
  const bShiftX = interpolate(frame, [55, 155], [0, -18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <AbsoluteFill
          style={{
            transform: `translate3d(${camX.toFixed(2)}px, 0, 0) scale(${camScale.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <RainyCityWindowLayer />
          <ApartmentInteriorLayer />

          {/* Layer 3 (zIndex: 3): Character B grounded at y=960 (shoe sole = 752 + 165.3*1.26 = 960) */}
          <AbsoluteFill
            style={{
              zIndex: 3,
              filter: 'blur(1.5px)',
              pointerEvents: 'none',
            }}
          >
            <svg
              width="1920"
              height="1080"
              viewBox="0 0 1920 1080"
              style={{ overflow: 'visible' }}
            >
              <g transform={`translate(${bShiftX.toFixed(2)}, 0)`}>
                <MVCharacterB
                  idSuffix="s01-11-b"
                  angle="3/4"
                  facing="left"
                  wearBeanie={scene.wardrobe.charBWearBeanie}
                  hoodieColor={scene.wardrobe.charBHoodieColor}
                  lipSyncMode="NONE"
                  expression="melancholic"
                  lightingTheme="rainyNight"
                  breathPhase={Math.sin(frame * 0.06)}
                  x={1380}
                  y={752}
                  scale={1.26}
                />
              </g>
            </svg>
          </AbsoluteFill>

          {/* Layer 4 (zIndex: 4): Character A grounded at y=960 (shoe sole = 740 + 169.2*1.30 = 960) */}
          <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
            <svg
              width="1920"
              height="1080"
              viewBox="0 0 1920 1080"
              style={{ overflow: 'visible' }}
            >
              <g
                transform={`translate(0, ${sighY.toFixed(2)}) rotate(${sighTiltDeg.toFixed(2)} 520 580)`}
              >
                <MVCharacterA
                  idSuffix="s01-11-a"
                  angle="3/4"
                  facing="left"
                  wearJacket={scene.wardrobe.charAWearJacket}
                  lipSyncMode="NONE"
                  expression="melancholic"
                  lightingTheme="rainyNight"
                  breathPhase={Math.sin(frame * 0.065)}
                  x={520}
                  y={740}
                  scale={1.3}
                />
              </g>
            </svg>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 1.2 (Frames 175–330): Medium Shot (Waist-Up) on Character A beside Rainy Window
 * Mood/rain/bokeh occupy ~65% of the frame around him; eyes closed (185..275) -> melancholic (275..330).
 */
const Shot12MediumCharA: React.FC = () => {
  const frame = useCurrentFrame(); // 0..155 local (global 175..330)
  const driftScale = interpolate(frame, [0, 155], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Global frames 185..275 = local frames 10..100
  const aExpression = frame >= 10 && frame < 100 ? 'eyesClosed' : 'melancholic';

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${driftScale.toFixed(4)})`,
        transformOrigin: '42% 48%',
      }}
    >
      {/* Framed Medium Shot (waist-up) keeping rainy window & apartment wall around A */}
      <AbsoluteFill
        style={{
          transform: 'translate3d(260px, 95px, 0) scale(1.42)',
          transformOrigin: '480px 540px',
        }}
      >
        <RainyCityWindowLayer />
        <ApartmentInteriorLayer />

        {/* Character A waist-up in left-center third beside rainy window */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s01-12-a"
              angle="3/4"
              facing="left"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression={aExpression}
              lightingTheme="rainyNight"
              breathPhase={Math.sin(frame * 0.065)}
              x={640}
              y={880}
              scale={1.68}
            />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Scene01Intro: React.FC = () => {
  const [shot11, shot12] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.7}>
        <Sequence
          from={shot11.localFrom}
          durationInFrames={shot11.durationInFrames}
          name={`Shot ${shot11.id}: ${shot11.framing}`}
        >
          <Shot11WideApartment />
        </Sequence>

        <Sequence
          from={shot12.localFrom}
          durationInFrames={shot12.durationInFrames}
          name={`Shot ${shot12.id}: ${shot12.framing}`}
        >
          <Shot12MediumCharA />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
