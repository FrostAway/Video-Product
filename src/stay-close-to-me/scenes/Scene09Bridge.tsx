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

const GOLD_LINE = '#FEF08A';
const GOLD_MOTE = '#FDE047';

const DUST_MOTES = Array.from({ length: 20 }, (_, i) => {
  const s1 = Math.sin((i + 7) * 19.31) * 43758.5453;
  const s2 = Math.sin((i + 7) * 43.17) * 43758.5453;
  const s3 = Math.sin((i + 7) * 71.89) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  const f3 = s3 - Math.floor(s3);
  return {
    id: i,
    x: 160 + f1 * 1600,
    y: 120 + f2 * 760,
    r: 2 + f3 * 2,
    opacity: 0.15 + f2 * 0.3,
    speedY: 0.35 + f3 * 0.45,
    phase: f1 * Math.PI * 2,
  };
});

/**
 * Shared Dark Tunnel Carriage Lineart Architecture (#000000 + subtle #FEF08A outlines)
 */
const TunnelCarriageBackdrop: React.FC<{
  windowCenter?: boolean;
}> = ({ windowCenter = false }) => {
  return (
    <>
      {/* Layer 1 (zIndex: 1): Pitch-black tunnel + faint warm emergency cabin glow */}
      <AbsoluteFill style={{ zIndex: 1, backgroundColor: '#000000' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 48%, rgba(254, 240, 138, 0.06) 0%, rgba(0, 0, 0, 0) 62%)',
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>

      {/* Layer 2 (zIndex: 2): Minimalist Glowing Carriage Architecture */}
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {windowCenter ? (
            <>
              <rect
                x={360}
                y={135}
                width={1200}
                height={470}
                rx={18}
                fill="none"
                stroke={GOLD_LINE}
                strokeOpacity={0.28}
                strokeWidth={2}
              />
              <line
                x1={960}
                y1={135}
                x2={960}
                y2={605}
                stroke={GOLD_LINE}
                strokeOpacity={0.22}
                strokeWidth={2}
              />
              <line
                x1={160}
                y1={640}
                x2={1760}
                y2={640}
                stroke={GOLD_LINE}
                strokeOpacity={0.24}
                strokeWidth={2}
              />
            </>
          ) : (
            <>
              <rect
                x={280}
                y={165}
                width={540}
                height={370}
                rx={16}
                fill="none"
                stroke={GOLD_LINE}
                strokeOpacity={0.26}
                strokeWidth={2}
              />
              <rect
                x={920}
                y={165}
                width={660}
                height={370}
                rx={16}
                fill="none"
                stroke={GOLD_LINE}
                strokeOpacity={0.26}
                strokeWidth={2}
              />
              <line
                x1={865}
                y1={65}
                x2={865}
                y2={960}
                stroke={GOLD_LINE}
                strokeOpacity={0.28}
                strokeWidth={2}
              />
              <line
                x1={120}
                y1={645}
                x2={1800}
                y2={645}
                stroke={GOLD_LINE}
                strokeOpacity={0.22}
                strokeWidth={2}
              />
              <line
                x1={0}
                y1={960}
                x2={1920}
                y2={960}
                stroke={GOLD_LINE}
                strokeOpacity={0.2}
                strokeWidth={2}
              />
            </>
          )}
        </svg>
      </AbsoluteFill>
    </>
  );
};

/**
 * Ambient Drifting Golden Dust Motes (zIndex: 5)
 */
const GoldenDustMotes: React.FC<{ brightnessMultiplier?: number }> = ({
  brightnessMultiplier = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ zIndex: 5, pointerEvents: 'none' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {DUST_MOTES.map((m) => {
          const mx = m.x + Math.sin(frame * 0.03 + m.phase) * 26;
          const my =
            ((m.y - frame * m.speedY) % 860 + 860) % 860 + 80;
          const pulse = 0.75 + 0.25 * Math.sin(frame * 0.06 + m.phase);
          return (
            <circle
              key={m.id}
              cx={mx}
              cy={my}
              r={m.r}
              fill={GOLD_MOTE}
              opacity={Math.min(0.85, m.opacity * pulse * brightnessMultiplier)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Shot 9.1 (Local 0–140): Medium-Wide Glowing Lineart Shot — A Sits Down Beside B in the Dark
 */
const Shot91ASitsBesideB: React.FC = () => {
  const frame = useCurrentFrame(); // 0..140 local

  const entryDarkness = interpolate(frame, [0, 22], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 0..75: A takes two slow quiet steps (560 -> 860)
  const aX = interpolate(frame, [0, 75], [560, 860], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const aLocomotion = frame < 68 ? 'slow_walk' : 'idle';
  const aLocomotionBlend = interpolate(frame, [61, 68], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 75..118: A gently lowers into the seat beside B (translateY: 0 -> +95px)
  const sitDownY = interpolate(frame, [75, 118], [0, 95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const swayY = Math.sin(frame * 0.75) * 1.2;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill style={{ transform: `translateY(${swayY.toFixed(2)}px)` }}>
        <TunnelCarriageBackdrop />

        {/* Layer 3 (zIndex: 3): Seated B & Walking->Seated A */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            {/* Seated B on right-center (x=1180, waist-up behind foreground seatback mask) */}
            <MVCharacterB
              idSuffix="s09-91-b"
              angle="3/4"
              facing="left"
              locomotion="idle"
              armAction="arms_crossed"
              wearBeanie={true}
              glowingLineartOnly={true}
              lipSyncMode="NONE"
              expression="melancholic"
              breathPhase={Math.sin(frame * 0.07)}
              x={1180}
              y={802}
              scale={1.42}
            />

            {/* A walking in aisle (0..75) then lowering onto seat beside B (75..118) */}
            <g transform={`translate(0, ${sitDownY.toFixed(2)})`}>
              <MVCharacterA
                idSuffix="s09-91-a"
                angle="3/4"
                facing="right"
                locomotion={aLocomotion}
                locomotionBlend={aLocomotionBlend}
                distanceTraveled={Math.abs(aX - 560) / 1.45}
                wearJacket={true}
                glowingLineartOnly={true}
                lipSyncMode="NONE"
                expression="melancholic"
                breathPhase={Math.sin(frame * 0.07 + 0.8)}
                x={aX}
                y={705}
                scale={1.45}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Foreground Bench/Seatback Mask (glowing lineart outline over #000000) */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={780}
              y={755}
              width={620}
              height={325}
              rx={16}
              fill="#000000"
              stroke={GOLD_LINE}
              strokeOpacity={0.35}
              strokeWidth={2.5}
            />
            <rect
              x={1360}
              y={740}
              width={48}
              height={340}
              rx={10}
              fill="#000000"
              stroke={GOLD_LINE}
              strokeOpacity={0.35}
              strokeWidth={2.5}
            />
          </svg>
        </AbsoluteFill>

        <GoldenDustMotes />
      </AbsoluteFill>

      {entryDarkness > 0.005 && (
        <AbsoluteFill
          style={{
            zIndex: 6,
            backgroundColor: '#000000',
            opacity: entryDarkness,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Shot 9.2 (Local 140–285): Medium Two-Shot (Waist-Up) — B's Walls Break & Her Question
 */
const Shot92BWallsBreak: React.FC = () => {
  const frame = useCurrentFrame(); // 0..145 local

  // 0..50: B's crossed arms soften/relax downward
  const armsCrossedProgress = interpolate(frame, [0, 50], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // 50..145: B shifts to emotionalBrows with subtle glowing tears (55..125) and tilts toward A
  const bExpression = frame >= 50 ? 'emotionalBrows' : 'melancholic';
  const tearProgress = interpolate(frame, [55, 125], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const bTiltDeg = interpolate(frame, [50, 95], [0, -3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const driftScale = interpolate(frame, [0, 145], [1.0, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const swayY = Math.sin(frame * 0.75) * 1.1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${swayY.toFixed(2)}px) scale(${driftScale.toFixed(4)})`,
          transformOrigin: '50% 45%',
        }}
      >
        <TunnelCarriageBackdrop windowCenter={true} />

        {/* Layer 3 (zIndex: 3): Medium Two-Shot (Waist-Up Seated) */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <MVCharacterA
              idSuffix="s09-92-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearJacket={true}
              glowingLineartOnly={true}
              lipSyncMode="NONE"
              expression="melancholic"
              breathPhase={Math.sin(frame * 0.07)}
              x={760}
              y={790}
              scale={1.85}
            />

            <g transform={`rotate(${bTiltDeg.toFixed(2)} 1160 660)`}>
              <MVCharacterB
                idSuffix="s09-92-b"
                angle="3/4"
                facing="left"
                locomotion="idle"
                armAction={armsCrossedProgress > 0.02 ? 'arms_crossed' : 'none'}
                armActionProgress={armsCrossedProgress}
                wearBeanie={true}
                glowingLineartOnly={true}
                tearProgress={tearProgress}
                lipSyncMode={frame >= 43 && frame < 88 ? 'DIALOGUE' : 'NONE'}
                expression={bExpression}
                breathPhase={Math.sin(frame * 0.075 + 0.5)}
                x={1160}
                y={798}
                scale={1.8}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={220}
              y={725}
              width={1480}
              height={355}
              rx={18}
              fill="#000000"
              stroke={GOLD_LINE}
              strokeOpacity={0.35}
              strokeWidth={2.5}
            />
          </svg>
        </AbsoluteFill>

        <GoldenDustMotes />
      </AbsoluteFill>

      <DialogueOverlay
        speaker="B"
        text="Why did you get on?"
        startFrame={40}
        durationInFrames={95}
        position="top-right"
      />
    </AbsoluteFill>
  );
};

/**
 * Shot 9.3 (Local 285–410): Medium Two-Shot (Waist-Up) — A's Answer & Gentle Comfort
 */
const Shot93AAnswerComfort: React.FC = () => {
  const frame = useCurrentFrame(); // 0..125 local

  // 0..65: A leans gently closer (+38px, +3deg) and lifts comforting hand toward B's shoulder
  const aLeanX = interpolate(frame, [0, 65], [0, 38], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const aLeanDeg = interpolate(frame, [0, 65], [0, 3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const comfortArmProgress = interpolate(frame, [10, 58], [0, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // 65..125: B's shoulders drop in deep relief (+4px) and she tilts slightly closer toward A
  const bReliefX = interpolate(frame, [65, 120], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const bReliefY = interpolate(frame, [65, 105], [0, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const bTiltDeg = interpolate(frame, [65, 120], [-3, -5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const moteBrightness = interpolate(frame, [65, 125], [1, 1.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const swayY = Math.sin(frame * 0.75) * 1.1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${swayY.toFixed(2)}px) scale(1.04)`,
          transformOrigin: '50% 45%',
        }}
      >
        <TunnelCarriageBackdrop windowCenter={true} />

        {/* Layer 3 (zIndex: 3): Intimate Medium Two-Shot */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g
              transform={`translate(${aLeanX.toFixed(2)}, 0) rotate(${aLeanDeg.toFixed(2)} 780 660)`}
            >
              <MVCharacterA
                idSuffix="s09-93-a"
                angle="3/4"
                facing="right"
                locomotion="idle"
                armAction={comfortArmProgress > 0.02 ? 'comfort_shoulder' : 'none'}
                armActionProgress={comfortArmProgress}
                wearJacket={true}
                glowingLineartOnly={true}
                lipSyncMode={frame >= 15 && frame < 84 ? 'DIALOGUE' : 'NONE'}
                expression="melancholic"
                breathPhase={Math.sin(frame * 0.065)}
                x={780}
                y={790}
                scale={1.85}
              />
            </g>

            <g
              transform={`translate(${bReliefX.toFixed(2)}, ${bReliefY.toFixed(2)}) rotate(${bTiltDeg.toFixed(2)} 1140 660)`}
            >
              <MVCharacterB
                idSuffix="s09-93-b"
                angle="3/4"
                facing="left"
                locomotion="idle"
                wearBeanie={true}
                glowingLineartOnly={true}
                tearProgress={0}
                lipSyncMode="NONE"
                expression="emotionalBrows"
                breathPhase={Math.sin(frame * 0.065 + 0.6)}
                x={1140}
                y={798}
                scale={1.8}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={220}
              y={725}
              width={1480}
              height={355}
              rx={18}
              fill="#000000"
              stroke={GOLD_LINE}
              strokeOpacity={0.35}
              strokeWidth={2.5}
            />
          </svg>
        </AbsoluteFill>

        <GoldenDustMotes brightnessMultiplier={moteBrightness} />
      </AbsoluteFill>

      <DialogueOverlay
        speaker="A"
        text="Because I'm not letting you go alone."
        startFrame={12}
        durationInFrames={105}
        position="top-left"
      />
    </AbsoluteFill>
  );
};

/**
 * Shot 9.4 (Local 410–474): Tunnel Exit — Blinding Golden Dawn Burst Into Scene 10
 */
const Shot94GoldenDawnBurst: React.FC = () => {
  const frame = useCurrentFrame(); // 0..64 local

  const holdScale = interpolate(frame, [0, 64], [1.04, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 0..22: Crisp vertical slit of golden dawn light blooms through window outline
  const slitOpacity = interpolate(frame, [0, 22], [0, 0.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slitWidth = interpolate(frame, [0, 22], [4, 28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 22..64: Radiant Golden Dawn radial flare expands rapidly to envelop entire frame
  const burstScale = interpolate(frame, [22, 63], [0.2, 3.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.exp,
  });
  const burstOpacity = interpolate(frame, [22, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fullGoldWash = interpolate(frame, [50, 63], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${holdScale.toFixed(4)})`,
          transformOrigin: '50% 45%',
        }}
      >
        <TunnelCarriageBackdrop windowCenter={true} />

        {/* Layer 3 (zIndex: 3): Intimate Seated Silhouettes */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform="translate(38, 0) rotate(3 780 660)">
              <MVCharacterA
                idSuffix="s09-94-a"
                angle="3/4"
                facing="right"
                locomotion="idle"
                armAction="comfort_shoulder"
                armActionProgress={0.85}
                wearJacket={true}
                glowingLineartOnly={true}
                lipSyncMode="NONE"
                expression="melancholic"
                x={780}
                y={790}
                scale={1.85}
              />
            </g>

            <g transform="translate(-24, 4) rotate(-5 1140 660)">
              <MVCharacterB
                idSuffix="s09-94-b"
                angle="3/4"
                facing="left"
                locomotion="idle"
                wearBeanie={true}
                glowingLineartOnly={true}
                tearProgress={0}
                lipSyncMode="NONE"
                expression="emotionalBrows"
                x={1140}
                y={798}
                scale={1.8}
              />
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 4 (zIndex: 4): Foreground Bench/Seatback Mask */}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <rect
              x={220}
              y={725}
              width={1480}
              height={355}
              rx={18}
              fill="#000000"
              stroke={GOLD_LINE}
              strokeOpacity={0.35}
              strokeWidth={2.5}
            />
          </svg>
        </AbsoluteFill>

        <GoldenDustMotes brightnessMultiplier={1.45} />
      </AbsoluteFill>

      {/* Layer 6 (zIndex: 6): Tunnel Exit Golden Dawn Slit & Explosive Radial Burst */}
      <AbsoluteFill style={{ zIndex: 6, pointerEvents: 'none' }}>
        {slitOpacity > 0.005 && (
          <div
            style={{
              position: 'absolute',
              left: 960 - slitWidth / 2,
              top: 135,
              width: slitWidth,
              height: 470,
              background:
                'linear-gradient(180deg, rgba(255,251,235,0) 0%, #FEF08A 50%, rgba(251,146,60,0) 100%)',
              opacity: slitOpacity,
              filter: 'blur(4px)',
            }}
          />
        )}

        {burstOpacity > 0.005 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 38%, #FFFBEB 0%, #FEF08A 28%, #F59E0B 62%, #FB923C 100%)',
              opacity: burstOpacity,
              transform: `scale(${burstScale.toFixed(3)})`,
              transformOrigin: '50% 38%',
            }}
          />
        )}

        {fullGoldWash > 0.005 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 40%, #FFFBEB 0%, #FEF08A 45%, #FB923C 100%)',
              opacity: fullGoldWash,
            }}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 9: Into the Dark Tunnel — Glowing Lineart & Breakthrough (474 frames @ 30fps)
 */
export const Scene09Bridge: React.FC = () => {
  return (
    <CinematicCamera intensity={0.65}>
      <Sequence from={0} durationInFrames={140}>
        <Shot91ASitsBesideB />
      </Sequence>
      <Sequence from={140} durationInFrames={145}>
        <Shot92BWallsBreak />
      </Sequence>
      <Sequence from={285} durationInFrames={125}>
        <Shot93AAnswerComfort />
      </Sequence>
      <Sequence from={410} durationInFrames={64}>
        <Shot94GoldenDawnBurst />
      </Sequence>
    </CinematicCamera>
  );
};
