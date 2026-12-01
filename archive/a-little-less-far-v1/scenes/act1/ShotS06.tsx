import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import { CharacterB } from '../../characters/CharacterB';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * ApartmentB `entry_door` real geometry:
 * - Wooden door: x = 650..1090, y = 135..820
 * - Wall coat rack: x = 1190..1510, y = 340..372; middle hook (sweater) at hookX = 1345, hookY = 384
 * - Moss-green sweater (#5D6E64) spans x = 1260..1436, y = 384..666 (toggled via `sweaterOnHook`)
 * - Entryway oak floor baseline: entryFloorY = 820 (B's slippers planted at y ~ 850)
 */
const B_ENTRY_Y = 626;
const B_ENTRY_SCALE = 1.1;

/**
 * S06 (Global 894 - 1086 | Local 0 - 191 | 29.8s - 36.2s)
 * Lyric: "Your sweater's hanging by my door / I wear it when I miss you more"
 * 3 beats: (1) B reaches up toward A's moss-green sweater on the hook (0-58f),
 * (2) clean 14-frame warm cross-dissolve into wearing the oversized sweater (60-74f),
 * (3) B wraps herself in the cozy knit as wistful_sad softens into soft_smile (82-191f).
 */
export const ShotS06: React.FC = () => {
  const frame = useCurrentFrame();

  // Completing S05 dark train wipe sweeping off to the right edge (localFrame 0-14)
  const wipeInT =
    frame <= 14
      ? interpolate(frame, [0, 14], [0, 1], {
          ...clampOpts,
          easing: Easing.out(Easing.cubic),
        })
      : 1;
  const wipeOutLeft = interpolate(wipeInT, [0, 1], [-180, 2040], clampOpts);

  // Slow intimate pan + gentle push-in anchored on doorway & coat hook
  const camScale = interpolate(frame, [0, 191], [1.06, 1.18], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const panX = interpolate(frame, [0, 191], [-16, 28], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });

  // Beat 2: Clean 14-frame cross-dissolve (localFrame 60-74) from reaching -> wearing sweater
  const beat2Blend = interpolate(frame, [60, 74], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const beat1Opacity = 1 - beat2Blend;
  const beat3Opacity = beat2Blend;

  // Beat 1 acting (0-58f): B reaches smoothly up toward the hanging sweater at (1345, 384)
  const reachT = interpolate(frame, [15, 52], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const b1Breath = Math.sin(frame * 0.06);
  const reachArmX = interpolate(reachT, [0, 1], [14, 118], clampOpts);
  const reachArmY = interpolate(reachT, [0, 1], [116, -54], clampOpts);
  const reachElbow = interpolate(reachT, [0, 1], [0.22, 0.28], clampOpts);
  const b1HeadTilt = interpolate(reachT, [0, 1], [0, -6.5], clampOpts);
  const b1Lean = interpolate(reachT, [0, 1], [1.0, 4.2], clampOpts);

  // Beat 3 acting (82-191f): B wraps herself in oversized moss-green sweater
  const beat3Frame = Math.max(0, frame - 68);
  const cozySway = Math.sin(beat3Frame * 0.06);
  const cozyHeadTilt = interpolate(frame, [74, 128, 191], [0, 6.0, 3.0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const beat3Expression = frame >= 125 ? 'soft_smile' : 'wistful_sad';

  // Smooth dim cross-dissolve out into kitchen S07 (localFrame 176-191)
  const fadeOutOpacity =
    frame >= 176
      ? interpolate(frame, [176, 191], [1, 0], {
          ...clampOpts,
          easing: Easing.in(Easing.quad),
        })
      : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17' }}>
      <AbsoluteFill style={{ opacity: fadeOutOpacity }}>
        <AbsoluteFill
          style={{
            transform: `scale(${camScale.toFixed(4)})`,
            transformOrigin: '64% 52%',
          }}
        >
          {/* Beat 1 Layer: Sweater hanging on hook + B reaching toward (1345, 384) */}
          {beat1Opacity > 0.01 && (
            <AbsoluteFill style={{ opacity: beat1Opacity }}>
              <ApartmentB
                angle="entry_door"
                lighting="act1_night"
                lampOn
                sweaterOnHook
                cameraX={panX}
                frame={frame + 894}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `translateX(${(-panX).toFixed(2)}px)`,
                  filter: 'brightness(0.88) saturate(0.96)',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 1920 1080"
                  preserveAspectRatio="xMidYMid slice"
                  style={{ position: 'absolute', inset: 0 }}
                >
                  {/* Ground contact shadow on entryway oak floor */}
                  <ellipse cx={1188} cy={854} rx={52} ry={11} fill="#0D0B14" opacity={0.28} />
                  <CharacterB
                    view="3/4-right"
                    outfit="home_lounge"
                    hair="home_bun"
                    pose="standing_idle"
                    expression="wistful_sad"
                    hasEarbud
                    acting={{
                      bodyLeanOffset: b1Lean + b1Breath * 0.4,
                      squashYOffset: b1Breath * 0.01,
                      headTiltOffset: b1HeadTilt,
                      rightArmTarget: {
                        x: reachArmX,
                        y: reachArmY,
                        elbowBend: reachElbow,
                      },
                      rightHand: frame >= 24 ? 'reach' : 'open',
                    }}
                    x={1188}
                    y={B_ENTRY_Y}
                    scale={B_ENTRY_SCALE}
                    idSuffix="s06-b1"
                  />
                </svg>
              </div>
            </AbsoluteFill>
          )}

          {/* Beat 3 Layer: Hook empty + B wrapped in A's oversized moss-green sweater */}
          {beat3Opacity > 0.01 && (
            <AbsoluteFill style={{ opacity: beat3Opacity }}>
              <ApartmentB
                angle="entry_door"
                lighting="act1_night"
                lampOn
                sweaterOnHook={false}
                cameraX={panX}
                frame={frame + 894}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `translateX(${(-panX).toFixed(2)}px)`,
                  filter: 'brightness(0.88) saturate(0.96)',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 1920 1080"
                  preserveAspectRatio="xMidYMid slice"
                  style={{ position: 'absolute', inset: 0 }}
                >
                  {/* Ground contact shadow on entryway oak floor */}
                  <ellipse
                    cx={1224 + cozySway * 3.5}
                    cy={854}
                    rx={56}
                    ry={11}
                    fill="#0D0B14"
                    opacity={0.28}
                  />
                  <CharacterB
                    view="3/4-left"
                    outfit="home_oversized_sweater"
                    hair="home_bun"
                    pose="wrap_sweater"
                    expression={beat3Expression}
                    hasEarbud
                    acting={{
                      bodyLeanOffset: cozySway * 2.4,
                      squashYOffset: cozySway * 0.011,
                      headTiltOffset: cozyHeadTilt,
                    }}
                    x={1224 + cozySway * 3.5}
                    y={B_ENTRY_Y}
                    scale={B_ENTRY_SCALE}
                    idSuffix="s06-b3"
                  />
                </svg>
              </div>
            </AbsoluteFill>
          )}

          {/* Soft warm entryway overhead glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 52% 44%, rgba(244, 162, 97, 0.16) 0%, rgba(244, 162, 97, 0) 58%)',
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Completing S05's dark train wipe sweeping off to the right (localFrame 0-14) */}
      {wipeInT < 1 && (
        <div
          style={{
            position: 'absolute',
            top: -40,
            bottom: -40,
            left: wipeOutLeft,
            width: 2300,
            background:
              'linear-gradient(90deg, rgba(20, 27, 38, 0) 0%, #1E2736 10%, #141B26 24%, #0D121A 100%)',
            filter: 'blur(6px)',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
