import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface MeetingTimerBannerProps {
  /** Frame when the banner enters (default: 0). */
  enterFrame?: number;
  /** Frame when the timer begins counting up from 00:05:00 -> 02:00:00 (default: 0). */
  countStartFrame?: number;
  /** Duration in frames to count from 5 min to 2 hr (default: 45 frames = 1.5s). */
  countDurationFrames?: number;
}

/**
 * Top Safe Zone (top: 6% - 15%) Calendar + Digital Timer banner.
 * Counts rapidly from 00:05:00 up to flashing red 02:00:00.
 */
export const MeetingTimerBanner: React.FC<MeetingTimerBannerProps> = ({
  enterFrame = 0,
  countStartFrame = 0,
  countDurationFrames = 45,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.7 },
  });

  const progress = interpolate(
    frame,
    [countStartFrame, countStartFrame + Math.max(1, countDurationFrames)],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  // 5 minutes (300s) -> 2 hours (7200s)
  const totalSeconds = Math.round(interpolate(progress, [0, 1], [300, 7200]));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const timeText = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;

  const isMaxed = progress >= 0.99;
  const flashOn = !isMaxed || Math.floor((frame - countStartFrame) / 6) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 118, // ~6.1% of 1920
        left: 56,
        right: 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          backgroundColor: '#FFFFFF',
          border: '3.5px solid #1E293B',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 10px 0 #1E293B, 0 18px 34px rgba(15, 23, 42, 0.22)',
          transform: `translateY(${(1 - pop) * -32}px) scale(${0.92 + pop * 0.08})`,
          opacity: Math.min(1, pop * 1.5),
          paddingRight: 18,
        }}
      >
        {/* Left Calendar Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            minWidth: 500,
          }}
        >
          <div
            style={{
              backgroundColor: '#2563EB',
              padding: '10px 22px',
              borderBottom: '3px solid #1E293B',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 22,
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '0.05em',
            }}
          >
            CALENDAR • QUICK 5-MIN SYNC
          </div>
          <div
            style={{
              padding: '10px 22px 12px',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 24,
              fontWeight: 800,
              color: '#1E293B',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: isMaxed ? '#EF4444' : '#22C55E',
                display: 'inline-block',
                border: '2px solid #1E293B',
              }}
            />
            <span>Q4 Alignment (All Team)</span>
          </div>
        </div>

        {/* Right Dark Digital Timer Pill */}
        <div
          style={{
            backgroundColor: '#0F172A',
            border: `3px solid ${isMaxed ? '#EF4444' : '#334155'}`,
            borderRadius: 14,
            padding: '12px 22px',
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontSize: 38,
            fontWeight: 900,
            color: isMaxed ? (flashOn ? '#EF4444' : '#FCA5A5') : '#F8FAFC',
            letterSpacing: '0.04em',
            minWidth: 210,
            textAlign: 'center',
          }}
        >
          {timeText}
        </div>
      </div>
    </div>
  );
};
