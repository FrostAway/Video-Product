import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export type TaiMotorbikeState = 'parked' | 'idle' | 'riding';

/**
 * Local-space (scale = 1, nose facing SCREEN-LEFT, total length ~440px = 1.15x Bác Tài height)
 * anchors exported for `@pinla/character-kit` IK & seat placement.
 */
export const TAI_MOTORBIKE_ANCHORS = {
  seatSideways: { x: 18, y: -96 },
  seatStraddle: { x: 14, y: -102 },
  handlebarGripLeft: { x: -112, y: -162 },
  handlebarGripRight: { x: -96, y: -156 },
  footrestLeft: { x: 4, y: -28 },
  footrestRight: { x: 16, y: -24 },
  ignition: { x: -82, y: -124 },
  exhaustTip: { x: 204, y: -42 },
} as const;

export interface ExhaustSmokeProps {
  x: number;
  y: number;
  /** Elapsed time in seconds since smoke burst started (dissolves over 1.2s). */
  timeSec: number;
  /** Caller-given drift vector in px over 1.2s (e.g. `{ x: 160, y: -60 }`). */
  drift?: { x: number; y: number };
  /** Overall scale (default 1.0 = big enough to engulf head & shoulders). */
  scale?: number;
  /** Loop continuously (useful for idle puffs) vs one-shot 1.2s burst. */
  loop?: boolean;
}

/**
 * 5 round exhaust smoke puffs (#9E9E9E -> #D6D6D6) growing and drifting in caller-given direction,
 * dissolving over 1.2s.
 */
export const ExhaustSmoke: React.FC<ExhaustSmokeProps> = ({
  x,
  y,
  timeSec,
  drift = { x: 150, y: -55 },
  scale = 1,
  loop = false,
}) => {
  const duration = 1.2;
  const puffs = [
    { delay: 0.0, baseR: 26, endR: 72, dy: -6 },
    { delay: 0.14, baseR: 22, endR: 64, dy: 12 },
    { delay: 0.28, baseR: 28, endR: 78, dy: -16 },
    { delay: 0.42, baseR: 20, endR: 58, dy: 6 },
    { delay: 0.56, baseR: 24, endR: 68, dy: -4 },
  ];

  return (
    <g data-prop="exhaust_smoke" transform={`translate(${x}, ${y}) scale(${scale})`}>
      {puffs.map((p, idx) => {
        const rawT = (timeSec - p.delay) / duration;
        const t = loop ? ((rawT % 1) + 1) % 1 : Math.max(0, Math.min(1, rawT));
        if (!loop && (rawT < 0 || rawT > 1)) return null;
        const ease = 1 - Math.pow(1 - t, 2);
        const r = p.baseR + (p.endR - p.baseR) * ease;
        const px = drift.x * ease;
        const py = drift.y * ease + p.dy * ease;
        const opacity = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.82);
        const fill = t < 0.45 ? '#9E9E9E' : '#D6D6D6';
        return (
          <circle
            key={idx}
            cx={px}
            cy={py}
            r={r}
            fill={fill}
            stroke="#5C6168"
            strokeWidth={2.5}
            opacity={opacity * 0.88}
          />
        );
      })}
    </g>
  );
};

export interface TaiMotorbikeProps {
  x?: number;
  y?: number;
  scale?: number;
  /** Direction the bike faces ('left' = nose toward SCREEN-LEFT, 'right' = mirrored). */
  facing?: 'left' | 'right';
  state?: TaiMotorbikeState;
  /** Global time in seconds (drives idle jitter, XE ÔM sign swing, wheel spin, riding accel). */
  timeSec?: number;
  /** Time in seconds since `'riding'` state started (for 0.6s ease-in acceleration). */
  rideTimeSec?: number;
  strokeColor?: string;
}

/**
 * Bác Tài's generic old underbone moped (440px long at scale=1, nose toward SCREEN-LEFT when facing='left').
 * No brand, no logo, blank number plate #D9D9D9, faded blue #4E6E8E + chipped patches #9AA3A8,
 * duct-taped black seat, BIKE-RIGHT mirror only, BIKE-LEFT broken stub, and swinging "XE ÔM" sign.
 */
export const TaiMotorbike: React.FC<TaiMotorbikeProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = 'left',
  state = 'parked',
  timeSec = 0,
  rideTimeSec = 0,
  strokeColor = '#1E1A18',
}) => {
  const dir = facing === 'left' ? 1 : -1;
  const leanDeg = state === 'parked' ? -8 : 0;
  const jitterX = state === 'idle' ? Math.sin(timeSec * 52) * 1.4 : 0;
  const jitterY = state === 'idle' ? Math.cos(timeSec * 64) * 1.6 : 0;

  // Riding ease-in acceleration over 0.6s
  const rideNorm = state === 'riding' ? Math.max(0, rideTimeSec) / 0.6 : 0;
  const rideOffsetX =
    state === 'riding'
      ? -dir * (rideNorm <= 1 ? 260 * rideNorm * rideNorm : 260 + 520 * (rideNorm - 1))
      : 0;

  // XE ÔM cardboard sign: ~6° base tilt, swings ±8° with slight lag when engine runs or bike moves
  const signSwing =
    state === 'parked'
      ? 6
      : state === 'idle'
        ? 6 + Math.sin(timeSec * 14 - 0.6) * 8
        : 12 + Math.sin(timeSec * 18 - 0.8) * 8;

  const wheelSpinDeg = state === 'riding' ? -(rideTimeSec * 720) : 0;

  const renderWheel = (cx: number, cy: number) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${wheelSpinDeg})`}>
      <circle cx={0} cy={0} r={46} fill="#1E1E1E" stroke={strokeColor} strokeWidth={4} />
      <circle cx={0} cy={0} r={30} fill="#A9A9A9" stroke={strokeColor} strokeWidth={3} />
      <circle cx={0} cy={0} r={9} fill="#5C6168" stroke={strokeColor} strokeWidth={2.5} />
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1={-28}
          y1={0}
          x2={28}
          y2={0}
          stroke="#4A4E54"
          strokeWidth={2}
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
  );

  return (
    <g
      data-prop="tai_motorbike"
      data-state={state}
      transform={`translate(${x + rideOffsetX + jitterX}, ${y + jitterY}) scale(${dir * scale}, ${scale}) rotate(${leanDeg})`}
    >
      {/* Side stand (only down when parked) */}
      {state === 'parked' && (
        <line
          x1={26}
          y1={-32}
          x2={52}
          y2={4}
          stroke="#2A2A2A"
          strokeWidth={6}
          strokeLinecap="round"
        />
      )}

      {/* Idle regular exhaust puffs */}
      {state === 'idle' && (
        <ExhaustSmoke
          x={TAI_MOTORBIKE_ANCHORS.exhaustTip.x + 8}
          y={TAI_MOTORBIKE_ANCHORS.exhaustTip.y}
          timeSec={timeSec}
          drift={{ x: 52, y: -22 }}
          scale={0.34}
          loop
        />
      )}

      {/* Rear & Front Wheels */}
      {renderWheel(146, -46)}
      {renderWheel(-146, -46)}

      {/* Rear mudguard & blank number plate frame #D9D9D9 */}
      <path
        d="M 105 -86 Q 160 -100, 198 -64 L 186 -54 Q 154 -84, 108 -74 Z"
        fill="#2A2A2A"
        stroke={strokeColor}
        strokeWidth={3.2}
      />
      <rect
        x={176}
        y={-106}
        width={34}
        height={24}
        rx={3}
        fill="#D9D9D9"
        stroke={strokeColor}
        strokeWidth={2.6}
        transform="rotate(14, 193, -94)"
      />

      {/* Exhaust pipe on BIKE-RIGHT (camera-facing when nose toward SCREEN-LEFT) */}
      <path
        d="M -28 -36 L 122 -36 L 198 -44 L 204 -32 L 120 -22 L -28 -24 Z"
        fill="#8C8C8C"
        stroke={strokeColor}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <path
        d="M 176 -41 L 204 -44 L 208 -32 L 176 -28 Z"
        fill="#3A3A3A"
        stroke={strokeColor}
        strokeWidth={2.5}
      />

      {/* Underbone frame + faded blue #4E6E8E body + chipped paint patches #9AA3A8 */}
      <path
        d="M -140 -66 L -116 -144 L -74 -144 L -64 -76 L 14 -72 L 136 -94 L 176 -84 L 166 -62 L 42 -48 L -58 -48 L -118 -56 Z"
        fill="#4E6E8E"
        stroke={strokeColor}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Chipped paint patches */}
      <path
        d="M 68 -80 Q 84 -86, 98 -78 Q 90 -68, 72 -72 Z"
        fill="#9AA3A8"
        opacity={0.85}
      />
      <path
        d="M -102 -120 Q -92 -128, -84 -116 Q -94 -110, -104 -114 Z"
        fill="#9AA3A8"
        opacity={0.8}
      />
      {/* Scratched front fairing */}
      <path
        d="M -132 -126 L -110 -120 M -128 -114 L -106 -110"
        stroke="#C5CDD4"
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Footrests */}
      <rect x={-4} y={-32} width={28} height={9} rx={3} fill="#2A2A2A" stroke={strokeColor} strokeWidth={2.4} />

      {/* Black seat #222222 + diagonal silver duct-tape patch #BFBFBF */}
      <path
        d="M -46 -94 Q 16 -104, 118 -96 Q 134 -94, 132 -82 L -40 -78 Z"
        fill="#222222"
        stroke={strokeColor}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      <polygon
        points="22,-100 44,-98 34,-80 12,-82"
        fill="#BFBFBF"
        stroke="#6B7280"
        strokeWidth={1.6}
      />

      {/* Front fork & headlight */}
      <line x1={-106} y1={-144} x2={-146} y2={-46} stroke="#8C8C8C" strokeWidth={8} strokeLinecap="round" />
      <line x1={-106} y1={-144} x2={-146} y2={-46} stroke={strokeColor} strokeWidth={2.5} strokeLinecap="round" />
      <path
        d="M -136 -152 L -118 -156 L -120 -136 L -138 -138 Z"
        fill="#F5F2DC"
        stroke={strokeColor}
        strokeWidth={3}
      />

      {/* Chrome handlebar #BFC4C8 */}
      <path
        d="M -108 -144 L -106 -166 L -88 -164"
        fill="none"
        stroke={strokeColor}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d="M -108 -144 L -106 -166 L -88 -164"
        fill="none"
        stroke="#BFC4C8"
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Grips */}
      <rect x={-96} y={-169} width={16} height={9} rx={3} fill="#1E1E1E" />

      {/* BIKE-LEFT mirror: broken stub */}
      <line x1={-110} y1={-164} x2={-118} y2={-180} stroke="#5C6168" strokeWidth={4} strokeLinecap="round" />
      {/* BIKE-RIGHT mirror: intact single mirror */}
      <path d="M -98 -164 L -86 -196 L -74 -198" fill="none" stroke="#BFC4C8" strokeWidth={3.5} strokeLinecap="round" />
      <ellipse cx={-70} cy={-198} rx={12} ry={8} fill="#D5E3EE" stroke={strokeColor} strokeWidth={2.6} />

      {/* "XE ÔM" cardboard sign tied with red string #C0392B, swinging ±8° */}
      <g transform={`translate(-100, -158) rotate(${signSwing})`}>
        {/* Red plastic string */}
        <path d="M -14 0 L -18 18 M 14 0 L 18 18" stroke="#C0392B" strokeWidth={2.4} />
        {/* Cardboard #C9A46A with torn edges #A8854F */}
        <path
          d="M -36 16 L 36 14 L 38 38 L 32 48 L -34 50 L -39 32 Z"
          fill="#C9A46A"
          stroke={strokeColor}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <path d="M -32 20 L 30 19" stroke="#A8854F" strokeWidth={1.6} />
        {/* Handwritten XE ÔM (always upright/readable in mirror if facing='right') */}
        <text
          x={0}
          y={40}
          textAnchor="middle"
          fill="#1C1C1C"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={16}
          fontWeight={900}
          transform={dir < 0 ? 'scale(-1, 1)' : undefined}
        >
          XE ÔM
        </text>
      </g>
    </g>
  );
};
