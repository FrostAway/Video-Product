import React, { useId } from 'react';
import { PALETTE } from '../constants';

const STROKE = '#2E2836';

export interface PropBaseProps {
  size?: number;
  frame?: number;
}

/** 1. Single Wireless Earbud (#F2F2EE) with subtle glowing connection LED */
export const EarbudProp: React.FC<PropBaseProps> = ({ size = 140, frame = 0 }) => {
  const pulse = 0.45 + 0.55 * Math.sin(frame * 0.14);
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" style={{ display: 'block' }}>
      {/* Soft shadow */}
      <ellipse cx="72" cy="118" rx="34" ry="8" fill="#000000" opacity="0.16" />
      {/* Stem */}
      <rect
        x="68"
        y="52"
        width="18"
        height="58"
        rx="9"
        transform="rotate(14 77 81)"
        fill="#F2F2EE"
        stroke={STROKE}
        strokeWidth="2.8"
      />
      {/* Earbud acoustic head */}
      <ellipse
        cx="60"
        cy="48"
        rx="28"
        ry="23"
        transform="rotate(-12 60 48)"
        fill="#F2F2EE"
        stroke={STROKE}
        strokeWidth="2.8"
      />
      {/* Inner silicone ear tip */}
      <ellipse cx="42" cy="52" rx="10" ry="14" fill="#E3E1D8" stroke={STROKE} strokeWidth="2.2" />
      {/* Subtle silver acoustic mesh */}
      <ellipse cx="64" cy="44" rx="7" ry="4" fill="#9AA4B0" />
      {/* Glowing connection LED */}
      <circle cx="77" cy="70" r="9" fill="#7FD1FF" opacity={0.35 * pulse} />
      <circle cx="77" cy="70" r="3.4" fill="#A8E4FF" opacity={0.6 + 0.4 * pulse} />
    </svg>
  );
};

/** 2. Ceramic Bowl (off-white #F5F0E6 with earthy brown rim #8D6E63) */
export const CeramicBowl: React.FC<PropBaseProps> = ({ size = 150 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 150 108" style={{ display: 'block' }}>
    <ellipse cx="75" cy="96" rx="46" ry="7" fill="#000000" opacity="0.16" />
    {/* Bowl foot ring */}
    <rect x="48" y="80" width="54" height="12" rx="4" fill="#E5DDD0" stroke={STROKE} strokeWidth="2.4" />
    {/* Bowl body */}
    <path
      d="M 16 32 C 16 74, 42 86, 75 86 C 108 86, 134 74, 134 32 Z"
      fill="#F5F0E6"
      stroke={STROKE}
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Soft cel-shading shadow crescent */}
    <path
      d="M 24 44 C 32 72, 56 80, 92 78 C 68 82, 34 76, 24 44 Z"
      fill="#E2D8C8"
    />
    {/* Top opening ellipse + earthy brown rim #8D6E63 */}
    <ellipse cx="75" cy="32" rx="59" ry="14" fill="#EAE2D4" stroke="#8D6E63" strokeWidth="5.5" />
    <ellipse cx="75" cy="32" rx="59" ry="14" fill="none" stroke={STROKE} strokeWidth="2.2" />
  </svg>
);

/** 3. Ceramic Cup (off-white #F5F0E6 with earthy brown rim #8D6E63) */
export const CeramicCup: React.FC<PropBaseProps> = ({ size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 130 130" style={{ display: 'block' }}>
    <ellipse cx="62" cy="114" rx="36" ry="7" fill="#000000" opacity="0.16" />
    {/* Cup Handle */}
    <path
      d="M 94 52 C 118 52, 118 88, 92 88"
      fill="none"
      stroke={STROKE}
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d="M 94 52 C 118 52, 118 88, 92 88"
      fill="none"
      stroke="#F5F0E6"
      strokeWidth="7"
      strokeLinecap="round"
    />
    {/* Cup Body */}
    <path
      d="M 26 36 L 32 104 Q 62 114 92 104 L 98 36 Z"
      fill="#F5F0E6"
      stroke={STROKE}
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Earthy brown rim #8D6E63 */}
    <ellipse cx="62" cy="36" rx="36" ry="10" fill="#E9E0D2" stroke="#8D6E63" strokeWidth="5" />
    <ellipse cx="62" cy="36" rx="36" ry="10" fill="none" stroke={STROKE} strokeWidth="2.2" />
  </svg>
);

/** 4. Flower Vase (clear glass jar with white daisies & pale yellow #F7D060 centers/stems) */
export const FlowerVase: React.FC<PropBaseProps> = ({ size = 160, frame = 0 }) => {
  const sway = Math.sin(frame * 0.05) * 2.5;
  const daisies = [
    { cx: 60 + sway, cy: 36, r: 11 },
    { cx: 92 + sway * 0.7, cy: 26, r: 12 },
    { cx: 116 + sway * 1.1, cy: 48, r: 10 },
  ];
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 160 192" style={{ display: 'block' }}>
      <ellipse cx="80" cy="180" rx="42" ry="7" fill="#000000" opacity="0.16" />
      {/* Stems inside & above jar */}
      <path
        d={`M ${60 + sway} 40 Q 72 95 76 168 M ${92 + sway * 0.7} 30 Q 86 95 82 168 M ${116 + sway * 1.1} 52 Q 96 105 88 168`}
        fill="none"
        stroke="#6F9468"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      {/* White Daisies with #F7D060 centers */}
      {daisies.map((d, idx) => (
        <g key={`daisy-${idx}`} transform={`translate(${d.cx}, ${d.cy})`}>
          {Array.from({ length: 8 }).map((_, p) => (
            <ellipse
              key={`pt-${p}`}
              cx="0"
              cy={-d.r}
              rx={d.r * 0.42}
              ry={d.r * 0.72}
              transform={`rotate(${p * 45})`}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth="1.5"
            />
          ))}
          <circle cx="0" cy="0" r={d.r * 0.56} fill="#F7D060" stroke={STROKE} strokeWidth="1.6" />
        </g>
      ))}
      {/* Clear Glass Jar */}
      <path
        d="M 52 94 H 108 L 116 114 V 168 Q 116 178 104 178 H 56 Q 44 178 44 168 V 114 Z"
        fill="#DCEEF7"
        fillOpacity="0.48"
        stroke={STROKE}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Water fill */}
      <path
        d="M 46 132 H 114 V 168 Q 114 176 104 176 H 56 Q 46 176 46 168 Z"
        fill="#A8D5EB"
        fillOpacity="0.38"
      />
      {/* Glass specular highlight */}
      <line x1="56" y1="116" x2="56" y2="164" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <rect x="49" y="88" width="62" height="10" rx="4" fill="#E8F4FA" fillOpacity="0.7" stroke={STROKE} strokeWidth="2.2" />
    </svg>
  );
};

/** 5. Cabin Suitcase (matte slate-grey #4A525F with optional animated zipProgress 0..1 for S26) */
export const SuitcaseProp: React.FC<PropBaseProps & { zipProgress?: number }> = ({
  size = 180,
  zipProgress = 1,
}) => {
  const clampedZip = Math.max(0, Math.min(1, zipProgress));
  const zipX = 36 + clampedZip * 108;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 180 207" style={{ display: 'block' }}>
      <ellipse cx="90" cy="196" rx="58" ry="8" fill="#000000" opacity="0.2" />
      {/* Retractable Telescopic Handle */}
      <path
        d="M 66 56 V 18 Q 66 10 74 10 H 106 Q 114 10 114 18 V 56"
        fill="none"
        stroke="#2E3440"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="64" y="8" width="52" height="10" rx="5" fill="#1F242D" stroke={STROKE} strokeWidth="2" />
      {/* Wheels */}
      <circle cx="52" cy="188" r="10" fill="#252A34" stroke={STROKE} strokeWidth="2.2" />
      <circle cx="128" cy="188" r="10" fill="#252A34" stroke={STROKE} strokeWidth="2.2" />
      {/* Matte Slate-Grey Body (#4A525F) */}
      <rect
        x="32"
        y="52"
        width="116"
        height="132"
        rx="18"
        fill="#4A525F"
        stroke={STROKE}
        strokeWidth="3"
      />
      {/* Vertical hard-shell ribs */}
      {[56, 78, 102, 124].map((rx) => (
        <line key={rx} x1={rx} y1="68" x2={rx} y2="168" stroke="#363D48" strokeWidth="4" strokeLinecap="round" />
      ))}
      {/* Zipper Track & Animated Pull (for S26 packing beat) */}
      <line x1="36" y1="58" x2="144" y2="58" stroke="#232830" strokeWidth="3.5" strokeDasharray="4 3" />
      <line x1="36" y1="58" x2={zipX} y2="58" stroke={PALETTE.honey} strokeWidth="3" />
      <rect x={zipX - 6} y="53" width="12" height="12" rx="3" fill={PALETTE.honey} stroke={STROKE} strokeWidth="1.8" />
    </svg>
  );
};

/** 6. Tea Cup With Animated Rising Steam (for S13 alongside PhoneScreenUI) */
export const TeaCupWithSteam: React.FC<PropBaseProps> = ({ size = 150, frame = 0 }) => {
  const s1 = (frame * 1.4) % 42;
  const s2 = (frame * 1.4 + 21) % 42;
  return (
    <svg width={size} height={size} viewBox="0 0 150 150" style={{ display: 'block' }}>
      {/* Animated rising steam wisps */}
      {[
        { x: 58, shift: s1 },
        { x: 76, shift: s2 },
        { x: 92, shift: (s1 + 12) % 42 },
      ].map((w, idx) => {
        const op = Math.sin((w.shift / 42) * Math.PI) * 0.65;
        const yBase = 62 - w.shift * 0.7;
        return (
          <path
            key={`stm-${idx}`}
            d={`M ${w.x} ${yBase} Q ${w.x - 8} ${yBase - 14} ${w.x + 4} ${yBase - 28} Q ${w.x + 10} ${yBase - 38} ${w.x - 2} ${yBase - 46}`}
            fill="none"
            stroke="#FFF7E6"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
      {/* Saucer */}
      <ellipse cx="75" cy="128" rx="54" ry="12" fill="#E8E0D2" stroke={STROKE} strokeWidth="2.5" />
      {/* Handle */}
      <path d="M 106 84 C 128 84, 128 112, 102 112" fill="none" stroke={STROKE} strokeWidth="10" strokeLinecap="round" />
      <path d="M 106 84 C 128 84, 128 112, 102 112" fill="none" stroke="#F5F0E6" strokeWidth="5.5" strokeLinecap="round" />
      {/* Cup Body */}
      <path
        d="M 40 72 C 42 114, 56 124, 75 124 C 94 124, 108 114, 110 72 Z"
        fill="#F5F0E6"
        stroke={STROKE}
        strokeWidth="2.6"
      />
      {/* Warm Tea Surface & Brown Rim */}
      <ellipse cx="75" cy="72" rx="35" ry="9" fill="#C9874E" stroke="#8D6E63" strokeWidth="4" />
      <ellipse cx="75" cy="72" rx="35" ry="9" fill="none" stroke={STROKE} strokeWidth="2" />
    </svg>
  );
};

/* ============================================================================
 * REUSABLE ATMOSPHERIC OVERLAYS
 * ============================================================================ */

export const RainOverlay: React.FC<{
  frame: number;
  density?: number;
  opacity?: number;
}> = ({ frame, density = 42, opacity = 0.45 }) => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 1920 1080"
    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
  >
    {Array.from({ length: density }).map((_, idx) => {
      const x = ((idx * 173 + frame * 18) % 2100) - 90;
      const y = ((idx * 119 + frame * 36) % 1200) - 60;
      const len = 34 + (idx % 4) * 16;
      return (
        <line
          key={`rain-${idx}`}
          x1={x}
          y1={y}
          x2={x - len * 0.25}
          y2={y + len}
          stroke="#DCEEFB"
          strokeWidth={idx % 3 === 0 ? 2.2 : 1.4}
          strokeLinecap="round"
          opacity={opacity}
        />
      );
    })}
  </svg>
);

export const BokehOverlay: React.FC<{
  frame: number;
  color?: string;
  opacity?: number;
}> = ({ frame, color = PALETTE.honey, opacity = 0.35 }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <radialGradient id={`${uid}-bk`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7DE" stopOpacity="0.85" />
          <stop offset="55%" stopColor={color} stopOpacity="0.5" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 12 }).map((_, idx) => {
        const cx = ((idx * 241 + frame * (2.5 + (idx % 3))) % 2120) - 100;
        const cy = 140 + ((idx * 179) % 800) + Math.sin(frame * 0.04 + idx) * 18;
        const r = 32 + (idx % 5) * 18;
        return (
          <circle
            key={`bk-${idx}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={`url(#${uid}-bk)`}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
};

export const LightLeakTransition: React.FC<{
  progress: number;
  color?: string;
}> = ({ progress, color = PALETTE.honey }) => {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(1, progress));
  const intensity = Math.sin(clamped * Math.PI);
  const shiftX = (clamped - 0.5) * 900;
  if (intensity <= 0.01) return null;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <radialGradient id={`${uid}-leak`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFF8E2" stopOpacity={0.9 * intensity} />
          <stop offset="45%" stopColor={color} stopOpacity={0.65 * intensity} />
          <stop offset="100%" stopColor="#E07A5F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx={960 + shiftX}
        cy="540"
        rx="1150"
        ry="780"
        fill={`url(#${uid}-leak)`}
      />
    </svg>
  );
};
