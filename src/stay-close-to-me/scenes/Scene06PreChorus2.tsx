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

const scene = getSceneById('Scene06-PreChorus2');
const LINEART = scene.palette.lineart; // #1B263B
const FLOOR_Y = 960;

// Quieter, sparser fine drizzle outside the platform shelter
const FINE_DRIZZLE = Array.from({ length: 14 }, (_, i) => {
  const s1 = Math.sin((i + 11) * 18.23) * 43758.5453;
  const s2 = Math.sin((i + 11) * 47.61) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: 1180 + f1 * 800,
    y: f2 * 1080,
    len: 26 + (i % 3) * 10,
    speed: 8 + f2 * 5,
    opacity: 0.14 + f1 * 0.14,
  };
});

/**
 * Shared Station Platform Architecture (matching Scene 5, with sparser drizzle)
 */
const PlatformEnvironment: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <>
      {/* Layer 1 (zIndex: 1): Far Night Sky, Fine Drizzle & Dark Railway Tracks */}
      <AbsoluteFill
        style={{
          zIndex: 1,
          background:
            'linear-gradient(180deg, #07101E 0%, #0F1F35 72%, #080E18 100%)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ overflow: 'visible' }}>
          <circle cx={420} cy={430} r={20} fill="#38BDF8" opacity={0.12} />
          <circle cx={880} cy={470} r={24} fill="#F4A261" opacity={0.12} />
          <circle cx={1460} cy={460} r={22} fill="#F4A261" opacity={0.14} />
          <circle cx={1640} cy={430} r={18} fill="#38BDF8" opacity={0.12} />

          {/* Sparser fine drizzle */}
          {FINE_DRIZZLE.map((r) => {
            const dy = ((r.y + frame * r.speed) % 1140) - 40;
            const dx = r.x - ((frame * r.speed * 0.14) % 180);
            return (
              <line
                key={r.id}
                x1={dx}
                y1={dy}
                x2={dx - 9}
                y2={dy + r.len}
                stroke="#BAE6FD"
                strokeWidth={1.3}
                strokeLinecap="round"
                opacity={r.opacity}
              />
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* Layer 2 (zIndex: 2): Station Canopy, Pillars, Hanging Lamps & Tiled Floor y=960 */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="s06-lamp-cone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.2" />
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

          {/* Structural Pillars */}
          <rect x={240} y={160} width={56} height={FLOOR_Y - 160} fill="#162336" stroke={LINEART} strokeWidth={4} />
          <rect x={1060} y={160} width={56} height={FLOOR_Y - 160} fill="#162336" stroke={LINEART} strokeWidth={4} />
          <rect x={1780} y={160} width={56} height={FLOOR_Y - 160} fill="#162336" stroke={LINEART} strokeWidth={4} />

          {/* Hanging Station Lamps */}
          {[560, 1420].map((lx, idx) => (
            <g key={idx}>
              <polygon
                points={`${lx - 45},200 ${lx + 45},200 ${lx + 240},${FLOOR_Y} ${lx - 240},${FLOOR_Y}`}
                fill="url(#s06-lamp-cone)"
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

          {/* Continuous Crisp Yellow Safety Line (#EAB308) */}
          <rect x={-160} y={948} width={2240} height={12} fill="#EAB308" opacity={0.85} />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/**
 * Shot 6.1 (Local 0–215): Medium-Wide Grounded Two-Shot — Stepping Closer Into Heavy Silence
 */
const Shot61SteppingCloser: React.FC = () => {
  const frame = useCurrentFrame(); // 0..215 local

  // 0..80: A takes two slow, hesitant steps closer (760 -> 930)
  const aX = interpolate(frame, [0, 80], [760, 930], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const walkBlend = interpolate(frame, [66, 73], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 160..215: Subtle inward drift (1.0 -> 1.04)
  const driftScale = interpolate(frame, [160, 215], [1.0, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${driftScale.toFixed(4)})`,
        transformOrigin: '55% 55%',
      }}
    >
      <PlatformEnvironment />

      {/* Character B (zIndex: 3, grounded at y=960) */}
      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterB
            idSuffix="s06-61-b"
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
            windStrength={0.35}
            x={1260}
            y={752}
            scale={1.26}
          />
        </svg>
      </AbsoluteFill>

      {/* Character A (zIndex: 4, grounded at y=960) */}
      <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          <MVCharacterA
            idSuffix="s06-61-a"
            angle="3/4"
            facing="right"
            locomotion={frame < 73 ? 'slow_walk' : 'idle'}
            locomotionBlend={walkBlend}
            distanceTraveled={Math.abs(aX - 760) / 1.3}
            armAction="none"
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode="NONE"
            expression="melancholic"
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.065)}
            windStrength={0.35}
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
 * Shot 6.2 (Local 215–447): Medium Two-Shot (Thigh-Up) — Train Headlight Sweep & A's Quiet Plea
 */
const Shot62HeadlightSweep: React.FC = () => {
  const frame = useCurrentFrame(); // 0..232 local

  // 0..75: B's slow, subtle sigh (shoulders rise -2px then drop +2px)
  const bSighY = interpolate(frame, [10, 38, 75], [0, -2, 2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // 75..232: Approaching train headlight beam sweeping across platform & characters
  const headlightOpacity = interpolate(frame, [75, 232], [0, 0.58], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const beamSweepX = interpolate(frame, [75, 232], [-420, 460], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  // 147..232: Distant rail vibration (0 -> 1.5px)
  const railVibAmp = interpolate(frame, [147, 232], [0, 1.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const railVibY = Math.sin(frame * 0.95) * railVibAmp;

  // 90..145: B subtly shifts posture/head toward tracks (+2.5deg) bracing to board
  const bBraceTilt = interpolate(frame, [90, 145], [0, 2.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // 100..210: A's urgency (emotionalBrows) + restrained open-hand plea gesture
  const aExpression = frame >= 100 ? 'emotionalBrows' : 'melancholic';
  const pleaProgress = interpolate(frame, [100, 138], [0, 0.88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${railVibY.toFixed(2)}px)`,
      }}
    >
      {/* Background Platform Environment (Medium Thigh-Up framing) */}
      <AbsoluteFill
        style={{
          transform: 'translate3d(0, 85px, 0) scale(1.38)',
          transformOrigin: '50% 50%',
        }}
      >
        <PlatformEnvironment />
      </AbsoluteFill>

      {/* Medium Two-Shot Characters (Thigh-Up) */}
      <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ overflow: 'visible' }}
        >
          {/* Character A (Left-Center x=700) */}
          <MVCharacterA
            idSuffix="s06-62-a"
            angle="3/4"
            facing="right"
            locomotion="idle"
            armAction={pleaProgress > 0.02 ? 'hesitant_reach' : 'none'}
            armActionProgress={pleaProgress}
            wearJacket={scene.wardrobe.charAWearJacket}
            lipSyncMode={frame >= 108 && frame < 153 ? 'DIALOGUE' : 'NONE'}
            expression={aExpression}
            lightingTheme="rainyNight"
            breathPhase={Math.sin(frame * 0.075)}
            windStrength={0.45 + headlightOpacity * 1.4}
            x={700}
            y={795}
            scale={1.95}
          />

          {/* Character B (Right-Center x=1220) */}
          <g
            transform={`translate(0, ${bSighY.toFixed(2)}) rotate(${bBraceTilt.toFixed(2)} 1220 520)`}
          >
            <MVCharacterB
              idSuffix="s06-62-b"
              angle="3/4"
              facing="right"
              locomotion="idle"
              armAction="arms_crossed"
              wearBeanie={scene.wardrobe.charBWearBeanie}
              hoodieColor={scene.wardrobe.charBHoodieColor}
              lipSyncMode="NONE"
              expression="melancholic"
              lightingTheme="rainyNight"
              breathPhase={Math.sin(frame * 0.065 + 0.8)}
              windStrength={0.45 + headlightOpacity * 1.4}
              x={1220}
              y={805}
              scale={1.9}
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Approaching Train Headlight Beam & Soft Lens Flare (zIndex: 5) */}
      {headlightOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            zIndex: 5,
            opacity: headlightOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        >
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s06-62-beam" x1="0%" y1="30%" x2="100%" y2="70%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="s06-62-flare" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#FEF08A" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Diagonal volumetric headlight cone */}
            <polygon
              points={`${beamSweepX},280 ${beamSweepX + 1650},0 ${beamSweepX + 1980},1080 ${beamSweepX - 180},720`}
              fill="url(#s06-62-beam)"
            />
            {/* Horizontal headlight lens flare */}
            <ellipse
              cx={Math.max(120, beamSweepX + 260)}
              cy={420}
              rx={460}
              ry={44}
              fill="url(#s06-62-flare)"
            />
          </svg>
        </AbsoluteFill>
      )}

      {/* Dialogue #3 in Upper Safe Zone */}
      <DialogueOverlay
        speaker="A"
        text="Don't get on that train."
        startFrame={105}
        durationInFrames={115}
        position="top-left"
      />
    </AbsoluteFill>
  );
};

export const Scene06PreChorus2: React.FC = () => {
  const [shot61, shot62] = scene.shots;

  return (
    <AbsoluteFill style={{ backgroundColor: scene.palette.bg }}>
      <CinematicCamera intensity={0.75}>
        <Sequence
          from={shot61.localFrom}
          durationInFrames={shot61.durationInFrames}
          name={`Shot ${shot61.id}: ${shot61.framing}`}
        >
          <Shot61SteppingCloser />
        </Sequence>

        <Sequence
          from={shot62.localFrom}
          durationInFrames={shot62.durationInFrames}
          name={`Shot ${shot62.id}: ${shot62.framing}`}
        >
          <Shot62HeadlightSweep />
        </Sequence>
      </CinematicCamera>
    </AbsoluteFill>
  );
};
