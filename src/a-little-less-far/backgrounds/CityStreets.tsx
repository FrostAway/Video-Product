import React, { useId } from 'react';
import { PALETTE } from '../constants';

export type CityStreetScene =
  | 'day_street_a'
  | 'night_street_b'
  | 'crosswalk_gods_eye';

export interface CityStreetsProps {
  scene: CityStreetScene;
  timeOfDay?: 'morning' | 'golden_hour';
  frame: number;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
}

const STROKE = '#2E2836';

interface OrganicTreeProps {
  x: number;
  y: number;
  scale?: number;
  deep: string;
  mid: string;
  highlight: string;
  skyGap: string;
}

/** Organic multi-cluster 3-tone cel-shaded foliage silhouette (no lollipop circles) */
const OrganicTree: React.FC<OrganicTreeProps> = ({
  x,
  y,
  scale = 1,
  deep,
  mid,
  highlight,
  skyGap,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Grounded trunk cast shadow & organic trunk with branches */}
    <path
      d="M -14 235 L -10 55 L -48 -5 M 14 235 L 10 55 L 44 -12 M 0 65 L 6 -28"
      fill="none"
      stroke="#5C4032"
      strokeWidth="16"
      strokeLinecap="round"
    />
    <path
      d="M -16 235 L -11 58 L 11 58 L 16 235 Z"
      fill="#6A4B3A"
      stroke={STROKE}
      strokeWidth="2.4"
    />
    {/* Deep shadow leaf cluster */}
    <path
      d="M -126 18 C -144 -28, -108 -74, -64 -76 C -48 -118, 12 -136, 56 -108 C 102 -116, 146 -72, 134 -22 C 154 14, 126 64, 78 62 C 42 84, -34 82, -72 60 C -112 66, -138 42, -126 18 Z"
      fill={deep}
      stroke={STROKE}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Midtone olive-green canopy clusters */}
    <path
      d="M -112 2 C -126 -36, -92 -72, -52 -72 C -36 -108, 18 -122, 54 -96 C 92 -100, 128 -62, 116 -18 C 126 12, 98 44, 58 40 C 22 56, -42 54, -76 34 C -104 38, -120 20, -112 2 Z"
      fill={mid}
    />
    {/* Sunlit upper-left highlight foliage clusters */}
    <path
      d="M -98 -16 C -104 -46, -74 -70, -44 -68 C -28 -98, 14 -108, 44 -86 C 68 -86, 94 -62, 84 -32 C 58 -24, 24 -26, -8 -18 C -42 -8, -82 4, -98 -16 Z"
      fill={highlight}
      opacity="0.92"
    />
    {/* Tiny sky-light gaps peeking through leaves */}
    <ellipse cx="-42" cy="-24" rx="9" ry="5" transform="rotate(-18 -42 -24)" fill={skyGap} opacity="0.72" />
    <ellipse cx="32" cy="-42" rx="8" ry="4.5" transform="rotate(14 32 -42)" fill={skyGap} opacity="0.68" />
    <ellipse cx="68" cy="4" rx="7" ry="4" transform="rotate(-10 68 4)" fill={skyGap} opacity="0.62" />
    <ellipse cx="-18" cy="18" rx="6" ry="3.5" fill={skyGap} opacity="0.58" />
  </g>
);

export const CityStreets: React.FC<CityStreetsProps> = ({
  scene,
  timeOfDay = 'morning',
  frame,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
}) => {
  const rawUid = useId().replace(/:/g, '');
  const bgTransform = `translate(${(-cameraX * 0.35).toFixed(2)}, ${(-cameraY * 0.35).toFixed(2)})`;
  const mgTransform = `translate(${(-cameraX).toFixed(2)}, ${(-cameraY).toFixed(2)})`;
  const fgTransform = `translate(${(-cameraX * 1.45).toFixed(2)}, ${(-cameraY * 1.45).toFixed(2)})`;
  const zoomTransform =
    zoom !== 1
      ? `translate(960, 540) scale(${zoom}) translate(-960, -540)`
      : undefined;

  if (scene === 'day_street_a') {
    const uid = `street-day-${rawUid}`;
    const isGolden = timeOfDay === 'golden_hour';
    const skyTop = isGolden ? '#D47442' : '#7CB1D6';
    const skyBot = isGolden ? '#F7C986' : PALETTE.morningSun;
    const wallColor = isGolden ? '#F2D6B8' : '#F4EEE4';
    const shadowColor = isGolden ? '#594A6E' : '#8C9AA8';
    const sidewalkColor = isGolden ? '#D9C0A7' : '#DFDBD3';
    const foliageDeep = isGolden ? '#3F4F3E' : '#3E6346';
    const foliageMid = isGolden ? '#607852' : '#5E8A64';
    const foliageLight = isGolden ? '#BFA858' : '#8CC07E';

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
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <linearGradient id={`${uid}-goldwash`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={PALETTE.goldenHour} stopOpacity={isGolden ? 0.28 : 0.05} />
            <stop offset="100%" stopColor="#594A6E" stopOpacity={isGolden ? 0.16 : 0} />
          </linearGradient>
          <linearGradient id={`${uid}-ao`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={shadowColor} stopOpacity={isGolden ? 0.42 : 0.24} />
            <stop offset="100%" stopColor={shadowColor} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${uid}-pendant`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE5A8" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFE5A8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={zoomTransform}>
          {/* BG: Sky, Soft Clouds, Distant Skyline & Overhead Power Lines */}
          <g data-layer="BG" transform={bgTransform}>
            <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-sky)`} />
            <g transform={`translate(${((frame * 0.4) % 360) - 100}, 0)`} opacity="0.82">
              <ellipse cx="420" cy="170" rx="165" ry="40" fill={isGolden ? '#FFE6C4' : '#FFFFFF'} />
              <ellipse cx="485" cy="152" rx="95" ry="30" fill={isGolden ? '#FFE6C4' : '#FFFFFF'} />
              <ellipse cx="1280" cy="145" rx="190" ry="44" fill={isGolden ? '#FFE6C4' : '#FFFFFF'} />
            </g>
            {[80, 320, 610, 940, 1260, 1580].map((bx, i) => (
              <rect
                key={`db-${i}`}
                x={bx}
                y={260 + (i % 3) * 55}
                width={210}
                height={520}
                fill={isGolden ? '#B68576' : '#C6D6E2'}
                opacity="0.68"
              />
            ))}
            {/* Subtle overhead power lines curving across upper sky */}
            <g fill="none" stroke={STROKE} strokeWidth="1.6" opacity="0.38">
              <path d="M -120 92 Q 540 165 1220 112 Q 1620 158 2060 98" />
              <path d="M -120 114 Q 560 192 1220 134 Q 1640 184 2060 122" />
            </g>
          </g>

          {/* MG: Cafe Storefront with Interior Depth, Scalloped Awning, A-Frame Sign, Organic Trees & Sidewalk */}
          <g data-layer="MG" transform={mgTransform}>
            {/* Cafe Building Facade */}
            <rect x="60" y="210" width="1120" height="585" fill={wallColor} stroke={STROKE} strokeWidth="2.6" />
            {/* Architectural masonry cornice & subtle trim lines */}
            <rect x="52" y="202" width="1136" height="18" rx="3" fill="#D4C6B4" stroke={STROKE} strokeWidth="2.2" />
            <line x1="60" y1="448" x2="1180" y2="448" stroke={STROKE} strokeWidth="1.5" opacity="0.4" />
            {/* Second-story windows */}
            {[170, 440, 710, 960].map((wx) => (
              <g key={`sw-${wx}`}>
                <rect x={wx} y="265" width="140" height="135" rx="4" fill={isGolden ? '#E8B88A' : '#B9D6E8'} stroke={STROKE} strokeWidth="2.2" />
                <line x1={wx + 70} y1="265" x2={wx + 70} y2="400" stroke={STROKE} strokeWidth="1.8" opacity="0.55" />
                <rect x={wx - 6} y="400" width="152" height="10" rx="2" fill="#C9B7A2" stroke={STROKE} strokeWidth="1.8" />
              </g>
            ))}

            {/* Cafe Glass Storefront with Warm Interior Depth */}
            <g data-part="cafe-storefront-interior">
              <rect x="140" y="475" width="760" height="320" fill={isGolden ? '#5E4645' : '#4E606D'} stroke={STROKE} strokeWidth="2.6" />
              {/* Warm interior back wall & shelves */}
              <rect x="150" y="485" width="740" height="300" fill={isGolden ? '#805D4E' : '#6A7B86'} opacity="0.65" />
              {/* Silhouetted espresso counter & machine */}
              <rect x="210" y="675" width="480" height="110" fill="#3B2D31" opacity="0.72" />
              <rect x="270" y="622" width="115" height="53" rx="6" fill="#4A3C40" opacity="0.8" />
              <rect x="510" y="642" width="140" height="33" rx="4" fill="#A68B78" opacity="0.45" />
              {/* Hanging warm pendant lamps inside cafe */}
              {[290, 520, 745].map((lx) => (
                <g key={`pend-${lx}`}>
                  <line x1={lx} y1="485" x2={lx} y2="558" stroke="#2E2836" strokeWidth="2.2" opacity="0.6" />
                  <path d={`M ${lx - 22} 574 Q ${lx} 550 ${lx + 22} 574 Z`} fill="#E8B86D" stroke={STROKE} strokeWidth="1.8" />
                  <circle cx={lx} cy="586" r="78" fill={`url(#${uid}-pendant)`} />
                </g>
              ))}
              {/* Glass sheen & diagonal reflections */}
              <rect x="140" y="475" width="760" height="320" fill={isGolden ? '#F5C484' : '#B9D6E8'} opacity="0.24" />
              <polygon points="185,475 295,475 198,795 140,795" fill="#FFFFFF" opacity="0.22" />
              <polygon points="690,475 745,475 655,795 600,795" fill="#FFFFFF" opacity="0.14" />
              <line x1="395" y1="475" x2="395" y2="795" stroke={STROKE} strokeWidth="4" />
              <line x1="645" y1="475" x2="645" y2="795" stroke={STROKE} strokeWidth="4" />
            </g>

            {/* Cast Shadow under Awning */}
            <polygon points="95,535 945,535 925,585 115,585" fill={`url(#${uid}-ao)`} />

            {/* Scalloped Striped Fabric Awning */}
            <g data-part="scalloped-awning">
              <polygon points="115,472 925,472 955,532 85,532" fill={PALETTE.sweater} stroke={STROKE} strokeWidth="2.5" />
              {[185, 315, 445, 575, 705, 835].map((ax) => (
                <polygon key={`aw-${ax}`} points={`${ax},472 ${ax + 65},472 ${ax + 72},532 ${ax - 5},532`} fill="#EFE9E1" opacity="0.9" />
              ))}
              {/* Scalloped hanging valance */}
              {Array.from({ length: 14 }).map((_, i) => {
                const sx = 86 + i * 62;
                return (
                  <path
                    key={`scal-${i}`}
                    d={`M ${sx} 532 Q ${sx + 31} 556 ${sx + 62} 532 Z`}
                    fill={i % 2 === 0 ? PALETTE.sweater : '#EFE9E1'}
                    stroke={STROKE}
                    strokeWidth="2"
                  />
                );
              })}
            </g>

            {/* Cafe wooden door */}
            <rect x="945" y="510" width="165" height="285" fill="#8C6245" stroke={STROKE} strokeWidth="2.5" />
            <rect x="968" y="535" width="119" height="145" fill={isGolden ? '#B87E56' : '#85A7BC'} stroke={STROKE} strokeWidth="2" />
            <circle cx="1090" cy="660" r="6" fill="#E6C27A" stroke={STROKE} strokeWidth="1.6" />

            {/* Adjacent Modern Building Right */}
            <rect x="1180" y="150" width="760" height="645" fill={isGolden ? '#DFC1A8' : '#E5E8EC'} stroke={STROKE} strokeWidth="2.6" />
            {[1270, 1520, 1740].map((wx) => (
              <g key={`rw-${wx}`}>
                <rect x={wx} y="230" width="135" height="185" rx="4" fill={isGolden ? '#CC9878' : '#B4C9D9'} stroke={STROKE} strokeWidth="2.2" />
                <line x1={wx} y1="322" x2={wx + 135} y2="322" stroke={STROKE} strokeWidth="1.6" opacity="0.5" />
              </g>
            ))}

            {/* Organic Multi-Cluster Street Trees (NO lollipop circles) */}
            <OrganicTree
              x={1355}
              y={560}
              scale={0.98}
              deep={foliageDeep}
              mid={foliageMid}
              highlight={foliageLight}
              skyGap={skyBot}
            />
            <OrganicTree
              x={1735}
              y={548}
              scale={1.06}
              deep={foliageDeep}
              mid={foliageMid}
              highlight={foliageLight}
              skyGap={skyBot}
            />

            {/* Sidewalk with Paving Tile Seams, Curb Bevel & Golden Hour Cast Shadows */}
            <rect x="-160" y="795" width="2240" height="196" fill={sidewalkColor} stroke={STROKE} strokeWidth="2.5" />
            {/* Sidewalk paving tile seams */}
            <g opacity="0.22" stroke={STROKE} strokeWidth="1.4">
              <line x1="-160" y1="858" x2="2080" y2="858" />
              <line x1="-160" y1="924" x2="2080" y2="924" />
              {Array.from({ length: 14 }).map((_, i) => (
                <line key={`pt-${i}`} x1={-40 + i * 160} y1="795" x2={-90 + i * 160} y2="991" />
              ))}
            </g>
            {/* Long angled Golden Hour cast shadows across sidewalk */}
            <polygon
              points="-160,795 2080,795 2080,872 -160,872"
              fill={shadowColor}
              opacity={isGolden ? 0.36 : 0.16}
            />
            {isGolden && (
              <>
                <polygon points="1310,795 1410,795 1190,991 1050,991" fill="#594A6E" opacity="0.28" />
                <polygon points="1690,795 1790,795 1570,991 1430,991" fill="#594A6E" opacity="0.28" />
              </>
            )}

            {/* Wooden A-Frame Chalkboard Menu Sign on Sidewalk */}
            <g data-part="a-frame-menu">
              <ellipse cx="885" cy="834" rx="52" ry="9" fill={shadowColor} opacity="0.34" />
              <polygon points="862,728 924,728 938,832 848,832" fill="#7A583F" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
              <polygon points="870,740 916,740 926,812 860,812" fill="#2E3540" stroke={STROKE} strokeWidth="1.6" />
              <line x1="876" y1="758" x2="910" y2="758" stroke="#F7F1E5" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
              <line x1="874" y1="774" x2="906" y2="774" stroke="#F4B860" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
              <line x1="872" y1="790" x2="902" y2="790" stroke="#F7F1E5" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            </g>

            {/* Curb Bevel & Asphalt Road Edge */}
            <rect x="-160" y="982" width="2240" height="18" fill="#B8B0A6" stroke={STROKE} strokeWidth="2.2" />
            <rect x="-160" y="1000" width="2240" height="120" fill="#4A515E" stroke={STROKE} strokeWidth="2.5" />
          </g>

          {/* FG: Foreground Wipe Lamp Post & Framing Organic Foliage */}
          <g data-layer="FG" transform={fgTransform}>
            {/* Classic Streetlamp Post (S21-S22 foreground wipe element) */}
            <rect x="148" y="-40" width="28" height="1160" fill="#3B4252" stroke={STROKE} strokeWidth="2.6" />
            <rect x="142" y="835" width="40" height="245" rx="4" fill="#2F3542" stroke={STROKE} strokeWidth="2.4" />
            <path d="M 162 140 Q 225 106 280 140" fill="none" stroke="#3B4252" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="280" cy="150" rx="28" ry="12" fill={isGolden ? '#FFE099' : '#F4F7FA'} stroke={STROKE} strokeWidth="2.2" />

            {/* Soft top-right organic foreground foliage clusters */}
            <g opacity="0.94">
              <path
                d="M 1690 -40 C 1695 36, 1745 88, 1815 95 C 1848 135, 1925 148, 1980 120 L 1980 -40 Z"
                fill={foliageDeep}
                stroke={STROKE}
                strokeWidth="2.5"
              />
              <path
                d="M 1735 -40 C 1742 22, 1785 62, 1842 68 C 1875 96, 1938 104, 1980 82 L 1980 -40 Z"
                fill={foliageLight}
                opacity="0.82"
              />
            </g>

            {/* Golden hour atmospheric wash */}
            <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-goldwash)`} />
          </g>
        </g>
      </svg>
    );
  }

  if (scene === 'night_street_b') {
    const uid = `street-night-${rawUid}`;
    const neonPulse = 0.88 + Math.sin(frame * 0.1) * 0.12;
    const rippleShift = Math.sin(frame * 0.08) * 14;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`${uid}-nsky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A101E" />
            <stop offset="100%" stopColor="#1B253A" />
          </linearGradient>
          <radialGradient id={`${uid}-pinkneon`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D96B98" stopOpacity={0.55 * neonPulse} />
            <stop offset="100%" stopColor="#D96B98" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-cyan`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6FE0F5" stopOpacity={0.42 * neonPulse} />
            <stop offset="100%" stopColor="#6FE0F5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-coolstore`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C2E7FF" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#C2E7FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={zoomTransform}>
          {/* BG: Night Sky, Dark City Skyline & Overhead Cables */}
          <g data-layer="BG" transform={bgTransform}>
            <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-nsky)`} />
            {[120, 440, 820, 1220, 1580].map((bx, i) => (
              <rect key={`nb-${i}`} x={bx} y={140 + (i % 3) * 50} width={260} height={660} fill="#141C2B" stroke="#222D42" strokeWidth="2" />
            ))}
            <g fill="none" stroke="#0B0F1A" strokeWidth="2" opacity="0.72">
              <path d="M -120 165 Q 640 245 1680 180 L 2040 160" />
              <path d="M -120 190 Q 640 272 1680 202 L 2040 185" />
            </g>
          </g>

          {/* MG: Detailed Convenience Store, Layered Neon Signs, Vending Machine, Utility Pole & Wet Asphalt */}
          <g data-layer="MG" transform={mgTransform}>
            {/* Convenience Store Front Left */}
            <rect x="110" y="340" width="840" height="455" fill="#1F2838" stroke={STROKE} strokeWidth="2.6" />

            {/* Convenience Store Interior Depth Behind Glass */}
            <g data-part="konbini-interior">
              <rect x="155" y="455" width="750" height="340" fill="#B8DEF5" stroke={STROKE} strokeWidth="2.6" />
              {/* Overhead interior ceiling light strips */}
              <rect x="180" y="466" width="210" height="10" rx="4" fill="#FFFFFF" opacity="0.92" />
              <rect x="435" y="466" width="210" height="10" rx="4" fill="#FFF7DF" opacity="0.88" />
              <rect x="690" y="466" width="185" height="10" rx="4" fill="#FFFFFF" opacity="0.92" />

              {/* Glowing Chilled Beverage Coolers on Back Wall */}
              <rect x="670" y="512" width="210" height="275" rx="6" fill="#E8F7FF" stroke="#5A89AD" strokeWidth="2.2" />
              {[555, 602, 648, 695, 742].map((cy, row) => (
                <g key={`cool-${row}`}>
                  <line x1="674" y1={cy} x2="876" y2={cy} stroke="#6A98BA" strokeWidth="2" />
                  {Array.from({ length: 7 }).map((_, b) => (
                    <rect
                      key={`bt-${b}`}
                      x={684 + b * 27}
                      y={cy - 28}
                      width="16"
                      height="26"
                      rx="3"
                      fill={['#5DA9E9', '#E07A5F', '#72B078', '#F4C95D'][((row + b) % 4)]}
                      opacity="0.72"
                    />
                  ))}
                </g>
              ))}

              {/* Neatly Lined Snack / Grocery Shelves */}
              {[190, 425].map((sx, idx) => (
                <g key={`shelf-${idx}`}>
                  <rect x={sx} y="565" width="205" height="225" fill="#7CA8C8" opacity="0.45" stroke="#4F7999" strokeWidth="1.8" />
                  {[605, 648, 692, 738].map((sy, r) => (
                    <g key={`sr-${r}`}>
                      <line x1={sx} y1={sy} x2={sx + 205} y2={sy} stroke="#446985" strokeWidth="2.4" />
                      {Array.from({ length: 6 }).map((_, item) => (
                        <rect
                          key={`it-${item}`}
                          x={sx + 10 + item * 31}
                          y={sy - 26}
                          width="22"
                          height="24"
                          rx="2"
                          fill={['#F4B860', '#E88B84', '#9BD0EA', '#EFE9E1'][(r + item) % 4]}
                          opacity="0.72"
                        />
                      ))}
                    </g>
                  ))}
                </g>
              ))}
              {/* Glass framing mullions & glare */}
              <line x1="405" y1="455" x2="405" y2="795" stroke="#2E3B4E" strokeWidth="4" />
              <line x1="655" y1="455" x2="655" y2="795" stroke="#2E3B4E" strokeWidth="4" />
              <polygon points="180,455 280,455 205,795 155,795" fill="#FFFFFF" opacity="0.16" />
            </g>

            {/* Minimalist Horizontal Fascia Signboard */}
            <rect x="135" y="372" width="790" height="66" rx="6" fill="#F4F9FC" stroke={STROKE} strokeWidth="2.5" />
            <rect x="135" y="372" width="790" height="17" fill="#4BA3D9" />
            <rect x="135" y="421" width="790" height="17" fill="#F2C14E" />
            <text x="530" y="411" textAnchor="middle" fill="#223042" fontSize="22" fontWeight="800" letterSpacing="8" fontFamily="Inter, Segoe UI, sans-serif">
              24H MART
            </text>

            {/* Glowing Street Vending Machine Tucked at Corner Right of Store */}
            <g data-part="vending-machine">
              <rect x="972" y="530" width="128" height="265" rx="8" fill="#E6EEF5" stroke={STROKE} strokeWidth="2.5" />
              <rect x="984" y="544" width="104" height="136" rx="4" fill="#D4F0FF" stroke="#4A7494" strokeWidth="2" />
              {[584, 626, 666].map((vy, r) => (
                <g key={`vr-${r}`}>
                  <line x1="986" y1={vy} x2="1086" y2={vy} stroke="#638EB0" strokeWidth="1.6" />
                  {[0, 1, 2, 3].map((c) => (
                    <rect key={`vc-${c}`} x={994 + c * 23} y={vy - 24} width="14" height="22" rx="3" fill={['#E07A5F', '#5D9CEC', '#F4C95D', '#72B078'][(r + c) % 4]} />
                  ))}
                </g>
              ))}
              <rect x="988" y="715" width="96" height="44" rx="4" fill="#232B38" stroke={STROKE} strokeWidth="1.8" />
            </g>

            {/* Layered Vertical & Horizontal Neon Signs (Magenta, Amber, Soft Cyan) */}
            <g data-part="neon-signs">
              {/* Vertical Magenta Neon */}
              <rect x="1132" y="202" width="76" height="316" rx="10" fill="#281B2E" stroke="#D96B98" strokeWidth="4" />
              {[246, 304, 362, 420, 472].map((ny, i) => (
                <g key={`mg-${i}`} opacity={neonPulse}>
                  <rect x="1152" y={ny - 14} width="36" height="28" rx="6" fill="none" stroke="#D96B98" strokeWidth="3.5" />
                  <line x1="1160" y1={ny} x2="1180" y2={ny} stroke="#FF9BC2" strokeWidth="3" strokeLinecap="round" />
                </g>
              ))}
              {/* Soft Cyan Vertical Accent Sign */}
              <rect x="1235" y="290" width="58" height="220" rx="8" fill="#162834" stroke="#6FE0F5" strokeWidth="3.5" />
              <circle cx="1264" cy="348" r="14" fill="none" stroke="#6FE0F5" strokeWidth="3.5" opacity={neonPulse} />
              <line x1="1250" y1="398" x2="1278" y2="398" stroke="#6FE0F5" strokeWidth="4" strokeLinecap="round" opacity={neonPulse} />
              <line x1="1250" y1="432" x2="1278" y2="432" stroke="#6FE0F5" strokeWidth="4" strokeLinecap="round" opacity={neonPulse} />
              {/* Warm Amber Horizontal Sign */}
              <rect x="1355" y="258" width="260" height="84" rx="10" fill="#2B241E" stroke="#F2C14E" strokeWidth="4" />
              <circle cx="1400" cy="300" r="18" fill="none" stroke="#F2C14E" strokeWidth="3.5" opacity={neonPulse} />
              <line x1="1434" y1="288" x2="1586" y2="288" stroke="#F2C14E" strokeWidth="6" strokeLinecap="round" opacity={neonPulse} />
              <line x1="1434" y1="312" x2="1548" y2="312" stroke="#FFE08C" strokeWidth="5" strokeLinecap="round" opacity={neonPulse * 0.85} />
            </g>

            {/* Dark Utility Pole with Transformer Box */}
            <g data-part="utility-pole">
              <rect x="1668" y="80" width="28" height="720" fill="#141924" stroke={STROKE} strokeWidth="2.4" />
              <rect x="1620" y="176" width="124" height="12" rx="3" fill="#1E2534" stroke={STROKE} strokeWidth="2" />
              <rect x="1696" y="215" width="46" height="74" rx="6" fill="#232B3A" stroke={STROKE} strokeWidth="2.2" />
            </g>

            {/* Curb, Gutter Line & Wet Post-Rain Asphalt (#1B202C) */}
            <rect x="-160" y="792" width="2240" height="16" fill="#2C3344" stroke={STROKE} strokeWidth="2" />
            <rect x="-160" y="808" width="2240" height="320" fill="#1B202C" stroke={STROKE} strokeWidth="2.5" />
            <line x1="-160" y1="824" x2="2080" y2="824" stroke="#364156" strokeWidth="2" opacity="0.65" />

            {/* Stacked Translucent Horizontal Rippled Wet-Asphalt Reflection Streaks */}
            <g data-part="wet-road-reflections">
              {/* Cool white-blue rippled streaks below convenience store */}
              {Array.from({ length: 11 }).map((_, i) => {
                const y = 838 + i * 20;
                const w = 520 - i * 24 + Math.sin(i * 1.7 + frame * 0.09) * 32;
                const cx = 530 + Math.cos(i * 1.3 + frame * 0.07) * 18;
                return (
                  <rect
                    key={`cr-${i}`}
                    x={cx - w / 2}
                    y={y}
                    width={w}
                    height={8 - (i % 3)}
                    rx="4"
                    fill={i % 2 === 0 ? '#C2E7FF' : '#94C8EB'}
                    opacity={0.34 - i * 0.022}
                  />
                );
              })}
              {/* Magenta & cyan rippled streaks below vertical neon signs */}
              {Array.from({ length: 9 }).map((_, i) => {
                const y = 842 + i * 22;
                const w = 135 - i * 7 + Math.sin(i * 2.1 + frame * 0.1) * 16;
                return (
                  <g key={`mr-${i}`}>
                    <rect
                      x={1170 - w / 2 + rippleShift * 0.3}
                      y={y}
                      width={w}
                      height="6"
                      rx="3"
                      fill="#D96B98"
                      opacity={(0.42 - i * 0.032) * neonPulse}
                    />
                    <rect
                      x={1265 - w * 0.35 - rippleShift * 0.25}
                      y={y + 8}
                      width={w * 0.7}
                      height="5"
                      rx="2.5"
                      fill="#6FE0F5"
                      opacity={(0.34 - i * 0.026) * neonPulse}
                    />
                  </g>
                );
              })}
              {/* Warm amber rippled streaks below right sign */}
              {Array.from({ length: 8 }).map((_, i) => {
                const y = 846 + i * 24;
                const w = 220 - i * 14 + Math.cos(i * 1.9 + frame * 0.08) * 20;
                return (
                  <rect
                    key={`ar-${i}`}
                    x={1485 - w / 2 + rippleShift * 0.2}
                    y={y}
                    width={w}
                    height="6.5"
                    rx="3"
                    fill="#F2C14E"
                    opacity={(0.36 - i * 0.03) * neonPulse}
                  />
                );
              })}
            </g>
          </g>

          {/* FG: Neon Light Blooms & Foreground Lamp Post */}
          <g data-layer="FG" transform={fgTransform}>
            <circle cx="530" cy="610" r="460" fill={`url(#${uid}-coolstore)`} />
            <circle cx="1170" cy="360" r="290" fill={`url(#${uid}-pinkneon)`} />
            <circle cx="1264" cy="400" r="210" fill={`url(#${uid}-cyan)`} />
            <rect x="1765" y="-40" width="26" height="1160" fill="#10141E" stroke={STROKE} strokeWidth="2.5" />
          </g>
        </g>
      </svg>
    );
  }

  // crosswalk_gods_eye (S23): Top-down 90° diagonal 45° split-screen
  const uid = `crosswalk-${rawUid}`;
  const lightPulse = 0.85 + Math.sin(frame * 0.12) * 0.15;

  const renderAsphaltSpeckles = (color: string, op: number) => (
    <g fill={color} opacity={op}>
      {Array.from({ length: 42 }).map((_, i) => (
        <circle
          key={`sp-${i}`}
          cx={(i * 197 + 43) % 1880}
          cy={(i * 131 + 29) % 1040}
          r={1.5 + (i % 3) * 0.9}
        />
      ))}
    </g>
  );

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <clipPath id={`${uid}-clip-day`}>
          <polygon points="0,0 1920,0 0,1080" />
        </clipPath>
        <clipPath id={`${uid}-clip-night`}>
          <polygon points="1920,0 1920,1080 0,1080" />
        </clipPath>
        <linearGradient id={`${uid}-goldtop`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PALETTE.goldenHour} stopOpacity="0.34" />
          <stop offset="100%" stopColor="#594A6E" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={`${uid}-redglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F26444" stopOpacity={0.62 * lightPulse} />
          <stop offset="100%" stopColor="#F26444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-greenglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#52D99B" stopOpacity={0.38 * lightPulse} />
          <stop offset="100%" stopColor="#52D99B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={zoomTransform}>
        {/* TOP-LEFT HALF: Warm Golden-Hour Sunlight Crosswalk */}
        <g clipPath={`url(#${uid}-clip-day)`} transform={mgTransform}>
          <rect x="-120" y="-120" width="2160" height="1320" fill="#5D5864" />
          {renderAsphaltSpeckles('#3F3B47', 0.35)}

          {/* Crisp White Vehicle Stop Line & Faint Directional Lane Arrow */}
          <rect x="425" y="175" width="22" height="700" rx="2" fill="#F7EFE2" opacity="0.88" />
          <g fill="#F7EFE2" opacity="0.36" transform="translate(270, 560)">
            <rect x="-45" y="-10" width="76" height="20" rx="3" />
            <polygon points="24,-30 74,0 24,30" />
          </g>

          {/* Top-Left Tiled Sidewalk Corner + Storm-Drain Grate + Peeking Cafe Awning & Tree Canopy */}
          <polygon points="-120,-120 460,-120 340,360 -120,360" fill="#DFC7AE" stroke={STROKE} strokeWidth="3.2" />
          <g stroke={STROKE} strokeWidth="1.3" opacity="0.22">
            {[60, 160, 260].map((sy) => (
              <line key={`dsh-${sy}`} x1="-120" y1={sy} x2="430" y2={sy} />
            ))}
            {[60, 160, 260, 360].map((sx) => (
              <line key={`dsv-${sx}`} x1={sx} y1="-120" x2={sx} y2="360" />
            ))}
          </g>
          {/* Storm-drain grate along curb */}
          <rect x="348" y="258" width="24" height="58" rx="3" fill="#3B3D47" stroke={STROKE} strokeWidth="2" />
          {[268, 278, 288, 298, 308].map((gy) => (
            <line key={`dg-${gy}`} x1="352" y1={gy} x2="368" y2={gy} stroke="#1B1E26" strokeWidth="2.5" />
          ))}
          {/* Corner of striped cafe awning peeking from top-left */}
          <polygon points="-20,-20 260,-20 230,118 -20,118" fill={PALETTE.sweater} stroke={STROKE} strokeWidth="2.5" />
          {[35, 115, 195].map((ax) => (
            <rect key={`ca-${ax}`} x={ax} y="-20" width="40" height="138" fill="#EFE9E1" opacity="0.88" />
          ))}
          {/* Top-down organic tree canopy corner */}
          <circle cx="95" cy="275" r="78" fill="#5D7850" stroke={STROKE} strokeWidth="2.4" />
          <circle cx="72" cy="252" r="46" fill="#A99E54" opacity="0.85" />
          {/* Top-down traffic signal pole & housing */}
          <circle cx="318" cy="322" r="14" fill="#3B4252" stroke={STROKE} strokeWidth="2.2" />
          <rect x="328" y="314" width="64" height="16" rx="4" fill="#2A303D" stroke={STROKE} strokeWidth="2" />

          {/* Aligned Zebra Crosswalk Stripes */}
          {Array.from({ length: 8 }).map((_, idx) => (
            <rect
              key={`zday-${idx}`}
              x={510 + idx * 125}
              y="180"
              width="72"
              height="680"
              rx="4"
              fill="#F7EFE2"
              opacity="0.92"
              stroke={STROKE}
              strokeWidth="2"
            />
          ))}
          <rect x="-120" y="-120" width="2160" height="1320" fill={`url(#${uid}-goldtop)`} />
        </g>

        {/* BOTTOM-RIGHT HALF: Wet Dark Night Crosswalk with Traffic Light Glow */}
        <g clipPath={`url(#${uid}-clip-night)`} transform={mgTransform}>
          <rect x="-120" y="-120" width="2160" height="1320" fill="#181E2B" />
          {renderAsphaltSpeckles('#2C364A', 0.4)}

          {/* Crisp White Stop Line & Faint Lane Arrow on Night Side */}
          <rect x="1518" y="180" width="22" height="680" rx="2" fill="#9AA9BE" opacity="0.72" />
          <g fill="#9AA9BE" opacity="0.28" transform="translate(1680, 500) rotate(180)">
            <rect x="-45" y="-10" width="76" height="20" rx="3" />
            <polygon points="24,-30 74,0 24,30" />
          </g>

          {/* Bottom-Right Tiled Sidewalk Corner + Storm Drain + Top-Down Traffic Signal */}
          <polygon points="1540,700 2040,700 2040,1200 1420,1200" fill="#2A3242" stroke={STROKE} strokeWidth="3.2" />
          <g stroke="#141924" strokeWidth="1.4" opacity="0.45">
            {[790, 890, 990].map((sy) => (
              <line key={`nsh-${sy}`} x1="1460" y1={sy} x2="2040" y2={sy} />
            ))}
            {[1560, 1660, 1760, 1860].map((sx) => (
              <line key={`nsv-${sx}`} x1={sx} y1="700" x2={sx} y2="1200" />
            ))}
          </g>
          {/* Storm-drain grate */}
          <rect x="1488" y="756" width="24" height="58" rx="3" fill="#121620" stroke="#364156" strokeWidth="2" />
          {/* Top-down traffic signal pole & housing with red/green night glow */}
          <circle cx="1568" cy="738" r="14" fill="#1D2432" stroke={STROKE} strokeWidth="2.2" />
          <rect x="1496" y="730" width="66" height="16" rx="4" fill="#141822" stroke="#3B475C" strokeWidth="2" />
          <circle cx="1512" cy="738" r="4.5" fill="#F26444" />
          <circle cx="1542" cy="738" r="4.5" fill="#52D99B" opacity="0.45" />

          {/* Aligned Zebra Crosswalk Stripes (wet night reflection) */}
          {Array.from({ length: 8 }).map((_, idx) => (
            <rect
              key={`znight-${idx}`}
              x={510 + idx * 125}
              y="180"
              width="72"
              height="680"
              rx="4"
              fill="#9AA9BE"
              opacity="0.72"
              stroke={STROKE}
              strokeWidth="2"
            />
          ))}

          {/* Wet road red/green traffic light & cool streetlight puddle spill */}
          <circle cx="1450" cy="760" r="320" fill={`url(#${uid}-redglow)`} />
          <circle cx="1220" cy="860" r="210" fill={`url(#${uid}-greenglow)`} />
          {[810, 836, 862, 888].map((ry, i) => (
            <rect
              key={`ncr-${i}`}
              x={840 + i * 32}
              y={ry}
              width={290 - i * 38}
              height="7"
              rx="3.5"
              fill="#7FB3D5"
              opacity={0.22 - i * 0.03}
            />
          ))}
        </g>

        {/* Crisp 45° Diagonal Split Seam */}
        <line x1="1920" y1="0" x2="0" y2="1080" stroke="#F7F1E5" strokeWidth="5" opacity="0.88" />
      </g>
    </svg>
  );
};
