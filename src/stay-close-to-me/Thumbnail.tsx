import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MVCharacterA } from './characters/MVCharacterA';
import { MVCharacterB } from './characters/MVCharacterB';

const RAIN_STREAKS = Array.from({ length: 28 }, (_, i) => {
  const s1 = Math.sin((i + 3) * 18.73) * 43758.5453;
  const s2 = Math.sin((i + 3) * 41.29) * 43758.5453;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  return {
    id: i,
    x: 20 + f1 * 620,
    y: 20 + f2 * 620,
    len: 28 + (i % 3) * 18,
    op: 0.16 + f2 * 0.24,
  };
});

/**
 * YouTube Thumbnail (1280x720): "STAY CLOSE TO ME — The Last Night Train"
 * Split-mood composition: Rainy night station (left) transitioning into golden dawn (right),
 * featuring Character A & Character B sitting together with clean left-side title typography.
 */
export const Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#060D1A', overflow: 'hidden' }}>
      {/* Background: Rainy Night (left) -> Golden Dawn Horizon (right) */}
      <svg width="1280" height="720" viewBox="0 0 1280 720">
        <defs>
          <linearGradient id="thumb-sky" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#060D1A" />
            <stop offset="42%" stopColor="#0F2342" />
            <stop offset="72%" stopColor="#F59E0B" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
          <radialGradient id="thumb-sun" cx="78%" cy="42%" r="48%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#FEF08A" stopOpacity="0.6" />
            <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#060D1A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="thumb-left-vignette" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#040812" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#040812" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#040812" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={1280} height={720} fill="url(#thumb-sky)" />
        <rect x={0} y={0} width={1280} height={720} fill="url(#thumb-sun)" />

        {/* Rising Sun Disc & Ocean Horizon on Right */}
        <circle cx={995} cy={300} r={84} fill="#FFFBEB" opacity={0.92} />
        <rect x={0} y={470} width={1280} height={250} fill="#0B192E" opacity={0.84} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={995 - (120 - i * 18) / 2}
            y={485 + i * 18}
            width={120 - i * 18}
            height={5}
            rx={2.5}
            fill="#FEF08A"
            opacity={0.75 - i * 0.1}
          />
        ))}

        {/* Rain Streaks on Left Night Side */}
        {RAIN_STREAKS.map((r) => (
          <line
            key={r.id}
            x1={r.x}
            y1={r.y}
            x2={r.x - 10}
            y2={r.y + r.len}
            stroke="#BAE6FD"
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={r.op}
          />
        ))}

        {/* Stylized Night Train Silhouette along Lower Horizon */}
        <g transform="translate(520, 445)">
          <rect
            x={0}
            y={0}
            width={820}
            height={140}
            rx={16}
            fill="#131E30"
            stroke="#09111E"
            strokeWidth={4}
          />
          <line x1={14} y1={3} x2={806} y2={3} stroke="#FEF08A" strokeWidth={4} opacity={0.85} />
          <rect x={0} y={96} width={820} height={10} fill="#F59E0B" opacity={0.85} />
          {[55, 200, 345, 490, 635].map((wx) => (
            <rect
              key={wx}
              x={wx}
              y={24}
              width={104}
              height={54}
              rx={8}
              fill="#FDE68A"
              stroke="#09111E"
              strokeWidth={3.5}
              opacity={0.9}
            />
          ))}
        </g>

        {/* Left Contrast Scrim for Crisp Title Legibility */}
        <rect x={0} y={0} width={860} height={720} fill="url(#thumb-left-vignette)" />
      </svg>

      {/* Characters A & B on Right-Center (Waist-Up, Seated Together) */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <svg
          width="1280"
          height="720"
          viewBox="0 0 1280 720"
          style={{ overflow: 'visible' }}
        >
          {/* Soft warm backlight halo behind characters */}
          <ellipse cx={910} cy={410} rx={240} ry={220} fill="#FEF08A" opacity={0.18} />

          <g transform="rotate(4 815 470)">
            <MVCharacterA
              idSuffix="thumb-a"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearJacket={true}
              lipSyncMode="NONE"
              expression="softSmile"
              lightingTheme="goldenSunset"
              x={815}
              y={535}
              scale={1.58}
            />
          </g>

          <g transform="translate(-52, 0) rotate(-14 1035 510)">
            <MVCharacterB
              idSuffix="thumb-b"
              angle="3/4"
              facing="right"
              locomotion="idle"
              wearBeanie={true}
              hoodieColor="#A85C68"
              lipSyncMode="NONE"
              expression="softSmile"
              lightingTheme="goldenSunset"
              x={1035}
              y={588}
              scale={1.48}
            />
          </g>

          {/* Clean Warm-Lit Foreground Bench/Seatback Mask */}
          <rect
            x={640}
            y={530}
            width={620}
            height={210}
            rx={16}
            fill="#1A121B"
            stroke="#4A1C24"
            strokeWidth={4}
          />
          <line
            x1={658}
            y1={533}
            x2={1242}
            y2={533}
            stroke="#FDBA74"
            strokeWidth={3}
            opacity={0.55}
          />
        </svg>
      </AbsoluteFill>

      {/* Left-Side Bold YouTube Title Typography */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 138,
          maxWidth: 640,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: '"Segoe UI", system-ui, sans-serif',
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.22em',
            color: '#FDE047',
            textShadow: '0 2px 10px rgba(0,0,0,0.85)',
          }}
        >
          ORIGINAL ANIMATED MV
        </div>

        <div
          style={{
            fontFamily: '"Segoe UI", system-ui, sans-serif',
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            color: '#FFFFFF',
            textShadow: '0 6px 24px rgba(0, 0, 0, 0.9)',
          }}
        >
          STAY CLOSE
          <br />
          <span style={{ color: '#FDE047' }}>TO ME</span>
        </div>

        <div
          style={{
            width: 96,
            height: 5,
            borderRadius: 3,
            background: 'linear-gradient(90deg, #FDE047 0%, #FB923C 100%)',
            marginTop: 4,
          }}
        />

        <div
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 32,
            fontStyle: 'italic',
            fontWeight: 500,
            color: '#E2E8F0',
            textShadow: '0 3px 14px rgba(0, 0, 0, 0.9)',
          }}
        >
          The Last Night Train
        </div>
      </div>
    </AbsoluteFill>
  );
};
