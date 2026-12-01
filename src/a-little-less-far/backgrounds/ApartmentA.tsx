import React, { useId } from 'react';
import { PALETTE } from '../constants';

export type ApartmentAAngle = 'desk_sunlit' | 'panorama_shared_wall';

export interface ApartmentAProps {
  angle: ApartmentAAngle;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  frame?: number;
}

const STROKE = '#2E2836';

const DUST_MOTES = [
  { x: 380, y: 290, r: 3.6, s: 1.0 },
  { x: 520, y: 360, r: 2.8, s: 0.7 },
  { x: 640, y: 245, r: 4.1, s: 1.2 },
  { x: 740, y: 480, r: 2.9, s: 0.85 },
  { x: 860, y: 330, r: 3.4, s: 1.1 },
  { x: 960, y: 410, r: 4.2, s: 0.9 },
  { x: 1085, y: 520, r: 3.0, s: 0.75 },
  { x: 1180, y: 560, r: 3.5, s: 1.05 },
  { x: 840, y: 610, r: 2.6, s: 0.8 },
  { x: 1310, y: 650, r: 3.2, s: 0.95 },
];

export const ApartmentA: React.FC<ApartmentAProps> = ({
  angle,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  frame = 0,
}) => {
  const rawUid = useId().replace(/:/g, '');
  const uid = `aptA-${angle}-${rawUid}`;
  const isPanorama = angle === 'panorama_shared_wall';
  const vbWidth = isPanorama ? 3840 : 1920;
  const cxCenter = vbWidth / 2;

  const bgTransform = `translate(${(-cameraX * 0.35).toFixed(2)}, ${(-cameraY * 0.35).toFixed(2)})`;
  const mgTransform = `translate(${(-cameraX).toFixed(2)}, ${(-cameraY).toFixed(2)})`;
  const fgTransform = `translate(${(-cameraX * 1.35).toFixed(2)}, ${(-cameraY * 1.35).toFixed(2)})`;
  const zoomTransform =
    zoom !== 1
      ? `translate(${cxCenter}, 540) scale(${zoom}) translate(-${cxCenter}, -540)`
      : undefined;

  const cloudDrift = (frame * 0.55) % 420;
  const dustPhase = frame * 0.035;

  const renderSunlitRoomA = (offsetX = 0) => (
    <g transform={`translate(${offsetX}, 0)`}>
      {/* Cream Wall with Window Cutout */}
      <path
        d="M -120 -120 H 2040 V 820 H -120 Z M 220 110 H 1120 V 610 H 220 Z"
        fill={`url(#${uid}-wall-a)`}
        fillRule="evenodd"
      />
      {/* Light Oak Floor + Baseboard AO + Subtle Floorboard Grain */}
      <rect x="-120" y="820" width="2160" height="340" fill={`url(#${uid}-floor-a)`} stroke={STROKE} strokeWidth="2.5" />
      <rect x="-120" y="796" width="2160" height="26" fill="#C4A685" stroke={STROKE} strokeWidth="2" />
      <rect x="-120" y="822" width="2160" height="26" fill={`url(#${uid}-ao-down)`} />
      {[872, 932, 996, 1054].map((fy, i) => (
        <g key={fy} opacity="0.22">
          <line x1="-120" y1={fy} x2="2040" y2={fy} stroke={STROKE} strokeWidth="1.2" />
          <line x1={320 + i * 260} y1={fy} x2={320 + i * 260} y2={fy + 60} stroke={STROKE} strokeWidth="1" />
        </g>
      ))}

      {/* Window Frame & Wooden Venetian Blinds */}
      <rect x="212" y="102" width="916" height="516" fill="none" stroke="#B68B60" strokeWidth="16" />
      <rect x="220" y="110" width="900" height="500" fill="none" stroke={STROKE} strokeWidth="2.4" />
      <rect x="220" y="110" width="900" height="24" fill="#9E734A" stroke={STROKE} strokeWidth="2" />
      {/* Vertical blind pull cords */}
      <line x1="360" y1="134" x2="360" y2="515" stroke="#8C6239" strokeWidth="1.6" opacity="0.7" />
      <line x1="980" y1="134" x2="980" y2="515" stroke="#8C6239" strokeWidth="1.6" opacity="0.7" />
      {Array.from({ length: 11 }).map((_, idx) => (
        <rect
          key={`slat-${idx}`}
          x="226"
          y={144 + idx * 33}
          width="888"
          height="11"
          rx="2"
          fill="#C99F74"
          stroke={STROKE}
          strokeWidth="1.3"
          opacity="0.92"
        />
      ))}

      {/* Angled Soft-Edged Dappled Sunlight Bands across Wall, Bookshelf & Floor */}
      <g>
        {Array.from({ length: 6 }).map((_, idx) => (
          <polygon
            key={`stripe-${idx}`}
            points={`${1120},${165 + idx * 72} ${1820},${395 + idx * 72} ${1820},${436 + idx * 72} ${1120},${204 + idx * 72}`}
            fill={`url(#${uid}-dapple)`}
          />
        ))}
        {/* Sunlit floor trapezoid bands */}
        <polygon points="340,822 1140,822 1520,1080 680,1080" fill={`url(#${uid}-dapple)`} opacity="0.6" />
      </g>

      {/* Enriched Bookshelf (varied heights, leaning books, magazines, alarm clock, succulent, document box) */}
      <g data-part="bookshelf-a">
        <ellipse cx="1515" cy="824" rx="215" ry="10" fill="#1C1612" opacity="0.18" />
        <rect x="1310" y="185" width="410" height="635" rx="6" fill="#E9DEC9" stroke={STROKE} strokeWidth="2.4" />
        {[300, 415, 530, 650].map((sy) => (
          <g key={sy}>
            <rect x="1314" y={sy + 14} width="402" height="16" fill={`url(#${uid}-ao-down)`} />
            <rect x="1310" y={sy} width="410" height="14" fill="#B68B60" stroke={STROKE} strokeWidth="2" />
          </g>
        ))}

        {/* Shelf 1: Varied books + leaning book + alarm clock */}
        <rect x="1332" y="226" width="26" height="74" rx="2" fill="#3B516B" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1360" y="242" width="22" height="58" rx="2" fill="#C98A6B" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1384" y="220" width="28" height="80" rx="2" fill="#5D6E64" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1416" y="236" width="22" height="64" rx="2" fill="#8A7E72" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1446" y="234" width="22" height="66" rx="2" transform="rotate(-14 1457 267)" fill="#D9B25F" stroke={STROKE} strokeWidth="1.8" />
        {/* Small alarm clock */}
        <circle cx="1645" cy="274" r="24" fill="#F5F0E6" stroke={STROKE} strokeWidth="2.2" />
        <circle cx="1630" cy="252" r="7" fill="#C59B6D" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="1660" cy="252" r="7" fill="#C59B6D" stroke={STROKE} strokeWidth="1.6" />
        <line x1="1645" y1="274" x2="1645" y2="260" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <line x1="1645" y1="274" x2="1656" y2="279" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />

        {/* Shelf 2: Stacked magazines + potted succulent/cactus */}
        <rect x="1340" y="396" width="125" height="19" rx="2" fill="#E6EEF2" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1348" y="378" width="112" height="18" rx="2" fill="#F4D3A1" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1356" y="362" width="96" height="16" rx="2" fill="#C88B68" stroke={STROKE} strokeWidth="1.8" />
        {/* Potted cactus/succulent */}
        <path d="M 1575 415 L 1568 386 H 1612 L 1605 415 Z" fill="#C98A6B" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1581" y="344" width="18" height="44" rx="9" fill="#6B946B" stroke={STROKE} strokeWidth="1.8" />
        <path d="M 1581 368 Q 1568 368 1568 356" fill="none" stroke="#6B946B" strokeWidth="9" strokeLinecap="round" />
        <path d="M 1599 362 Q 1612 362 1612 350" fill="none" stroke="#6B946B" strokeWidth="8" strokeLinecap="round" />

        {/* Shelf 3: Books + Document Box */}
        <rect x="1338" y="460" width="28" height="70" rx="2" fill="#485A70" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1368" y="472" width="24" height="58" rx="2" fill="#A67553" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1394" y="464" width="26" height="66" rx="2" fill="#5D6E64" stroke={STROKE} strokeWidth="1.8" />
        {/* Document box */}
        <rect x="1520" y="458" width="165" height="72" rx="4" fill="#D5C8B4" stroke={STROKE} strokeWidth="2" />
        <rect x="1514" y="452" width="177" height="16" rx="3" fill="#C4B49C" stroke={STROKE} strokeWidth="1.8" />
        <rect x="1582" y="484" width="42" height="16" rx="3" fill="#F7F1E5" stroke={STROKE} strokeWidth="1.4" />
      </g>

      {/* Contact Shadows under Desk Legs */}
      <ellipse cx="333" cy="918" rx="34" ry="8" fill="#1C1612" opacity="0.22" />
      <ellipse cx="1368" cy="918" rx="34" ry="8" fill="#1C1612" opacity="0.22" />

      {/* Sunlit Wooden Desk */}
      <rect x="280" y="685" width="1140" height="28" rx="5" fill="#C49A6C" stroke={STROKE} strokeWidth="2.5" />
      <rect x="285" y="713" width="1130" height="18" fill={`url(#${uid}-ao-down)`} />
      <rect x="320" y="713" width="26" height="205" fill="#9E734A" stroke={STROKE} strokeWidth="2.2" />
      <rect x="1355" y="713" width="26" height="205" fill="#9E734A" stroke={STROKE} strokeWidth="2.2" />

      {/* Papers/Sketches, Laptop, Pen Cup & Mug with Tabletop Contact Shadows */}
      <ellipse cx="565" cy="686" rx="95" ry="5" fill="#1C1612" opacity="0.16" />
      <polygon points="475,685 625,685 642,670 492,670" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
      <polygon points="505,682 652,682 666,666 519,666" fill="#FAF6EE" stroke={STROKE} strokeWidth="1.8" />
      <line x1="532" y1="673" x2="625" y2="673" stroke="#8C9AA8" strokeWidth="1.5" opacity="0.6" />

      {/* Laptop */}
      <ellipse cx="920" cy="686" rx="125" ry="5" fill="#1C1612" opacity="0.2" />
      <polygon points="820,685 1030,685 1005,575 795,575" fill="#DCE4E8" stroke={STROKE} strokeWidth="2.2" />
      <rect x="820" y="676" width="240" height="10" rx="3" fill="#B5C0C8" stroke={STROKE} strokeWidth="2" />

      {/* Pen Cup */}
      <ellipse cx="1088" cy="686" rx="18" ry="4" fill="#1C1612" opacity="0.2" />
      <line x1="1082" y1="646" x2="1076" y2="624" stroke="#3B516B" strokeWidth="3.8" strokeLinecap="round" />
      <line x1="1094" y1="646" x2="1100" y2="620" stroke="#C98A6B" strokeWidth="3.8" strokeLinecap="round" />
      <rect x="1072" y="644" width="32" height="41" rx="5" fill="#E9DEC9" stroke={STROKE} strokeWidth="2" />

      {/* Ceramic Mug */}
      <ellipse cx="1152" cy="686" rx="22" ry="4" fill="#1C1612" opacity="0.2" />
      <rect x="1132" y="642" width="38" height="43" rx="6" fill="#F5F0E6" stroke={STROKE} strokeWidth="2" />
      <path d="M 1170 652 Q 1186 652 1186 664 Q 1186 676 1170 676" fill="none" stroke={STROKE} strokeWidth="2.2" />
    </g>
  );

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${vbWidth} 1080`}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}-sky-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#87B5D6" />
          <stop offset="100%" stopColor="#D7EAF5" />
        </linearGradient>
        <linearGradient id={`${uid}-wall-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.morningSun} />
          <stop offset="100%" stopColor="#EAE0CE" />
        </linearGradient>
        <linearGradient id={`${uid}-floor-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D7B894" />
          <stop offset="100%" stopColor="#BA966E" />
        </linearGradient>
        <linearGradient id={`${uid}-ao-down`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C1612" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1C1612" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-dapple`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#FFF8DE" stopOpacity="0.34" />
          <stop offset="70%" stopColor="#FFF8DE" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFF8DE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-sunbeam`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-sky-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B1222" />
          <stop offset="100%" stopColor={PALETTE.nightBlue} />
        </linearGradient>
        <linearGradient id={`${uid}-wall-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#56596E" />
          <stop offset="100%" stopColor="#3A3E52" />
        </linearGradient>
        <linearGradient id={`${uid}-floor-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#614D43" />
          <stop offset="100%" stopColor="#433531" />
        </linearGradient>
        <radialGradient id={`${uid}-lamp-b`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={PALETTE.warmLamp} stopOpacity="0.68" />
          <stop offset="55%" stopColor={PALETTE.warmLamp} stopOpacity="0.24" />
          <stop offset="100%" stopColor={PALETTE.warmLamp} stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={zoomTransform}>
        {/* BG LAYER: Morning Sky (left) + Night Sky (right if panorama) */}
        <g data-layer="BG" transform={bgTransform}>
          <rect x="-160" y="-120" width="2200" height="1320" fill={`url(#${uid}-sky-a)`} />
          <g transform={`translate(${cloudDrift - 120}, 0)`} opacity="0.88">
            <ellipse cx="420" cy="240" rx="135" ry="38" fill="#FFFFFF" />
            <ellipse cx="480" cy="222" rx="90" ry="34" fill="#FFFFFF" />
            <ellipse cx="890" cy="310" rx="150" ry="40" fill="#FFFFFF" />
            <ellipse cx="950" cy="292" rx="95" ry="32" fill="#FFFFFF" />
          </g>

          {isPanorama && (
            <g transform="translate(1920, 0)">
              <rect x="0" y="-120" width="2080" height="1320" fill={`url(#${uid}-sky-b)`} />
              {[280, 510, 740, 1020, 1340, 1590].map((sx, idx) => (
                <circle
                  key={`pst-${idx}`}
                  cx={sx}
                  cy={145 + (idx % 3) * 48}
                  r={2.2}
                  fill="#FFF8E7"
                  opacity={0.55 + 0.45 * Math.sin(frame * 0.08 + idx)}
                />
              ))}
              {[
                { x: 640, w: 140, h: 310 },
                { x: 800, w: 180, h: 380 },
                { x: 1010, w: 130, h: 270 },
                { x: 1170, w: 190, h: 410 },
                { x: 1390, w: 150, h: 320 },
              ].map((b, idx) => (
                <rect
                  key={`pb-${idx}`}
                  x={b.x}
                  y={700 - b.h}
                  width={b.w}
                  height={b.h}
                  fill="#0F1727"
                  stroke="#1D2B45"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          )}
        </g>

        {/* MG LAYER */}
        <g data-layer="MG" transform={mgTransform}>
          {renderSunlitRoomA(0)}

          {isPanorama && (
            <>
              {/* Right Room: Character B's Cozy Night Studio aligned with upgraded ApartmentB */}
              <g transform="translate(1920, 0)">
                <path
                  d="M 0 -120 H 2040 V 820 H 0 Z M 680 110 H 1640 V 630 H 680 Z"
                  fill={`url(#${uid}-wall-b)`}
                  fillRule="evenodd"
                />
                <rect x="0" y="820" width="2040" height="340" fill={`url(#${uid}-floor-b)`} stroke={STROKE} strokeWidth="2.5" />
                <rect x="0" y="796" width="2040" height="26" fill="#3E2B23" stroke={STROKE} strokeWidth="2" />
                <rect x="0" y="822" width="2040" height="26" fill={`url(#${uid}-ao-down)`} />
                {/* Window frame */}
                <rect x="672" y="102" width="976" height="536" fill="none" stroke="#5D4334" strokeWidth="16" />
                <rect x="680" y="110" width="960" height="520" fill="none" stroke={STROKE} strokeWidth="2.4" />
                <line x1="1160" y1="110" x2="1160" y2="630" stroke="#5D4334" strokeWidth="10" />
                {/* Curtains behind desk */}
                <rect x="652" y="92" width="92" height="590" fill="#6A6E85" opacity="0.9" stroke={STROKE} strokeWidth="2" />
                <rect x="1576" y="92" width="92" height="590" fill="#6A6E85" opacity="0.9" stroke={STROKE} strokeWidth="2" />
                {/* Desk & Warm Amber Lamp */}
                <ellipse cx="493" cy="918" rx="34" ry="8" fill="#0D0B14" opacity="0.32" />
                <ellipse cx="1523" cy="918" rx="34" ry="8" fill="#0D0B14" opacity="0.32" />
                <rect x="440" y="685" width="1140" height="28" rx="5" fill="#5D4334" stroke={STROKE} strokeWidth="2.5" />
                <rect x="480" y="713" width="26" height="205" fill="#3E2B23" stroke={STROKE} strokeWidth="2.2" />
                <rect x="1510" y="713" width="26" height="205" fill="#3E2B23" stroke={STROKE} strokeWidth="2.2" />
                <path d="M 650 682 L 620 582 L 685 535" fill="none" stroke="#C59B6D" strokeWidth="8" strokeLinecap="round" />
                <path d="M 658 518 L 718 548 L 725 574 L 645 562 Z" fill="#F5C478" stroke={STROKE} strokeWidth="2.4" />
                <circle cx="688" cy="575" r="520" fill={`url(#${uid}-lamp-b)`} />
              </g>

              {/* Center Shared Dividing Wall (S10 seamless pan divider) */}
              <g data-part="shared-dividing-wall">
                <rect x="1898" y="-120" width="44" height="1320" fill="#3A3544" stroke={STROKE} strokeWidth="3" />
                <line x1="1920" y1="-120" x2="1920" y2="1200" stroke="#534C61" strokeWidth="2" />
              </g>
            </>
          )}
        </g>

        {/* FG LAYER: Morning Sunbeams & Slow-Drifting Sunlit Dust Motes */}
        <g data-layer="FG" transform={fgTransform}>
          <polygon points="220,110 1120,110 1640,920 620,920" fill={`url(#${uid}-sunbeam)`} />
          {DUST_MOTES.map((m, idx) => (
            <circle
              key={`mote-${idx}`}
              cx={m.x + Math.sin(dustPhase * m.s + idx * 1.4) * 18}
              cy={m.y + Math.cos(dustPhase * 0.75 * m.s + idx) * 12}
              r={m.r}
              fill="#FFFDF2"
              opacity={0.35 + 0.4 * Math.sin(dustPhase * 1.2 + idx * 1.7)}
            />
          ))}
        </g>
      </g>
    </svg>
  );
};
