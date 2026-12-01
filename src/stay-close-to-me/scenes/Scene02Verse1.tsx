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
import { ApartmentDoorLeaf } from '../components/ApartmentDoorLeaf';
import { CinematicCamera } from '../components/CinematicCamera';
import { DialogueOverlay } from '../components/DialogueOverlay';
import { getSceneById } from '../timeline';

const scene = getSceneById('Scene02-Verse1');
const LINEART = scene.palette.lineart; // #1B263B
const FLOOR_Y = 960;

// Window opening bounds for Shot 2.3 (matching Scene01Intro)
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
  { id: 7, cx: 215, cy: 615, r: 26, color: '#E09F3E', phase: 0.9 },
  { id: 8, cx: 515, cy: 640, r: 28, color: '#E09F3E', phase: 2.3 },
];

const OUTSIDE_RAIN = Array.from({ length: 16 }, (_, i) => {
  const s1 = Math.sin((i + 2) * 17.31) * 43758.5453;
  const s2 = Math.sin((i + 2) * 49.73) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: f1,
    y: f2,
    len: 36 + (i % 3) * 18,
    speed: 9 + f2 * 6,
  };
});

/**
 * Shot 2.1 (Local 0–250): Medium Shot (Knee-Up) — Quiet Emotional Hesitation at Entryway
 */
const Shot21PutOnBeanie: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..110: Stands quietly beside console looking down slightly (+2.5deg)
  // 110..185: Lifts gaze slightly, lingers looking back left toward A (emotionalBrows)
  // 185..250: Drops gaze and steps subtly toward the wooden door on the right
  const headTiltDeg =
    frame < 110
      ? interpolate(frame, [0, 50], [0, 2.5], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : frame < 185
        ? interpolate(frame, [110, 145], [2.5, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.cubic),
          })
        : interpolate(frame, [185, 225], [0, 2.0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.cubic),
          });

  const bFacing: 'left' | 'right' = frame >= 195 ? 'right' : 'left';
  const bX = interpolate(frame, [185, 250], [920, 1005], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const expression =
    frame >= 110 && frame < 185 ? 'emotionalBrows' : 'melancholic';
  const bPose = frame >= 110 && frame < 185 ? 'hands_clasped' : 'idle';
  const bLocomotion = frame >= 185 && frame < 245 ? 'walk' : 'idle';
  const bLocomotionBlend = interpolate(frame, [238, 245], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(155deg, #152030 0%, #0F1A28 60%, #0C1420 100%)',
      }}
    >
      {/* Entryway Door (Right) & Waist-Height Console Table (Left-Midground) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Right Wooden Door */}
        <rect
          x={1320}
          y={80}
          width={460}
          height={1000}
          fill="#2A1F1B"
          stroke="#181415"
          strokeWidth={8}
        />
        <rect
          x={1375}
          y={145}
          width={350}
          height={360}
          rx={6}
          fill="#231916"
          stroke="#181415"
          strokeWidth={4}
        />
        <rect
          x={1375}
          y={565}
          width={350}
          height={420}
          rx={6}
          fill="#231916"
          stroke="#181415"
          strokeWidth={4}
        />
        {/* Brass Doorknob & Lever matching Shot 2.2 */}
        <g>
          <circle
            cx={1366}
            cy={620}
            r={14}
            fill="#D4A359"
            stroke="#181415"
            strokeWidth={3.5}
          />
          <rect
            x={1363}
            y={614}
            width={40}
            height={12}
            rx={6}
            fill="#D4A359"
            stroke="#181415"
            strokeWidth={3}
          />
        </g>

        {/* Waist-Height Wooden Console Table on Left-Midground (y: 690..1080) */}
        <rect
          x={290}
          y={690}
          width={400}
          height={26}
          rx={4}
          fill="#4A3224"
          stroke={LINEART}
          strokeWidth={4.5}
        />
        <rect
          x={312}
          y={716}
          width={356}
          height={364}
          fill="#332219"
          stroke={LINEART}
          strokeWidth={4.5}
        />
        <line x1={312} y1={825} x2={668} y2={825} stroke={LINEART} strokeWidth={4} />
        <circle cx={490} cy={770} r={7} fill="#D4A359" />
      </svg>

      {/* Character B — Knee-Up / Thigh-Up Medium Shot (wearBeanie={true} from frame 0) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ overflow: 'visible' }}
      >
        <g transform={`rotate(${headTiltDeg.toFixed(2)} ${bX} 520)`}>
          <MVCharacterB
            idSuffix="s02-21-b"
            angle="3/4"
            facing={bFacing}
            pose={bPose}
            locomotion={bLocomotion}
            locomotionBlend={bLocomotionBlend}
            distanceTraveled={Math.abs(bX - 920) / 2.05}
            wearBeanie={true}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode={frame >= 118 && frame < 175 ? 'DIALOGUE' : 'NONE'}
            expression={expression}
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.065)}
            x={bX}
            y={760}
            scale={2.05}
          />
        </g>
      </svg>

      {/* Narrative Dialogue #1 */}
      <DialogueOverlay
        speaker="B"
        text="It's easier if I leave first."
        startFrame={115}
        durationInFrames={115}
        position="top-right"
      />
    </AbsoluteFill>
  );
};

/**
 * Shot 2.2 (Local 250–440): Medium-Wide Grounded Shot — Opening Door & Leaving Into Rain
 */
const Shot22LeaveThroughDoor: React.FC = () => {
  const frame = useCurrentFrame(); // 0..190 local
  const { fps } = useVideoConfig();

  // Door bounds: x: 860..1240, y: 200..960 (right hinge at x=1240)
  const DOOR_X = 860;
  const DOOR_Y = 200;
  const DOOR_W = 380;
  const DOOR_H = 760;
  const HINGE_X = DOOR_X + DOOR_W;

  // 0..55: doorknob rotates 0->28deg, door swings INWARD toward camera (0deg -> 78deg) with ease-in-out
  const handleRot = interpolate(frame, [0, 24], [0, 28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const doorAngleDeg =
    frame < 140
      ? interpolate(frame, [18, 55], [0, 78], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(frame, [140, 182], [78, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.quad),
        });

  const doorScaleX = Math.cos((doorAngleDeg * Math.PI) / 180);
  const openAmount = interpolate(doorAngleDeg, [0, 78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Latch thud camera bump at frame 182
  const thudSpring = spring({
    frame: Math.max(0, frame - 182),
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.6 },
  });
  const thudY =
    frame >= 182 ? Math.sin(thudSpring * Math.PI) * 3.5 : 0;

  // 55..140: B walks smoothly from left of doorway (740) across threshold past HINGE_X (1340)
  const walkT = interpolate(frame, [55, 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bX = interpolate(walkT, [0, 1], [740, 1340]);
  const bScale = interpolate(frame, [75, 140], [1.26, 1.26 * 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Ground shoes cleanly at FLOOR_Y = 960 (shoe sole = y + 165.3 * bScale = 960)
  const bY = FLOOR_Y - 165.3 * bScale;
  const bLocomotion = frame >= 55 && frame < 134 ? 'walk' : 'idle';
  const bLocomotionBlend = interpolate(frame, [127, 134], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bArmAction = frame < 55 ? 'reach_door' : 'none';
  const bOpacity = interpolate(frame, [125, 142], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${thudY.toFixed(2)}px)`,
      }}
    >
      {/* Layer 1 (zIndex: 1): Exterior Rainy Corridor strictly inside doorway opening */}
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s02-22-ext-rain" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0E2238" />
              <stop offset="100%" stopColor="#1E3A5F" />
            </linearGradient>
            <clipPath id="s02-22-doorway-clip">
              <rect x={DOOR_X} y={DOOR_Y} width={DOOR_W} height={DOOR_H} />
            </clipPath>
          </defs>
          <g clipPath="url(#s02-22-doorway-clip)">
            <rect
              x={DOOR_X}
              y={DOOR_Y}
              width={DOOR_W}
              height={DOOR_H}
              fill="url(#s02-22-ext-rain)"
            />
            {OUTSIDE_RAIN.map((r) => {
              const rx = DOOR_X + r.x * DOOR_W;
              const ry =
                DOOR_Y + ((r.y * DOOR_H + frame * r.speed) % (DOOR_H + 60)) - 30;
              return (
                <line
                  key={r.id}
                  x1={rx}
                  y1={ry}
                  x2={rx - 10}
                  y2={ry + r.len}
                  stroke="#93C5FD"
                  strokeWidth={1.8}
                  opacity={0.42 * openAmount}
                />
              );
            })}
          </g>
        </svg>
      </AbsoluteFill>

      {/* Layer 2 (zIndex: 2): Left Interior Wall, Header, Floor & Left Doorframe (behind character) */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s02-22-wall" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#152030" />
              <stop offset="100%" stopColor="#0C1420" />
            </linearGradient>
          </defs>
          {/* Left wall (0..DOOR_X) & Top header (DOOR_X..HINGE_X, 0..DOOR_Y) */}
          <rect x={0} y={0} width={DOOR_X} height={FLOOR_Y} fill="url(#s02-22-wall)" />
          <rect x={DOOR_X} y={0} width={DOOR_W} height={DOOR_Y} fill="url(#s02-22-wall)" />
          {/* Floor */}
          <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#0A101A" />
          <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />
          {/* Trapezoid shaft of cool exterior light spilling onto apartment floor */}
          {openAmount > 0.02 && (
            <polygon
              points={`${DOOR_X},${FLOOR_Y} ${HINGE_X - DOOR_W * doorScaleX},${FLOOR_Y} ${HINGE_X + 120},1080 ${DOOR_X - 340},1080`}
              fill="#60A5FA"
              opacity={0.2 * openAmount}
            />
          )}
          {/* Left Doorframe Jamb & Top Lintel */}
          <path
            d={`M ${DOOR_X - 6} ${FLOOR_Y} V ${DOOR_Y - 6} H ${HINGE_X + 6}`}
            fill="none"
            stroke="#181415"
            strokeWidth={12}
          />
          {/* Closed / barely-unlatched door (< 12deg) sits behind B so her reaching hand stays 100% visible */}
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

      {/* Layer 3 (zIndex: 3): Character B Continuous (NO clipping, NO z-index flip) */}
      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none', opacity: bOpacity }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterB
            idSuffix="s02-22-b"
            angle="3/4"
            facing="right"
            locomotion={bLocomotion}
            locomotionBlend={bLocomotionBlend}
            distanceTraveled={Math.abs(bX - 740) / bScale}
            armAction={bArmAction}
            wearBeanie={true}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="rainyNight"
            x={bX}
            y={bY}
            scale={bScale}
          />
        </svg>
      </AbsoluteFill>

      {/* Layer 4 (zIndex: 4): Right Interior Wall, Right Jamb & Swinging Wooden Door (in front of character) */}
      <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s02-22-wall-r" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#121C2B" />
              <stop offset="100%" stopColor="#0C1420" />
            </linearGradient>
          </defs>
          {/* Right interior wall (HINGE_X..1920, 0..FLOOR_Y) */}
          <rect x={HINGE_X} y={0} width={1920 - HINGE_X} height={FLOOR_Y} fill="url(#s02-22-wall-r)" />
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
  );
};

/**
 * Shot 2.3 (Local 440–708): Medium-Wide Environmental Shot — A Left Alone in Empty Apartment
 */
const Shot23AAloneGrounded: React.FC = () => {
  const frame = useCurrentFrame(); // 0..268 local

  // 0..45: Subtle flinch from off-screen door slam
  const flinchY = interpolate(frame, [0, 12, 45], [0, -5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const expression = frame < 20 ? 'melancholic' : 'emotionalBrows';

  // 45..268: Slow heavy drift emphasizing isolation
  const driftScale = interpolate(frame, [45, 268], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const driftX = interpolate(frame, [45, 268], [0, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${driftX.toFixed(2)}px, 0, 0) scale(${driftScale.toFixed(4)})`,
        transformOrigin: '45% 55%',
      }}
    >
      {/* Layer 1 (zIndex: 1): Rainy Night Window strictly BEHIND A */}
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <clipPath id="s02-23-win-clip">
              <rect x={WIN_X} y={WIN_Y} width={WIN_W} height={WIN_H} />
            </clipPath>
            <linearGradient id="s02-23-sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#060E1A" />
              <stop offset="100%" stopColor="#0F1F35" />
            </linearGradient>
            <filter id="s02-23-bokeh" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>

          <g clipPath="url(#s02-23-win-clip)">
            <rect x={WIN_X} y={WIN_Y} width={WIN_W} height={WIN_H} fill="url(#s02-23-sky)" />
            <rect x={95} y={430} width={100} height={330} fill="#081322" />
            <rect x={202} y={345} width={125} height={415} fill="#0A1728" />
            <rect x={438} y={315} width={135} height={445} fill="#0B192C" />
            <g filter="url(#s02-23-bokeh)">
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
                  opacity={0.32}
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

      {/* Layer 2 (zIndex: 2): Apartment Interior + Empty Chair w/ A's Navy Jacket */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="s02-23-wall" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#152030" />
              <stop offset="100%" stopColor="#0C1420" />
            </linearGradient>
          </defs>

          <path
            d={`M 0 0 H 1920 V ${FLOOR_Y} H 0 Z M ${WIN_X} ${WIN_Y} H ${WIN_X + WIN_W} V ${WIN_Y + WIN_H} H ${WIN_X} Z`}
            fill="url(#s02-23-wall)"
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
            stroke={LINEART}
            strokeWidth={3.5}
          />

          {/* Floor line y=960 */}
          <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#0A101A" />
          <line x1={0} y1={FLOOR_Y} x2={1920} y2={FLOOR_Y} stroke="#1E293B" strokeWidth={5} />

          {/* Right-Midground (x=1180): Wooden Chair on y=960 with A's Navy Jacket Draped */}
          <g>
            {/* Chair legs resting firmly on FLOOR_Y = 960 */}
            <rect x={1110} y={620} width={22} height={340} rx={4} fill="#3B281E" stroke={LINEART} strokeWidth={3.5} />
            <rect x={1248} y={620} width={22} height={340} rx={4} fill="#3B281E" stroke={LINEART} strokeWidth={3.5} />
            {/* Chair seat */}
            <rect x={1095} y={780} width={190} height={24} rx={5} fill="#4A3224" stroke={LINEART} strokeWidth={3.5} />
            {/* Chair top rail */}
            <rect x={1104} y={615} width={172} height={42} rx={6} fill="#4A3224" stroke={LINEART} strokeWidth={3.5} />

            {/* Character A's Deep Navy Jacket (#1B263B) draped over backrest */}
            <path
              d="M 1118 616 C 1158 596, 1222 596, 1262 616 L 1286 765 C 1290 795, 1264 815, 1244 815 L 1230 725 L 1218 855 C 1190 868, 1152 868, 1126 852 L 1114 725 L 1096 805 C 1076 805, 1064 785, 1070 755 Z"
              fill="#1B263B"
              stroke={LINEART}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <path
              d="M 1170 612 L 1180 685 L 1168 702 L 1182 848 M 1210 612 L 1200 685 L 1212 702 L 1198 848"
              fill="none"
              stroke="#0F172A"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Layer 4 (zIndex: 4): Character A grounded on y=960 beside rainy window */}
      <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <g transform={`translate(0, ${flinchY.toFixed(2)})`}>
            <MVCharacterA
              idSuffix="s02-23-a"
              angle="3/4"
              facing="left"
              wearJacket={scene.wardrobe.charAWearJacket}
              lipSyncMode="NONE"
              expression={expression}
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
  );
};

export const Scene02Verse1: React.FC = () => {
  const [shot21, shot22, shot23] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.75}>
        <Sequence
          from={shot21.localFrom}
          durationInFrames={shot21.durationInFrames}
          name={`Shot ${shot21.id}: ${shot21.framing}`}
        >
          <Shot21PutOnBeanie />
        </Sequence>

        <Sequence
          from={shot22.localFrom}
          durationInFrames={shot22.durationInFrames}
          name={`Shot ${shot22.id}: ${shot22.framing}`}
        >
          <Shot22LeaveThroughDoor />
        </Sequence>

        <Sequence
          from={shot23.localFrom}
          durationInFrames={shot23.durationInFrames}
          name={`Shot ${shot23.id}: ${shot23.framing}`}
        >
          <Shot23AAloneGrounded />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
