import React, { useId } from 'react';
import { PALETTE } from '../constants';

export type TransitAndOfficeScene =
  | 'commuter_train_rain'
  | 'office_night_cold'
  | 'taxi_backseat_bokeh';

export interface TransitAndOfficeProps {
  scene: TransitAndOfficeScene;
  frame: number;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
}

const STROKE = '#2E2836';

const TRAIN_BUILDINGS = [
  { x: 0, w: 190, h: 320 },
  { x: 210, w: 150, h: 250 },
  { x: 380, w: 230, h: 410 },
  { x: 630, w: 170, h: 290 },
  { x: 820, w: 260, h: 450 },
  { x: 1100, w: 180, h: 310 },
  { x: 1300, w: 220, h: 380 },
  { x: 1540, w: 190, h: 270 },
  { x: 1750, w: 210, h: 360 },
];

const BOKEH_ORBS = [
  { baseX: 120, y: 260, r: 58, speed: 34, color: '#F9B248', op: 0.74 },
  { baseX: 410, y: 420, r: 84, speed: 46, color: '#F26444', op: 0.58 },
  { baseX: 690, y: 220, r: 44, speed: 28, color: '#FFF0B8', op: 0.8 },
  { baseX: 980, y: 520, r: 95, speed: 52, color: '#F9B248', op: 0.5 },
  { baseX: 1250, y: 310, r: 66, speed: 38, color: '#F26444', op: 0.66 },
  { baseX: 1520, y: 460, r: 52, speed: 42, color: '#FFD166', op: 0.76 },
  { baseX: 1780, y: 250, r: 74, speed: 31, color: '#F9B248', op: 0.62 },
  { baseX: 290, y: 610, r: 40, speed: 58, color: '#F26444', op: 0.72 },
  { baseX: 840, y: 360, r: 36, speed: 64, color: '#FFF5D6', op: 0.86 },
  { baseX: 1410, y: 600, r: 78, speed: 48, color: '#F9B248', op: 0.56 },
  { baseX: 1680, y: 390, r: 46, speed: 55, color: '#F26444', op: 0.7 },
  { baseX: 540, y: 295, r: 62, speed: 40, color: '#F9B248', op: 0.64 },
  { baseX: 1050, y: 245, r: 30, speed: 70, color: '#FFF4CC', op: 0.82 },
  { baseX: 1590, y: 565, r: 34, speed: 66, color: '#F26444', op: 0.74 },
];

export const TransitAndOffice: React.FC<TransitAndOfficeProps> = ({
  scene,
  frame,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
}) => {
  const rawUid = useId().replace(/:/g, '');
  const uid = `transit-${scene}-${rawUid}`;
  const bgTransform = `translate(${(-cameraX * 0.35).toFixed(2)}, ${(-cameraY * 0.35).toFixed(2)})`;
  const mgTransform = `translate(${(-cameraX).toFixed(2)}, ${(-cameraY).toFixed(2)})`;
  const fgTransform = `translate(${(-cameraX * 1.35).toFixed(2)}, ${(-cameraY * 1.35).toFixed(2)})`;
  const zoomTransform =
    zoom !== 1
      ? `translate(960, 540) scale(${zoom}) translate(-960, -540)`
      : undefined;

  if (scene === 'commuter_train_rain') {
    const scrollX = (frame * 26) % 1960;
    const poleScrollX = (frame * 68) % 1960;
    const strapSway = Math.sin(frame * 0.09) * 4.5;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`${uid}-rainsky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4B5E72" />
            <stop offset="100%" stopColor="#8CA0B2" />
          </linearGradient>
          <linearGradient id={`${uid}-trainwall`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D6DDE3" />
            <stop offset="100%" stopColor="#B8C2CC" />
          </linearGradient>
          <linearGradient id={`${uid}-ao-down`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B222C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1B222C" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-pole`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A1AE" />
            <stop offset="45%" stopColor="#F2F6FA" />
            <stop offset="100%" stopColor="#7C8896" />
          </linearGradient>
        </defs>

        <g transform={zoomTransform}>
          {/* BG: Fast-scrolling rainy cityscape + whipping utility poles & overpass pillars */}
          <g data-layer="BG" transform={bgTransform}>
            <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-rainsky)`} />
            {[0, 1960].map((tileOffset) => (
              <g
                key={`tile-${tileOffset}`}
                transform={`translate(${(-scrollX + tileOffset).toFixed(1)}, 0)`}
              >
                {TRAIN_BUILDINGS.map((b, idx) => (
                  <g key={`tb-${idx}`} opacity="0.72">
                    <rect x={b.x} y={690 - b.h} width={b.w} height={b.h} fill="#5A6E82" />
                    <line x1={b.x - 35} y1={690 - b.h + 45} x2={b.x + b.w + 45} y2={690 - b.h + 45} stroke="#9CB0C2" strokeWidth="4" opacity="0.35" />
                    <line x1={b.x - 20} y1={690 - b.h + 110} x2={b.x + b.w + 30} y2={690 - b.h + 110} stroke="#DCE6EA" strokeWidth="3" opacity="0.28" />
                  </g>
                ))}
              </g>
            ))}

            {/* Fast-whipping foreground utility poles & dark overpass pillars outside glass */}
            {[0, 1960].map((tileOffset) => (
              <g
                key={`poletile-${tileOffset}`}
                transform={`translate(${(-poleScrollX + tileOffset).toFixed(1)}, 0)`}
                opacity="0.65"
              >
                {[180, 640, 1140, 1620].map((px, i) => (
                  <g key={`up-${i}`}>
                    <rect x={px} y="160" width={i % 2 === 0 ? 18 : 34} height="560" fill="#2A3644" />
                    {i % 2 === 0 && (
                      <line x1={px - 28} y1="265" x2={px + 46} y2="265" stroke="#2A3644" strokeWidth="8" />
                    )}
                  </g>
                ))}
                {/* Overhead catenary wire */}
                <line x1="0" y1="265" x2="1960" y2="265" stroke="#364658" strokeWidth="2.5" opacity="0.7" />
              </g>
            ))}
          </g>

          {/* MG: Silver-grey train interior, route map strip, ad posters, grab pole & straps */}
          <g data-layer="MG" transform={mgTransform}>
            {/* Subtle interior fluorescent reflection across glass */}
            <g opacity="0.12">
              <polygon points="180,210 310,210 215,650 110,650" fill="#FFFFFF" />
              <polygon points="1090,210 1230,210 1130,650 1000,650" fill="#FFFFFF" />
              <rect x="260" y="232" width="440" height="12" rx="6" fill="#EBF6FF" />
              <rect x="1160" y="232" width="440" height="12" rx="6" fill="#EBF6FF" />
            </g>

            {/* Train wall with wide windows */}
            <path
              d="M -160 -120 H 2080 V 1200 H -160 Z M 110 210 H 920 V 650 H 110 Z M 1000 210 H 1810 V 650 H 1000 Z"
              fill={`url(#${uid}-trainwall)`}
              fillRule="evenodd"
              stroke={STROKE}
              strokeWidth="2.5"
            />
            {/* Dark rubber window frame seals */}
            <rect x="106" y="206" width="818" height="448" rx="20" fill="none" stroke="#2B333E" strokeWidth="14" />
            <rect x="996" y="206" width="818" height="448" rx="20" fill="none" stroke="#2B333E" strokeWidth="14" />
            <rect x="112" y="212" width="806" height="436" rx="15" fill="none" stroke="#5A6675" strokeWidth="2.5" />
            <rect x="1002" y="212" width="806" height="436" rx="15" fill="none" stroke="#5A6675" strokeWidth="2.5" />

            {/* Overhead Transit Route Map Strip & Softly Framed Commuter Ad Posters */}
            <g data-part="train-ads-and-map">
              {/* Route map strip above left window */}
              <rect x="180" y="54" width="660" height="62" rx="6" fill="#F2F6F9" stroke="#6E7B8A" strokeWidth="2.2" />
              <line x1="220" y1="86" x2="800" y2="86" stroke="#3B7AA6" strokeWidth="5" strokeLinecap="round" />
              {[240, 345, 450, 555, 660, 765].map((stx, i) => (
                <circle key={`st-${i}`} cx={stx} cy="86" r="7" fill={i === 3 ? '#E07A5F' : '#FFFFFF'} stroke="#3B7AA6" strokeWidth="2.5" />
              ))}
              {/* Commuter ad posters above right window */}
              <rect x="1050" y="54" width="290" height="62" rx="6" fill="#E8E1D3" stroke="#6E7B8A" strokeWidth="2" />
              <circle cx="1095" cy="85" r="18" fill="#5D6E64" opacity="0.7" />
              <line x1="1128" y1="76" x2="1310" y2="76" stroke="#5A6675" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
              <line x1="1128" y1="94" x2="1255" y2="94" stroke="#5A6675" strokeWidth="3" strokeLinecap="round" opacity="0.45" />

              <rect x="1370" y="54" width="290" height="62" rx="6" fill="#DCE8F0" stroke="#6E7B8A" strokeWidth="2" />
              <rect x="1392" y="68" width="44" height="34" rx="4" fill="#D99B66" opacity="0.75" />
              <line x1="1454" y1="76" x2="1625" y2="76" stroke="#4D5F70" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
              <line x1="1454" y1="94" x2="1585" y2="94" stroke="#4D5F70" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
            </g>

            {/* Soft passenger silhouettes seated along bench */}
            <g fill="#7A8796" opacity="0.52">
              <circle cx="310" cy="610" r="36" />
              <path d="M 245 780 Q 252 665 310 662 Q 368 665 375 780 Z" />
              <circle cx="1540" cy="598" r="38" />
              <path d="M 1470 780 Q 1478 655 1540 652 Q 1602 655 1610 780 Z" />
              <circle cx="1690" cy="615" r="34" />
              <path d="M 1630 780 Q 1638 668 1690 665 Q 1742 668 1750 780 Z" />
            </g>

            {/* Bench, Under-Bench AO & Floor */}
            <rect x="-120" y="745" width="2160" height="72" rx="10" fill="#5D6B7D" stroke={STROKE} strokeWidth="2.5" />
            <rect x="-120" y="817" width="2160" height="290" fill="#95A1AE" stroke={STROKE} strokeWidth="2.5" />
            <rect x="-120" y="819" width="2160" height="32" fill={`url(#${uid}-ao-down)`} />

            {/* Vertical Stainless-Steel Grab Pole */}
            <rect x="948" y="142" width="24" height="940" fill={`url(#${uid}-pole)`} stroke={STROKE} strokeWidth="2.2" />

            {/* Overhead Chrome Rail & Hanging Hand Straps */}
            <rect x="-120" y="138" width="2160" height="14" fill="#E6ECF0" stroke={STROKE} strokeWidth="2.2" />
            {[240, 480, 720, 1200, 1440, 1680].map((sx, idx) => {
              const ang = strapSway * (idx % 2 === 0 ? 1 : 0.85);
              return (
                <g key={`strap-${sx}`} transform={`translate(${sx}, 148) rotate(${ang.toFixed(2)})`}>
                  <rect x="-4" y="0" width="8" height="122" fill="#46505C" stroke={STROKE} strokeWidth="1.8" />
                  <circle cx="0" cy="144" r="24" fill="none" stroke="#ECEFF2" strokeWidth="9" />
                  <circle cx="0" cy="144" r="24" fill="none" stroke={STROKE} strokeWidth="2" />
                </g>
              );
            })}
          </g>

          {/* FG: Multi-speed diagonal rain streaks + tiny water droplets on glass */}
          <g data-layer="FG" transform={fgTransform}>
            {Array.from({ length: 34 }).map((_, idx) => {
              const speedX = idx % 2 === 0 ? 18 : 11;
              const speedY = idx % 2 === 0 ? 24 : 15;
              const rx = ((idx * 137 + frame * speedX) % 1740) + 90;
              const ry = ((idx * 89 + frame * speedY) % 420) + 215;
              const len = 22 + (idx % 4) * 14;
              return (
                <line
                  key={`rd-${idx}`}
                  x1={rx}
                  y1={ry}
                  x2={rx - len * 0.42}
                  y2={ry + len}
                  stroke="#E8F3FA"
                  strokeWidth={idx % 3 === 0 ? 2.6 : 1.6}
                  strokeLinecap="round"
                  opacity={idx % 2 === 0 ? 0.62 : 0.38}
                />
              );
            })}
            {/* Tiny static/slow-sliding glass water droplets */}
            {Array.from({ length: 24 }).map((_, idx) => {
              const dx = ((idx * 193) % 1680) + 120;
              const dy = ((idx * 97 + frame * 0.9) % 410) + 220;
              return (
                <circle
                  key={`drop-${idx}`}
                  cx={dx}
                  cy={dy}
                  r={2.2 + (idx % 3) * 1.1}
                  fill="#EBF6FF"
                  opacity="0.46"
                />
              );
            })}
            <rect x="-160" y="-120" width="2240" height="1320" fill="#6C8094" opacity="0.12" />
          </g>
        </g>
      </svg>
    );
  }

  if (scene === 'office_night_cold') {
    const flickerCycle = frame % 72;
    const flickerFactor =
      flickerCycle === 14 || flickerCycle === 16 ? 0.72 : 1.0;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`${uid}-offwall`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PALETTE.coldOffice} />
            <stop offset="100%" stopColor="#9FB0BC" />
          </linearGradient>
          <linearGradient id={`${uid}-fluor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0F8FC" stopOpacity={0.55 * flickerFactor} />
            <stop offset="100%" stopColor="#DCE6EA" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-ao-down`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121A24" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#121A24" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${uid}-lapglow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A8D8F0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#A8D8F0" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={zoomTransform}>
          {/* BG: Night city glass wall behind office */}
          <g data-layer="BG" transform={bgTransform}>
            <rect x="-160" y="-120" width="2240" height="1320" fill="#131C2A" />
            {[160, 420, 740, 1080, 1420, 1690].map((bx, i) => (
              <rect
                key={`ob-${i}`}
                x={bx}
                y={180 + (i % 3) * 65}
                width={175}
                height={520}
                fill="#1C2738"
                stroke="#29384F"
                strokeWidth="2"
              />
            ))}
          </g>

          {/* MG: Cold Office Cubicle, Fluorescent Tubes, Lived-In Overtime Clutter & Puddle */}
          <g data-layer="MG" transform={mgTransform}>
            <rect x="-160" y="-120" width="2240" height="225" fill="#B5C4CE" stroke={STROKE} strokeWidth="2.5" />
            <rect x="-160" y="485" width="2240" height="330" fill={`url(#${uid}-offwall)`} stroke={STROKE} strokeWidth="2.5" />
            <rect x="-160" y="815" width="2240" height="340" fill="#4A5863" stroke={STROKE} strokeWidth="2.5" />
            <rect x="-160" y="817" width="2240" height="28" fill={`url(#${uid}-ao-down)`} />

            {/* Overhead Fluorescent Light Tubes */}
            {[460, 1180].map((fx) => (
              <g key={`fl-${fx}`}>
                <rect x={fx} y="48" width="320" height="24" rx="4" fill="#8C9CA8" stroke={STROKE} strokeWidth="2.2" />
                <rect x={fx + 14} y="60" width="292" height="12" rx="4" fill="#F4FBFF" opacity={flickerFactor} />
                <polygon
                  points={`${fx + 14},72 ${fx + 306},72 ${fx + 440},760 ${fx - 120},760`}
                  fill={`url(#${uid}-fluor)`}
                />
              </g>
            ))}

            {/* Cubicle Pinboard with Overlapping Sticky Notes */}
            <rect x="260" y="515" width="470" height="160" rx="4" fill="#C4D2DA" stroke={STROKE} strokeWidth="2.2" />
            {[
              { x: 292, y: 538, c: '#F5E79E', r: -4 },
              { x: 342, y: 554, c: '#D6ECFA', r: 5 },
              { x: 405, y: 534, c: '#F5E79E', r: -2 },
              { x: 458, y: 562, c: '#F4C6C6', r: 6 },
              { x: 522, y: 540, c: '#D4F0DC', r: -5 },
              { x: 586, y: 556, c: '#F5E79E', r: 3 },
            ].map((sn, i) => (
              <g key={`sn-${i}`} transform={`rotate(${sn.r} ${sn.x + 26} ${sn.y + 26})`}>
                <rect x={sn.x + 2} y={sn.y + 3} width="52" height="52" rx="2" fill="#121A24" opacity="0.16" />
                <rect x={sn.x} y={sn.y} width="52" height="52" rx="2" fill={sn.c} stroke={STROKE} strokeWidth="1.5" />
                <line x1={sn.x + 8} y1={sn.y + 16} x2={sn.x + 42} y2={sn.y + 16} stroke={STROKE} strokeWidth="1.2" opacity="0.45" />
                <line x1={sn.x + 8} y1={sn.y + 28} x2={sn.x + 34} y2={sn.y + 28} stroke={STROKE} strokeWidth="1.2" opacity="0.4" />
              </g>
            ))}

            {/* Cluttered Office Desk + Specular Fluorescent Sheen + Leg Contact Shadows */}
            <ellipse cx="244" cy="946" rx="34" ry="8" fill="#121A24" opacity="0.34" />
            <ellipse cx="1674" cy="946" rx="34" ry="8" fill="#121A24" opacity="0.34" />
            <rect x="180" y="695" width="1560" height="30" rx="4" fill="#D4DEE4" stroke={STROKE} strokeWidth="2.6" />
            {/* Cold fluorescent specular reflection across desk surface */}
            <rect x="360" y="698" width="420" height="8" rx="4" fill="#FFFFFF" opacity={0.35 * flickerFactor} />
            <rect x="1080" y="698" width="380" height="8" rx="4" fill="#FFFFFF" opacity={0.3 * flickerFactor} />
            <rect x="184" y="725" width="1552" height="22" fill={`url(#${uid}-ao-down)`} />
            <rect x="230" y="725" width="28" height="220" fill="#4A5863" stroke={STROKE} strokeWidth="2.2" />
            <rect x="1660" y="725" width="28" height="220" fill="#4A5863" stroke={STROKE} strokeWidth="2.2" />

            {/* Crooked Paperwork Piles + Empty Coffee Cup */}
            <g>
              <ellipse cx="362" cy="696" rx="92" ry="5" fill="#121A24" opacity="0.24" />
              <rect x="280" y="655" width="165" height="40" rx="2" fill="#E8EEF2" stroke={STROKE} strokeWidth="2" />
              <rect x="286" y="628" width="158" height="28" rx="2" transform="rotate(-3 365 642)" fill="#F4F8FA" stroke={STROKE} strokeWidth="1.9" />
              <rect x="292" y="610" width="148" height="20" rx="2" transform="rotate(2.5 366 620)" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />

              {/* Right paper stack + empty upright coffee cup */}
              <ellipse cx="1480" cy="696" rx="96" ry="5" fill="#121A24" opacity="0.24" />
              <rect x="1390" y="646" width="180" height="49" rx="2" fill="#E8EEF2" stroke={STROKE} strokeWidth="2" />
              <rect x="1398" y="628" width="168" height="20" rx="2" transform="rotate(-2 1482 638)" fill="#F7FAFC" stroke={STROKE} strokeWidth="1.8" />
              <polygon points="1605,642 1645,642 1640,695 1610,695" fill="#F2F6F8" stroke={STROKE} strokeWidth="2" />
              <rect x="1601" y="636" width="48" height="9" rx="3" fill="#4A5863" stroke={STROKE} strokeWidth="1.8" />
              <rect x="1607" y="658" width="36" height="18" fill="#C49A6C" stroke={STROKE} strokeWidth="1.4" />
            </g>

            {/* Open Laptop with Stylized Spreadsheet / Document UI Rows */}
            <ellipse cx="935" cy="696" rx="135" ry="5.5" fill="#121A24" opacity="0.28" />
            <polygon points="820,695 1070,695 1045,555 795,555" fill="#2A3542" stroke={STROKE} strokeWidth="2.4" />
            <polygon points="832,684 1054,684 1032,568 810,568" fill="#BFE2F5" opacity="0.94" />
            {/* Faint stylized spreadsheet/document rows on laptop screen */}
            <g opacity="0.52">
              <rect x="822" y="576" width="202" height="14" rx="2" fill="#5D84A6" />
              {[600, 616, 632, 648, 664].map((ry, i) => (
                <g key={`uirow-${i}`}>
                  <line x1={826 + i * 2} y1={ry} x2={935 + i * 2} y2={ry} stroke="#3B5D7A" strokeWidth="4" strokeLinecap="round" />
                  <line x1={952 + i * 2} y1={ry} x2={1018 + i * 2} y2={ry} stroke="#5D84A6" strokeWidth="4" strokeLinecap="round" />
                </g>
              ))}
            </g>
            <circle cx="932" cy="625" r="240" fill={`url(#${uid}-lapglow)`} />

            {/* Coiled Charging Cable & Office Mouse */}
            <g data-part="mouse-and-cable">
              <path
                d="M 795 686 C 755 688, 725 676, 705 684 C 685 692, 650 688, 632 694"
                fill="none"
                stroke="#2E3642"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <ellipse cx="732" cy="696" rx="26" ry="4" fill="#121A24" opacity="0.25" />
              <path d="M 712 695 Q 714 680 732 680 Q 750 680 752 695 Z" fill="#4A5863" stroke={STROKE} strokeWidth="2" />
            </g>

            {/* Knocked-over Paper Cup & Spilled Water Puddle with Fluorescent Specular Reflection */}
            <g data-part="spilled-water-puddle">
              <path
                d="M 1145 702 C 1185 692, 1275 690, 1320 704 C 1345 712, 1295 724, 1225 722 C 1165 720, 1120 710, 1145 702 Z"
                fill="#8AC4E0"
                opacity="0.72"
                stroke="#4A7A96"
                strokeWidth="2"
              />
              {/* Specular reflection highlight on puddle */}
              <path d="M 1185 703 Q 1235 698 1288 705" fill="none" stroke="#F0FAFF" strokeWidth="4" strokeLinecap="round" opacity={0.7 * flickerFactor} />
              <polygon
                points="1115,672 1168,684 1160,706 1108,695"
                fill="#F2F6F8"
                stroke={STROKE}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* FG: Cold fluorescent cast shadow & tint */}
          <g data-layer="FG" transform={fgTransform}>
            <rect
              x="-160"
              y="-120"
              width="2240"
              height="1320"
              fill="#4A5863"
              opacity={flickerFactor < 1 ? 0.28 : 0.14}
            />
          </g>
        </g>
      </svg>
    );
  }

  // taxi_backseat_bokeh (S28) — Preserves left-shifted blurred foreground seat & wide window
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}-hwysky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#101524" />
          <stop offset="60%" stopColor="#1E2538" />
          <stop offset="100%" stopColor="#33293A" />
        </linearGradient>
        <radialGradient id={`${uid}-bokeh-gold`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#F9B248" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#F9B248" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-bokeh-coral`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD2B8" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#F26444" stopOpacity="0.64" />
          <stop offset="100%" stopColor="#F26444" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-seatblur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      <g transform={zoomTransform}>
        {/* BG: Rich Multi-Depth Golden-Orange Highway Bokeh Streaks */}
        <g data-layer="BG" transform={bgTransform}>
          <rect x="-160" y="-120" width="2240" height="1320" fill={`url(#${uid}-hwysky)`} />
          {/* Distant horizon highway glow */}
          <rect x="-160" y="520" width="2240" height="220" fill="#F9B248" opacity="0.09" />
          {/* Multi-depth speeding light streaks */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const sx = 2280 - ((frame * (36 + idx * 6) + idx * 290) % 2600);
            const sy = 195 + idx * 44;
            const streakLen = 190 + (idx % 3) * 110;
            return (
              <line
                key={`hstreak-${idx}`}
                x1={sx}
                y1={sy}
                x2={sx + streakLen}
                y2={sy}
                stroke={idx % 3 === 0 ? '#FFF0B8' : idx % 2 === 0 ? '#F9B248' : '#F26444'}
                strokeWidth={idx % 3 === 0 ? 11 : 6}
                strokeLinecap="round"
                opacity={idx % 3 === 0 ? 0.36 : 0.26}
              />
            );
          })}
          {/* Circular glowing bokeh orbs */}
          {BOKEH_ORBS.map((orb, idx) => {
            const ox = 2120 - ((orb.baseX + frame * orb.speed) % 2360);
            const isCoral = orb.color === '#F26444';
            return (
              <circle
                key={`bokeh-${idx}`}
                cx={ox}
                cy={orb.y}
                r={orb.r}
                fill={isCoral ? `url(#${uid}-bokeh-coral)` : `url(#${uid}-bokeh-gold)`}
                opacity={orb.op}
              />
            );
          })}
        </g>

        {/* MG: Dark Car Interior Silhouette (#141820 / #1E2430) framing wide rear taxi window */}
        <g data-layer="MG" transform={mgTransform}>
          {/* Faint glass edge highlight */}
          <path
            d="M 245 155 Q 880 120 1448 175"
            fill="none"
            stroke="#FFF2CC"
            strokeWidth="2.5"
            opacity="0.16"
          />

          {/* Roof headliner, B-pillar left, angled C-pillar right, and lower rear door body */}
          <path
            d="M -160 -120 H 2080 V 1200 H -160 Z M 220 145 Q 880 110 1460 165 Q 1605 360 1680 715 L 195 715 Z"
            fill="#141820"
            fillRule="evenodd"
            stroke={STROKE}
            strokeWidth="3"
          />
          <path
            d="M 220 145 Q 880 110 1460 165 Q 1605 360 1680 715 L 195 715 Z"
            fill="none"
            stroke="#1E2430"
            strokeWidth="16"
            strokeLinejoin="round"
          />
          {/* Rear quarter window divider bar along angled C-pillar side */}
          <line x1="1380" y1="158" x2="1425" y2="715" stroke="#141820" strokeWidth="22" />
          <line x1="1380" y1="158" x2="1425" y2="715" stroke="#1E2430" strokeWidth="4" />
          <line x1="1370" y1="162" x2="1414" y2="712" stroke="#F9B248" strokeWidth="1.5" opacity="0.22" />

          {/* Overhead interior grab handle */}
          <path d="M 760 92 Q 885 76 1010 92" fill="none" stroke="#1E2430" strokeWidth="14" strokeLinecap="round" />

          {/* Out-of-Focus Foreground Front Passenger Headrest & Seatback tucked at left edge */}
          <g data-part="front-passenger-headrest" filter={`url(#${uid}-seatblur)`}>
            <rect x="65" y="490" width="12" height="54" fill="#2A3140" />
            <rect x="148" y="490" width="12" height="54" fill="#2A3140" />
            <path
              d="M -15 315 Q 105 288 195 322 Q 218 400 196 492 Q 100 508 -20 488 Z"
              fill="#141820"
              stroke="#1E2430"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M -120 538 Q 110 520 225 580 L 255 1120 H -120 Z"
              fill="#141820"
              stroke="#1E2430"
              strokeWidth="4"
            />
            <path d="M 192 328 Q 215 400 194 485" fill="none" stroke="#F9B248" strokeWidth="3.5" strokeLinecap="round" opacity="0.52" />
          </g>

          {/* Lower Rear Door Panel, Armrest Contour & Trim Catchlights */}
          <g data-part="rear-door-panel">
            <rect x="210" y="712" width="1640" height="28" rx="6" fill="#1E2430" stroke="#0F1219" strokeWidth="2.5" />
            <line x1="250" y1="716" x2="1710" y2="716" stroke="#F9B248" strokeWidth="3" opacity="0.52" />
            {/* Door handle recess with subtle metallic catchlight */}
            <rect x="520" y="766" width="150" height="44" rx="14" fill="#0F1219" stroke="#252C3B" strokeWidth="2.5" />
            <rect x="548" y="782" width="84" height="12" rx="6" fill="#2B3345" />
            <line x1="554" y1="784" x2="626" y2="784" stroke="#F9B248" strokeWidth="1.6" opacity="0.45" />
            {/* Padded Armrest Contour */}
            <path
              d="M 380 845 Q 980 820 1760 855 L 1790 950 Q 980 915 380 935 Z"
              fill="#1E2430"
              stroke="#0F1219"
              strokeWidth="3"
            />
            <path d="M 410 852 Q 980 830 1720 860" fill="none" stroke="#F9B248" strokeWidth="2.2" opacity="0.32" />
            <rect x="820" y="852" width="110" height="28" rx="8" fill="#141820" stroke="#2A3244" strokeWidth="2" />
            <rect x="855" y="861" width="38" height="10" rx="3" fill="#F9B248" opacity="0.48" />
          </g>
        </g>

        {/* FG: Subtle warm glass reflection glint */}
        <g data-layer="FG" transform={fgTransform}>
          <polygon points="320,125 490,118 350,715 195,715" fill="#FFF0CC" opacity="0.06" />
        </g>
      </g>
    </svg>
  );
};
