import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FloatingProp } from '../../shared/components/FloatingProp';

const STROKE = '#3B312B';

export const BedroomBackdrop: React.FC<{ warmth: number }> = ({ warmth }) => {
  const wallTop = warmth > 0.5 ? '#483832' : '#2C324A';
  const wallBot = warmth > 0.5 ? '#5E493F' : '#3A405A';

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <linearGradient id="ep01-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#ep01-wall)" />

      {/* Floor */}
      <rect
        x="0"
        y="1290"
        width="1080"
        height="630"
        fill="#4A3B34"
        stroke={STROKE}
        strokeWidth="4"
      />
      <rect x="0" y="1272" width="1080" height="22" fill="#5D4B42" stroke={STROKE} strokeWidth="3" />

      {/* Dusk window */}
      <g transform="translate(110, 260)">
        <rect
          x="0"
          y="0"
          width="320"
          height="420"
          rx="18"
          fill="#222942"
          stroke={STROKE}
          strokeWidth="6"
        />
        <circle cx="240" cy="95" r="24" fill="#FFF3E2" opacity="0.72" />
        <circle cx="80" cy="80" r="4" fill="#FFF3E2" opacity="0.6" />
        <circle cx="145" cy="145" r="3" fill="#FFF3E2" opacity="0.5" />
        <line x1="160" y1="0" x2="160" y2="420" stroke={STROKE} strokeWidth="5" />
        <line x1="0" y1="210" x2="320" y2="210" stroke={STROKE} strokeWidth="5" />
      </g>

      {/* Doorway on left */}
      <rect
        x="36"
        y="520"
        width="190"
        height="752"
        rx="12"
        fill="#3F332E"
        stroke={STROKE}
        strokeWidth="5"
      />
      <circle cx="196" cy="910" r="9" fill="#D4A359" stroke={STROKE} strokeWidth="3" />

      {/* Bedside corner on left/bottom */}
      <g transform="translate(40, 1080)">
        <rect
          x="0"
          y="40"
          width="280"
          height="210"
          rx="20"
          fill="#685044"
          stroke={STROKE}
          strokeWidth="5"
        />
        <rect
          x="14"
          y="16"
          width="130"
          height="58"
          rx="20"
          fill="#E5DDD5"
          stroke={STROKE}
          strokeWidth="4"
        />
        <path
          d="M 0 110 Q 140 85 280 110 L 280 230 Q 280 250 260 250 L 20 250 Q 0 250 0 230 Z"
          fill="#55617D"
          stroke={STROKE}
          strokeWidth="5"
        />
      </g>
    </svg>
  );
};

export const ChairWithClothes: React.FC = () => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
  >
    <g transform="translate(210, 960)">
      {/* Chair back & legs */}
      <rect x="20" y="0" width="130" height="150" rx="14" fill="#7D5A49" stroke={STROKE} strokeWidth="4" />
      <rect x="10" y="140" width="150" height="24" rx="10" fill="#8C6754" stroke={STROKE} strokeWidth="4" />
      <line x1="26" y1="164" x2="26" y2="310" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      <line x1="144" y1="164" x2="144" y2="310" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />

      {/* Draped clothes */}
      <path
        d="M 10 26 Q 80 -10 148 28 Q 165 95 140 132 Q 85 110 38 145 Q -5 95 10 26 Z"
        fill="#7C8BA1"
        stroke={STROKE}
        strokeWidth="4"
      />
      <path
        d="M 45 48 Q 95 36 135 64 Q 145 120 118 165 Q 78 145 48 160 Z"
        fill="#C98A76"
        stroke={STROKE}
        strokeWidth="4"
      />
    </g>
  </svg>
);

export const DeskWithLampAndLaptop: React.FC<{
  lampOn: boolean;
  lampTurnOnFrame?: number;
}> = ({ lampOn, lampTurnOnFrame = 585 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const haloScale = lampOn
    ? spring({
        frame: Math.max(0, frame - lampTurnOnFrame),
        fps,
        config: { damping: 18 },
      })
    : 0;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {/* Desk */}
      <g transform="translate(640, 960)">
        <rect x="0" y="130" width="380" height="28" rx="10" fill="#8D6852" stroke={STROKE} strokeWidth="5" />
        <rect x="26" y="158" width="22" height="190" rx="6" fill="#6F5140" stroke={STROKE} strokeWidth="4" />
        <rect x="332" y="158" width="22" height="190" rx="6" fill="#6F5140" stroke={STROKE} strokeWidth="4" />

        {/* Open Laptop with sticky notes */}
        <g transform="translate(36, 48)">
          <rect x="0" y="0" width="128" height="80" rx="10" fill="#464E63" stroke={STROKE} strokeWidth="4" />
          <rect x="10" y="10" width="108" height="58" rx="4" fill="#9BB1CC" opacity="0.7" />
          <polygon points="0,80 128,80 144,94 -16,94" fill="#6B7280" stroke={STROKE} strokeWidth="4" />
          {/* Sticky notes */}
          <rect x="-8" y="12" width="28" height="28" rx="4" fill="#FDE68A" stroke={STROKE} strokeWidth="2.5" transform="rotate(-8 6 26)" />
          <rect x="108" y="-10" width="26" height="26" rx="4" fill="#FCA5A5" stroke={STROKE} strokeWidth="2.5" transform="rotate(10 121 3)" />
        </g>

        {/* Desk Lamp */}
        <g transform="translate(260, -18)">
          <ellipse cx="45" cy="148" rx="34" ry="10" fill="#52443E" stroke={STROKE} strokeWidth="4" />
          <path d="M 45 144 Q 68 85 40 36" fill="none" stroke={STROKE} strokeWidth="7" strokeLinecap="round" />
          <path
            d="M 10 42 L 54 12 L 74 48 Z"
            fill={lampOn ? '#FFB703' : '#645954'}
            stroke={STROKE}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {lampOn && (
            <circle
              cx="36"
              cy="52"
              r={210 * haloScale}
              fill="rgba(255, 183, 3, 0.26)"
            />
          )}
        </g>
      </g>
    </svg>
  );
};

export const ClutterFloorProps: React.FC<{ hideMessyFloor?: boolean }> = ({
  hideMessyFloor = false,
}) => {
  if (hideMessyFloor) return null;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {/* Scattered notebooks on floor */}
      <g transform="translate(360, 1340) rotate(-10)">
        <rect x="0" y="0" width="96" height="68" rx="8" fill="#D9C5B2" stroke={STROKE} strokeWidth="3.5" />
        <line x1="16" y1="18" x2="78" y2="18" stroke={STROKE} strokeWidth="2.5" opacity="0.5" />
        <line x1="16" y1="34" x2="66" y2="34" stroke={STROKE} strokeWidth="2.5" opacity="0.5" />
      </g>
      <g transform="translate(760, 1365) rotate(14)">
        <rect x="0" y="0" width="88" height="62" rx="8" fill="#A9B8C9" stroke={STROKE} strokeWidth="3.5" />
      </g>

      {/* Stray mugs */}
      <g transform="translate(705, 1054)">
        <rect x="0" y="0" width="34" height="36" rx="8" fill="#E9D8C8" stroke={STROKE} strokeWidth="3.5" />
        <path d="M 34 8 Q 46 8 46 18 Q 46 28 34 28" fill="none" stroke={STROKE} strokeWidth="3.5" />
      </g>
      <g transform="translate(830, 1310)">
        <rect x="0" y="0" width="36" height="38" rx="8" fill="#C9A88E" stroke={STROKE} strokeWidth="3.5" />
        <path d="M 36 9 Q 48 9 48 19 Q 48 29 36 29" fill="none" stroke={STROKE} strokeWidth="3.5" />
      </g>
    </svg>
  );
};

export const HeroCeramicMug: React.FC<{
  x: number;
  y: number;
  rotationDeg?: number;
}> = ({ x, y, rotationDeg = 0 }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
  >
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}>
      <rect
        x="-22"
        y="-24"
        width="44"
        height="48"
        rx="10"
        fill="#FFF3E2"
        stroke={STROKE}
        strokeWidth="4"
      />
      <path
        d="M 22 -12 Q 36 -12 36 0 Q 36 12 22 12"
        fill="none"
        stroke={STROKE}
        strokeWidth="4"
      />
      <ellipse cx="0" cy="-22" rx="18" ry="5" fill="#C88A55" />
    </g>
  </svg>
);

export const OverwhelmedThoughtIcons: React.FC<{
  opacity: number;
  driftY?: number;
}> = ({ opacity, driftY = 0 }) => {
  if (opacity <= 0.01) return null;

  const items = [
    { x: 260, y: 450, label: '☕', phase: 0.2, color: '#FDE68A' },
    { x: 740, y: 430, label: '👕', phase: 1.4, color: '#BAE6FD' },
    { x: 220, y: 630, label: '📝', phase: 2.5, color: '#FECACA' },
    { x: 780, y: 610, label: '🌀', phase: 3.7, color: '#DDD6FE' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        transform: `translateY(${driftY}px)`,
        pointerEvents: 'none',
      }}
    >
      {items.map((item, idx) => (
        <FloatingProp
          key={idx}
          amplitudeY={12}
          amplitudeX={7}
          speed={0.07}
          phase={item.phase}
          style={{
            position: 'absolute',
            left: item.x,
            top: item.y,
            width: 78,
            height: 78,
            borderRadius: '50%',
            backgroundColor: 'rgba(35, 28, 24, 0.55)',
            border: `2.5px solid ${item.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 34,
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
          }}
        >
          <span>{item.label}</span>
        </FloatingProp>
      ))}
    </div>
  );
};

export const GoldenDustMotes: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;

  const motes = Array.from({ length: 14 }, (_, i) => ({
    x: 110 + ((i * 173) % 860),
    y: 260 + ((i * 227) % 1080),
    size: 7 + (i % 4) * 3,
    phase: i * 0.85,
    speed: 0.03 + (i % 3) * 0.012,
  }));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        pointerEvents: 'none',
      }}
    >
      {motes.map((m, i) => (
        <FloatingProp
          key={i}
          amplitudeY={14}
          amplitudeX={8}
          speed={m.speed}
          phase={m.phase}
          style={{
            position: 'absolute',
            left: m.x,
            top: m.y,
            width: m.size,
            height: m.size,
            borderRadius: '50%',
            backgroundColor: i % 2 === 0 ? '#FFB703' : '#FFF3E2',
            opacity: 0.55,
            boxShadow: '0 0 12px rgba(255, 183, 3, 0.65)',
          }}
        >
          <div />
        </FloatingProp>
      ))}
    </div>
  );
};
