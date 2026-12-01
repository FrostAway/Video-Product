import React, { useId } from 'react';
import { PALETTE } from '../constants';

export type ApartmentBAngle =
  | 'desk_window'
  | 'entry_door'
  | 'kitchen'
  | 'bedroom_sofa';

export type ApartmentBLighting =
  | 'act1_night'
  | 'act2_cold_dark'
  | 'act4_honey_warm';

export interface ApartmentBProps {
  angle: ApartmentBAngle;
  lighting: ApartmentBLighting;
  lampOn?: boolean;
  doorOpen?: boolean;
  sweaterOnHook?: boolean;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  frame?: number;
}

const STROKE = '#2E2836';

interface LightingPalette {
  wallTop: string;
  wallBot: string;
  floorTop: string;
  floorBot: string;
  wood: string;
  woodDark: string;
  skyTop: string;
  skyBot: string;
  horizonGlow: string;
  curtain: string;
  curtainFold: string;
  ambientOverlay: string;
  ambientOpacity: number;
  glowColor: string;
  glowOpacity: number;
  aoOpacity: number;
}

function getLightingPalette(
  lighting: ApartmentBLighting,
  lampOn: boolean
): LightingPalette {
  switch (lighting) {
    case 'act2_cold_dark':
      return {
        wallTop: '#232B3A',
        wallBot: '#1C222D',
        floorTop: '#3C363B',
        floorBot: '#29252B',
        wood: '#453B38',
        woodDark: '#2E282A',
        skyTop: '#0B1220',
        skyBot: '#182438',
        horizonGlow: '#2A405C',
        curtain: '#364154',
        curtainFold: '#263042',
        ambientOverlay: '#7FB3D5',
        ambientOpacity: 0.16,
        glowColor: '#7FB3D5',
        glowOpacity: 0.28,
        aoOpacity: 0.42,
      };
    case 'act4_honey_warm':
      return {
        wallTop: '#F9E6C8',
        wallBot: '#EBC99E',
        floorTop: '#C99B6B',
        floorBot: '#A8794D',
        wood: '#8F6242',
        woodDark: '#6A462F',
        skyTop: '#262447',
        skyBot: '#5A3D5C',
        horizonGlow: '#E08E55',
        curtain: '#F7E7D0',
        curtainFold: '#DFC7A5',
        ambientOverlay: '#E07A5F',
        ambientOpacity: 0.14,
        glowColor: PALETTE.honey,
        glowOpacity: 0.46,
        aoOpacity: 0.26,
      };
    case 'act1_night':
    default:
      return {
        wallTop: lampOn ? '#56596E' : '#2C3344',
        wallBot: lampOn ? '#3A3E52' : '#202634',
        floorTop: lampOn ? '#614D43' : '#453A36',
        floorBot: lampOn ? '#433531' : '#302826',
        wood: lampOn ? '#5D4334' : '#44352E',
        woodDark: lampOn ? '#3E2B23' : '#2D2320',
        skyTop: '#0B1222',
        skyBot: PALETTE.nightBlue,
        horizonGlow: '#4C3D52',
        curtain: lampOn ? '#6A6E85' : '#3E4759',
        curtainFold: lampOn ? '#505469' : '#2C3445',
        ambientOverlay: lampOn ? '#151D30' : '#121929',
        ambientOpacity: lampOn ? 0.18 : 0.28,
        glowColor: PALETTE.warmLamp,
        glowOpacity: lampOn ? 0.72 : 0.08,
        aoOpacity: 0.36,
      };
  }
}

const FAR_SKYLINE = [
  { x: 140, w: 145, h: 355 },
  { x: 310, w: 185, h: 420 },
  { x: 525, w: 130, h: 310 },
  { x: 690, w: 205, h: 465 },
  { x: 925, w: 165, h: 385 },
  { x: 1120, w: 195, h: 440 },
  { x: 1345, w: 155, h: 340 },
  { x: 1530, w: 175, h: 390 },
];

const MID_SKYLINE = [
  { x: 190, w: 115, h: 275, antenna: true },
  { x: 335, w: 145, h: 345, antenna: false },
  { x: 505, w: 120, h: 255, antenna: true },
  { x: 648, w: 165, h: 385, antenna: true },
  { x: 838, w: 130, h: 295, antenna: false },
  { x: 990, w: 150, h: 340, antenna: true },
  { x: 1165, w: 125, h: 260, antenna: false },
  { x: 1320, w: 165, h: 365, antenna: true },
  { x: 1510, w: 140, h: 290, antenna: false },
];

const STARS = [
  { x: 245, y: 130, r: 2.2, phase: 0.2 },
  { x: 415, y: 125, r: 1.8, phase: 1.1 },
  { x: 595, y: 165, r: 2.4, phase: 2.0 },
  { x: 780, y: 135, r: 1.6, phase: 0.7 },
  { x: 930, y: 155, r: 2.2, phase: 1.9 },
  { x: 1125, y: 128, r: 2.0, phase: 2.8 },
  { x: 1245, y: 168, r: 1.7, phase: 0.5 },
  { x: 1495, y: 135, r: 2.3, phase: 1.5 },
  { x: 1660, y: 158, r: 1.9, phase: 2.3 },
];

export const ApartmentB: React.FC<ApartmentBProps> = ({
  angle,
  lighting,
  lampOn = lighting !== 'act2_cold_dark',
  doorOpen = false,
  sweaterOnHook = true,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  frame = 0,
}) => {
  const rawUid = useId().replace(/:/g, '');
  const uid = `aptB-${angle}-${rawUid}`;
  const pal = getLightingPalette(lighting, lampOn);

  const bgTransform = `translate(${(-cameraX * 0.35).toFixed(2)}, ${(-cameraY * 0.35).toFixed(2)})`;
  const mgTransform = `translate(${(-cameraX).toFixed(2)}, ${(-cameraY).toFixed(2)})`;
  const fgTransform = `translate(${(-cameraX * 1.35).toFixed(2)}, ${(-cameraY * 1.35).toFixed(2)})`;
  const zoomTransform =
    zoom !== 1
      ? `translate(960, 540) scale(${zoom}) translate(-960, -540)`
      : undefined;

  const curtainSway = Math.sin(frame * 0.04) * 4.5;
  const lampPulse = 0.94 + Math.sin(frame * 0.06) * 0.06;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="68%" stopColor={pal.skyBot} />
          <stop offset="100%" stopColor={pal.horizonGlow} />
        </linearGradient>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.wallTop} />
          <stop offset="100%" stopColor={pal.wallBot} />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.floorTop} />
          <stop offset="100%" stopColor={pal.floorBot} />
        </linearGradient>
        <linearGradient id={`${uid}-ao-down`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0D0B14" stopOpacity={pal.aoOpacity} />
          <stop offset="100%" stopColor="#0D0B14" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-lampglow`} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={pal.glowColor}
            stopOpacity={pal.glowOpacity * lampPulse}
          />
          <stop
            offset="55%"
            stopColor={pal.glowColor}
            stopOpacity={pal.glowOpacity * 0.35 * lampPulse}
          />
          <stop offset="100%" stopColor={pal.glowColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-halllight`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#FFF6DF" stopOpacity="0.96" />
          <stop offset="45%" stopColor={PALETTE.honey} stopOpacity="0.62" />
          <stop offset="100%" stopColor="#E07A5F" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={zoomTransform}>
        {/* BG LAYER: 3-Layer Night Skyline, Horizon Glow, Blinking Rooftop Lights & Stars */}
        <g data-layer="BG" transform={bgTransform}>
          <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-sky)`} />
          {STARS.map((s, idx) => {
            const twinkle = 0.42 + 0.58 * Math.sin(frame * 0.08 + s.phase);
            return (
              <circle
                key={`star-${idx}`}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#FFF8E7"
                opacity={twinkle}
              />
            );
          })}
          {/* Far hazy indigo skyline layer */}
          <g opacity="0.48">
            {FAR_SKYLINE.map((b, idx) => (
              <rect
                key={`farb-${idx}`}
                x={b.x}
                y={740 - b.h}
                width={b.w}
                height={b.h}
                fill="#18233A"
              />
            ))}
          </g>
          {/* Mid-ground buildings with antennas & blinking aviation lights */}
          {MID_SKYLINE.map((b, idx) => {
            const topY = 740 - b.h;
            const blink = 0.25 + 0.75 * Math.max(0, Math.sin(frame * 0.1 + idx * 1.3));
            return (
              <g key={`bldg-${idx}`}>
                {b.antenna && (
                  <>
                    <line
                      x1={b.x + b.w * 0.5}
                      y1={topY}
                      x2={b.x + b.w * 0.5}
                      y2={topY - 34}
                      stroke="#2B3B59"
                      strokeWidth="2.2"
                    />
                    <circle
                      cx={b.x + b.w * 0.5}
                      cy={topY - 36}
                      r="3.2"
                      fill="#FF6B6B"
                      opacity={blink}
                    />
                  </>
                )}
                <rect
                  x={b.x}
                  y={topY}
                  width={b.w}
                  height={b.h}
                  fill="#0F1727"
                  stroke="#1D2B45"
                  strokeWidth="1.5"
                />
                {Array.from({ length: 5 }).map((_, row) =>
                  Array.from({ length: 3 }).map((__, col) => {
                    const lit = (idx * 7 + row * 3 + col) % 4 === 0;
                    if (!lit) return null;
                    return (
                      <rect
                        key={`w-${row}-${col}`}
                        x={b.x + 15 + col * ((b.w - 30) / 3)}
                        y={topY + 20 + row * 40}
                        width={14}
                        height={20}
                        rx={2}
                        fill={
                          lighting === 'act2_cold_dark'
                            ? '#6D8FB0'
                            : (row + col) % 2 === 0
                              ? '#F4C97A'
                              : '#E8A866'
                        }
                        opacity={0.72}
                      />
                    );
                  })
                )}
              </g>
            );
          })}
          {/* Soft warm city glow along horizon */}
          <rect
            x="-160"
            y="530"
            width="2240"
            height="140"
            fill={lighting === 'act2_cold_dark' ? '#3B5678' : PALETTE.warmLamp}
            opacity="0.14"
          />
        </g>

        {/* MG LAYER: Walls, Oak Floor, Baseboard AO, and Lived-In Angle Furniture */}
        <g data-layer="MG" transform={mgTransform}>
          {angle === 'desk_window' && (
            <>
              {/* Wall with window cutout */}
              <path
                d="M -160 -120 H 2080 V 820 H -160 Z M 220 110 H 1280 V 640 H 220 Z"
                fill={`url(#${uid}-wall)`}
                fillRule="evenodd"
                stroke={STROKE}
                strokeWidth="2.5"
              />
              {/* Oak Floor + Subtle Floorboard Grain Lines */}
              <rect
                x="-160"
                y="820"
                width="2240"
                height="340"
                fill={`url(#${uid}-floor)`}
                stroke={STROKE}
                strokeWidth="2.5"
              />
              <rect x="-160" y="796" width="2240" height="26" fill={pal.woodDark} stroke={STROKE} strokeWidth="2" />
              {/* Baseboard AO shadow */}
              <rect x="-160" y="822" width="2240" height="28" fill={`url(#${uid}-ao-down)`} />
              {[868, 924, 986, 1048].map((fy, i) => (
                <g key={fy} opacity="0.26">
                  <line x1="-160" y1={fy} x2="2080" y2={fy} stroke={STROKE} strokeWidth="1.4" />
                  <line x1={260 + i * 240} y1={fy} x2={260 + i * 240} y2={fy + 56} stroke={STROKE} strokeWidth="1.1" />
                  <line x1={980 + i * 190} y1={fy} x2={980 + i * 190} y2={fy + 56} stroke={STROKE} strokeWidth="1.1" />
                </g>
              ))}

              {/* Textured Woven Rug under the Desk */}
              <g data-part="desk-rug">
                <ellipse cx="835" cy="942" rx="510" ry="58" fill="#0D0B14" opacity="0.18" />
                <ellipse
                  cx="835"
                  cy="936"
                  rx="500"
                  ry="52"
                  fill={lighting === 'act2_cold_dark' ? '#2F3646' : '#7E6E64'}
                  stroke={STROKE}
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="835"
                  cy="936"
                  rx="455"
                  ry="40"
                  fill="none"
                  stroke="#D9CBB7"
                  strokeWidth="2.5"
                  strokeDasharray="10 8"
                  opacity="0.4"
                />
              </g>

              {/* Faint warm lamp reflection on window glass */}
              {lampOn && (
                <g opacity="0.16">
                  <ellipse cx="1095" cy="545" rx="95" ry="62" fill={PALETTE.warmLamp} />
                  <polygon points="270,110 385,110 245,640 220,640" fill="#FFFFFF" opacity="0.25" />
                </g>
              )}

              {/* Window frame */}
              <rect x="212" y="102" width="1076" height="546" fill="none" stroke={pal.wood} strokeWidth="16" />
              <rect x="220" y="110" width="1060" height="530" fill="none" stroke={STROKE} strokeWidth="2.5" />
              <line x1="750" y1="110" x2="750" y2="640" stroke={pal.wood} strokeWidth="10" />
              <line x1="750" y1="110" x2="750" y2="640" stroke={STROKE} strokeWidth="2" />
              <rect x="195" y="640" width="1110" height="20" rx="4" fill={pal.wood} stroke={STROKE} strokeWidth="2.5" />
              <rect x="200" y="660" width="1100" height="16" fill={`url(#${uid}-ao-down)`} />

              {/* Window Curtains strictly BEHIND desk & desk lamp (with soft fabric folds) */}
              <g data-part="window-curtains">
                <path
                  d={`M 185 88 H 302 Q ${286 + curtainSway} 395 ${308 + curtainSway * 1.4} 682 H 185 Z`}
                  fill={pal.curtain}
                  opacity="0.93"
                  stroke={STROKE}
                  strokeWidth="2.2"
                />
                <path
                  d={`M 225 92 Q ${218 + curtainSway * 0.6} 390 ${228 + curtainSway} 678 M 266 92 Q ${256 + curtainSway * 0.8} 390 ${272 + curtainSway * 1.2} 678`}
                  fill="none"
                  stroke={pal.curtainFold}
                  strokeWidth="3"
                  opacity="0.6"
                />
                <path
                  d={`M 1198 88 H 1315 V 682 H ${1190 + curtainSway} Q ${1212 + curtainSway * 0.7} 395 1198 88 Z`}
                  fill={pal.curtain}
                  opacity="0.93"
                  stroke={STROKE}
                  strokeWidth="2.2"
                />
                <path
                  d={`M 1236 92 Q ${1244 + curtainSway * 0.6} 390 ${1232 + curtainSway * 0.8} 678 M 1278 92 Q ${1282 + curtainSway * 0.4} 390 ${1276 + curtainSway * 0.5} 678`}
                  fill="none"
                  stroke={pal.curtainFold}
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect x="172" y="82" width="1156" height="10" rx="5" fill={pal.woodDark} stroke={STROKE} strokeWidth="2" />
              </g>

              {/* Wall Frame + Polaroid Photos Taped with Pastel Washi Tape */}
              <rect x="1414" y="216" width="220" height="170" rx="6" fill="#0D0B14" opacity="0.22" />
              <rect x="1410" y="210" width="220" height="170" rx="6" fill="#F7F1E5" stroke={pal.wood} strokeWidth="10" />
              <rect x="1410" y="210" width="220" height="170" rx="6" fill="none" stroke={STROKE} strokeWidth="2.2" />
              <circle cx="1520" cy="290" r="36" fill={PALETTE.honey} opacity="0.78" />
              <path d="M 1430 355 Q 1500 315 1610 355" fill="none" stroke={PALETTE.sweater} strokeWidth="6" strokeLinecap="round" />

              {/* Polaroid photos & notes taped beside shelf */}
              <g data-part="wall-polaroids">
                <g transform="translate(1665, 225) rotate(6)">
                  <rect x="0" y="0" width="76" height="90" rx="3" fill="#FAF6EE" stroke={STROKE} strokeWidth="1.8" />
                  <rect x="7" y="8" width="62" height="58" fill="#89A8C2" />
                  <circle cx="48" cy="26" r="10" fill="#F7D060" />
                  <rect x="20" y="-7" width="36" height="12" rx="2" fill="#F4B8A8" opacity="0.88" />
                </g>
                <g transform="translate(1690, 330) rotate(-5)">
                  <rect x="0" y="0" width="72" height="86" rx="3" fill="#FAF6EE" stroke={STROKE} strokeWidth="1.8" />
                  <rect x="7" y="8" width="58" height="54" fill="#5D6E64" />
                  <rect x="18" y="-7" width="36" height="12" rx="2" fill="#B8D8BA" opacity="0.88" />
                </g>
                <g transform="translate(1345, 295) rotate(-7)">
                  <rect x="0" y="0" width="44" height="44" rx="2" fill="#F7E5A8" stroke={STROKE} strokeWidth="1.5" />
                  <line x1="8" y1="15" x2="35" y2="15" stroke={STROKE} strokeWidth="1.2" opacity="0.5" />
                  <line x1="8" y1="25" x2="30" y2="25" stroke={STROKE} strokeWidth="1.2" opacity="0.5" />
                </g>
              </g>

              {/* Wall Shelf with Under-Shelf AO + Books + Trailing Pothos Plant */}
              <rect x="1374" y="473" width="324" height="22" fill={`url(#${uid}-ao-down)`} />
              <rect x="1370" y="455" width="330" height="18" rx="4" fill={pal.wood} stroke={STROKE} strokeWidth="2.2" />
              <rect x="1400" y="395" width="24" height="60" rx="2" fill="#5D6E64" stroke={STROKE} strokeWidth="2" />
              <rect x="1426" y="405" width="20" height="50" rx="2" fill="#C88B68" stroke={STROKE} strokeWidth="2" />
              <rect x="1448" y="390" width="26" height="65" rx="2" fill="#4A5A70" stroke={STROKE} strokeWidth="2" />
              <rect x="1478" y="402" width="18" height="53" rx="2" transform="rotate(8 1487 428)" fill="#D9B789" stroke={STROKE} strokeWidth="1.8" />

              {/* Soft Trailing Pothos Plant with Cascading Vines */}
              <g data-part="pothos-plant">
                <path d="M 1612 455 L 1602 418 H 1658 L 1648 455 Z" fill="#C98A6B" stroke={STROKE} strokeWidth="2" />
                <ellipse cx="1630" cy="418" rx="28" ry="6" fill="#B57558" stroke={STROKE} strokeWidth="1.8" />
                {/* Cascading vines */}
                <path
                  d="M 1624 416 Q 1600 402 1588 432 Q 1576 472 1588 518 M 1636 416 Q 1666 404 1678 442 Q 1692 486 1676 544 M 1630 416 Q 1638 455 1630 502"
                  fill="none"
                  stroke="#496B50"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Soft heart-shaped pothos leaves */}
                {[
                  { x: 1602, y: 408, r: -25 },
                  { x: 1586, y: 446, r: -55 },
                  { x: 1584, y: 486, r: -35 },
                  { x: 1590, y: 522, r: -15 },
                  { x: 1656, y: 414, r: 30 },
                  { x: 1678, y: 454, r: 48 },
                  { x: 1684, y: 498, r: 32 },
                  { x: 1674, y: 542, r: 18 },
                  { x: 1632, y: 462, r: 10 },
                  { x: 1628, y: 500, r: -12 },
                ].map((lf, i) => (
                  <ellipse
                    key={`plf-${i}`}
                    cx={lf.x}
                    cy={lf.y}
                    rx="11"
                    ry="6.5"
                    transform={`rotate(${lf.r} ${lf.x} ${lf.y})`}
                    fill={i % 2 === 0 ? '#5F8766' : '#749E79'}
                    stroke={STROKE}
                    strokeWidth="1.5"
                  />
                ))}
              </g>

              {/* Contact Shadows under Desk Legs */}
              <ellipse cx="363" cy="918" rx="34" ry="8" fill="#0D0B14" opacity={pal.aoOpacity} />
              <ellipse cx="1318" cy="918" rx="34" ry="8" fill="#0D0B14" opacity={pal.aoOpacity} />

              {/* Study Desk */}
              <rect x="310" y="685" width="1060" height="28" rx="5" fill={pal.wood} stroke={STROKE} strokeWidth="2.5" />
              <rect x="315" y="713" width="1050" height="18" fill={`url(#${uid}-ao-down)`} />
              <rect x="350" y="713" width="26" height="205" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              <rect x="1305" y="713" width="26" height="205" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              <rect x="1080" y="713" width="225" height="150" rx="4" fill={pal.wood} stroke={STROKE} strokeWidth="2.2" />
              <line x1="1080" y1="788" x2="1305" y2="788" stroke={STROKE} strokeWidth="2" />
              <circle cx="1192" cy="750" r="5" fill="#E8D7BC" stroke={STROKE} strokeWidth="1.6" />
              <circle cx="1192" cy="825" r="5" fill="#E8D7BC" stroke={STROKE} strokeWidth="1.6" />

              {/* Lived-In Desk Clutter: Half-Closed Laptop, Pen Cup, Open Notebook, Water Glass */}
              {/* Half-closed laptop on left */}
              <g data-part="desk-laptop">
                <ellipse cx="475" cy="686" rx="95" ry="5" fill="#0D0B14" opacity="0.28" />
                <rect x="392" y="676" width="166" height="9" rx="3" fill="#B5C0C8" stroke={STROKE} strokeWidth="2" />
                <polygon points="396,676 544,676 516,626 376,626" fill="#DCE4E8" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
                <line x1="406" y1="670" x2="536" y2="670" stroke={STROKE} strokeWidth="1.2" opacity="0.5" />
              </g>

              {/* Open Notebook with subtle page lines */}
              <g data-part="desk-notebook">
                <ellipse cx="725" cy="686" rx="88" ry="5" fill="#0D0B14" opacity="0.24" />
                <path d="M 640 684 Q 682 674 725 683 Q 768 674 810 684 L 802 670 Q 764 662 725 670 Q 686 662 648 670 Z" fill="#F5F0E6" stroke={STROKE} strokeWidth="2" />
                <line x1="725" y1="670" x2="725" y2="684" stroke={STROKE} strokeWidth="1.4" opacity="0.5" />
                <line x1="822" y1="682" x2="878" y2="677" stroke="#3B4758" strokeWidth="3.8" strokeLinecap="round" />
              </g>

              {/* Pen Cup */}
              <g data-part="desk-pencup">
                <ellipse cx="945" cy="686" rx="22" ry="4.5" fill="#0D0B14" opacity="0.26" />
                <line x1="937" y1="646" x2="932" y2="622" stroke="#E07A5F" strokeWidth="4" strokeLinecap="round" />
                <line x1="947" y1="646" x2="950" y2="618" stroke="#5D6E64" strokeWidth="4" strokeLinecap="round" />
                <line x1="955" y1="646" x2="964" y2="626" stroke="#F4B860" strokeWidth="3.5" strokeLinecap="round" />
                <rect x="928" y="644" width="34" height="41" rx="5" fill="#D9CEBC" stroke={STROKE} strokeWidth="2" />
              </g>

              {/* Water Glass */}
              <g data-part="desk-waterglass">
                <ellipse cx="1012" cy="686" rx="18" ry="4" fill="#0D0B14" opacity="0.22" />
                <polygon points="996,648 1028,648 1024,685 1000,685" fill="#DCEEF7" fillOpacity="0.48" stroke={STROKE} strokeWidth="1.8" />
                <polygon points="998,664 1026,664 1024,684 1000,684" fill="#9BD0EA" fillOpacity="0.42" />
                <line x1="1003" y1="653" x2="1005" y2="680" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.65" />
              </g>

              {/* Warm Desk Lamp */}
              <g data-part="desk-lamp">
                <ellipse cx="1175" cy="687" rx="38" ry="8" fill="#0D0B14" opacity="0.3" />
                <ellipse cx="1175" cy="685" rx="34" ry="8" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
                <path d="M 1175 681 L 1205 585 L 1140 535" fill="none" stroke="#C59B6D" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 1175 681 L 1205 585 L 1140 535" fill="none" stroke={STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 1105 548 L 1162 518 L 1178 565 L 1094 574 Z" fill={lampOn ? '#F5C478' : '#586274'} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
                {lampOn && (
                  <ellipse cx="1135" cy="570" rx="34" ry="10" fill="#FFF7DF" opacity="0.92" />
                )}
              </g>
            </>
          )}

          {angle === 'entry_door' && (
            <>
              {/* Interior wall & oak floor */}
              <rect x="-160" y="-120" width="2240" height="940" fill={`url(#${uid}-wall)`} />
              <rect x="-160" y="820" width="2240" height="340" fill={`url(#${uid}-floor)`} stroke={STROKE} strokeWidth="2.5" />
              <rect x="-160" y="796" width="2240" height="26" fill={pal.woodDark} stroke={STROKE} strokeWidth="2" />
              <rect x="-160" y="822" width="2240" height="26" fill={`url(#${uid}-ao-down)`} />
              {[875, 945, 1020].map((fy) => (
                <line key={fy} x1="-160" y1={fy} x2="2080" y2={fy} stroke={STROKE} strokeWidth="1.4" opacity="0.26" />
              ))}

              {/* Wall Light Switch & Intercom Monitor to the left of the doorframe */}
              <g data-part="wall-intercom">
                <rect x="485" y="410" width="96" height="128" rx="8" fill="#F2ECE0" stroke={STROKE} strokeWidth="2.2" />
                <rect x="498" y="424" width="70" height="52" rx="4" fill="#2A3446" stroke={STROKE} strokeWidth="1.6" />
                <circle cx="515" cy="502" r="7" fill="#5D6E64" stroke={STROKE} strokeWidth="1.4" />
                <circle cx="545" cy="502" r="7" fill="#D9826C" stroke={STROKE} strokeWidth="1.4" />
                {/* Light switch */}
                <rect x="520" y="562" width="44" height="62" rx="5" fill="#F2ECE0" stroke={STROKE} strokeWidth="2" />
                <rect x="534" y="578" width="16" height="30" rx="2" fill="#E0D7C8" stroke={STROKE} strokeWidth="1.4" />
              </g>

              {/* Door Frame */}
              <rect x="650" y="135" width="440" height="685" fill="#1C222D" stroke={pal.woodDark} strokeWidth="18" />
              <rect x="650" y="135" width="440" height="685" fill="none" stroke={STROKE} strokeWidth="2.5" />

              {doorOpen ? (
                <>
                  <rect x="658" y="143" width="424" height="677" fill="#FFF4D8" />
                  <rect x="658" y="143" width="424" height="677" fill={`url(#${uid}-halllight)`} />
                  <polygon points="658,820 1082,820 1440,1080 390,1080" fill={PALETTE.honey} opacity="0.32" />
                  <polygon
                    points="658,143 815,185 815,790 658,820"
                    fill="#6E4E3A"
                    stroke={STROKE}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="682,200 792,226 792,455 682,462"
                    fill="#5B3F2E"
                    stroke={STROKE}
                    strokeWidth="2"
                  />
                  {/* Subtle door hinges */}
                  {[245, 515, 735].map((hy) => (
                    <rect key={hy} x="656" y={hy} width="8" height="24" rx="2" fill="#C9A66B" stroke={STROKE} strokeWidth="1.4" />
                  ))}
                  <circle cx="792" cy="515" r="9" fill="#E6C27A" stroke={STROKE} strokeWidth="2" />
                </>
              ) : (
                <>
                  <rect x="658" y="143" width="424" height="677" fill="#6E4E3A" stroke={STROKE} strokeWidth="2.5" />
                  <rect x="706" y="196" width="328" height="240" rx="6" fill="#624432" stroke={STROKE} strokeWidth="2.2" />
                  <rect x="706" y="476" width="328" height="278" rx="6" fill="#624432" stroke={STROKE} strokeWidth="2.2" />
                  {[245, 515, 735].map((hy) => (
                    <rect key={hy} x="656" y={hy} width="8" height="24" rx="2" fill="#C9A66B" stroke={STROKE} strokeWidth="1.4" />
                  ))}
                  <circle cx="870" cy="355" r="8" fill="#D4AF6A" stroke={STROKE} strokeWidth="2" />
                  <rect x="1015" y="495" width="42" height="14" rx="6" fill="#E6C27A" stroke={STROKE} strokeWidth="2.2" />
                  <circle cx="1045" cy="502" r="10" fill="#D4AF6A" stroke={STROKE} strokeWidth="2" />
                </>
              )}

              {/* Woven Welcome Mat in front of Door */}
              <g data-part="welcome-mat">
                <polygon points="690,852 1060,852 1098,926 652,926" fill="#0D0B14" opacity="0.2" />
                <polygon points="694,846 1056,846 1092,918 658,918" fill="#B68B60" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
                <polygon points="712,856 1038,856 1066,906 684,906" fill="none" stroke="#6E4E3A" strokeWidth="2" strokeDasharray="8 6" opacity="0.65" />
              </g>

              {/* Wall Coat Rack beside Door */}
              <rect x="1194" y="372" width="314" height="18" fill={`url(#${uid}-ao-down)`} />
              <rect x="1190" y="340" width="320" height="32" rx="6" fill={pal.wood} stroke={STROKE} strokeWidth="2.4" />
              {[1240, 1345, 1455].map((hx) => (
                <g key={`hook-${hx}`}>
                  <circle cx={hx} cy="356" r="8" fill={pal.woodDark} stroke={STROKE} strokeWidth="2" />
                  <path d={`M ${hx} 356 V 378 Q ${hx} 388 ${hx + 10} 386`} fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
                </g>
              ))}

              {/* Oversized Moss-Green Sweater (#5D6E64) with Soft Natural Fabric Drape Folds */}
              {sweaterOnHook && (
                <g data-part="sweater-on-hook">
                  <path
                    d="M 1348 390 C 1304 406, 1272 456, 1265 552 C 1263 592, 1276 630, 1298 638 L 1312 594 L 1310 660 Q 1352 674 1400 658 L 1398 592 L 1416 634 C 1436 626, 1446 582, 1440 532 C 1430 452, 1396 406, 1348 390 Z"
                    fill="#0D0B14"
                    opacity="0.18"
                  />
                  <path
                    d="M 1345 384 C 1300 400, 1268 450, 1260 545 C 1258 585, 1272 622, 1292 630 L 1306 588 L 1304 652 Q 1348 666 1396 650 L 1394 584 L 1412 626 C 1432 618, 1442 575, 1436 525 C 1426 445, 1392 400, 1345 384 Z"
                    fill={PALETTE.sweater}
                    stroke={STROKE}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Soft cel-shading drape folds */}
                  <path
                    d="M 1332 408 Q 1315 512 1320 644 M 1364 412 Q 1378 518 1372 644 M 1294 454 Q 1280 530 1286 608"
                    fill="none"
                    stroke="#3D4A43"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  {[475, 525, 575].map((by) => (
                    <circle key={by} cx="1348" cy={by} r="5" fill="#7A5238" stroke={STROKE} strokeWidth="1.8" />
                  ))}
                  <path d="M 1308 638 Q 1348 650 1392 636" fill="none" stroke="#3D4A43" strokeWidth="6" strokeLinecap="round" />
                </g>
              )}

              {/* Casual Canvas Tote Bag hanging on adjacent wooden hook */}
              <g data-part="canvas-tote-bag">
                <path d="M 1455 384 Q 1442 440 1446 474 M 1455 384 Q 1474 438 1478 474" fill="none" stroke="#D7CEBE" strokeWidth="6" strokeLinecap="round" />
                <path d="M 1455 384 Q 1442 440 1446 474 M 1455 384 Q 1474 438 1478 474" fill="none" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
                <path
                  d="M 1430 472 L 1512 472 L 1520 578 Q 1472 588 1424 576 Z"
                  fill="#EFE8DC"
                  stroke={STROKE}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path d="M 1442 505 Q 1472 512 1502 505" fill="none" stroke="#C5B9A5" strokeWidth="2.5" opacity="0.7" />
              </g>

              {/* Entryway Umbrella Stand next to Bench */}
              <g data-part="umbrella-stand">
                <ellipse cx="145" cy="825" rx="40" ry="9" fill="#0D0B14" opacity={pal.aoOpacity} />
                <line x1="132" y1="680" x2="122" y2="598" stroke="#5D6E64" strokeWidth="7" strokeLinecap="round" />
                <path d="M 122 598 Q 112 580 100 594" fill="none" stroke="#6E4E3A" strokeWidth="6" strokeLinecap="round" />
                <line x1="158" y1="680" x2="168" y2="612" stroke="#D9A066" strokeWidth="7" strokeLinecap="round" />
                <rect x="112" y="675" width="66" height="148" rx="10" fill="#464E5C" stroke={STROKE} strokeWidth="2.4" />
                <line x1="112" y1="712" x2="178" y2="712" stroke="#626D80" strokeWidth="2.5" />
              </g>

              {/* Entryway Shoe Bench & Grounded Contact Shadows */}
              <ellipse cx="395" cy="828" rx="175" ry="12" fill="#0D0B14" opacity={pal.aoOpacity * 0.9} />
              <rect x="230" y="695" width="330" height="24" rx="5" fill={pal.wood} stroke={STROKE} strokeWidth="2.4" />
              <rect x="255" y="719" width="20" height="101" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              <rect x="515" y="719" width="20" height="101" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              <rect x="270" y="772" width="250" height="14" rx="3" fill={pal.wood} stroke={STROKE} strokeWidth="2" />
              {/* Cozy slippers with contact shadows */}
              <ellipse cx="345" cy="832" rx="30" ry="9" fill="#0D0B14" opacity="0.24" />
              <ellipse cx="415" cy="835" rx="30" ry="9" fill="#0D0B14" opacity="0.24" />
              <ellipse cx="345" cy="825" rx="28" ry="11" fill="#EFE9E1" stroke={STROKE} strokeWidth="2" />
              <ellipse cx="415" cy="828" rx="28" ry="11" fill="#EFE9E1" stroke={STROKE} strokeWidth="2" />
            </>
          )}

          {angle === 'kitchen' && (
            <>
              <path
                d="M -160 -120 H 2080 V 820 H -160 Z M 260 150 H 780 V 490 H 260 Z"
                fill={`url(#${uid}-wall)`}
                fillRule="evenodd"
              />
              <rect x="-160" y="820" width="2240" height="340" fill={`url(#${uid}-floor)`} stroke={STROKE} strokeWidth="2.5" />
              <rect x="-160" y="822" width="2240" height="28" fill={`url(#${uid}-ao-down)`} />

              {/* Subway-Tile Backsplash Pattern (staggered brick rows, muted grout) */}
              <rect x="180" y="490" width="1500" height="175" fill={lighting === 'act2_cold_dark' ? '#2A3342' : '#EFE8DC'} stroke={STROKE} strokeWidth="2.2" />
              {Array.from({ length: 5 }).map((_, r) => {
                const ty = 490 + r * 35;
                const offset = r % 2 === 0 ? 0 : 42;
                return (
                  <g key={`subrow-${r}`} opacity="0.26">
                    <line x1="180" y1={ty} x2="1680" y2={ty} stroke={STROKE} strokeWidth="1.2" />
                    {Array.from({ length: 18 }).map((__, c) => {
                      const tx = 180 + offset + c * 84;
                      if (tx >= 1680) return null;
                      return (
                        <line key={`subv-${c}`} x1={tx} y1={ty} x2={tx} y2={ty + 35} stroke={STROKE} strokeWidth="1.1" />
                      );
                    })}
                  </g>
                );
              })}

              {/* Window frame */}
              <rect x="254" y="144" width="532" height="352" fill="none" stroke={pal.wood} strokeWidth="12" />
              <rect x="260" y="150" width="520" height="340" fill="none" stroke={STROKE} strokeWidth="2.4" />
              <line x1="520" y1="150" x2="520" y2="490" stroke={pal.wood} strokeWidth="8" />

              {/* Upper Wooden Shelves with Under-Shelf AO */}
              <rect x="920" y="268" width="660" height="20" fill={`url(#${uid}-ao-down)`} />
              <rect x="920" y="250" width="660" height="18" rx="4" fill={pal.wood} stroke={STROKE} strokeWidth="2.2" />
              <rect x="920" y="398" width="660" height="20" fill={`url(#${uid}-ao-down)`} />
              <rect x="920" y="380" width="660" height="18" rx="4" fill={pal.wood} stroke={STROKE} strokeWidth="2.2" />

              {/* Bowls, Spice Jars & Mugs on Shelves */}
              <path d="M 975 250 Q 975 218 1015 218 Q 1055 218 1055 250 Z" fill="#F5F0E6" stroke={STROKE} strokeWidth="2" />
              {[1095, 1142, 1188].map((jx, i) => (
                <g key={`spice-${i}`}>
                  <rect x={jx} y="206" width="34" height="44" rx="5" fill="#DCE6EA" fillOpacity="0.65" stroke={STROKE} strokeWidth="1.8" />
                  <rect x={jx + 4} y="222" width="26" height="24" rx="2" fill={['#C98A6B', '#6B8C68', '#D9B25F'][i]} opacity="0.8" />
                  <rect x={jx + 3} y="198" width="28" height="9" rx="2" fill="#8F6242" stroke={STROKE} strokeWidth="1.5" />
                </g>
              ))}
              <rect x="995" y="338" width="34" height="42" rx="6" fill="#F5F0E6" stroke={STROKE} strokeWidth="2" />
              <rect x="1045" y="344" width="34" height="36" rx="6" fill="#C98A6B" stroke={STROKE} strokeWidth="2" />
              <rect x="1102" y="340" width="34" height="40" rx="6" fill="#5D6E64" stroke={STROKE} strokeWidth="2" />

              {/* Kitchen Counter & Cabinets with Under-Counter Shadow */}
              <rect x="160" y="660" width="1520" height="28" rx="4" fill="#EFE9E1" stroke={STROKE} strokeWidth="2.5" />
              <rect x="180" y="688" width="1490" height="24" fill={`url(#${uid}-ao-down)`} />
              <rect x="180" y="688" width="1490" height="215" fill={pal.wood} stroke={STROKE} strokeWidth="2.5" />
              <rect x="180" y="903" width="1490" height="26" fill={`url(#${uid}-ao-down)`} />
              {[490, 800, 1110, 1420].map((cx) => (
                <line key={cx} x1={cx} y1="688" x2={cx} y2="903" stroke={STROKE} strokeWidth="2.2" />
              ))}

              {/* Faucet + Compact Dish-Drying Rack with Plates + Electric Kettle */}
              <path d="M 480 660 V 608 Q 480 582 512 584 Q 535 586 535 612" fill="none" stroke="#9AA5B4" strokeWidth="8" strokeLinecap="round" />
              {/* Dish-drying rack */}
              <g data-part="dish-rack">
                {[652, 682, 712, 742].map((px) => (
                  <ellipse key={px} cx={px} cy="624" rx="16" ry="30" fill="#F5F0E6" stroke={STROKE} strokeWidth="1.8" />
                ))}
                <rect x="626" y="636" width="142" height="24" rx="4" fill="none" stroke="#7A8696" strokeWidth="3.5" />
                <line x1="626" y1="648" x2="768" y2="648" stroke="#7A8696" strokeWidth="2.2" />
              </g>
              {/* Electric Kettle */}
              <ellipse cx="1312" cy="661" rx="46" ry="5" fill="#0D0B14" opacity="0.22" />
              <path d="M 1270 660 L 1284 585 H 1344 L 1356 660 Z" fill="#E8E4DC" stroke={STROKE} strokeWidth="2.2" />
              <path d="M 1348 598 Q 1378 604 1372 642" fill="none" stroke={STROKE} strokeWidth="6" strokeLinecap="round" />

              {/* Partial Fridge Edge at Right Margin with Magnets & Notes */}
              <g data-part="fridge-edge">
                <rect x="1690" y="135" width="260" height="785" rx="14" fill={lighting === 'act2_cold_dark' ? '#364052' : '#E8ECEF'} stroke={STROKE} strokeWidth="2.8" />
                <line x1="1690" y1="445" x2="1950" y2="445" stroke={STROKE} strokeWidth="3" />
                <rect x="1714" y="295" width="12" height="110" rx="6" fill="#9AA5B4" stroke={STROKE} strokeWidth="1.8" />
                <rect x="1714" y="480" width="12" height="135" rx="6" fill="#9AA5B4" stroke={STROKE} strokeWidth="1.8" />
                {/* Fridge notes & magnets */}
                <rect x="1765" y="235" width="56" height="68" rx="2" transform="rotate(-4 1793 269)" fill="#FAF4E6" stroke={STROKE} strokeWidth="1.6" />
                <circle cx="1792" cy="242" r="6" fill="#E07A5F" stroke={STROKE} strokeWidth="1.4" />
                <rect x="1780" y="335" width="48" height="48" rx="2" transform="rotate(5 1804 359)" fill="#F7E5A8" stroke={STROKE} strokeWidth="1.5" />
                <circle cx="1804" cy="342" r="5.5" fill="#5D6E64" stroke={STROKE} strokeWidth="1.4" />
              </g>
            </>
          )}

          {angle === 'bedroom_sofa' && (
            <>
              <path
                d="M -160 -120 H 2080 V 820 H -160 Z M 880 95 H 1720 V 580 H 880 Z"
                fill={`url(#${uid}-wall)`}
                fillRule="evenodd"
              />
              <rect x="-160" y="820" width="2240" height="340" fill={`url(#${uid}-floor)`} stroke={STROKE} strokeWidth="2.5" />
              <rect x="-160" y="822" width="2240" height="28" fill={`url(#${uid}-ao-down)`} />
              <ellipse cx="960" cy="960" rx="680" ry="96" fill={lighting === 'act2_cold_dark' ? '#363C4A' : '#E7DEC8'} stroke={STROKE} strokeWidth="2.2" />

              <rect x="872" y="87" width="856" height="501" fill="none" stroke={pal.wood} strokeWidth="14" />
              <rect x="880" y="95" width="840" height="485" fill="none" stroke={STROKE} strokeWidth="2.4" />
              <line x1="1300" y1="95" x2="1300" y2="580" stroke={pal.wood} strokeWidth="9" />

              {/* Compact Nightstand Left of Sofa with Book & Alarm Clock */}
              <g data-part="nightstand">
                <ellipse cx="145" cy="872" rx="76" ry="10" fill="#0D0B14" opacity={pal.aoOpacity} />
                <rect x="72" y="695" width="146" height="175" rx="6" fill={pal.wood} stroke={STROKE} strokeWidth="2.4" />
                <line x1="72" y1="775" x2="218" y2="775" stroke={STROKE} strokeWidth="2" />
                <circle cx="145" cy="735" r="5" fill="#E8D7BC" stroke={STROKE} strokeWidth="1.5" />
                {/* Book & small alarm clock on nightstand */}
                <rect x="88" y="681" width="68" height="14" rx="2" fill="#5D6E64" stroke={STROKE} strokeWidth="1.8" />
                <circle cx="182" cy="676" r="18" fill="#F5F0E6" stroke={STROKE} strokeWidth="2" />
                <line x1="182" y1="676" x2="182" y2="665" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
                <line x1="182" y1="676" x2="191" y2="679" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Plush Studio Sofa / Daybed with Grounded Contact Shadows, Crease Lines & Draped Throw Blanket */}
              <g data-part="studio-sofa">
                <ellipse cx="750" cy="882" rx="495" ry="22" fill="#0D0B14" opacity={pal.aoOpacity} />
                <rect x="260" y="545" width="980" height="205" rx="28" fill={lighting === 'act2_cold_dark' ? '#384152' : '#D9CDBB'} stroke={STROKE} strokeWidth="2.6" />
                <rect x="235" y="615" width="85" height="215" rx="22" fill={lighting === 'act2_cold_dark' ? '#303847' : '#CBBCA7'} stroke={STROKE} strokeWidth="2.6" />
                <rect x="1180" y="615" width="85" height="215" rx="22" fill={lighting === 'act2_cold_dark' ? '#303847' : '#CBBCA7'} stroke={STROKE} strokeWidth="2.6" />
                <rect x="315" y="685" width="870" height="125" rx="18" fill={lighting === 'act2_cold_dark' ? '#434E63' : '#EFE7DA'} stroke={STROKE} strokeWidth="2.5" />
                {/* Subtle cushion crease lines */}
                <line x1="750" y1="688" x2="750" y2="806" stroke={STROKE} strokeWidth="2" opacity="0.45" />
                {/* Throw Pillows with crease details */}
                <g transform="rotate(-8 410 640)">
                  <rect x="345" y="588" width="130" height="105" rx="24" fill={PALETTE.sweater} stroke={STROKE} strokeWidth="2.4" />
                  <path d="M 370 618 Q 410 642 448 622" fill="none" stroke="#3D4A43" strokeWidth="2.4" opacity="0.55" />
                </g>
                <g transform="rotate(7 1092 642)">
                  <rect x="1030" y="592" width="125" height="100" rx="24" fill="#D49B72" stroke={STROKE} strokeWidth="2.4" />
                  <path d="M 1054 622 Q 1092 644 1130 626" fill="none" stroke="#9C6B49" strokeWidth="2.4" opacity="0.55" />
                </g>
                {/* Softly Draped Throw Blanket over Right Sofa Arm */}
                <path
                  d="M 1168 612 Q 1225 602 1268 620 L 1284 784 Q 1245 796 1212 782 Q 1185 772 1172 786 Z"
                  fill="#B86B52"
                  stroke={STROKE}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path d="M 1205 628 Q 1212 702 1204 776 M 1244 630 Q 1252 706 1246 780" fill="none" stroke="#8C4C38" strokeWidth="2.6" opacity="0.55" />
                {/* Sofa legs */}
                <rect x="295" y="830" width="24" height="48" rx="4" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
                <rect x="1180" y="830" width="24" height="48" rx="4" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              </g>

              {/* Low Coffee Table with Grounded Shadows */}
              <ellipse cx="790" cy="996" rx="260" ry="14" fill="#0D0B14" opacity={pal.aoOpacity * 0.85} />
              <rect x="520" y="895" width="540" height="24" rx="6" fill={pal.wood} stroke={STROKE} strokeWidth="2.5" />
              <rect x="565" y="919" width="22" height="75" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
              <rect x="995" y="919" width="22" height="75" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />

              {/* Floor Lamp */}
              <g>
                <ellipse cx="1460" cy="870" rx="50" ry="12" fill="#0D0B14" opacity={pal.aoOpacity} />
                <ellipse cx="1460" cy="865" rx="42" ry="12" fill={pal.woodDark} stroke={STROKE} strokeWidth="2.2" />
                <line x1="1460" y1="860" x2="1460" y2="415" stroke="#BFA07A" strokeWidth="9" />
                <line x1="1460" y1="860" x2="1460" y2="415" stroke={STROKE} strokeWidth="2" />
                <polygon points="1405,420 1515,420 1492,335 1428,335" fill={lampOn ? '#F7D294' : '#525C6E'} stroke={STROKE} strokeWidth="2.4" />
              </g>
            </>
          )}
        </g>

        {/* FG LAYER: Sheer Bedroom Curtains, Warm Lamp Bloom & Atmospheric Grading */}
        <g data-layer="FG" transform={fgTransform}>
          {angle === 'bedroom_sofa' && (
            <>
              <path
                d={`M 845 68 H 965 Q ${952 + curtainSway} 340 ${976 + curtainSway * 1.4} 635 H 845 Z`}
                fill={pal.curtain}
                opacity="0.86"
                stroke={STROKE}
                strokeWidth="2.2"
              />
              <path
                d={`M 885 74 Q ${880 + curtainSway * 0.6} 340 ${892 + curtainSway} 630 M 926 74 Q ${918 + curtainSway * 0.8} 340 ${934 + curtainSway * 1.1} 630`}
                fill="none"
                stroke={pal.curtainFold}
                strokeWidth="2.8"
                opacity="0.55"
              />
              <path
                d={`M 1635 68 H 1755 V 635 H ${1625 + curtainSway} Q ${1648 + curtainSway * 0.7} 340 1635 68 Z`}
                fill={pal.curtain}
                opacity="0.86"
                stroke={STROKE}
                strokeWidth="2.2"
              />
              <path
                d={`M 1676 74 Q ${1682 + curtainSway * 0.5} 340 ${1670 + curtainSway * 0.7} 630 M 1716 74 Q ${1720 + curtainSway * 0.3} 340 ${1712 + curtainSway * 0.4} 630`}
                fill="none"
                stroke={pal.curtainFold}
                strokeWidth="2.8"
                opacity="0.55"
              />
            </>
          )}

          {/* Warm lamp or cold screen atmospheric radial bloom */}
          <circle
            cx={angle === 'entry_door' ? 880 : angle === 'bedroom_sofa' ? 1460 : 1135}
            cy={angle === 'entry_door' ? 490 : angle === 'bedroom_sofa' ? 410 : 585}
            r={angle === 'entry_door' && doorOpen ? 760 : 620}
            fill={`url(#${uid}-lampglow)`}
          />
          {angle === 'desk_window' && lampOn && (
            <ellipse
              cx="1110"
              cy="696"
              rx="320"
              ry="72"
              fill={`url(#${uid}-lampglow)`}
              opacity={0.75 * lampPulse}
            />
          )}

          {/* Subtle room color grade */}
          <rect
            x="-160"
            y="-120"
            width="2240"
            height="1320"
            fill={pal.ambientOverlay}
            opacity={pal.ambientOpacity}
          />
        </g>
      </g>
    </svg>
  );
};
