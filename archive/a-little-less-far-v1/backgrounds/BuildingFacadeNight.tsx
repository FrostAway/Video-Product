import React, { useId } from 'react';
import { PALETTE } from '../constants';

export interface BuildingFacadeNightProps {
  silhouetteMode: 'alone' | 'hug';
  showTitle?: boolean;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  frame: number;
}

const STROKE = '#2E2836';

const SKY_STARS = [
  { x: 140, y: 82, r: 2.2, p: 0.1 },
  { x: 310, y: 145, r: 1.8, p: 1.2 },
  { x: 470, y: 74, r: 2.6, p: 2.1 },
  { x: 650, y: 132, r: 1.7, p: 0.6 },
  { x: 830, y: 65, r: 2.1, p: 1.8 },
  { x: 1080, y: 95, r: 2.5, p: 2.6 },
  { x: 1260, y: 60, r: 1.9, p: 0.9 },
  { x: 1450, y: 138, r: 2.3, p: 1.5 },
  { x: 1640, y: 88, r: 2.0, p: 2.9 },
  { x: 1790, y: 162, r: 1.8, p: 0.4 },
  { x: 220, y: 240, r: 1.6, p: 1.7 },
  { x: 1720, y: 260, r: 2.2, p: 2.3 },
  { x: 96, y: 190, r: 1.5, p: 2.4 },
  { x: 1845, y: 112, r: 2.0, p: 1.1 },
];

export const BuildingFacadeNight: React.FC<BuildingFacadeNightProps> = ({
  silhouetteMode,
  showTitle = false,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  frame,
}) => {
  const rawUid = useId().replace(/:/g, '');
  const uid = `facade-${rawUid}`;
  const bgTransform = `translate(${(-cameraX * 0.35).toFixed(2)}, ${(-cameraY * 0.35).toFixed(2)})`;
  const mgTransform = `translate(${(-cameraX).toFixed(2)}, ${(-cameraY).toFixed(2)})`;
  const fgTransform = `translate(${(-cameraX * 1.25).toFixed(2)}, ${(-cameraY * 1.25).toFixed(2)})`;
  const zoomTransform =
    zoom !== 1
      ? `translate(960, 540) scale(${zoom}) translate(-960, -540)`
      : undefined;

  const glowPulse = 0.92 + Math.sin(frame * 0.05) * 0.08;
  const tvFlicker = 0.22 + 0.12 * Math.sin(frame * 0.31) * Math.cos(frame * 0.17);
  const cloudDrift = (frame * 0.35) % 460;
  const cols = 5;
  const rows = 4;
  // Hero window: center column (idx 2), lower-center third (row 2)
  const heroCol = 2;
  const heroRow = 2;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}-nightsky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090F1E" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1B2842" />
        </linearGradient>
        <radialGradient id={`${uid}-heroglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F9C77B" stopOpacity={0.76 * glowPulse} />
          <stop offset="45%" stopColor={PALETTE.honey} stopOpacity={0.3 * glowPulse} />
          <stop offset="100%" stopColor={PALETTE.honey} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-facade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1F2A3E" />
          <stop offset="100%" stopColor="#131B2A" />
        </linearGradient>
        <linearGradient id={`${uid}-mooncloud`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9DB8DC" stopOpacity="0" />
          <stop offset="50%" stopColor="#C4D8F0" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#9DB8DC" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={zoomTransform}>
        {/* BG: Starry Deep-Navy Sky, Moonlit Drifting Clouds & Distant City */}
        <g data-layer="BG" transform={bgTransform}>
          <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-nightsky)`} />
          {SKY_STARS.map((s, idx) => (
            <circle
              key={`st-${idx}`}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#FFF9EB"
              opacity={0.45 + 0.55 * Math.sin(frame * 0.07 + s.p)}
            />
          ))}
          {/* Crescent Moon */}
          <circle cx="1588" cy="166" r="74" fill="#FFF3D1" opacity="0.08" />
          <path
            d="M 1575 140 A 38 38 0 1 0 1622 186 A 30 30 0 1 1 1575 140 Z"
            fill="#FFF3D1"
            opacity="0.92"
          />
          {/* Slow-drifting translucent night clouds catching faint moonlight */}
          <g transform={`translate(${(cloudDrift - 180).toFixed(1)}, 0)`}>
            <ellipse cx="420" cy="215" rx="260" ry="34" fill={`url(#${uid}-mooncloud)`} />
            <ellipse cx="1440" cy="195" rx="310" ry="42" fill={`url(#${uid}-mooncloud)`} />
            <ellipse cx="1020" cy="245" rx="220" ry="26" fill={`url(#${uid}-mooncloud)`} />
          </g>
          {/* Distant neighboring silhouettes */}
          <rect x="-100" y="740" width="420" height="360" fill="#101829" />
          <rect x="1600" y="700" width="440" height="400" fill="#101829" />
        </g>

        {/* MG: Detailed Modern Apartment Building Facade */}
        <g data-layer="MG" transform={mgTransform}>
          {/* Main Building Body */}
          <rect
            x="330"
            y="290"
            width="1260"
            height="840"
            rx="6"
            fill={`url(#${uid}-facade)`}
            stroke={STROKE}
            strokeWidth="3"
          />

          {/* Concrete architectural panel seam grid (low contrast) */}
          <g stroke="#0D1422" strokeWidth="1.6" opacity="0.45">
            {[495, 677, 859].map((hy) => (
              <line key={`hseam-${hy}`} x1="330" y1={hy} x2="1590" y2={hy} />
            ))}
            {[582, 834, 1086, 1338].map((vx) => (
              <line key={`vseam-${vx}`} x1={vx} y1="290" x2={vx} y2="1120" />
            ))}
          </g>

          {/* Roof parapet & low-contrast rooftop silhouettes (water tank, vent pipes, antenna) */}
          <rect x="315" y="272" width="1290" height="24" rx="3" fill="#253247" stroke={STROKE} strokeWidth="2.5" />
          {/* Rooftop water tank */}
          <rect x="405" y="218" width="96" height="42" rx="6" fill="#1A2436" stroke={STROKE} strokeWidth="2" />
          <line x1="422" y1="260" x2="422" y2="272" stroke="#1A2436" strokeWidth="6" />
          <line x1="484" y1="260" x2="484" y2="272" stroke="#1A2436" strokeWidth="6" />
          {/* Rooftop vent pipes & penthouse stairwell */}
          <rect x="640" y="236" width="120" height="36" fill="#1B2538" stroke={STROKE} strokeWidth="2" />
          <path d="M 1180 272 V 242 Q 1180 232 1192 232" fill="none" stroke="#28354A" strokeWidth="7" strokeLinecap="round" />
          <path d="M 1218 272 V 248 Q 1218 238 1230 238" fill="none" stroke="#28354A" strokeWidth="6" strokeLinecap="round" />
          {/* Antenna with subtle blinking red tip */}
          <line x1="1450" y1="272" x2="1450" y2="188" stroke="#334155" strokeWidth="3.5" />
          <line x1="1434" y1="218" x2="1466" y2="218" stroke="#334155" strokeWidth="2.4" />
          <circle cx="1450" cy="186" r="4" fill="#F26444" opacity={0.45 + 0.55 * Math.sin(frame * 0.12)} />

          {/* 5x4 Window Grid with Iron Balcony Railings & AC Condenser Units */}
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const wx = 382 + c * 252;
              const wy = 345 + r * 182;
              const w = 148;
              const h = 114;
              const isHero = r === heroRow && c === heroCol;
              // Subtle subordinate neighboring life in 3 off-center windows
              const isTvFlicker = (r === 0 && c === 4) || (r === 3 && c === 0);
              const isMutedLamp = r === 1 && c === 1;
              const hasAcUnit = !isHero && ((r + c * 2) % 3 === 0);

              return (
                <g key={`win-${r}-${c}`}>
                  {/* Subtle window recess shadow */}
                  <rect x={wx - 4} y={wy - 4} width={w + 8} height={h + 8} rx="5" fill="#0D1422" opacity="0.55" />

                  {/* Window glass */}
                  <rect
                    x={wx}
                    y={wy}
                    width={w}
                    height={h}
                    rx="4"
                    fill={
                      isHero
                        ? '#F9C77B'
                        : isTvFlicker
                          ? '#263852'
                          : isMutedLamp
                            ? '#35313E'
                            : '#1F293B'
                    }
                    stroke={STROKE}
                    strokeWidth="2.5"
                  />

                  {/* Subtle subordinate TV flicker or muted lamp glow */}
                  {isTvFlicker && (
                    <rect
                      x={wx + 4}
                      y={wy + 4}
                      width={w - 8}
                      height={h - 8}
                      rx="3"
                      fill="#7FB3D5"
                      opacity={tvFlicker}
                    />
                  )}
                  {isMutedLamp && (
                    <rect
                      x={wx + 4}
                      y={wy + 4}
                      width={w - 8}
                      height={h - 8}
                      rx="3"
                      fill="#C99B68"
                      opacity="0.16"
                    />
                  )}

                  {/* Mullion */}
                  <line
                    x1={wx + w / 2}
                    y1={wy}
                    x2={wx + w / 2}
                    y2={wy + h}
                    stroke={isHero ? '#8C6239' : '#0F172A'}
                    strokeWidth={isHero ? '2.5' : '2'}
                  />

                  {/* Hero Honey-Lit Window Silhouette (alone vs hug) */}
                  {isHero && (
                    <g>
                      <path d={`M ${wx} ${wy} H ${wx + 24} Q ${wx + 18} ${wy + 55} ${wx + 28} ${wy + h} H ${wx} Z`} fill="#E09F5A" opacity="0.7" />
                      <path d={`M ${wx + w - 24} ${wy} H ${wx + w} V ${wy + h} H ${wx + w - 28} Q ${wx + w - 18} ${wy + 55} ${wx + w - 24} ${wy} Z`} fill="#E09F5A" opacity="0.7" />

                      {silhouetteMode === 'alone' ? (
                        <g fill="#3A2A2D" opacity="0.88">
                          <circle cx={wx + 74} cy={wy + 46} r="13" />
                          <circle cx={wx + 86} cy={wy + 52} r="6" />
                          <path d={`M ${wx + 56} ${wy + h} Q ${wx + 58} ${wy + 66} ${wx + 74} ${wy + 64} Q ${wx + 90} ${wy + 66} ${wx + 92} ${wy + h} Z`} />
                        </g>
                      ) : (
                        <g fill="#3A2A2D" opacity="0.88">
                          <circle cx={wx + 66} cy={wy + 40} r="13" />
                          <circle cx={wx + 84} cy={wy + 50} r="11.5" />
                          <circle cx={wx + 94} cy={wy + 55} r="5.5" />
                          <path d={`M ${wx + 48} ${wy + h} Q ${wx + 50} ${wy + 58} ${wx + 74} ${wy + 58} Q ${wx + 98} ${wy + 62} ${wx + 102} ${wy + h} Z`} />
                        </g>
                      )}
                    </g>
                  )}

                  {/* Scattered Exterior AC Condenser Units on Ledges */}
                  {hasAcUnit && (
                    <g data-part="ac-condenser">
                      <rect
                        x={wx + w + 12}
                        y={wy + h - 24}
                        width="38"
                        height="26"
                        rx="3"
                        fill="#2A3548"
                        stroke={STROKE}
                        strokeWidth="1.8"
                      />
                      <circle cx={wx + w + 26} cy={wy + h - 11} r="8" fill="#171E2C" stroke="#3C4A63" strokeWidth="1.2" />
                    </g>
                  )}

                  {/* Concrete Balcony Ledge + Delicate Iron Balcony Railing */}
                  <rect
                    x={wx - 16}
                    y={wy + h + 14}
                    width={w + 32}
                    height="10"
                    rx="2"
                    fill="#263348"
                    stroke={STROKE}
                    strokeWidth="2"
                  />
                  {/* Iron top handrail & delicate vertical spindles */}
                  <line
                    x1={wx - 14}
                    y1={wy + h - 14}
                    x2={wx + w + 14}
                    y2={wy + h - 14}
                    stroke={isHero ? '#F9C77B' : '#3C4B64'}
                    strokeWidth={isHero ? '2.8' : '2.2'}
                    opacity={isHero ? 0.9 : 0.78}
                  />
                  {Array.from({ length: 11 }).map((_, sp) => {
                    const spx = wx - 12 + sp * ((w + 24) / 10);
                    return (
                      <line
                        key={`sp-${sp}`}
                        x1={spx}
                        y1={wy + h - 14}
                        x2={spx}
                        y2={wy + h + 14}
                        stroke={isHero ? '#4A3A3A' : '#182233'}
                        strokeWidth="1.8"
                      />
                    );
                  })}
                </g>
              );
            })
          )}
        </g>

        {/* FG: Hero Window Warm Bloom, Foreground Power Lines & Optional Opening Title */}
        <g data-layer="FG" transform={fgTransform}>
          <circle
            cx={382 + heroCol * 252 + 74}
            cy={345 + heroRow * 182 + 57}
            r="270"
            fill={`url(#${uid}-heroglow)`}
          />

          {/* Thin diagonal foreground power lines crossing lower frame edge for cinematic depth */}
          <g fill="none" stroke="#080D18" opacity="0.72">
            <path d="M -120 965 Q 640 1015 1980 865" strokeWidth="2.6" />
            <path d="M -120 1005 Q 720 1045 1980 912" strokeWidth="1.8" />
          </g>

          {showTitle && (
            <g>
              <text
                x="960"
                y="168"
                textAnchor="middle"
                fill="#F7F1E5"
                fontSize="54"
                fontWeight="300"
                letterSpacing="16"
                fontFamily='"Inter", "Segoe UI", sans-serif'
                style={{ filter: 'drop-shadow(0px 4px 16px rgba(15,23,42,0.75))' }}
              >
                A LITTLE LESS FAR
              </text>
              <line
                x1="840"
                y1="196"
                x2="1080"
                y2="196"
                stroke={PALETTE.honey}
                strokeWidth="1.5"
                opacity="0.7"
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
