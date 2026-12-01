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
import { MVCharacterB } from '../characters/MVCharacterB';
import { CinematicCamera } from '../components/CinematicCamera';
import { getSceneById } from '../timeline';

const scene = getSceneById('Scene07-Chorus2');
const LINEART = scene.palette.lineart; // #0C1D3A
const FLOOR_Y = 960;

// Shared doorway & character placement between Shot 7.1 halt and Shot 7.2a boarding (zero jump-cut)
const SHARED_TRAIN_DOOR_CENTER_X = 1280;
const SHARED_CHAR_A_START_X = 560;
const SHARED_CHAR_B_START_X = 1020;

// Shared doorway, camera & launch placement between Shot 7.3 end and Shot 7.4 start (zero jump-cut)
const SHARED_73_74_CHAR_A_X = 540;
const SHARED_73_74_DOOR_CENTER_X = 1190;
const SHARED_73_74_HANDOFF_GAP_HALF = 57.5; // 115px total gap
const SHARED_73_74_CAMERA_SCALE = 1.06;

const LIGHT_DRIZZLE = Array.from({ length: 14 }, (_, i) => {
  const s1 = Math.sin((i + 13) * 17.53) * 43758.5453;
  const s2 = Math.sin((i + 13) * 44.29) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: f1 * 1920,
    y: f2 * 1080,
    len: 28 + (i % 3) * 10,
    speed: 9 + f2 * 5,
    opacity: 0.14 + f1 * 0.14,
  };
});

/**
 * Shared Station Platform Canopy & Floor y=960
 */
const StationPlatformBackdrop: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #060D1A 0%, #0A1526 70%, #050911 100%)',
        pointerEvents: 'none',
      }}
    >
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Light night drizzle outside */}
        {LIGHT_DRIZZLE.map((r) => {
          const dy = ((r.y + frame * r.speed) % 1140) - 40;
          return (
            <line
              key={r.id}
              x1={r.x}
              y1={dy}
              x2={r.x - 10}
              y2={dy + r.len}
              stroke="#BAE6FD"
              strokeWidth={1.3}
              opacity={r.opacity}
            />
          );
        })}

        {/* Overhead Steel Canopy (y: 0..160) */}
        <rect x={-60} y={0} width={2040} height={160} fill="#121E2E" stroke={LINEART} strokeWidth={5} />
        <line x1={-60} y1={160} x2={1980} y2={160} stroke="#1E3A5F" strokeWidth={6} />

        {/* Structural Pillars */}
        <rect x={220} y={160} width={54} height={FLOOR_Y - 160} fill="#162336" stroke={LINEART} strokeWidth={4} />
        <rect x={1640} y={160} width={54} height={FLOOR_Y - 160} fill="#162336" stroke={LINEART} strokeWidth={4} />

        {/* Hanging Station Lamps */}
        {[580, 1340].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1={160} x2={lx} y2={195} stroke="#0F172A" strokeWidth={6} />
            <path d={`M ${lx - 44} 205 L ${lx + 44} 205 L ${lx + 26} 185 L ${lx - 26} 185 Z`} fill="#1E293B" />
            <ellipse cx={lx} cy={206} rx={32} ry={8} fill="#FEF3C7" />
          </g>
        ))}

        {/* Tiled Platform Floor (y: 960..1080) & Yellow Safety Line */}
        <rect x={-60} y={FLOOR_Y} width={2040} height={1080 - FLOOR_Y} fill="#0F172A" />
        <line x1={-60} y1={FLOOR_Y} x2={1980} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />
        <rect x={-60} y={948} width={2040} height={12} fill="#EAB308" opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Reusable 2D Flat Vector Night Train Carriage with Twin Sliding Doors
 */
const roundedRectPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string => {
  const cr = Math.min(r, w / 2, h / 2);
  return `M ${x + cr} ${y} H ${x + w - cr} Q ${x + w} ${y} ${x + w} ${y + cr} V ${y + h - cr} Q ${x + w} ${y + h} ${x + w - cr} ${y + h} H ${x + cr} Q ${x} ${y + h} ${x} ${y + h - cr} V ${y + cr} Q ${x} ${y} ${x + cr} ${y} Z`;
};

const NightTrainCarriage: React.FC<{
  doorGapHalfPx: number;
  doorCenterX?: number;
  warningOpacity?: number;
  interiorContent?: React.ReactNode;
}> = ({
  doorGapHalfPx,
  doorCenterX = 1220,
  warningOpacity = 0,
  interiorContent,
}) => {
  const DOOR_TOP = 260;
  const DOOR_H = FLOOR_Y - DOOR_TOP; // 700
  const MAX_DOOR_W = 140;
  const openRatio = Math.min(1, Math.max(0, doorGapHalfPx / 115));

  const rightDoorX = doorCenterX + doorGapHalfPx;
  const rightDoorWinX = rightDoorX + 24;
  const rightDoorWinY = DOOR_TOP + 38;
  const doorWinW = MAX_DOOR_W - 48;
  const doorWinH = 240;

  const rightDoorCutoutPath = `${roundedRectPath(
    rightDoorX,
    DOOR_TOP,
    MAX_DOOR_W,
    DOOR_H,
    0
  )} ${roundedRectPath(rightDoorWinX, rightDoorWinY, doorWinW, doorWinH, 10)}`;

  const rightBodyCutoutPath = `${roundedRectPath(
    -160,
    195,
    2240,
    FLOOR_Y - 195,
    12
  )} ${roundedRectPath(doorCenterX - 135, DOOR_TOP, 270, DOOR_H, 0)} ${[
    120,
    560,
    1520,
  ]
    .map((wx) => roundedRectPath(wx, 285, 340, 220, 18))
    .join(' ')}`;

  return (
    <svg
      width="1920"
      height="1080"
      viewBox="0 0 1920 1080"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="s07-cabin-warm" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <clipPath id="s07-right-occlusion-clip">
          <rect
            x={doorCenterX + doorGapHalfPx}
            y={190}
            width={2200}
            height={FLOOR_Y - 190}
          />
        </clipPath>
      </defs>

      {/* Main Dark Steel-Navy Train Body */}
      <rect
        x={-160}
        y={195}
        width={2240}
        height={FLOOR_Y - 195}
        rx={12}
        fill="#182232"
        stroke={LINEART}
        strokeWidth={6}
      />
      {/* Subtle Trim Stripe */}
      <rect x={-160} y={560} width={2240} height={24} fill="#26354B" />

      {/* Warm Glowing Cabin Windows */}
      {[120, 560, 1520].map((wx) => (
        <g key={wx}>
          <rect
            x={wx}
            y={285}
            width={340}
            height={220}
            rx={18}
            fill="url(#s07-cabin-warm)"
            stroke={LINEART}
            strokeWidth={6}
            opacity={0.86}
          />
          {/* Subtle seat silhouettes */}
          <rect x={wx + 32} y={425} width={75} height={80} rx={8} fill="#78350F" opacity={0.45} />
          <rect x={wx + 230} y={425} width={75} height={80} rx={8} fill="#78350F" opacity={0.45} />
        </g>
      ))}

      {/* Layer 1: Illuminated Cabin Interior Behind Doorway & Windows */}
      <g>
        <rect
          x={doorCenterX - 135}
          y={DOOR_TOP}
          width={270}
          height={DOOR_H}
          fill="#FDE68A"
          opacity={0.92}
        />
        <rect
          x={doorCenterX - 135}
          y={DOOR_TOP + 540}
          width={270}
          height={160}
          fill="#B45309"
          opacity={0.35}
        />
        {/* Lit interior backing behind right carriage window */}
        <rect
          x={1520}
          y={285}
          width={340}
          height={220}
          rx={18}
          fill="url(#s07-cabin-warm)"
          opacity={0.86}
        />
        <rect x={1552} y={425} width={75} height={80} rx={8} fill="#78350F" opacity={0.45} />
        <rect x={1750} y={425} width={75} height={80} rx={8} fill="#78350F" opacity={0.45} />
      </g>

      {/* Warm Golden Floor Light Spill from Open Doorway */}
      {openRatio > 0.02 && (
        <polygon
          points={`${doorCenterX - doorGapHalfPx},${FLOOR_Y} ${doorCenterX + doorGapHalfPx},${FLOOR_Y} ${doorCenterX + doorGapHalfPx * 2.1},1080 ${doorCenterX - doorGapHalfPx * 2.1},1080`}
          fill="#FDE68A"
          opacity={0.28 * openRatio}
        />
      )}

      {/* Left Sliding Steel Door (BEHIND entering character so left edge never slices character) */}
      <rect
        x={doorCenterX - doorGapHalfPx - MAX_DOOR_W}
        y={DOOR_TOP}
        width={MAX_DOOR_W}
        height={DOOR_H}
        fill="#223047"
        stroke={LINEART}
        strokeWidth={5}
      />
      <rect
        x={doorCenterX - doorGapHalfPx - MAX_DOOR_W + 24}
        y={DOOR_TOP + 38}
        width={MAX_DOOR_W - 48}
        height={240}
        rx={10}
        fill="#FDE68A"
        stroke={LINEART}
        strokeWidth={4}
        opacity={0.78}
      />
      {/* Left Doorframe Jamb */}
      <line
        x1={doorCenterX - 135}
        y1={DOOR_TOP}
        x2={doorCenterX - 135}
        y2={FLOOR_Y}
        stroke={LINEART}
        strokeWidth={8}
      />

      {/* Entering Character Layer (UNCLIPPED on the left so character steps cleanly in front of left door) */}
      {interiorContent}

      {/* Layer 3a: Right Exterior Train Wall Mask with REAL window cutout holes (fillRule="evenodd") */}
      <g clipPath="url(#s07-right-occlusion-clip)">
        <path
          d={rightBodyCutoutPath}
          fill="#182232"
          fillRule="evenodd"
          stroke={LINEART}
          strokeWidth={6}
        />
        <rect x={-160} y={560} width={2240} height={24} fill="#26354B" />
        {[120, 560, 1520].map((wx) => (
          <rect
            key={wx}
            x={wx}
            y={285}
            width={340}
            height={220}
            rx={18}
            fill="none"
            stroke={LINEART}
            strokeWidth={6}
          />
        ))}
      </g>

      {/* Layer 3b: Right Sliding Steel Door with REAL window cutout hole (fillRule="evenodd") */}
      <path
        d={rightDoorCutoutPath}
        fill="#223047"
        fillRule="evenodd"
        stroke={LINEART}
        strokeWidth={5}
      />

      {/* Layer 4: Semi-transparent Glass Layer above everything so character shows through with tint */}
      <g pointerEvents="none">
        {/* Right door glass pane */}
        <rect
          x={rightDoorWinX}
          y={rightDoorWinY}
          width={doorWinW}
          height={doorWinH}
          rx={10}
          fill="rgba(200, 190, 130, 0.25)"
          stroke={LINEART}
          strokeWidth={4}
        />
        <polygon
          points={`${rightDoorWinX + 16},${rightDoorWinY + 12} ${rightDoorWinX + 36},${rightDoorWinY + 12} ${rightDoorWinX + 18},${rightDoorWinY + doorWinH - 12} ${rightDoorWinX + 6},${rightDoorWinY + doorWinH - 12}`}
          fill="#FEF9C3"
          opacity={0.14}
        />
        {/* Right carriage window glass pane (when clipped right of doorway) */}
        <g clipPath="url(#s07-right-occlusion-clip)">
          <rect
            x={1520}
            y={285}
            width={340}
            height={220}
            rx={18}
            fill="rgba(200, 190, 130, 0.22)"
          />
          <polygon
            points="1570,295 1615,295 1565,495 1535,495"
            fill="#FEF9C3"
            opacity={0.12}
          />
        </g>
      </g>

      {/* Top & Right Doorway Outer Frame */}
      <path
        d={`M ${doorCenterX - 135} ${DOOR_TOP} H ${doorCenterX + 135} V ${FLOOR_Y}`}
        fill="none"
        stroke={LINEART}
        strokeWidth={8}
      />

      {/* Amber Warning Indicator Light Above Doorway */}
      {warningOpacity > 0.01 && (
        <g>
          <circle
            cx={doorCenterX}
            cy={232}
            r={26}
            fill="#F59E0B"
            opacity={warningOpacity * 0.45}
          />
          <circle
            cx={doorCenterX}
            cy={232}
            r={11}
            fill="#FBBF24"
            stroke={LINEART}
            strokeWidth={3}
            opacity={warningOpacity}
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Shot 7.1 (Local 0–170): The Last Train Glides In & Halts
 */
const Shot71TrainArrives: React.FC = () => {
  const frame = useCurrentFrame(); // 0..170 local

  // Seamless entry headlight sweep fading out (0..35)
  const entryHeadlight = interpolate(frame, [0, 35], [0.58, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Train decelerates smoothly from -1920 -> 0 over 0..110
  const trainX = interpolate(frame, [0, 110], [-1920, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const railVib =
    frame < 110
      ? Math.sin(frame * 0.9) *
        interpolate(frame, [0, 110], [2.2, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Twin sliding doors open over 120..160
  const doorGapHalf = interpolate(frame, [120, 160], [0, 115], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  // Passing train draft wind gust tapering down as train halts
  const windGust = interpolate(frame, [0, 110], [1.6, 0.4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ transform: `translateY(${railVib.toFixed(2)}px)` }}>
      <StationPlatformBackdrop />

      {/* Layer 2 (zIndex: 2): Decelerating Night Train */}
      <AbsoluteFill
        style={{
          zIndex: 2,
          transform: `translateX(${trainX.toFixed(2)}px)`,
          pointerEvents: 'none',
        }}
      >
        <NightTrainCarriage
          doorGapHalfPx={doorGapHalf}
          doorCenterX={SHARED_TRAIN_DOOR_CENTER_X}
        />
      </AbsoluteFill>

      {/* Layer 3 (zIndex: 3): Both Characters Grounded on Platform y=960 */}
      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterA
            idSuffix="s07-71-a"
            angle="3/4"
            facing="right"
            locomotion="idle"
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode="NONE"
            expression="emotionalBrows"
            lightingTheme="moonlightOcean"
            windStrength={windGust}
            x={SHARED_CHAR_A_START_X}
            y={740}
            scale={1.3}
          />
          <MVCharacterB
            idSuffix="s07-71-b"
            angle="3/4"
            facing="right"
            locomotion="idle"
            armAction="arms_crossed"
            wearBeanie={scene.wardrobe.charBWearBeanie}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="moonlightOcean"
            windStrength={windGust}
            x={SHARED_CHAR_B_START_X}
            y={752}
            scale={1.26}
          />
        </svg>
      </AbsoluteFill>

      {/* Seamless entry headlight flare */}
      {entryHeadlight > 0.005 && (
        <AbsoluteFill
          style={{
            zIndex: 5,
            background:
              'radial-gradient(circle at 60% 45%, rgba(254,240,138,0.95) 0%, rgba(253,230,138,0.25) 55%, rgba(10,21,38,0) 80%)',
            opacity: entryHeadlight,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 7.2 (Local 170–385): Conflict Climax
 * 7.2a (0..105): B steps aboard without looking back while A reaches powerless
 * 7.2b (105..215): Medium Shot (waist-up) of B trapped behind train window glass
 */
const Shot72BoardingAndGlass: React.FC = () => {
  const frame = useCurrentFrame(); // 0..215 local

  if (frame < 105) {
    // Sub-Shot 7.2a (0..105)
    const walkT = interpolate(frame, [10, 88], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const bX = interpolate(walkT, [0, 1], [SHARED_CHAR_B_START_X, SHARED_TRAIN_DOOR_CENTER_X]);
    const bScale = interpolate(walkT, [0, 1], [1.26, 1.26 * 0.92]);
    const bY = FLOOR_Y - 165.3 * bScale;
    const bLocomotion = frame >= 10 && frame < 81 ? 'walk' : 'idle';
    const bLocomotionBlend = interpolate(frame, [74, 81], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const bOpacity = interpolate(frame, [78, 96], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    // A's desperate half-reach then freeze
    const reachT =
      frame < 25
        ? 0
        : frame < 70
          ? interpolate(frame, [25, 48], [0, 0.82], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            })
          : interpolate(frame, [70, 98], [0.82, 0.25], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

    return (
      <AbsoluteFill>
        <StationPlatformBackdrop />

        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <NightTrainCarriage
            doorGapHalfPx={115}
            doorCenterX={SHARED_TRAIN_DOOR_CENTER_X}
            interiorContent={
              <g opacity={bOpacity}>
                <MVCharacterB
                  idSuffix="s07-72a-b"
                  angle="3/4"
                  facing="right"
                  locomotion={bLocomotion}
                  locomotionBlend={bLocomotionBlend}
                  distanceTraveled={Math.abs(bX - SHARED_CHAR_B_START_X) / bScale}
                  wearBeanie={scene.wardrobe.charBWearBeanie}
                  hoodieColor={scene.wardrobe.charBHoodieColor}
                  lipSyncMode="NONE"
                  expression="melancholic"
                  lightingTheme={frame >= 62 ? 'goldenSunset' : 'moonlightOcean'}
                  x={bX}
                  y={bY}
                  scale={bScale}
                />
              </g>
            }
          />
        </AbsoluteFill>

        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s07-72a-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              armAction={reachT > 0.02 ? 'hesitant_reach' : 'none'}
              armActionProgress={reachT}
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression="emotionalBrows"
              lightingTheme="moonlightOcean"
              x={SHARED_CHAR_A_START_X}
              y={740}
              scale={1.3}
            />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // Sub-Shot 7.2b (105..215): Medium Shot (Waist-Up) Through Train Window Glass
  const subF = frame - 105; // 0..110
  const camX = interpolate(subF, [0, 110], [0, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #161F2D 0%, #0E1520 100%)',
        transform: `translateX(${camX.toFixed(2)}px)`,
      }}
    >
      {/* Warm-lit cabin interior behind window (zIndex: 2) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <clipPath id="s07-72b-win-clip">
            <rect x={280} y={130} width={1360} height={740} rx={36} />
          </clipPath>
          <linearGradient id="s07-72b-cabin-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#451A03" />
            <stop offset="100%" stopColor="#1E1410" />
          </linearGradient>
        </defs>

        <g clipPath="url(#s07-72b-win-clip)">
          <rect x={280} y={130} width={1360} height={740} fill="url(#s07-72b-cabin-bg)" />
          {/* Warm cabin lamp glow */}
          <ellipse cx={960} cy={220} rx={520} ry={180} fill="#F59E0B" opacity={0.28} />

          {/* Character B (Waist-Up Medium Shot) behind glass */}
          <MVCharacterB
            idSuffix="s07-72b-b"
            angle="3/4"
            facing="left"
            locomotion="idle"
            armAction="arms_crossed"
            wearBeanie={scene.wardrobe.charBWearBeanie}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="goldenSunset"
            breathPhase={Math.sin(subF * 0.06)}
            x={960}
            y={870}
            scale={2.15}
          />

          {/* Translucent glass tint & diagonal reflection streaks */}
          <rect
            x={280}
            y={130}
            width={1360}
            height={740}
            fill="rgba(15, 30, 50, 0.24)"
          />
          <polygon points="440,130 560,130 340,870 280,870" fill="#BAE6FD" opacity={0.14} />
          <polygon points="1220,130 1280,130 1060,870 1000,870" fill="#BAE6FD" opacity={0.1} />
        </g>

        {/* Window Outer Steel Frame */}
        <rect
          x={280}
          y={130}
          width={1360}
          height={740}
          rx={36}
          fill="none"
          stroke={LINEART}
          strokeWidth={18}
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Shot 7.3 (Local 385–555): Warning Light & Closing Train Doors
 */
const Shot73WarningAndClosing: React.FC = () => {
  const frame = useCurrentFrame(); // 0..170 local

  const warningOpacity = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.28));
  // 65..170: Twin doors close from 115px half-gap -> SHARED_73_74_HANDOFF_GAP_HALF (57.5px = 115px total gap)
  const doorGapHalf = interpolate(
    frame,
    [65, 170],
    [115, SHARED_73_74_HANDOFF_GAP_HALF],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    }
  );

  // 0..110: Push-in 1.0 -> SHARED_73_74_CAMERA_SCALE (1.06); 110..170: Sprint-ready launch posture
  const pushScale = interpolate(frame, [0, 110], [1.0, SHARED_73_74_CAMERA_SCALE], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sprintPrepProgress = interpolate(frame, [110, 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${pushScale.toFixed(4)})`,
        transformOrigin: '45% 55%',
      }}
    >
      <StationPlatformBackdrop />

      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <NightTrainCarriage
          doorGapHalfPx={doorGapHalf}
          doorCenterX={SHARED_73_74_DOOR_CENTER_X}
          warningOpacity={warningOpacity}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterA
            idSuffix="s07-73-a"
            angle="3/4"
            facing="right"
            locomotion="idle"
            armAction={sprintPrepProgress > 0.02 ? 'sprint_ready' : 'none'}
            armActionProgress={sprintPrepProgress}
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode="NONE"
            expression="emotionalBrows"
            lightingTheme="moonlightOcean"
            breathPhase={Math.sin(frame * 0.09)}
            x={SHARED_73_74_CHAR_A_X}
            y={740}
            scale={1.3}
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 7.4 (Local 555–714): Dynamic Medium-Wide — A Sprints Through the Closing Gap
 */
const Shot74SprintThroughGap: React.FC = () => {
  const frame = useCurrentFrame(); // 0..159 local
  const { fps } = useVideoConfig();

  const warningOpacity = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.34));

  // Doors close seamlessly from SHARED_73_74_HANDOFF_GAP_HALF (57.5px) down to 27.5px by frame 105, then slam to 0 at 135
  const doorGapHalf =
    frame < 105
      ? interpolate(frame, [0, 105], [SHARED_73_74_HANDOFF_GAP_HALF, 27.5], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [105, 135], [27.5, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });

  // Smoothly match Shot 7.3's 1.06 pushScale at frame 0, then ease back to 1.0 as A sprints
  const camScale = interpolate(frame, [0, 35], [SHARED_73_74_CAMERA_SCALE, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // A sprints seamlessly from SHARED_73_74_CHAR_A_X (540) -> 1150 (0..105), lunges deep inside cabin (105..132)
  const aX =
    frame < 105
      ? interpolate(frame, [0, 105], [SHARED_73_74_CHAR_A_X, 1150], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [105, 132], [1150, 1340], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const aTiltDeg = interpolate(frame, [0, 12], [0, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const aScale = interpolate(frame, [95, 132], [1.3, 1.3 * 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Run ground-contact offset is handled systemically in resolveMVActionPose (mvCharacterUtils.ts)
  const aY = FLOOR_Y - 169.2 * aScale;
  const aInsideOpacity = interpolate(frame, [125, 134], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Slam shake at frame 135
  const slamSpring = spring({
    frame: Math.max(0, frame - 135),
    fps,
    config: { damping: 10, stiffness: 280, mass: 0.6 },
  });
  const slamShakeY = frame >= 135 ? Math.sin(slamSpring * Math.PI) * 4 : 0;

  // Wipe to dark metallic/black over final 15 frames (144..159)
  const wipeOut = interpolate(frame, [144, 159], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#05080F' }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${slamShakeY.toFixed(2)}px) scale(${camScale.toFixed(4)})`,
          transformOrigin: '45% 55%',
        }}
      >
        <StationPlatformBackdrop />

        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <NightTrainCarriage
            doorGapHalfPx={doorGapHalf}
            doorCenterX={SHARED_73_74_DOOR_CENTER_X}
            warningOpacity={warningOpacity}
            interiorContent={
              <g
                opacity={aInsideOpacity}
                transform={`rotate(${aTiltDeg.toFixed(2)} ${aX.toFixed(1)} 940)`}
              >
                <MVCharacterA
                  idSuffix="s07-74-a"
                  angle="3/4"
                  facing="right"
                  locomotion="run"
                  distanceTraveled={Math.abs(aX - SHARED_73_74_CHAR_A_X) / aScale}
                  wearJacket={scene.wardrobe.charAWearJacket}
                  lipSyncMode="NONE"
                  expression="emotionalBrows"
                  lightingTheme={frame >= 115 ? 'goldenSunset' : 'moonlightOcean'}
                  windStrength={frame >= 115 ? 1.2 : 1.6}
                  x={aX}
                  y={aY}
                  scale={aScale}
                />
              </g>
            }
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Dark metallic/black transition wipe into Scene 8 */}
      {wipeOut > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#05080F',
            opacity: wipeOut,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const Scene07Chorus2: React.FC = () => {
  const [shot71, shot72, shot73, shot74] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.85}>
        <Sequence
          from={shot71.localFrom}
          durationInFrames={shot71.durationInFrames}
          name={`Shot ${shot71.id}: ${shot71.framing}`}
        >
          <Shot71TrainArrives />
        </Sequence>

        <Sequence
          from={shot72.localFrom}
          durationInFrames={shot72.durationInFrames}
          name={`Shot ${shot72.id}: ${shot72.framing}`}
        >
          <Shot72BoardingAndGlass />
        </Sequence>

        <Sequence
          from={shot73.localFrom}
          durationInFrames={shot73.durationInFrames}
          name={`Shot ${shot73.id}: ${shot73.framing}`}
        >
          <Shot73WarningAndClosing />
        </Sequence>

        <Sequence
          from={shot74.localFrom}
          durationInFrames={shot74.durationInFrames}
          name={`Shot ${shot74.id}: ${shot74.framing}`}
        >
          <Shot74SprintThroughGap />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
