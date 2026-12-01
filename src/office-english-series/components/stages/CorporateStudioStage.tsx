import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export interface CorporateStudioStageProps {
  /** Translator cards and presenter character overlaid on the studio backdrop. */
  children?: React.ReactNode;
}

/**
 * Stylized split-screen studio backdrop for CorporateTranslator lessons:
 * - Top Red ("Rage / Human") half with diagonal speed lines & halftone texture
 * - Bottom Blue/Teal ("Corporate English") half with blueprint grid & floating sparkles
 */
export const CorporateStudioStage: React.FC<CorporateStudioStageProps> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const sparkleFloat = Math.sin(frame * 0.12) * 10;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', overflow: 'hidden' }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <pattern
            id="rage-halftone"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="8" cy="8" r="3" fill="#FCA5A5" opacity="0.2" />
            <circle cx="22" cy="22" r="2" fill="#FCA5A5" opacity="0.15" />
          </pattern>
          <pattern
            id="corp-blueprint"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.5"
              opacity="0.18"
            />
          </pattern>
          <radialGradient id="victoria-spotlight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.42" />
            <stop offset="30%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* TOP RED HALF (y = 0..760) */}
        <rect x={0} y={0} width={1080} height={760} fill="#7F1D1D" />
        <rect x={0} y={0} width={1080} height={760} fill="url(#rage-halftone)" />
        {/* Diagonal speed lines */}
        {[-120, 80, 320, 600, 860].map((sx, idx) => (
          <line
            key={idx}
            x1={sx}
            y1={0}
            x2={sx + 240}
            y2={760}
            stroke="#EF4444"
            strokeWidth={8}
            opacity={0.22}
          />
        ))}

        {/* BOTTOM BLUE/TEAL HALF (y = 760..1920) */}
        <rect x={0} y={760} width={1080} height={1160} fill="#0F172A" />
        <rect x={0} y={760} width={1080} height={1160} fill="url(#corp-blueprint)" />

        {/* Soft radial spotlight behind Victoria for crisp full-body silhouette separation */}
        <ellipse
          cx={775}
          cy={1300}
          rx={360}
          ry={520}
          fill="url(#victoria-spotlight)"
        />

        {/* Floating corporate sparkle icons */}
        {[
          { x: 140, y: 920, s: 1.0 },
          { x: 930, y: 1040, s: 1.2 },
          { x: 180, y: 1240, s: 0.85 },
        ].map((sp, i) => (
          <path
            key={i}
            d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z"
            fill="#FACC15"
            opacity={0.45}
            transform={`translate(${sp.x}, ${sp.y + sparkleFloat * (i % 2 === 0 ? 1 : -1)}) scale(${sp.s})`}
          />
        ))}

        {/* Clean Split Divider */}
        <rect x={0} y={754} width={1080} height={12} fill="#38BDF8" />
        <line x1={0} y1={754} x2={1080} y2={754} stroke="#1E293B" strokeWidth={4} />
      </svg>

      {children}
    </AbsoluteFill>
  );
};
