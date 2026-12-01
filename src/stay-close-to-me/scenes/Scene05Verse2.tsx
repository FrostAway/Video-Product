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
import { DialogueOverlay } from '../components/DialogueOverlay';
import { getSceneById } from '../timeline';

const scene = getSceneById('Scene05-Verse2');
const LINEART = scene.palette.lineart; // #1B263B
const FLOOR_Y = 960;

// Deterministic diagonal rain outside the platform shelter roof
const PLATFORM_RAIN = Array.from({ length: 24 }, (_, i) => {
  const s1 = Math.sin((i + 7) * 16.41) * 43758.5453;
  const s2 = Math.sin((i + 7) * 51.89) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: 1180 + f1 * 820,
    y: f2 * 1080,
    len: 42 + (i % 4) * 16,
    speed: 15 + f2 * 9,
    opacity: 0.22 + f1 * 0.25,
  };
});

/**
 * Shared Empty Train Platform Architecture (matching Scene 4 Shot 4.4a)
 * zIndex 1: Rainy night sky, distant city lights, pouring rain, dark railway tracks
 * zIndex 2: Steel canopy (y: 0..160), pillars, hanging lamps, tiled floor y=960, yellow safety line
 */
const PlatformEnvironment: React.FC<{
  lampPosX?: number[];
  sectionOffsetX?: number;
}> = ({ lampPosX, sectionOffsetX = 0 }) => {
  const frame = useCurrentFrame();
  const resolvedLamps = lampPosX ?? [560 + sectionOffsetX, 1420 + sectionOffsetX];
  const pillarPosX = [240 + sectionOffsetX, 1060 + sectionOffsetX, 1780 + sectionOffsetX];

  return (
    <>
      {/* Layer 1 (zIndex: 1): Far Night Sky, City Bokeh & Diagonal Rain */}
      <AbsoluteFill
        style={{
          zIndex: 1,
          background:
            'linear-gradient(180deg, #07101E 0%, #0F1F35 72%, #080E18 100%)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ overflow: 'visible' }}>
          {/* Distant dark city lights across open night sky */}
          <circle cx={420} cy={430} r={20} fill="#38BDF8" opacity={0.14} />
          <circle cx={880} cy={470} r={24} fill="#F4A261" opacity={0.14} />
          <circle cx={1460} cy={460} r={22} fill="#F4A261" opacity={0.18} />
          <circle cx={1620} cy={420} r={18} fill="#38BDF8" opacity={0.16} />
          <circle cx={1780} cy={490} r={26} fill="#F4A261" opacity={0.14} />

          {/* Steady diagonal rain pouring across open background */}
          {PLATFORM_RAIN.map((r) => {
            const dy = ((r.y + frame * r.speed) % 1140) - 40;
            const dx = r.x - ((frame * r.speed * 0.18) % 240);
            return (
              <line
                key={r.id}
                x1={dx}
                y1={dy}
                x2={dx - 14}
                y2={dy + r.len}
                stroke="#BAE6FD"
                strokeWidth={1.7}
                strokeLinecap="round"
                opacity={r.opacity}
              />
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* Layer 2 (zIndex: 2): Continuous Full-Width Station Canopy, Pillars, Lamps & Floor y=960 */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="s05-lamp-cone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Continuous Overhead Steel Shelter Roof (x: -160..2080, y: 0..160) */}
          <rect
            x={-160}
            y={0}
            width={2240}
            height={160}
            fill="#121E2E"
            stroke={LINEART}
            strokeWidth={5}
          />
          <line x1={-160} y1={160} x2={2080} y2={160} stroke="#1E3A5F" strokeWidth={6} />

          {/* Vertical Structural Pillars */}
          {pillarPosX.map((px, idx) => (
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
          {resolvedLamps.map((lx, idx) => (
            <g key={idx}>
              <polygon
                points={`${lx - 45},200 ${lx + 45},200 ${lx + 240},${FLOOR_Y} ${lx - 240},${FLOOR_Y}`}
                fill="url(#s05-lamp-cone)"
              />
              <line x1={lx} y1={160} x2={lx} y2={195} stroke="#0F172A" strokeWidth={6} />
              <path
                d={`M ${lx - 46} 205 L ${lx + 46} 205 L ${lx + 28} 185 L ${lx - 28} 185 Z`}
                fill="#1E293B"
              />
              <ellipse cx={lx} cy={206} rx={34} ry={8} fill="#FEF3C7" />
            </g>
          ))}

          {/* Continuous Dark Tiled Platform Floor (x: -160..2080, y: 960..1080) */}
          <rect x={-160} y={FLOOR_Y} width={2240} height={1080 - FLOOR_Y} fill="#0F172A" />
          <line x1={-160} y1={FLOOR_Y} x2={2080} y2={FLOOR_Y} stroke="#1E3A5F" strokeWidth={5} />

          {/* Continuous Crisp Horizontal Yellow Safety Line (#EAB308) */}
          <rect x={-160} y={948} width={2240} height={12} fill="#EAB308" opacity={0.85} />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/**
 * Shot 5.1 (Local 0–160): Medium-Wide Grounded Shot — A Arrives & Catches His Breath
 */
const Shot51AArrivesPlatform: React.FC = () => {
  const frame = useCurrentFrame(); // 0..160 local

  // 0..55: A enters running from left (200 -> 660) and decelerates smoothly to a stop
  const aX = interpolate(frame, [0, 55], [200, 660], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const runBlend = interpolate(frame, [41, 48], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // 55..115: Catching breath / hand-on-chest panting that gradually slows down
  const breathActionProgress =
    frame < 50
      ? 0
      : frame < 115
        ? interpolate(frame, [50, 65], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : interpolate(frame, [115, 136], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

  // Faster panting breath (55..115) settling into calm breath (115..160)
  const pantFreq = frame < 115 ? 0.36 : 0.12;
  const pantAmp = frame < 115 ? 1.5 : 0.85;
  const breath = Math.sin(frame * pantFreq) * pantAmp;

  // Camera drifts gently rightward
  const camX = interpolate(frame, [0, 160], [0, -25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${camX.toFixed(2)}px)`,
      }}
    >
      <PlatformEnvironment />

      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterA
            idSuffix="s05-51-a"
            angle="3/4"
            facing="right"
            locomotion={frame < 48 ? 'run' : 'idle'}
            locomotionBlend={runBlend}
            distanceTraveled={Math.abs(aX - 200) / 1.3}
            armAction={breathActionProgress > 0.02 ? 'catching_breath_relaxed' : 'none'}
            armActionProgress={breathActionProgress}
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode="NONE"
            expression={
              frame < 115 ? 'panting' : frame < 135 ? 'emotionalBrows' : 'melancholic'
            }
            lightingTheme="rainyNight"
            breathPhase={breath}
            windStrength={0.6}
            x={aX}
            y={740}
            scale={1.3}
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 5.2 (Local 160–315): Medium-Wide Grounded Shot — B Waiting Alone by the Tracks
 */
const Shot52BWaitingAlone: React.FC = () => {
  const frame = useCurrentFrame(); // 0..155 local
  const driftScale = interpolate(frame, [0, 155], [1.0, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${driftScale.toFixed(4)})`,
        transformOrigin: '62% 52%',
      }}
    >
      <PlatformEnvironment sectionOffsetX={-320} lampPosX={[240, 1100, 1820]} />

      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterB
            idSuffix="s05-52-b"
            angle="3/4"
            facing="right"
            locomotion="idle"
            armAction="arms_crossed"
            wearBeanie={scene.wardrobe.charBWearBeanie}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.06)}
            windStrength={0.5}
            x={1180}
            y={752}
            scale={1.26}
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Shot 5.3 (Local 315–510): Medium-Wide Grounded Two-Shot — A Approaches & Speaks
 */
const Shot53TwoShotApproach: React.FC = () => {
  const frame = useCurrentFrame(); // 0..195 local

  // 0..80: A slowWalks cautiously from 440 -> 860, stopping ~460px from B
  const aX = interpolate(frame, [0, 80], [440, 860], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const walkBlend = interpolate(frame, [66, 73], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 80..195: Hesitant open-palm reach gesture (lifts 80..115, holds briefly, lowers 145..185)
  const hesitantProgress =
    frame < 80
      ? 0
      : frame < 135
        ? interpolate(frame, [80, 112], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          })
        : interpolate(frame, [140, 182], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.cubic),
          });

  return (
    <AbsoluteFill>
      <PlatformEnvironment />

      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          {/* Character A approaching slowly on the left third */}
          <MVCharacterA
            idSuffix="s05-53-a"
            angle="3/4"
            facing="right"
            locomotion={frame < 73 ? 'slow_walk' : 'idle'}
            locomotionBlend={walkBlend}
            distanceTraveled={Math.abs(aX - 440) / 1.3}
            armAction={hesitantProgress > 0.02 ? 'hesitant_reach' : 'none'}
            armActionProgress={hesitantProgress}
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode={frame >= 88 && frame < 140 ? 'DIALOGUE' : 'NONE'}
            expression="melancholic"
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.065)}
            windStrength={0.45}
            x={aX}
            y={740}
            scale={1.3}
          />

          {/* Character B standing guarded on the right third */}
          <MVCharacterB
            idSuffix="s05-53-b"
            angle="3/4"
            facing="right"
            locomotion="idle"
            armAction="arms_crossed"
            wearBeanie={scene.wardrobe.charBWearBeanie}
            hoodieColor={scene.wardrobe.charBHoodieColor}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.06 + 0.8)}
            windStrength={0.45}
            x={1320}
            y={752}
            scale={1.26}
          />
        </svg>
      </AbsoluteFill>

      {/* Dialogue #2a in Upper Safe Zone */}
      <DialogueOverlay
        speaker="A"
        text="Why didn't you say anything?"
        startFrame={85}
        durationInFrames={100}
        position="top-left"
      />
    </AbsoluteFill>
  );
};

/**
 * Shot 5.4 (Local 510–678): Medium Shot (Thigh-Up) — B's Guarded Reply
 */
const Shot54BGuardedReply: React.FC = () => {
  const frame = useCurrentFrame(); // 0..168 local

  // 0..45: Subtle shoulder tension (-4px then settle)
  const tenseY = interpolate(frame, [0, 14, 42], [0, -4, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // 45..95: Brief glance back left toward A (emotionalBrows), then turns back right to rain (95..168)
  const bFacing: 'left' | 'right' = frame >= 45 && frame < 95 ? 'left' : 'right';
  const expression =
    frame >= 45 && frame < 95 ? 'emotionalBrows' : 'melancholic';

  return (
    <AbsoluteFill>
      {/* Framed Medium Shot (thigh-up) with rain & tracks filling left side */}
      <AbsoluteFill
        style={{
          transform: 'translate3d(-180px, 90px, 0) scale(1.42)',
          transformOrigin: '60% 50%',
        }}
      >
        <PlatformEnvironment lampPosX={[640, 1180]} />
      </AbsoluteFill>

      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <g transform={`translate(0, ${tenseY.toFixed(2)})`}>
            <MVCharacterB
              idSuffix="s05-54-b"
              angle="3/4"
              facing={bFacing}
              locomotion="idle"
              armAction="arms_crossed"
              wearBeanie={scene.wardrobe.charBWearBeanie}
              hoodieColor={scene.wardrobe.charBHoodieColor}
              lipSyncMode={frame >= 53 && frame < 87 ? 'DIALOGUE' : 'NONE'}
              expression={expression}
              lightingTheme="rainyNight"
              breathPhase={Math.sin(frame * 0.065)}
              windStrength={0.5}
              x={1120}
              y={795}
              scale={1.95}
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Dialogue #2b in Upper Safe Zone */}
      <DialogueOverlay
        speaker="B"
        text="You never asked."
        startFrame={50}
        durationInFrames={105}
        position="top-right"
      />
    </AbsoluteFill>
  );
};

export const Scene05Verse2: React.FC = () => {
  const [shot51, shot52, shot53, shot54] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.75}>
        <Sequence
          from={shot51.localFrom}
          durationInFrames={shot51.durationInFrames}
          name={`Shot ${shot51.id}: ${shot51.framing}`}
        >
          <Shot51AArrivesPlatform />
        </Sequence>

        <Sequence
          from={shot52.localFrom}
          durationInFrames={shot52.durationInFrames}
          name={`Shot ${shot52.id}: ${shot52.framing}`}
        >
          <Shot52BWaitingAlone />
        </Sequence>

        <Sequence
          from={shot53.localFrom}
          durationInFrames={shot53.durationInFrames}
          name={`Shot ${shot53.id}: ${shot53.framing}`}
        >
          <Shot53TwoShotApproach />
        </Sequence>

        <Sequence
          from={shot54.localFrom}
          durationInFrames={shot54.durationInFrames}
          name={`Shot ${shot54.id}: ${shot54.framing}`}
        >
          <Shot54BGuardedReply />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
