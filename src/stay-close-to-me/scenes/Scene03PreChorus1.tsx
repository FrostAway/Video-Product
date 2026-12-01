import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { MVCharacterA } from '../characters/MVCharacterA';
import { ApartmentDoorLeaf } from '../components/ApartmentDoorLeaf';
import { CinematicCamera } from '../components/CinematicCamera';
import { getSceneById } from '../timeline';

const scene = getSceneById('Scene03-PreChorus1');
const LINEART = scene.palette.lineart; // #1B263B
const FLOOR_Y = 960;

// Window bounds matching Scene01Intro & Scene02Verse1
const WIN_X = 80;
const WIN_Y = 120;
const WIN_W = 640;
const WIN_H = 640;

const CITY_BOKEH = [
  { id: 1, cx: 150, cy: 360, r: 28, color: '#E09F3E', phase: 0.0 },
  { id: 2, cx: 255, cy: 485, r: 22, color: '#38BDF8', phase: 1.1 },
  { id: 3, cx: 360, cy: 390, r: 34, color: '#E09F3E', phase: 2.0 },
  { id: 4, cx: 465, cy: 525, r: 24, color: '#38BDF8', phase: 0.6 },
  { id: 5, cx: 565, cy: 410, r: 30, color: '#E09F3E', phase: 1.8 },
  { id: 6, cx: 655, cy: 495, r: 22, color: '#38BDF8', phase: 2.7 },
];

const OUTSIDE_RAIN = Array.from({ length: 16 }, (_, i) => {
  const s1 = Math.sin((i + 3) * 19.13) * 43758.5453;
  const s2 = Math.sin((i + 3) * 53.47) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: f1,
    y: f2,
    len: 38 + (i % 3) * 18,
    speed: 10 + f2 * 6,
  };
});

/**
 * Shot 3.1 (Local 0–105): Medium-Wide Grounded Shot — Breaking Point & Striding to Chair
 */
const Shot31StrideToChair: React.FC = () => {
  const frame = useCurrentFrame(); // 0..105 local

  // 0..42: Stand by window, lift posture decisively at frame 20
  const liftY = interpolate(frame, [18, 28, 42], [0, -5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const headTiltDeg = interpolate(frame, [16, 34], [2, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const expression = frame < 20 ? 'melancholic' : 'emotionalBrows';

  // 42..105: Walk briskly from x=520 toward wooden chair at x=1040
  const walkT = interpolate(frame, [42, 105], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const aX = interpolate(walkT, [0, 1], [520, 1040]);
  const aFacing: 'left' | 'right' = frame >= 38 ? 'right' : 'left';
  const aLocomotion = frame >= 42 && frame < 99 ? 'walk' : 'idle';
  const aLocomotionBlend = interpolate(frame, [92, 99], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle camera follow pan
  const camPanX = interpolate(frame, [42, 105], [0, -90], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${camPanX.toFixed(2)}px)`,
      }}
    >
      {/* Layer 1 (zIndex: 1): Rainy Night Window strictly BEHIND A */}
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <clipPath id="s03-31-win-clip">
              <rect x={WIN_X} y={WIN_Y} width={WIN_W} height={WIN_H} />
            </clipPath>
            <linearGradient id="s03-31-sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#060E1A" />
              <stop offset="100%" stopColor="#0F1F35" />
            </linearGradient>
            <filter id="s03-31-bokeh" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>

          <g clipPath="url(#s03-31-win-clip)">
            <rect x={WIN_X} y={WIN_Y} width={WIN_W} height={WIN_H} fill="url(#s03-31-sky)" />
            <rect x={95} y={430} width={100} height={330} fill="#081322" />
            <rect x={202} y={345} width={125} height={415} fill="#0A1728" />
            <rect x={438} y={315} width={135} height={445} fill="#0B192C" />
            <g filter="url(#s03-31-bokeh)">
              {CITY_BOKEH.map((b) => (
                <circle
                  key={b.id}
                  cx={b.cx}
                  cy={b.cy}
                  r={b.r}
                  fill={b.color}
                  opacity={0.42 + Math.sin(frame * 0.08 + b.phase) * 0.1}
                />
              ))}
            </g>
            {OUTSIDE_RAIN.map((r) => {
              const rx = WIN_X + 20 + r.x * (WIN_W - 40);
              const ry =
                WIN_Y + ((r.y * WIN_H + frame * r.speed) % (WIN_H + 80)) - 40;
              return (
                <line
                  key={r.id}
                  x1={rx}
                  y1={ry}
                  x2={rx - 10}
                  y2={ry + r.len}
                  stroke="#93C5FD"
                  strokeWidth={1.6}
                  opacity={0.34}
                />
              );
            })}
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

      {/* Layer 2 (zIndex: 2): Apartment Interior + Wooden Chair with Navy Jacket */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s03-31-wall" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#152030" />
              <stop offset="100%" stopColor="#0C1420" />
            </linearGradient>
          </defs>

          <path
            d={`M -120 0 H 2040 V ${FLOOR_Y} H -120 Z M ${WIN_X} ${WIN_Y} H ${WIN_X + WIN_W} V ${WIN_Y + WIN_H} H ${WIN_X} Z`}
            fill="url(#s03-31-wall)"
            fillRule="evenodd"
          />

          <rect
            x={WIN_X}
            y={WIN_Y}
            width={WIN_W}
            height={WIN_H}
            fill="none"
            stroke="#1E2B3E"
            strokeWidth={14}
          />
          <line x1={WIN_X + WIN_W / 2} y1={WIN_Y} x2={WIN_X + WIN_W / 2} y2={WIN_Y + WIN_H} stroke="#1E2B3E" strokeWidth={6} />
          <line x1={WIN_X} y1={WIN_Y + WIN_H * 0.52} x2={WIN_X + WIN_W} y2={WIN_Y + WIN_H * 0.52} stroke="#1E2B3E" strokeWidth={6} />
          <rect x={WIN_X - 24} y={760} width={WIN_W + 48} height={24} rx={4} fill="#3B281E" stroke={LINEART} strokeWidth={3.5} />

          {/* Floor line y=960 */}
          <rect x={-120} y={FLOOR_Y} width={2160} height={1080 - FLOOR_Y} fill="#0A101A" />
          <line x1={-120} y1={FLOOR_Y} x2={2040} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />

          {/* Wooden Chair at x=1180 grounded on y=960 with proportional Navy Jacket */}
          <g>
            <rect x={1105} y={615} width={24} height={345} rx={4} fill="#3B281E" stroke={LINEART} strokeWidth={3.5} />
            <rect x={1255} y={615} width={24} height={345} rx={4} fill="#3B281E" stroke={LINEART} strokeWidth={3.5} />
            <rect x={1090} y={780} width={204} height={24} rx={5} fill="#4A3224" stroke={LINEART} strokeWidth={3.5} />
            <rect x={1098} y={610} width={188} height={44} rx={6} fill="#4A3224" stroke={LINEART} strokeWidth={3.5} />

            {/* Navy Jacket (#1B263B) draped realistically */}
            <path
              d="M 1114 612 C 1158 592, 1226 592, 1270 612 L 1296 765 C 1300 795, 1272 815, 1252 815 L 1236 725 L 1224 855 C 1194 868, 1152 868, 1124 852 L 1112 725 L 1094 805 C 1072 805, 1060 785, 1066 755 Z"
              fill="#1B263B"
              stroke={LINEART}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <path
              d="M 1170 608 L 1180 685 L 1168 702 L 1182 848 M 1214 608 L 1204 685 L 1216 702 L 1202 848"
              fill="none"
              stroke="#0F172A"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Layer 4 (zIndex: 4): Character A grounded at y=960 */}
      <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <g
            transform={`translate(0, ${liftY.toFixed(2)}) rotate(${headTiltDeg.toFixed(2)} ${aX} 560)`}
          >
            <MVCharacterA
              idSuffix="s03-31-a"
              angle="3/4"
              facing={aFacing}
              locomotion={aLocomotion}
              locomotionBlend={aLocomotionBlend}
              distanceTraveled={Math.abs(aX - 520) / 1.3}
              wearJacket={false}
              lipSyncMode="NONE"
              expression={expression}
              lightingTheme="rainyNight"
              breathPhase={Math.sin(frame * 0.08)}
              x={aX}
              y={740}
              scale={1.3}
            />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 3.2 (Local 105–235): Medium Shot (Thigh-Up) — Grabbing & Putting On Navy Jacket
 */
const Shot32PutOnJacket: React.FC = () => {
  const frame = useCurrentFrame(); // 0..130 local
  const { fps } = useVideoConfig();

  const wearJacket = frame >= 65;

  // 0..35: Step into center (780 -> 900) and lean forward (+4deg)
  // 80..130: Stride briskly toward right edge (900 -> 1480)
  const aX =
    frame < 35
      ? interpolate(frame, [0, 35], [780, 900], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : frame < 80
        ? 900
        : interpolate(frame, [80, 130], [900, 1480], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.in(Easing.quad),
          });

  const aRotate =
    frame < 35
      ? interpolate(frame, [0, 35], [0, 4], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame < 65
        ? interpolate(frame, [35, 52, 65], [4, -4, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.cubic),
          })
        : 0;

  const shoulderLiftY =
    frame >= 35 && frame < 65
      ? interpolate(frame, [35, 50, 65], [0, -10, -6], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const settleSpring = spring({
    frame: Math.max(0, frame - 65),
    fps,
    config: { damping: 12, stiffness: 150, mass: 0.9 },
  });
  const settleY =
    frame >= 65 && frame < 85
      ? interpolate(settleSpring, [0, 1], [-6, 0])
      : 0;
  const aLocomotion = frame < 28 || frame >= 80 ? 'walk' : 'idle';
  const aLocomotionBlend =
    frame < 35
      ? interpolate(frame, [21, 28], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const aDistance =
    frame < 80 ? Math.abs(aX - 780) / 2.0 : Math.abs(aX - 900) / 2.0;
  const aArmAction =
    frame >= 35 && frame < 50
      ? 'grab_jacket'
      : frame >= 50 && frame < 80
        ? 'pull_on_jacket'
        : 'none';

  // Jacket prop lifts off chair (1240, 660) and sweeps behind A's shoulders (900, 540) over frames 35..65
  const sweepT = interpolate(frame, [35, 65], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const jacketX = interpolate(sweepT, [0, 1], [1240, 900]);
  const jacketY =
    interpolate(sweepT, [0, 1], [660, 545]) - Math.sin(sweepT * Math.PI) * 75;
  const jacketScaleX = interpolate(sweepT, [0, 0.5, 1], [1.0, 1.15, 0.92]);

  const expression = frame >= 65 ? 'emotionalBrows' : 'neutral';

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(155deg, #152030 0%, #0F1A28 60%, #0C1420 100%)',
      }}
    >
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ overflow: 'visible' }}
      >
        {/* Wooden Chair Backrest on Right-Center */}
        <g>
          <rect x={1110} y={655} width={34} height={425} rx={6} fill="#3B281E" stroke={LINEART} strokeWidth={4.5} />
          <rect x={1336} y={655} width={34} height={425} rx={6} fill="#3B281E" stroke={LINEART} strokeWidth={4.5} />
          <rect x={1098} y={645} width={284} height={64} rx={8} fill="#4A3224" stroke={LINEART} strokeWidth={4.5} />
        </g>

        {/* Draped Navy Jacket / Fabric Sweep Arc (hides at frame 65 when wearJacket={true}) */}
        {!wearJacket && (
          <g
            transform={`translate(${jacketX.toFixed(2)}, ${jacketY.toFixed(2)}) scale(${jacketScaleX.toFixed(3)}, 1)`}
          >
            <path
              d="M -112 -14 C -56 -40, 56 -40, 112 -14 L 146 210 C 150 250, 116 276, 90 276 L 68 150 L 54 335 C 18 352, -32 352, -66 332 L -80 150 L -102 264 C -130 264, -148 238, -140 198 Z"
              fill="#1B263B"
              stroke={LINEART}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d="M -32 -16 L -18 96 L -34 118 L -16 322 M 32 -16 L 18 96 L 34 118 L 16 322"
              fill="none"
              stroke="#0F172A"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Character A (Thigh-Up Medium Shot) */}
        <g
          transform={`translate(0, ${(shoulderLiftY + settleY).toFixed(2)}) rotate(${aRotate.toFixed(2)} ${aX} 560)`}
        >
          <MVCharacterA
            idSuffix="s03-32-a"
            angle="3/4"
            facing="right"
            locomotion={aLocomotion}
            locomotionBlend={aLocomotionBlend}
            distanceTraveled={aDistance}
            armAction={aArmAction}
            wearJacket={wearJacket}
            lipSyncMode="NONE"
            expression={expression}
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.09)}
            x={aX}
            y={785}
            scale={2.0}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Shot 3.3 (Local 235–354): Medium-Wide Grounded Shot — Swinging Door Wide Open Into Rain
 */
const Shot33BurstThroughDoor: React.FC = () => {
  const frame = useCurrentFrame(); // 0..119 local

  // Door bounds matching Scene02Verse1 Shot 2.2 (x: 860..1240, y: 200..960)
  const DOOR_X = 860;
  const DOOR_Y = 200;
  const DOOR_W = 380;
  const DOOR_H = 760;
  const HINGE_X = DOOR_X + DOOR_W;

  // 0..42: A strides rapidly (420 -> 830), handle snaps down (30..42)
  const handleRot = interpolate(frame, [30, 42], [0, 30], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // 42..86: Door swings wide INWARD toward camera (0deg -> 78deg) with ease-in-out
  const doorAngleDeg = interpolate(frame, [42, 86], [0, 78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const doorScaleX = Math.cos((doorAngleDeg * Math.PI) / 180);
  const openAmount = interpolate(doorAngleDeg, [0, 78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Character A movement & grounded scale (continuous rightward exit past HINGE_X=1240)
  const aX =
    frame < 42
      ? interpolate(frame, [0, 42], [420, 830], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [42, 98], [830, 1320], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.quad),
        });
  const aScale =
    frame < 42
      ? 1.3
      : interpolate(frame, [42, 98], [1.3, 1.3 * 0.9], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const aY = FLOOR_Y - 169.2 * aScale;
  const aLocomotion = frame < 28 || frame >= 48 ? 'run' : 'idle';
  const aLocomotionBlend =
    frame < 42
      ? interpolate(frame, [21, 28], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const aArmAction = frame >= 30 && frame < 52 ? 'reach_door' : 'none';
  const aOpacity = interpolate(frame, [88, 104], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 90..119: Push camera forward into doorway (1.0 -> 1.25) & expand street light flare
  const pushScale = interpolate(frame, [90, 119], [1.0, 1.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const flareOpacity = interpolate(frame, [90, 119], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(${pushScale.toFixed(4)})`,
          transformOrigin: '55% 50%',
        }}
      >
        {/* Layer 1 (zIndex: 1): Exterior Rainy Street strictly inside doorway opening */}
        <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s03-33-street" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E3A5F" />
                <stop offset="55%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#F4A261" />
              </linearGradient>
              <clipPath id="s03-33-door-clip">
                <rect x={DOOR_X} y={DOOR_Y} width={DOOR_W} height={DOOR_H} />
              </clipPath>
            </defs>
            <g clipPath="url(#s03-33-door-clip)">
              <rect
                x={DOOR_X}
                y={DOOR_Y}
                width={DOOR_W}
                height={DOOR_H}
                fill="url(#s03-33-street)"
                opacity={0.78}
              />
              {OUTSIDE_RAIN.map((r) => {
                const rx = DOOR_X + r.x * DOOR_W;
                const ry =
                  DOOR_Y + ((r.y * DOOR_H + frame * r.speed * 1.4) % (DOOR_H + 60)) - 30;
                return (
                  <line
                    key={r.id}
                    x1={rx}
                    y1={ry}
                    x2={rx - 14}
                    y2={ry + r.len * 1.2}
                    stroke="#E0F2FE"
                    strokeWidth={2.2}
                    opacity={0.62 * openAmount}
                  />
                );
              })}
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Left Interior Wall, Header, Console Table, Floor & Left Doorframe */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s03-33-wall" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#152030" />
                <stop offset="100%" stopColor="#0C1420" />
              </linearGradient>
            </defs>
            {/* Left wall (0..DOOR_X) & Top header (DOOR_X..HINGE_X, 0..DOOR_Y) */}
            <rect x={0} y={0} width={DOOR_X} height={FLOOR_Y} fill="url(#s03-33-wall)" />
            <rect x={DOOR_X} y={0} width={DOOR_W} height={DOOR_Y} fill="url(#s03-33-wall)" />
            {/* Floor */}
            <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#0A101A" />
            <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />
            {/* Clean Console Table (NO beanie) on Left of Doorway */}
            <g>
              <rect x={540} y={660} width={220} height={18} rx={3} fill="#4A3224" stroke={LINEART} strokeWidth={3.5} />
              <rect x={553} y={678} width={194} height={282} fill="#332219" stroke={LINEART} strokeWidth={3.5} />
              <line x1={553} y1={748} x2={747} y2={748} stroke={LINEART} strokeWidth={3} />
              <circle cx={650} cy={713} r={5} fill="#D4A359" />
            </g>
            {/* Bright Expanding Trapezoid of Rainy Street Light on Floor */}
            {openAmount > 0.02 && (
              <polygon
                points={`${DOOR_X},${FLOOR_Y} ${HINGE_X - DOOR_W * doorScaleX},${FLOOR_Y} ${HINGE_X + 180},1080 ${DOOR_X - 420},1080`}
                fill="#7DD3FC"
                opacity={0.28 * openAmount}
              />
            )}
            {/* Left Doorframe Jamb & Top Lintel */}
            <path
              d={`M ${DOOR_X - 6} ${FLOOR_Y} V ${DOOR_Y - 6} H ${HINGE_X + 6}`}
              fill="none"
              stroke="#181415"
              strokeWidth={12}
            />
            {/* Closed / barely-unlatched door (< 12deg) sits behind A so his reaching hand stays 100% visible */}
            {doorAngleDeg < 12 && (
              <ApartmentDoorLeaf
                doorX={DOOR_X}
                doorY={DOOR_Y}
                doorW={DOOR_W}
                doorH={DOOR_H}
                angleDeg={doorAngleDeg}
                handleRotDeg={handleRot}
              />
            )}
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Character A Continuous (NO clipping, NO z-index flip) */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none', opacity: aOpacity }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s03-33-a"
              angle="3/4"
              facing="right"
              locomotion={aLocomotion}
              locomotionBlend={aLocomotionBlend}
              distanceTraveled={Math.abs(aX - 420) / aScale}
              armAction={aArmAction}
              wearJacket={true}
              lipSyncMode="NONE"
              expression="emotionalBrows"
              lightingTheme="rainyNight"
              x={aX}
              y={aY}
              scale={aScale}
            />
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Right Interior Wall, Right Jamb & Swinging Wooden Door (in front of character) */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s03-33-wall-r" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#121C2B" />
                <stop offset="100%" stopColor="#0C1420" />
              </linearGradient>
            </defs>
            {/* Right interior wall (HINGE_X..1920, 0..FLOOR_Y) */}
            <rect x={HINGE_X} y={0} width={1920 - HINGE_X} height={FLOOR_Y} fill="url(#s03-33-wall-r)" />
            {/* Right Doorframe Vertical Jamb */}
            <line x1={HINGE_X + 6} y1={DOOR_Y - 12} x2={HINGE_X + 6} y2={FLOOR_Y} stroke="#181415" strokeWidth={12} />

            {/* Inward-swinging door (>= 12deg) flares toward camera in front of character */}
            {doorAngleDeg >= 12 && (
              <ApartmentDoorLeaf
                doorX={DOOR_X}
                doorY={DOOR_Y}
                doorW={DOOR_W}
                doorH={DOOR_H}
                angleDeg={doorAngleDeg}
                handleRotDeg={handleRot}
              />
            )}
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Expanding rainy street light flare handing off into Scene 4 */}
      {flareOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 55% 48%, #E0F2FE 0%, #38BDF8 45%, #09152B 100%)',
            opacity: flareOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const Scene03PreChorus1: React.FC = () => {
  const [shot31, shot32, shot33] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.85}>
        <Sequence
          from={shot31.localFrom}
          durationInFrames={shot31.durationInFrames}
          name={`Shot ${shot31.id}: ${shot31.framing}`}
        >
          <Shot31StrideToChair />
        </Sequence>

        <Sequence
          from={shot32.localFrom}
          durationInFrames={shot32.durationInFrames}
          name={`Shot ${shot32.id}: ${shot32.framing}`}
        >
          <Shot32PutOnJacket />
        </Sequence>

        <Sequence
          from={shot33.localFrom}
          durationInFrames={shot33.durationInFrames}
          name={`Shot ${shot33.id}: ${shot33.framing}`}
        >
          <Shot33BurstThroughDoor />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
