import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface NuclearToSendMorphProps {
  /** Frame when the red Nuclear button begins morphing into the blue Gmail SEND button. */
  morphStartFrame: number;
  /** Optional label for the nuclear state (default: "LAUNCH REPLY"). */
  nuclearLabel?: string;
  /** Optional label for the Gmail state (default: "SEND"). */
  sendLabel?: string;
}

/**
 * Dark alarm vignette + pulsing red Nuclear Launch button that smoothly morphs
 * into a blue Gmail `SEND` button using spring physics.
 */
export const NuclearToSendMorph: React.FC<NuclearToSendMorphProps> = ({
  morphStartFrame,
  nuclearLabel = 'LAUNCH',
  sendLabel = 'SEND',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const morph = spring({
    frame: Math.max(0, frame - morphStartFrame),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });

  const pulse = 1 + Math.sin(frame * 0.35) * 0.045 * (1 - morph);
  const alarmGlow = 0.35 + (Math.sin(frame * 0.42) * 0.5 + 0.5) * 0.35;

  const width = interpolate(morph, [0, 1], [340, 420]);
  const height = interpolate(morph, [0, 1], [340, 128]);
  const borderRadius = interpolate(morph, [0, 1], [170, 28]);

  // Red (#DC2626) -> Gmail Blue (#1A73E8)
  const r = Math.round(interpolate(morph, [0, 1], [220, 26]));
  const g = Math.round(interpolate(morph, [0, 1], [38, 115]));
  const b = Math.round(interpolate(morph, [0, 1], [38, 232]));
  const bgColor = `rgb(${r}, ${g}, ${b})`;

  const ringOpacity = (1 - morph) * alarmGlow;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 520,
        height: 440,
      }}
    >
      {/* Pulsing danger ring */}
      <div
        style={{
          position: 'absolute',
          width: 410 * pulse,
          height: 410 * pulse,
          borderRadius: 999,
          border: '6px solid rgba(239, 68, 68, 0.75)',
          boxShadow: '0 0 80px rgba(239, 68, 68, 0.55)',
          opacity: ringOpacity,
        }}
      />

      {/* Morphing button body */}
      <div
        style={{
          width,
          height,
          borderRadius,
          backgroundColor: bgColor,
          border: '5px solid rgba(255, 255, 255, 0.88)',
          boxShadow:
            morph < 0.5
              ? '0 24px 60px rgba(220, 38, 38, 0.65), inset 0 -10px 0 rgba(0, 0, 0, 0.25)'
              : '0 20px 50px rgba(26, 115, 232, 0.5), inset 0 -6px 0 rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          transform: `scale(${pulse})`,
          overflow: 'hidden',
        }}
      >
        {morph < 0.5 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              opacity: 1 - morph * 2,
            }}
          >
            <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" stroke="#FEF08A" strokeWidth="4" />
              <path
                d="M32 14L40 28H24L32 14Z"
                fill="#FEF08A"
              />
              <path
                d="M15 44L27 32L21 48L15 44Z"
                fill="#FEF08A"
              />
              <path
                d="M49 44L37 32L43 48L49 44Z"
                fill="#FEF08A"
              />
              <circle cx="32" cy="34" r="5" fill="#DC2626" />
            </svg>
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: '0.1em',
                color: '#FFFFFF',
              }}
            >
              {nuclearLabel}
            </span>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              opacity: (morph - 0.5) * 2,
            }}
          >
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 42,
                fontWeight: 900,
                letterSpacing: '0.08em',
                color: '#FFFFFF',
              }}
            >
              {sendLabel}
            </span>
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
              <path
                d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
