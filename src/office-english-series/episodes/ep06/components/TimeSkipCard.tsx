import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface TimeSkipCardProps {
  enterFrame?: number;
}

/**
 * Full-screen brief transition card (0.8s):
 * Clean #1E293B slate background, #FACC15 rounded border frame,
 * animated spinning clock icon + bold white/yellow text "2 HOURS LATER...".
 */
export const TimeSkipCard: React.FC<TimeSkipCardProps> = ({
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.7 },
  });

  const minuteDeg = localFrame * 36; // Fast spinning clock hands
  const hourDeg = localFrame * 6;
  const cardScale = interpolate(pop, [0, 1], [0.92, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1E293B',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 56,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 880,
          padding: '76px 48px',
          borderRadius: 36,
          border: '8px solid #FACC15',
          backgroundColor: '#0F172A',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
          transform: `scale(${cardScale})`,
        }}
      >
        {/* Animated Spinning Clock Icon */}
        <svg width={190} height={190} viewBox="0 0 190 190">
          <circle
            cx={95}
            cy={95}
            r={82}
            fill="#FFFFFF"
            stroke="#FACC15"
            strokeWidth={7}
          />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1={95}
              y1={24}
              x2={95}
              y2={36}
              stroke="#1E293B"
              strokeWidth={5}
              strokeLinecap="round"
              transform={`rotate(${deg} 95 95)`}
            />
          ))}
          <line
            x1={95}
            y1={95}
            x2={95}
            y2={54}
            stroke="#1E293B"
            strokeWidth={7}
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 95 95)`}
          />
          <line
            x1={95}
            y1={95}
            x2={95}
            y2={38}
            stroke="#DC2626"
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${minuteDeg} 95 95)`}
          />
          <circle cx={95} cy={95} r={7} fill="#1E293B" />
        </svg>

        {/* Bold White / Yellow Text */}
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 64,
            fontWeight: 900,
            letterSpacing: '0.06em',
            textAlign: 'center',
            lineHeight: 1.15,
          }}
        >
          <span style={{ color: '#FACC15' }}>2 HOURS </span>
          <span style={{ color: '#FFFFFF' }}>LATER...</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
