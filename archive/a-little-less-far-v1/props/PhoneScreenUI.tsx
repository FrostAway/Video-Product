import React, { useId } from 'react';
import { PALETTE } from '../constants';

export type PhoneScreenMode =
  | 'call_timer'
  | 'missed_call'
  | 'chat_conflict'
  | 'flight_friday';

export interface PhoneScreenUIProps {
  mode: PhoneScreenMode;
  localFrame: number;
  caseColor?: 'beige' | 'black';
  width?: number;
  height?: number;
}

const STROKE = '#2E2836';

function formatCallTimer(localFrame: number): string {
  const baseSeconds = 2 * 3600 + 14 * 60 + 8; // 02:14:08
  const total = baseSeconds + Math.max(0, Math.floor(localFrame / 30));
  const hh = String(Math.floor(total / 3600)).padStart(2, '0');
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const PhoneScreenUI: React.FC<PhoneScreenUIProps> = ({
  mode,
  localFrame,
  caseColor = 'beige',
  width = 340,
  height = 680,
}) => {
  const uid = useId().replace(/:/g, '');
  const isBeige = caseColor === 'beige';
  const caseFill = isBeige ? '#DFD5C7' : '#252730';
  const bezelFill = isBeige ? '#36323B' : '#14161D';

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 340 680"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <clipPath id={`${uid}-screen`}>
          <rect x="24" y="24" width="292" height="632" rx="34" />
        </clipPath>
        <linearGradient id={`${uid}-callbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B273D" />
          <stop offset="100%" stopColor="#2E2538" />
        </linearGradient>
        <linearGradient id={`${uid}-coldbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1726" />
          <stop offset="100%" stopColor="#1C2C42" />
        </linearGradient>
        <linearGradient id={`${uid}-chatbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B2230" />
          <stop offset="100%" stopColor="#141924" />
        </linearGradient>
        <linearGradient id={`${uid}-flightbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7E8" />
          <stop offset="100%" stopColor="#F5E5CC" />
        </linearGradient>
        <linearGradient id={`${uid}-flighthdr`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PALETTE.goldenHour} />
          <stop offset="100%" stopColor={PALETTE.honey} />
        </linearGradient>
        <radialGradient id={`${uid}-coldglow`} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#7FB3D5" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#7FB3D5" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer Matte Phone Case */}
      <rect
        x="6"
        y="6"
        width="328"
        height="668"
        rx="48"
        fill={caseFill}
        stroke={STROKE}
        strokeWidth="3.5"
      />
      {/* Side power & volume buttons */}
      <rect x="334" y="165" width="5" height="62" rx="2" fill={caseFill} stroke={STROKE} strokeWidth="2" />
      <rect x="1" y="145" width="5" height="44" rx="2" fill={caseFill} stroke={STROKE} strokeWidth="2" />
      <rect x="1" y="202" width="5" height="44" rx="2" fill={caseFill} stroke={STROKE} strokeWidth="2" />

      {/* Inner Bezel */}
      <rect
        x="16"
        y="16"
        width="308"
        height="648"
        rx="40"
        fill={bezelFill}
        stroke={STROKE}
        strokeWidth="2.2"
      />

      {/* Active Screen Area */}
      <g clipPath={`url(#${uid}-screen)`}>
        {/* MODE 1: CALL TIMER (S13) */}
        {mode === 'call_timer' && (
          <g>
            <rect x="24" y="24" width="292" height="632" fill={`url(#${uid}-callbg)`} />
            {/* Warm subtle top glow */}
            <circle cx="170" cy="215" r="135" fill={PALETTE.warmLamp} opacity="0.14" />

            {/* Status bar */}
            <text x="52" y="54" fill="#DCE6EA" fontSize="13" fontWeight="600" fontFamily="Inter, Segoe UI, sans-serif">
              02:14
            </text>
            <rect x="262" y="43" width="24" height="11" rx="3" fill="none" stroke="#DCE6EA" strokeWidth="1.5" />
            <rect x="265" y="46" width="14" height="5" rx="1" fill="#F4B860" />

            {/* Caller Avatar */}
            <circle cx="170" cy="186" r="52" fill="#3A475E" stroke={PALETTE.honey} strokeWidth="2.5" />
            <circle cx="170" cy="174" r="18" fill="#F4D7C4" />
            <path d="M 140 226 Q 144 198 170 198 Q 196 198 200 226 Z" fill="#C8B398" />

            {/* Caller Label & Incrementing Timer */}
            <text
              x="170"
              y="272"
              textAnchor="middle"
              fill="#F7F1E5"
              fontSize="24"
              fontWeight="600"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              You
            </text>
            <text
              x="170"
              y="306"
              textAnchor="middle"
              fill={PALETTE.honey}
              fontSize="22"
              fontWeight="500"
              letterSpacing="1.5"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              {formatCallTimer(localFrame)}
            </text>

            {/* Animated SVG Audio Waveform */}
            <g transform="translate(65, 365)">
              {Array.from({ length: 19 }).map((_, idx) => {
                const wave =
                  0.3 +
                  0.7 *
                    Math.abs(
                      Math.sin(localFrame * 0.16 + idx * 0.55) *
                        Math.cos(localFrame * 0.07 + idx * 0.25)
                    );
                const barH = 10 + wave * 54;
                return (
                  <rect
                    key={`wf-${idx}`}
                    x={idx * 11.2}
                    y={(64 - barH) / 2}
                    width="6"
                    height={barH}
                    rx="3"
                    fill={idx % 2 === 0 ? PALETTE.honey : PALETTE.warmLamp}
                    opacity="0.88"
                  />
                );
              })}
            </g>

            {/* Call Controls */}
            {[95, 170, 245].map((bx, idx) => (
              <circle
                key={`ctl-${idx}`}
                cx={bx}
                cy="515"
                r="24"
                fill="rgba(255,255,255,0.12)"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
              />
            ))}
            <circle cx="170" cy="592" r="28" fill="#D9534F" />
            <path d="M 155 594 Q 170 584 185 594" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}

        {/* MODE 2: MISSED CALL LOCKSCREEN (S15) */}
        {mode === 'missed_call' && (
          <g>
            <rect x="24" y="24" width="292" height="632" fill={`url(#${uid}-coldbg)`} />
            <rect x="24" y="24" width="292" height="632" fill={`url(#${uid}-coldglow)`} />

            {/* Dim Lockscreen Clock */}
            <text
              x="170"
              y="156"
              textAnchor="middle"
              fill="#DCE6EA"
              fontSize="64"
              fontWeight="200"
              letterSpacing="2"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              02:15
            </text>
            <text
              x="170"
              y="186"
              textAnchor="middle"
              fill="#8DA4BC"
              fontSize="15"
              fontWeight="500"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              Thursday, November 14
            </text>

            {/* Cold-Lit Missed Call Notification Card */}
            <g transform={`translate(0, ${Math.max(0, 14 - localFrame * 1.4)})`}>
              <rect
                x="44"
                y="265"
                width="252"
                height="94"
                rx="18"
                fill="rgba(220, 230, 234, 0.14)"
                stroke="rgba(127, 179, 213, 0.55)"
                strokeWidth="1.8"
              />
              <circle cx="76" cy="312" r="18" fill="rgba(232, 93, 93, 0.25)" />
              <path d="M 69 306 L 83 318 M 83 306 L 69 318" stroke="#F07171" strokeWidth="2.8" strokeLinecap="round" />
              <text
                x="108"
                y="302"
                fill="#F07171"
                fontSize="16"
                fontWeight="700"
                fontFamily="Inter, Segoe UI, sans-serif"
              >
                Missed Call
              </text>
              <text
                x="108"
                y="326"
                fill="#DCE6EA"
                fontSize="14"
                fontWeight="400"
                fontFamily="Inter, Segoe UI, sans-serif"
              >
                From You · 02:15
              </text>
            </g>

            {/* Bottom Home Indicator */}
            <rect x="122" y="636" width="96" height="5" rx="2.5" fill="#7FB3D5" opacity="0.45" />
          </g>
        )}

        {/* MODE 3: CHAT CONFLICT (S16 — 3-beat minimalist sequence over 186 frames) */}
        {mode === 'chat_conflict' && (
          <g>
            <rect x="24" y="24" width="292" height="632" fill={`url(#${uid}-chatbg)`} />
            {/* Chat Header */}
            <rect x="24" y="24" width="292" height="82" fill="#222B3C" />
            <line x1="24" y1="106" x2="316" y2="106" stroke="#313D52" strokeWidth="1.5" />
            <text
              x="170"
              y="84"
              textAnchor="middle"
              fill="#EDF2F7"
              fontSize="18"
              fontWeight="600"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              You
            </text>

            {/* Beat 1 (frame >= 0): Incoming "I'm tired." */}
            <g opacity={Math.min(1, (localFrame + 6) / 10)}>
              <rect x="42" y="152" width="144" height="52" rx="18" fill="#2D374B" stroke="#3E4C66" strokeWidth="1.4" />
              <text x="62" y="184" fill="#F1F5F9" fontSize="18" fontFamily="Inter, Segoe UI, sans-serif">
                I&apos;m tired.
              </text>
            </g>

            {/* Beat 2 (frame >= 36): Outgoing "Of me?" */}
            {localFrame >= 36 && (
              <g opacity={Math.min(1, (localFrame - 36) / 10)}>
                <rect x="174" y="226" width="124" height="52" rx="18" fill="#4E6D8C" />
                <text x="196" y="258" fill="#FFFFFF" fontSize="18" fontFamily="Inter, Segoe UI, sans-serif">
                  Of me?
                </text>
              </g>
            )}

            {/* Beat 3a (frame 68..117): Animated typing indicator (...) pausing ~50 frames */}
            {localFrame >= 68 && localFrame < 118 && (
              <g>
                <rect x="42" y="302" width="88" height="46" rx="18" fill="#2D374B" stroke="#3E4C66" strokeWidth="1.4" />
                {[0, 1, 2].map((d) => {
                  const bounce = Math.sin(localFrame * 0.28 - d * 1.1) * 4;
                  return (
                    <circle
                      key={`dot-${d}`}
                      cx={68 + d * 18}
                      cy={325 + bounce}
                      r="5"
                      fill="#94A9C4"
                    />
                  );
                })}
              </g>
            )}

            {/* Beat 3b (frame >= 118): Incoming "No, love. I just need sleep." */}
            {localFrame >= 118 && (
              <g opacity={Math.min(1, (localFrame - 118) / 10)}>
                <rect x="42" y="302" width="234" height="74" rx="18" fill="#2D374B" stroke="#3E4C66" strokeWidth="1.4" />
                <text x="60" y="332" fill="#F1F5F9" fontSize="17" fontFamily="Inter, Segoe UI, sans-serif">
                  No, love. I just
                </text>
                <text x="60" y="357" fill="#F1F5F9" fontSize="17" fontFamily="Inter, Segoe UI, sans-serif">
                  need sleep.
                </text>
              </g>
            )}

            {/* Bottom Composer Bar */}
            <rect x="42" y="592" width="256" height="40" rx="20" fill="#232C3D" stroke="#334157" strokeWidth="1.4" />
            <text x="62" y="617" fill="#64748B" fontSize="14" fontFamily="Inter, Segoe UI, sans-serif">
              Message...
            </text>
          </g>
        )}

        {/* MODE 4: FLIGHT FRIDAY (S26) */}
        {mode === 'flight_friday' && (
          <g>
            <rect x="24" y="24" width="292" height="632" fill={`url(#${uid}-flightbg)`} />
            {/* Warm Golden Header */}
            <rect x="24" y="24" width="292" height="168" fill={`url(#${uid}-flighthdr)`} />
            <text
              x="170"
              y="88"
              textAnchor="middle"
              fill="#FFF9EE"
              fontSize="14"
              fontWeight="700"
              letterSpacing="3"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              BOARDING PASS
            </text>
            <text
              x="170"
              y="136"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="28"
              fontWeight="800"
              letterSpacing="2"
              fontFamily="Inter, Segoe UI, sans-serif"
            >
              FRIDAY NIGHT
            </text>

            {/* Boarding Card Body */}
            <rect x="44" y="216" width="252" height="310" rx="20" fill="#FFFFFF" stroke="#E6D5BE" strokeWidth="2" />

            {/* Departure -> Arrival Icons */}
            <text x="72" y="274" fill="#2E2836" fontSize="30" fontWeight="800" fontFamily="Inter, Segoe UI, sans-serif">
              TYO
            </text>
            <text x="268" y="274" textAnchor="end" fill="#2E2836" fontSize="30" fontWeight="800" fontFamily="Inter, Segoe UI, sans-serif">
              HME
            </text>
            <line x1="142" y1="264" x2="198" y2="264" stroke={PALETTE.goldenHour} strokeWidth="2.5" strokeDasharray="5 4" />
            {/* Animated Airplane Icon moving slightly */}
            <g transform={`translate(${164 + Math.sin(localFrame * 0.1) * 5}, 264)`}>
              <path d="M -8 -2 L 4 -2 L 10 0 L 4 2 L -8 2 L -5 0 Z M -2 -2 L -5 -9 L 1 -2 Z M -2 2 L -5 9 L 1 2 Z" fill={PALETTE.goldenHour} />
            </g>

            {/* Flight details */}
            <line x1="62" y1="316" x2="278" y2="316" stroke="#EDE2D2" strokeWidth="1.5" strokeDasharray="6 6" />
            <text x="72" y="352" fill="#8C7B6B" fontSize="12" fontWeight="700" fontFamily="Inter, Segoe UI, sans-serif">
              DEPARTURE
            </text>
            <text x="72" y="378" fill="#2E2836" fontSize="20" fontWeight="700" fontFamily="Inter, Segoe UI, sans-serif">
              21:40
            </text>
            <text x="268" y="352" textAnchor="end" fill="#8C7B6B" fontSize="12" fontWeight="700" fontFamily="Inter, Segoe UI, sans-serif">
              GATE
            </text>
            <text x="268" y="378" textAnchor="end" fill="#2E2836" fontSize="20" fontWeight="700" fontFamily="Inter, Segoe UI, sans-serif">
              B12
            </text>

            {/* Highlighted Tag */}
            <rect x="68" y="408" width="204" height="38" rx="10" fill="#FFF3DC" stroke={PALETTE.honey} strokeWidth="1.6" />
            <text x="170" y="432" textAnchor="middle" fill="#A65E2E" fontSize="14" fontWeight="700" fontFamily="Inter, Segoe UI, sans-serif">
              CONFIRMED · WINDOW 14A
            </text>

            {/* Minimalist Barcode */}
            <g transform="translate(76, 466)">
              {[0, 8, 14, 24, 30, 38, 48, 54, 66, 74, 82, 92, 100, 108, 118, 126, 134, 144, 152, 162, 174, 182].map(
                (bx, i) => (
                  <rect
                    key={`bc-${i}`}
                    x={bx}
                    y="0"
                    width={i % 3 === 0 ? 4.5 : 2.2}
                    height="36"
                    fill="#2E2836"
                  />
                )
              )}
            </g>
          </g>
        )}

        {/* Top Speaker Pill Notch */}
        <rect x="130" y="32" width="80" height="14" rx="7" fill="#14161D" />
      </g>
    </svg>
  );
};
