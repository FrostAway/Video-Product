import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import {
  DeskLampAmberGlow,
  DeskSeatedCharacterB,
  INTRO_CHAR_B,
} from './introDeskLayout';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * S01 (Global 0 - 99 | Local 0 - 98 | 0.0s - 3.3s | Lyric: "Oh, there you are")
 * Intimate Medium Close-Up: desk lamp turns on smoothly at frame 18, and Character B
 * smoothly raises her hand to put in her single wireless earbud (click-in + LED pulse at frame 52).
 */
export const ShotS01: React.FC = () => {
  const frame = useCurrentFrame();

  // Clean fade-in from deep night black over frames 0-9 (0.3s)
  const fadeInOpacity = interpolate(frame, [0, 9], [0, 1], clampOpts);

  // Smooth push-in (1.62 -> 1.72) anchored on Character B + desk lamp + slice of under-desk knee-hole
  const camZoom = interpolate(frame, [0, 98], [1.62, 1.72], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // Reactive desk lamp choreography: OFF (0-18f) -> smoothly blooms ON (18-32f)
  const lampOn = frame >= 18;
  const lampBloom = interpolate(frame, [18, 32], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  const preLampNightTint = interpolate(frame, [18, 32], [0.22, 0], clampOpts);

  // Character B reactive lighting (Band 1 upper body vs Band 2 under-desk shadow)
  const upperBrightness = interpolate(lampBloom, [0, 1], [0.66, 0.95], clampOpts);
  const upperSaturate = interpolate(lampBloom, [0, 1], [0.85, 1.0], clampOpts);
  const lowerBrightness = interpolate(lampBloom, [0, 1], [0.36, 0.54], clampOpts);
  const lowerSaturate = interpolate(lampBloom, [0, 1], [0.75, 0.8], clampOpts);

  // 3-beat earbud acting:
  // 0-20f: Rest at desk | 20-48f: Raise hand to ear | 48-60f: Pause & click in (52f) | 60-90f: Lower hand
  const raiseT = interpolate(frame, [20, 48], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const lowerT = interpolate(frame, [60, 90], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const armLift = Math.max(0, Math.min(1, raiseT - lowerT));
  const pressNudge =
    frame >= 48 && frame <= 60
      ? Math.sin(interpolate(frame, [48, 60], [0, Math.PI], clampOpts)) * 3.2
      : 0;

  const breath = Math.sin(frame * 0.08);

  // Explicit anatomical elbowPoint keeps elbow naturally behind/outward throughout the full raise
  const leftArmX = interpolate(armLift, [0, 0.5, 1], [-24, -14, -4], clampOpts) - pressNudge;
  const leftArmY = interpolate(armLift, [0, 0.5, 1], [88, 18, -64], clampOpts);
  const leftElbowPoint = {
    x: interpolate(armLift, [0, 0.5, 1], [26, 56, 54], clampOpts),
    y: interpolate(armLift, [0, 0.5, 1], [50, 22, -22], clampOpts),
  };

  const headTiltOffset = interpolate(armLift, [0, 1], [0, -5.0], clampOpts);
  const bodyLeanOffset = interpolate(armLift, [0, 1], [0, -1.6], clampOpts);

  const hasEarbud = frame >= 52;
  const holdingEarbud = frame >= 20 && frame < 52 ? ('left' as const) : null;
  const pingRing = interpolate(frame, [52, 82], [0, 1], clampOpts);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17', opacity: fadeInOpacity }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camZoom})`,
          transformOrigin: '56% 56%',
        }}
      >
        <ApartmentB
          angle="desk_window"
          lighting="act1_night"
          lampOn={lampOn}
          frame={frame}
        />

        {/* Subtle dark indigo night tint before desk lamp switches on (frames 0-32) */}
        {preLampNightTint > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#091124',
              opacity: preLampNightTint,
              pointerEvents: 'none',
            }}
          />
        )}

        <DeskSeatedCharacterB
          shotId="s01"
          pose="standing_idle"
          expression="soft_smile"
          hasEarbud={hasEarbud}
          breathOffsetY={breath * 1.1}
          upperBrightness={upperBrightness}
          upperSaturate={upperSaturate}
          lowerBrightness={lowerBrightness}
          lowerSaturate={lowerSaturate}
          acting={{
            bodyLeanOffset: bodyLeanOffset + breath * 0.4,
            squashYOffset: breath * 0.01,
            headTiltOffset,
            leftArmTarget: {
              x: leftArmX,
              y: leftArmY,
              elbowBend: 0,
              elbowPoint: leftElbowPoint,
            },
            rightArmTarget: { x: -28, y: 92, elbowBend: -0.35 },
            leftHand: frame >= 20 && frame <= 62 ? 'hold' : 'open',
            rightHand: 'open',
            holdingEarbud,
          }}
          upperOverlaySvg={
            hasEarbud && frame <= 82 ? (
              <circle
                cx={INTRO_CHAR_B.earWorldX}
                cy={INTRO_CHAR_B.earWorldY}
                r={7 + pingRing * 20}
                fill="none"
                stroke="#B8EAFF"
                strokeWidth={2.4 * (1 - pingRing)}
                opacity={(1 - pingRing) * 0.88}
              />
            ) : null
          }
        />

        <DeskLampAmberGlow opacity={lampBloom} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
