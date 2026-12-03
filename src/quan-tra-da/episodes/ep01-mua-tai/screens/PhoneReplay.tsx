import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export const PHONE_REPLAY_ID = 'phone_replay';

/**
 * Episode 1 phone screen content for `PhoneCase13` (`24x40` local viewport):
 * stylized simple cartoon drawing of a ball hitting a raised arm in front of a goal,
 * with a "REPLAY" label and a looping 1.5s motion. No real footage, player likeness, or logos.
 */
export const PhoneReplay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loopFrames = Math.max(1, Math.round(fps * 1.5)); // 45 frames @ 30fps
  const t = (frame % loopFrames) / loopFrames;

  // Ball flies from left (x=4, y=28) to raised arm (x=15, y=18), then bounces slightly back
  const hitPhase = t < 0.55 ? t / 0.55 : 1 - ((t - 0.55) / 0.45) * 0.4;
  const ballX = 4 + hitPhase * 11;
  const ballY = 29 - hitPhase * 11;
  const showImpact = t >= 0.48 && t <= 0.72;

  return (
    <g data-screen={PHONE_REPLAY_ID}>
      {/* Pitch background */}
      <rect x={0} y={0} width={24} height={40} fill="#2E7D4A" />

      {/* Top REPLAY bar */}
      <rect x={0} y={0} width={24} height={8} fill="#1A2533" />
      <circle cx={3.5} cy={4} r={1.3} fill={t < 0.5 ? '#EF4444' : '#7F1D1D'} />
      <text
        x={13.5}
        y={5.6}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={4.2}
        fontWeight={800}
      >
        REPLAY
      </text>

      {/* Stylized goal net on right */}
      <rect
        x={17}
        y={13}
        width={6}
        height={20}
        fill="none"
        stroke="#F8FAFC"
        strokeWidth={1.2}
      />
      <line x1={17} y1={19} x2={23} y2={19} stroke="#E2E8F0" strokeWidth={0.5} />
      <line x1={17} y1={26} x2={23} y2={26} stroke="#E2E8F0" strokeWidth={0.5} />

      {/* Simple stick-silhouette defender with raised arm blocking in front of goal */}
      <circle cx={14.5} cy={17.5} r={2} fill="#F8FAFC" />
      <line x1={14.5} y1={19.5} x2={14.5} y2={27.5} stroke="#F8FAFC" strokeWidth={1.6} strokeLinecap="round" />
      {/* Raised arm */}
      <line x1={14.5} y1={21.5} x2={11} y2={17.5} stroke="#FACC15" strokeWidth={1.6} strokeLinecap="round" />
      <line x1={14.5} y1={27.5} x2={12.5} y2={33} stroke="#F8FAFC" strokeWidth={1.4} strokeLinecap="round" />
      <line x1={14.5} y1={27.5} x2={16.5} y2={33} stroke="#F8FAFC" strokeWidth={1.4} strokeLinecap="round" />

      {/* Moving ball */}
      <circle cx={ballX} cy={ballY} r={2.2} fill="#FFFFFF" stroke="#1E1A18" strokeWidth={0.7} />

      {/* Impact flash star when ball hits raised arm */}
      {showImpact && (
        <circle
          cx={12.5}
          cy={18}
          r={3.2}
          fill="none"
          stroke="#FACC15"
          strokeWidth={1.1}
        />
      )}
    </g>
  );
};
