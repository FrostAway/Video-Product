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

const scene = getSceneById('Scene04-Chorus1');
const LINEART = scene.palette.lineart; // #0F2547
const FLOOR_Y = 960;

// Deterministic heavy rain streaks
const HEAVY_RAIN = Array.from({ length: 34 }, (_, i) => {
  const s1 = Math.sin((i + 1) * 14.91) * 43758.5453;
  const s2 = Math.sin((i + 1) * 63.17) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: f1 * 2120,
    y: f2 * 1080,
    len: 48 + (i % 4) * 20,
    speed: 18 + f2 * 12,
    opacity: 0.24 + f1 * 0.28,
  };
});

// Deterministic city buildings for parallax scrolling
const CITY_BUILDINGS = [
  { x: 0, w: 220, h: 480, color: '#091526' },
  { x: 240, w: 180, h: 580, color: '#0C1B30' },
  { x: 440, w: 260, h: 430, color: '#081221' },
  { x: 720, w: 210, h: 620, color: '#0B1A2E' },
  { x: 950, w: 240, h: 510, color: '#091526' },
  { x: 1210, w: 190, h: 640, color: '#0C1B30' },
  { x: 1420, w: 250, h: 470, color: '#081221' },
  { x: 1690, w: 230, h: 550, color: '#0B1A2E' },
];

const RainOverlay: React.FC<{ speedMult?: number; blurPx?: number }> = ({
  speedMult = 1,
  blurPx = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        pointerEvents: 'none',
      }}
    >
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {HEAVY_RAIN.map((r) => {
          const dy = (r.y + frame * r.speed * speedMult) % 1160 - 60;
          const dx = (r.x - frame * r.speed * 0.25 * speedMult + 2400) % 2120 - 100;
          return (
            <line
              key={r.id}
              x1={dx}
              y1={dy}
              x2={dx - 16}
              y2={dy + r.len}
              stroke="#BAE6FD"
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={r.opacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Shot 4.1 (Local 0–195): Medium-Wide Parallax Shot — A Running Through Rainy Night Street
 */
const Shot41RunStreetParallax: React.FC = () => {
  const frame = useCurrentFrame();

  // Seamless entry fade-out of bright Scene 3 doorway street-light flash (0..18)
  const entryFlash = interpolate(frame, [0, 18], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Far building scroll
  const farOffset = (frame * 1.4) % 1920;
  // Midground streetlamp scroll
  const lampPeriod = 640;
  const lampOffset = (frame * 5.5) % lampPeriod;
  // Foreground blurred pole zip
  const fgPoleX = 1920 - ((frame * 26) % 2600);

  // Rhythmic camera tracking shake
  const trackShakeY = Math.sin(frame * 0.42) * 2.5;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, #07101E 0%, #0F1F35 78%, #132844 100%)',
          transform: `translateY(${trackShakeY.toFixed(2)}px)`,
        }}
      >
        {/* Layer 1 (zIndex: 1): Far City Silhouettes + Glowing Windows */}
        <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {[0, 1920].map((tileX) => (
              <g key={tileX} transform={`translate(${(tileX - farOffset).toFixed(1)}, 0)`}>
                {CITY_BUILDINGS.map((b, idx) => (
                  <g key={idx}>
                    <rect
                      x={b.x}
                      y={FLOOR_Y - b.h}
                      width={b.w}
                      height={b.h}
                      fill={b.color}
                    />
                    {/* Minimal glowing apartment windows */}
                    {[0, 1, 2].map((row) => (
                      <rect
                        key={row}
                        x={b.x + 36 + ((idx + row) % 3) * 42}
                        y={FLOOR_Y - b.h + 52 + row * 74}
                        width={26}
                        height={34}
                        fill={(idx + row) % 2 === 0 ? '#F4A261' : '#38BDF8'}
                        opacity={0.34}
                      />
                    ))}
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Midground Streetlamps, Sidewalk & Wet Puddle Reflections */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s04-41-cone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F4A261" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#F4A261" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Scrolling Streetlamp Poles */}
            {[0, 1, 2, 3].map((idx) => {
              const lx = idx * lampPeriod - lampOffset + 180;
              return (
                <g key={idx}>
                  <polygon
                    points={`${lx - 18},185 ${lx + 18},185 ${lx + 185},${FLOOR_Y} ${lx - 185},${FLOOR_Y}`}
                    fill="url(#s04-41-cone)"
                  />
                  <rect x={lx - 8} y={175} width={16} height={FLOOR_Y - 175} fill="#09111E" />
                  <rect x={lx - 32} y={165} width={64} height={22} rx={8} fill="#1E293B" />
                  <ellipse cx={lx} cy={187} rx={22} ry={8} fill="#FDE68A" />
                </g>
              );
            })}

            {/* Sidewalk & Wet Dark Asphalt Pavement (y: 960..1080) */}
            <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#08101C" />
            <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />

            {/* Blurred Vertical Amber & Cyan Puddle Reflections */}
            {[0, 1, 2, 3, 4].map((i) => {
              const rx = ((i * 420 - lampOffset * 1.1) % 2100 + 2100) % 2100 - 100;
              return (
                <g key={i} opacity={0.28}>
                  <ellipse cx={rx} cy={1015} rx={70} ry={16} fill="#F4A261" />
                  <ellipse cx={rx + 180} cy={1038} rx={58} ry={12} fill="#38BDF8" />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Character A Running Grounded on y=960 */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform="rotate(5 680 940)">
              <MVCharacterA
                idSuffix="s04-41-a"
                angle="3/4"
                facing="right"
                locomotion="run"
                distanceTraveled={(frame * 15) / 1.3}
                wearJacket={scene.wardrobe.charAWearJacket}
                lipSyncMode="NONE"
                expression="emotionalBrows"
                lightingTheme="moonlightOcean"
                windStrength={1.6}
                x={680}
                y={740}
                scale={1.3}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Heavy Diagonal Rain + Fast Blurred Foreground Pole */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <RainOverlay speedMult={1.15} />
          <div
            style={{
              position: 'absolute',
              left: fgPoleX,
              top: 0,
              width: 44,
              height: 1080,
              backgroundColor: '#04080F',
              filter: 'blur(7px)',
              opacity: 0.72,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Seamless entry flash from Scene 3 doorway */}
      {entryFlash > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #E0F2FE 0%, #38BDF8 45%, #09152B 100%)',
            opacity: entryFlash,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 4.2 (Local 195–365): Medium-Wide Grounded Shot — B Walking Quietly Into Station Walkway
 */
const Shot42StationWalkwayB: React.FC = () => {
  const frame = useCurrentFrame(); // 0..170 local

  const bX = interpolate(frame, [0, 170], [640, 980], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camX = interpolate(frame, [0, 170], [0, -30], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #07101E 0%, #0E1C30 100%)',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `translateX(${camX.toFixed(2)}px)`,
        }}
      >
        {/* Layer 1 (zIndex: 1): Heavy Diagonal Rain Pouring Outside Shelter */}
        <AbsoluteFill style={{ zIndex: 1 }}>
          <RainOverlay speedMult={0.95} blurPx={1} />
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Covered Station Canopy, Pillars, Lamps & Tiled Floor y=960 */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s04-42-lamp-cone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Overhead Station Canopy Roof (y: 0..170) */}
            <rect x={-60} y={0} width={2040} height={170} fill="#121E2E" stroke={LINEART} strokeWidth={5} />
            <line x1={-60} y1={170} x2={1980} y2={170} stroke="#1E3A5F" strokeWidth={6} />

            {/* Two Vertical Structural Pillars */}
            <rect x={280} y={170} width={64} height={FLOOR_Y - 170} fill="#162336" stroke={LINEART} strokeWidth={4} />
            <rect x={1560} y={170} width={64} height={FLOOR_Y - 170} fill="#162336" stroke={LINEART} strokeWidth={4} />

            {/* Two Hanging Overhead Station Lamps + Light Cones */}
            {[660, 1260].map((lx, idx) => (
              <g key={idx}>
                <polygon
                  points={`${lx - 45},210 ${lx + 45},210 ${lx + 240},${FLOOR_Y} ${lx - 240},${FLOOR_Y}`}
                  fill="url(#s04-42-lamp-cone)"
                />
                <line x1={lx} y1={170} x2={lx} y2={205} stroke="#0F172A" strokeWidth={6} />
                <path d={`M ${lx - 48} 215 L ${lx + 48} 215 L ${lx + 30} 195 L ${lx - 30} 195 Z`} fill="#1E293B" />
                <ellipse cx={lx} cy={216} rx={36} ry={8} fill="#FEF3C7" />
              </g>
            ))}

            {/* Tiled Station Floor (y: 960..1080) */}
            <rect x={-60} y={FLOOR_Y} width={2040} height={1080 - FLOOR_Y} fill="#0D1624" />
            <line x1={-60} y1={FLOOR_Y} x2={1980} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Character B Walking Slowly Grounded on y=960 */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform={`rotate(2 ${bX.toFixed(1)} 580)`}>
              <MVCharacterB
                idSuffix="s04-42-b"
                angle="3/4"
                facing="right"
                locomotion="walk"
                distanceTraveled={Math.abs(bX - 640) / 1.26}
                wearBeanie={scene.wardrobe.charBWearBeanie}
                hoodieColor={scene.wardrobe.charBHoodieColor}
                lipSyncMode="NONE"
                expression="melancholic"
                lightingTheme="rainyNight"
                windStrength={0.4}
                x={bX}
                y={752}
                scale={1.26}
              />
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 4.3 (Local 365–555): Medium Shot (Thigh-Up) — A Pushing Harder Through Pouring Rain
 */
const Shot43ThighUpRunA: React.FC = () => {
  const frame = useCurrentFrame(); // 0..190 local

  const drumShakeX = Math.sin(frame * 1.4) * 2.2;
  const drumShakeY = Math.cos(frame * 1.7) * 2.0;

  // Passing car headlight flare sweeping L -> R (frames 65..115)
  const headlightX = interpolate(frame, [65, 115], [-600, 2520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headlightOpacity = interpolate(frame, [65, 90, 115], [0, 0.45, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Fast-scrolling blurred bokeh behind A
  const bokehShift = (frame * 14) % 1920;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(170deg, #060D1A 0%, #0D1E36 100%)',
        transform: `translate3d(${drumShakeX.toFixed(2)}px, ${drumShakeY.toFixed(2)}px, 0)`,
      }}
    >
      {/* Fast-scrolling blurred street bokeh */}
      <AbsoluteFill style={{ filter: 'blur(14px)', opacity: 0.48, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {[0, 1920].map((tile) => (
            <g key={tile} transform={`translate(${(tile - bokehShift).toFixed(1)}, 0)`}>
              <circle cx={260} cy={380} r={55} fill="#F4A261" />
              <circle cx={680} cy={520} r={42} fill="#38BDF8" />
              <circle cx={1140} cy={320} r={64} fill="#F4A261" />
              <circle cx={1580} cy={480} r={48} fill="#38BDF8" />
            </g>
          ))}
        </svg>
      </AbsoluteFill>

      {/* Character A (Thigh-Up Medium Shot, 0deg) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ overflow: 'visible' }}
      >
        <MVCharacterA
          idSuffix="s04-43-a"
          angle="0deg"
          locomotion="run"
          distanceTraveled={(frame * 14) / 2.05}
          wearJacket={scene.wardrobe.charAWearJacket}
          lipSyncMode="NONE"
          expression="emotionalBrows"
          lightingTheme="moonlightOcean"
          windStrength={1.8}
          x={960}
          y={790}
          scale={2.05}
        />
      </svg>

      {/* Heavy Diagonal Rain in Front */}
      <RainOverlay speedMult={1.3} />

      {/* Passing Car Headlight Flare (frames 65..115) */}
      {headlightOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: headlightX - 420,
            top: 0,
            width: 840,
            height: 1080,
            background:
              'radial-gradient(ellipse at center, rgba(254,249,195,1) 0%, rgba(253,224,71,0.4) 45%, rgba(9,21,43,0) 75%)',
            opacity: headlightOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 4.4 (Local 555–735): Parallel Build-Up to Station (2 Sub-Shots)
 * 4.4a (0..85): B stops by yellow safety line on empty platform
 * 4.4b (85..180): A sprints into illuminated Station Entrance Archway
 */
const Shot44ParallelStationArrival: React.FC = () => {
  const frame = useCurrentFrame(); // 0..180 local
  const isSubA = frame < 85;

  if (isSubA) {
    // Sub-Shot 4.4a (0..85): Empty Night Train Platform
    const bX = interpolate(frame, [0, 58], [780, 900], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    const bLocomotion = frame < 52 ? 'walk' : 'idle';
    const bLocomotionBlend = interpolate(frame, [45, 52], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, #060D1A 0%, #0D1A2D 100%)',
        }}
      >
        {/* Heavy rain over open tracks on the right */}
        <RainOverlay speedMult={0.95} />

        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="s04-44a-lamp-cone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Continuous Covered Shelter Canopy (x: -160..2080, matching Scene 5) */}
          <rect x={-160} y={0} width={2240} height={160} fill="#121E2E" stroke={LINEART} strokeWidth={5} />
          <line x1={-160} y1={160} x2={2080} y2={160} stroke="#1E3A5F" strokeWidth={6} />

          {/* Vertical Structural Pillars */}
          {[240, 1060, 1780].map((px, idx) => (
            <rect
              key={idx}
              x={px}
              y={160}
              width={56}
              height={FLOOR_Y - 160}
              fill="#162336"
              stroke={LINEART}
              strokeWidth={4}
            />
          ))}

          {/* Hanging Station Lamps + Light Cones */}
          {[560, 1420].map((lx, idx) => (
            <g key={idx}>
              <polygon
                points={`${lx - 45},200 ${lx + 45},200 ${lx + 240},${FLOOR_Y} ${lx - 240},${FLOOR_Y}`}
                fill="url(#s04-44a-lamp-cone)"
              />
              <line x1={lx} y1={160} x2={lx} y2={195} stroke="#0F172A" strokeWidth={6} />
              <path
                d={`M ${lx - 46} 205 L ${lx + 46} 205 L ${lx + 28} 185 L ${lx - 28} 185 Z`}
                fill="#1E293B"
              />
              <ellipse cx={lx} cy={206} rx={34} ry={8} fill="#FEF3C7" />
            </g>
          ))}

          {/* Continuous Platform Floor (x: -160..2080, y: 960..1080) */}
          <rect x={-160} y={FLOOR_Y} width={2240} height={1080 - FLOOR_Y} fill="#0F172A" />
          <line x1={-160} y1={FLOOR_Y} x2={2080} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />

          {/* Continuous Crisp Yellow Safety Line (#EAB308) */}
          <rect x={-160} y={948} width={2240} height={12} fill="#EAB308" opacity={0.85} />

          {/* Character B grounded firmly on y=960 */}
          <MVCharacterB
            idSuffix="s04-44a-b"
            angle="3/4"
            facing="right"
            locomotion={bLocomotion}
            locomotionBlend={bLocomotionBlend}
            distanceTraveled={Math.abs(bX - 780) / 1.26}
            wearBeanie={scene.wardrobe.charBWearBeanie}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="rainyNight"
            windStrength={0.4}
            x={bX}
            y={752}
            scale={1.26}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // Sub-Shot 4.4b (85..180): A Sprinting Into Illuminated Train Station Entrance Archway
  const subFrame = frame - 85; // 0..95
  const sprintT = interpolate(subFrame, [0, 95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const aX = interpolate(sprintT, [0, 1], [240, 1380]);
  const aOpacity = interpolate(subFrame, [76, 95], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #07101E 0%, #0F1F35 100%)',
      }}
    >
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <radialGradient id="s04-44b-arch-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4A261" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#07101E" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Station Building Facade & Illuminated Entrance Archway (x: 1180..1700, y: 200..960) */}
        <rect x={1060} y={80} width={860} height={FLOOR_Y - 80} fill="#101C2C" stroke={LINEART} strokeWidth={5} />
        <ellipse cx={1440} cy={580} rx={360} ry={420} fill="url(#s04-44b-arch-glow)" />
        <path
          d={`M 1180 ${FLOOR_Y} V 360 C 1180 230, 1700 230, 1700 360 V ${FLOOR_Y} Z`}
          fill="#1B2E46"
          stroke="#38BDF8"
          strokeWidth={6}
        />

        {/* Glowing Minimalist Train-Icon Sign Above Doorway */}
        <rect
          x={1360}
          y={135}
          width={160}
          height={64}
          rx={12}
          fill="#0B1624"
          stroke="#F4A261"
          strokeWidth={4}
        />
        <rect x={1412} y={148} width={56} height={32} rx={6} fill="#38BDF8" />
        <circle cx={1426} cy={186} r={4} fill="#FDE68A" />
        <circle cx={1454} cy={186} r={4} fill="#FDE68A" />

        {/* Wet Dark Street & Crosswalk Stripes (y: 960..1080) */}
        <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#08101C" />
        <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />
        {[180, 380, 580, 780, 980].map((cx) => (
          <polygon
            key={cx}
            points={`${cx},976 ${cx + 110},976 ${cx + 75},1050 ${cx - 35},1050`}
            fill="#CBD5E1"
            opacity={0.22}
          />
        ))}

        {/* Character A Sprinting Grounded on y=960 Into Station Archway */}
        <g
          opacity={aOpacity}
          transform={`rotate(5 ${aX.toFixed(1)} 940)`}
        >
          <MVCharacterA
            idSuffix="s04-44b-a"
            angle="3/4"
            facing="right"
            locomotion="run"
            distanceTraveled={Math.abs(aX - 240) / 1.3}
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode="NONE"
            expression="emotionalBrows"
            lightingTheme="moonlightOcean"
            windStrength={1.6}
            x={aX}
            y={740}
            scale={1.3}
          />
        </g>
      </svg>

      <RainOverlay speedMult={1.15} />
    </AbsoluteFill>
  );
};

export const Scene04Chorus1: React.FC = () => {
  const [shot41, shot42, shot43, shot44] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.9}>
        <Sequence
          from={shot41.localFrom}
          durationInFrames={shot41.durationInFrames}
          name={`Shot ${shot41.id}: ${shot41.framing}`}
        >
          <Shot41RunStreetParallax />
        </Sequence>

        <Sequence
          from={shot42.localFrom}
          durationInFrames={shot42.durationInFrames}
          name={`Shot ${shot42.id}: ${shot42.framing}`}
        >
          <Shot42StationWalkwayB />
        </Sequence>

        <Sequence
          from={shot43.localFrom}
          durationInFrames={shot43.durationInFrames}
          name={`Shot ${shot43.id}: ${shot43.framing}`}
        >
          <Shot43ThighUpRunA />
        </Sequence>

        <Sequence
          from={shot44.localFrom}
          durationInFrames={shot44.durationInFrames}
          name={`Shot ${shot44.id}: ${shot44.framing}`}
        >
          <Shot44ParallelStationArrival />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
