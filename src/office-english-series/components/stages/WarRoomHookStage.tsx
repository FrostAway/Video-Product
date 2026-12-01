import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export interface WarRoomHookStageProps {
  /** Character rendered behind the control console desk. */
  children?: React.ReactNode;
  /** Physical button/device mounted on the foreground control console housing. */
  consoleProps?: React.ReactNode;
  /** Optional label for the mounted physical red button when `disableMorphToSend` is true (default: 'NUKE REPLY'). */
  buttonLabel?: string;
  /** When true, keeps the physical red button mounted without morphing to blue Send (default: false). */
  disableMorphToSend?: boolean;
  /** Optional pulse/shake intensity (0..1) on beat accents when `disableMorphToSend` is true. */
  buttonPulse?: number;
}

/**
 * Dramatic dark steel bunker / command-center stage for cold opens.
 * Includes caution hazard stripes, flashing red siren beacons,
 * and a foreground control console desk where a launch button sits physically mounted.
 */
export const WarRoomHookStage: React.FC<WarRoomHookStageProps> = ({
  children,
  consoleProps,
  buttonLabel = 'NUKE REPLY',
  disableMorphToSend = false,
  buttonPulse = 0,
}) => {
  const frame = useCurrentFrame();
  const sirenPulse = Math.sin(frame * 0.35) * 0.5 + 0.5;
  const beaconAngle = (frame * 8) % 360;

  return (
    <AbsoluteFill style={{ backgroundColor: '#09090B', overflow: 'hidden' }}>
      {/* Bunker Steel Back Wall */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="warroom-bg" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#3F0D12" />
            <stop offset="60%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>
          <pattern
            id="hazard-stripes"
            width="48"
            height="48"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="24" height="48" fill="#FACC15" />
            <rect x="24" width="24" height="48" fill="#18181B" />
          </pattern>
        </defs>

        <rect width={1080} height={1920} fill="url(#warroom-bg)" />

        {/* Vertical riveted steel wall panels */}
        {[180, 540, 900].map((px) => (
          <line
            key={px}
            x1={px}
            y1={42}
            x2={px}
            y2={1220}
            stroke="#27272A"
            strokeWidth={4}
          />
        ))}
        <rect
          x={90}
          y={160}
          width={900}
          height={460}
          rx={18}
          fill="#111827"
          stroke="#27272A"
          strokeWidth={4}
          opacity={0.75}
        />

        {/* Emergency Siren Light Cones */}
        <g opacity={0.18 + sirenPulse * 0.24}>
          <polygon
            points="110,95 -40,860 360,860"
            fill="#EF4444"
            transform={`rotate(${Math.sin(beaconAngle * (Math.PI / 180)) * 14}, 110, 95)`}
          />
          <polygon
            points="970,95 720,860 1120,860"
            fill="#EF4444"
            transform={`rotate(${-Math.sin(beaconAngle * (Math.PI / 180)) * 14}, 970, 95)`}
          />
        </g>

        {/* Top Hazard Stripe Bar */}
        <rect x={0} y={0} width={1080} height={34} fill="url(#hazard-stripes)" />
        <line x1={0} y1={34} x2={1080} y2={34} stroke="#000000" strokeWidth={4} />

        {/* Left & Right Emergency Siren Beacons */}
        {[110, 970].map((bx, idx) => (
          <g key={idx} transform={`translate(${bx}, 80)`}>
            <rect
              x={-34}
              y={-46}
              width={68}
              height={22}
              rx={6}
              fill="#334155"
              stroke="#0F172A"
              strokeWidth={4}
            />
            <path
              d="M-26,-24 C-26,-4 26,-4 26,-24 Z"
              fill={sirenPulse > 0.5 ? '#EF4444' : '#991B1B'}
              stroke="#0F172A"
              strokeWidth={4}
              transform="scale(1,-1) translate(0, 48)"
            />
            <circle
              cx={0}
              cy={-2}
              r={26}
              fill={sirenPulse > 0.45 ? '#EF4444' : '#B91C1C'}
              stroke="#0F172A"
              strokeWidth={4}
            />
            <circle
              cx={-7}
              cy={-9}
              r={7}
              fill="#FCA5A5"
              opacity={0.4 + sirenPulse * 0.5}
            />
          </g>
        ))}
      </svg>

      {/* Subtle Crimson Backlight Halo Behind Character's Head/Hair */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 590,
          width: 640,
          height: 640,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(239, 68, 68, 0.28) 0%, rgba(185, 28, 28, 0.12) 45%, rgba(15, 23, 42, 0) 72%)',
          pointerEvents: 'none',
        }}
      />

      {/* Character Layer (behind foreground console) */}
      {children}

      {/* Foreground Heavy Metal Control Console Desk (y = 1140..1920) */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <pattern
            id="console-hazard"
            width="48"
            height="48"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="24" height="48" fill="#FACC15" />
            <rect x="24" width="24" height="48" fill="#18181B" />
          </pattern>
        </defs>

        {/* Console top bevel */}
        <polygon
          points="0,1150 1080,1150 1080,1260 0,1260"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth={5}
        />
        {/* Console hazard trim */}
        <rect
          x={0}
          y={1260}
          width={1080}
          height={26}
          fill="url(#console-hazard)"
        />
        <line x1={0} y1={1286} x2={1080} y2={1286} stroke="#0F172A" strokeWidth={5} />

        {/* Console lower body */}
        <rect
          x={0}
          y={1286}
          width={1080}
          height={634}
          fill="#1E293B"
        />

        {/* Subtle industrial control-panel details (rivets, vents, indicator LEDs) */}
        <rect
          x={44}
          y={1324}
          width={992}
          height={540}
          rx={20}
          fill="#172030"
          stroke="#0F172A"
          strokeWidth={4}
        />
        {/* Corner rivets */}
        {[
          [72, 1352],
          [1008, 1352],
          [72, 1836],
          [1008, 1836],
        ].map(([rx, ry], idx) => (
          <circle
            key={idx}
            cx={rx}
            cy={ry}
            r={8}
            fill="#475569"
            stroke="#0F172A"
            strokeWidth={3}
          />
        ))}
        {/* Recessed horizontal vents */}
        {[1360, 1384, 1408].map((vy) => (
          <rect
            key={vy}
            x={130}
            y={vy}
            width={220}
            height={10}
            rx={5}
            fill="#0F172A"
          />
        ))}
        {/* Tiny status indicator LEDs */}
        {[
          { x: 820, color: '#EF4444' },
          { x: 860, color: '#FACC15' },
          { x: 900, color: '#22C55E' },
        ].map((led, i) => (
          <circle
            key={i}
            cx={led.x}
            cy={1380}
            r={9}
            fill={led.color}
            stroke="#0F172A"
            strokeWidth={3}
            opacity={i === 0 ? 0.55 + sirenPulse * 0.45 : 0.75}
          />
        ))}

        {/* Recessed Protective Metal Housing for Launch Button */}
        <rect
          x={270}
          y={1075}
          width={540}
          height={165}
          rx={26}
          fill="#0F172A"
          stroke="#475569"
          strokeWidth={5}
        />
        <rect
          x={292}
          y={1094}
          width={496}
          height={128}
          rx={18}
          fill="#1E293B"
          stroke="#000000"
          strokeWidth={3}
        />
      </svg>

      {/* Mounted Button / Console Props Layer */}
      {(consoleProps || disableMorphToSend) && (
        <div
          style={{
            position: 'absolute',
            top: disableMorphToSend ? 1094 : 938,
            left: 0,
            right: 0,
            height: disableMorphToSend ? 128 : undefined,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {disableMorphToSend ? (
            <div
              style={{
                padding: '20px 66px',
                borderRadius: 20,
                background: 'linear-gradient(180deg, #EF4444 0%, #B91C1C 100%)',
                border: '5px solid #18181B',
                boxShadow:
                  '0 10px 0 #7F1D1D, 0 18px 36px rgba(239, 68, 68, 0.45)',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 52,
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '0.06em',
                textShadow: '0 3px 0 #7F1D1D',
                transform: `translateY(-4px) scale(${1 + buttonPulse * 0.1}) translateX(${Math.sin(frame * 2.5) * buttonPulse * 8}px)`,
              }}
            >
              {buttonLabel}
            </div>
          ) : (
            consoleProps
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
