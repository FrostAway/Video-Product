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

const scene = getSceneById('Scene11-Outro');
const LINEART = '#4A1C24';

const SHOT_1_LEN = Math.round(scene.durationInFrames * 0.58); // 209 frames
const SHOT_2_LEN = scene.durationInFrames - SHOT_1_LEN; // 151 frames

const MORNING_DUST = Array.from({ length: 16 }, (_, i) => {
  const s1 = Math.sin((i + 19) * 16.27) * 43758.5453;
  const s2 = Math.sin((i + 19) * 39.71) * 43758.5453;
  const s3 = Math.sin((i + 19) * 63.49) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  const f3 = s3 - Math.floor(s3);
  return {
    id: i,
    x: 160 + f1 * 1600,
    y: 120 + f2 * 700,
    r: 2 + f3 * 2,
    op: 0.16 + f2 * 0.28,
    speedY: 0.24 + f3 * 0.36,
    phase: f1 * Math.PI * 2,
  };
});

/**
 * Shot 11.1 (0%–58%): Medium Two-Shot (Waist-Up, Seated) — Peaceful Morning & Final Dialogue
 * Matches the exact final pose, coordinates, and framing of Scene 10 Shot 10.4 (zero jump-cut).
 */
const Shot111PeacefulMorningDialogue: React.FC = () => {
  const frame = useCurrentFrame(); // 0..SHOT_1_LEN local

  const bLineStart = Math.round(SHOT_1_LEN * 0.12);
  const bLineDur = Math.round(SHOT_1_LEN * 0.36);
  const aLineStart = Math.round(SHOT_1_LEN * 0.52);
  const aLineDur = Math.round(SHOT_1_LEN * 0.4);

  const swayY = Math.sin(frame * 0.65) * 1.1;
  const driftScale = interpolate(frame, [0, SHOT_1_LEN], [1.0, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Warm settling motion as A's final line appears
  const aSettleY = interpolate(frame, [aLineStart, aLineStart + 36], [0, 2.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const bNestleX = interpolate(frame, [aLineStart, aLineStart + 40], [-42, -45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const bNestleY = interpolate(frame, [aLineStart, aLineStart + 40], [0, 2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const bExpression = frame >= aLineStart + 12 ? 'peacefulRest' : 'softSmile';

  const poleShift = (frame * 8) % 1920;

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B1118' }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${swayY.toFixed(2)}px) scale(${driftScale.toFixed(4)})`,
          transformOrigin: '50% 48%',
        }}
      >
        {/* Layer 1 (zIndex: 1): Calm Pastel Morning Horizon clipped inside Window */}
        <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s11-111-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="55%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#FDBA74" />
              </linearGradient>
              <clipPath id="s11-111-win">
                <rect x={260} y={120} width={1400} height={495} rx={16} />
              </clipPath>
            </defs>

            <g clipPath="url(#s11-111-win)">
              <rect x={0} y={0} width={1920} height={600} fill="url(#s11-111-sky)" />
              <circle cx={980} cy={410} r={90} fill="#FFFBEB" opacity={0.92} />
              <circle cx={980} cy={410} r={175} fill="#FEF08A" opacity={0.32} />

              {/* Calm Sunlit Ocean Horizon */}
              <rect x={0} y={445} width={1920} height={320} fill="#1E5F9E" opacity={0.74} />
              <rect x={0} y={445} width={1920} height={100} fill="#FDBA74" opacity={0.35} />
              {[0, 1, 2, 3, 4].map((i) => {
                const gx = 780 + Math.sin(frame * 0.04 + i * 1.1) * 45;
                const gw = 150 - i * 20;
                return (
                  <rect
                    key={i}
                    x={gx - gw / 2}
                    y={465 + i * 24}
                    width={gw}
                    height={5.5}
                    rx={3}
                    fill="#FEF08A"
                    opacity={0.7 - i * 0.09}
                  />
                );
              })}

              {/* Calm Unhurried Passing Silhouettes */}
              {[0, 1920].map((tile) => (
                <g
                  key={tile}
                  transform={`translate(${(tile - poleShift).toFixed(1)}, 0)`}
                >
                  {[220, 860, 1500].map((px) => (
                    <g key={px}>
                      <rect x={px} y={110} width={11} height={620} fill="#3B1D26" opacity={0.45} />
                      <rect x={px - 20} y={165} width={52} height={7} rx={3} fill="#3B1D26" opacity={0.45} />
                    </g>
                  ))}
                  {[520, 1220].map((tx) => (
                    <ellipse
                      key={tx}
                      cx={tx}
                      cy={580}
                      rx={115}
                      ry={65}
                      fill="#7C2D12"
                      opacity={0.38}
                    />
                  ))}
                </g>
              ))}
            </g>
          </svg>
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Warm Sunlit Carriage Interior matching Shot 10.4 */}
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

        {/* Layer 3 (zIndex: 3): Seated A & B Matching Shot 10.4 Final Pose */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ overflow: 'visible' }}
          >
            <g transform={`translate(0, ${aSettleY.toFixed(2)}) rotate(5 820 710)`}>
              <MVCharacterA
                idSuffix="s11-111-a"
                angle="3/4"
                facing="right"
                locomotion="idle"
                wearJacket={scene.wardrobe.charAWearJacket}
                lipSyncMode={
                  frame >= aLineStart + 3 && frame < aLineStart + 63
                    ? 'DIALOGUE'
                    : 'NONE'
                }
                expression="softSmile"
                lightingTheme="goldenSunset"
                breathPhase={Math.sin(frame * 0.055)}
                x={820}
                y={790}
                scale={1.85}
              />
            </g>

            <g
              transform={`translate(${bNestleX.toFixed(2)}, ${bNestleY.toFixed(2)}) rotate(-11 1090 710)`}
            >
              <MVCharacterB
                idSuffix="s11-111-b"
                angle="3/4"
                facing="right"
                locomotion="idle"
                wearBeanie={scene.wardrobe.charBWearBeanie}
                hoodieColor={scene.wardrobe.charBHoodieColor}
                lipSyncMode={
                  frame >= bLineStart + 3 && frame < bLineStart + 60
                    ? 'DIALOGUE'
                    : 'NONE'
                }
                expression={bExpression}
                lightingTheme="goldenSunset"
                breathPhase={Math.sin(frame * 0.055 + 0.5)}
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

        {/* Layer 5 (zIndex: 5): Soft Morning Sunbeams & Slow Dust Motes */}
        <AbsoluteFill
          style={{
            zIndex: 5,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
          }}
        >
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s11-sunbeam" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.18" />
                <stop offset="65%" stopColor="#FDE68A" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points="360,0 740,0 1320,1080 860,1080" fill="url(#s11-sunbeam)" />
            <polygon points="940,0 1280,0 1840,1080 1420,1080" fill="url(#s11-sunbeam)" />
          </svg>
        </AbsoluteFill>

        <AbsoluteFill style={{ zIndex: 5, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {MORNING_DUST.map((m) => {
              const mx = m.x + Math.sin(frame * 0.025 + m.phase) * 20;
              const my = ((m.y - frame * m.speedY) % 860 + 860) % 860 + 80;
              const pulse = 0.72 + 0.28 * Math.sin(frame * 0.05 + m.phase);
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
      </AbsoluteFill>

      {/* Final Dialogue Lines Strictly in Upper Safe Zone */}
      <DialogueOverlay
        speaker="B"
        text="Where is this train even going?"
        startFrame={bLineStart}
        durationInFrames={bLineDur}
        position="top-right"
      />
      <DialogueOverlay
        speaker="A"
        text="Doesn't matter. Just stay close."
        startFrame={aLineStart}
        durationInFrames={aLineDur}
        position="top-left"
      />
    </AbsoluteFill>
  );
};

/**
 * Shot 11.2 (58%–100%): Wide Establishing Shot — Gliding Into the Morning Horizon & Fade to Black
 */
const Shot112GlidingIntoMorning: React.FC = () => {
  const frame = useCurrentFrame(); // 0..SHOT_2_LEN local

  const camScale = interpolate(frame, [0, SHOT_2_LEN], [1.05, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.sin),
  });

  // Train glides smoothly and steadily from left-center toward the bright right horizon
  const trainX = interpolate(frame, [0, SHOT_2_LEN], [-120, 620], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cloudDrift = frame * 0.3;

  // Closing fade to pure #000000 over final 45 frames
  const fadeStart = Math.max(0, SHOT_2_LEN - 45);
  const closingBlackout = interpolate(frame, [fadeStart, SHOT_2_LEN - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: '55% 48%',
        }}
      >
        {/* Layer 1 (zIndex: 1): Vast Luminous Morning Sky & Calm Ocean */}
        <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s11-112-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="35%" stopColor="#BAE6FD" />
                <stop offset="72%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#FDBA74" />
              </linearGradient>
              <linearGradient id="s11-112-sea" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="28%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>

            <rect x={0} y={0} width={1920} height={630} fill="url(#s11-112-sky)" />

            {/* Soft Morning Clouds */}
            <g transform={`translate(${cloudDrift.toFixed(1)}, 0)`} opacity={0.62}>
              <ellipse cx={360} cy={170} rx={210} ry={34} fill="#FFFBEB" />
              <ellipse cx={490} cy={155} rx={130} ry={25} fill="#FEF3C7" />
              <ellipse cx={1120} cy={220} rx={240} ry={38} fill="#FFFBEB" />
              <ellipse cx={1270} cy={204} rx={150} ry={26} fill="#FEF3C7" />
            </g>

            {/* Warm Rising Sun Higher & Softer Above Ocean Horizon */}
            <circle cx={1460} cy={430} r={92} fill="#FFFBEB" opacity={0.92} />
            <circle cx={1460} cy={430} r={200} fill="#FEF08A" opacity={0.32} />

            {/* Calm Shimmering Ocean */}
            <rect x={0} y={590} width={1920} height={490} fill="url(#s11-112-sea)" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const gx = 1460 + Math.sin(frame * 0.05 + i * 0.85) * 40;
              const gw = 200 - i * 22;
              return (
                <rect
                  key={i}
                  x={gx - gw / 2}
                  y={615 + i * 34}
                  width={gw}
                  height={6}
                  rx={3}
                  fill="#FEF08A"
                  opacity={0.78 - i * 0.08}
                />
              );
            })}
          </svg>
        </AbsoluteFill>

        {/* Layer 2 (zIndex: 2): Sleek Elevated Coastal Viaduct */}
        <AbsoluteFill style={{ zIndex: 2, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            {[240, 620, 1000, 1380, 1740].map((px) => (
              <rect
                key={px}
                x={px}
                y={700}
                width={42}
                height={380}
                fill="#1E293B"
                stroke={LINEART}
                strokeWidth={3.5}
              />
            ))}
            <rect
              x={0}
              y={668}
              width={1920}
              height={42}
              fill="#334155"
              stroke={LINEART}
              strokeWidth={4}
            />
            <line x1={0} y1={668} x2={1920} y2={668} stroke="#FEF08A" strokeWidth={3.5} opacity={0.75} />
          </svg>
        </AbsoluteFill>

        {/* Layer 3 (zIndex: 3): Sunlit 2D Vector Train Gliding Toward Horizon */}
        <AbsoluteFill style={{ zIndex: 3, pointerEvents: 'none' }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <g transform={`translate(${trainX.toFixed(1)}, 0)`}>
              {[-820, 0].map((carOffset) => (
                <g key={carOffset} transform={`translate(${carOffset}, 0)`}>
                  <rect
                    x={0}
                    y={512}
                    width={790}
                    height={156}
                    rx={18}
                    fill="#162238"
                    stroke={LINEART}
                    strokeWidth={4.5}
                  />
                  <line
                    x1={14}
                    y1={515}
                    x2={776}
                    y2={515}
                    stroke="#FEF08A"
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                  <rect x={0} y={602} width={790} height={11} fill="#F59E0B" opacity={0.88} />
                  {[52, 198, 344, 490, 636].map((wx) => (
                    <rect
                      key={wx}
                      x={wx}
                      y={536}
                      width={102}
                      height={54}
                      rx={8}
                      fill="#FEF08A"
                      stroke={LINEART}
                      strokeWidth={3.5}
                    />
                  ))}
                  <rect x={90} y={662} width={116} height={13} rx={5} fill="#0F172A" />
                  <rect x={580} y={662} width={116} height={13} rx={5} fill="#0F172A" />
                </g>
              ))}
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Layer 6 (zIndex: 6): Smooth Closing Fade to #000000 */}
      {closingBlackout > 0.005 && (
        <AbsoluteFill
          style={{
            zIndex: 6,
            backgroundColor: '#000000',
            opacity: closingBlackout,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Scene 11: Quiet Morning Ride & Final Dialogue — Outro (360 frames @ 30fps)
 */
export const Scene11Outro: React.FC = () => {
  return (
    <CinematicCamera intensity={0.5}>
      <Sequence from={0} durationInFrames={SHOT_1_LEN}>
        <Shot111PeacefulMorningDialogue />
      </Sequence>
      <Sequence from={SHOT_1_LEN} durationInFrames={SHOT_2_LEN}>
        <Shot112GlidingIntoMorning />
      </Sequence>
    </CinematicCamera>
  );
};
