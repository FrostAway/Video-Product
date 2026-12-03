import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { STALL_STYLE, type StallLighting } from './anchors';

export interface BuildingProps {
  lighting?: StallLighting;
}

/**
 * 3-storey Vietnamese tube house facade (Far layer, 0–55% height):
 * - Faded lemon yellow wall #E9C46A, damp stains #C9A24B, peeled brick patches #B5654A
 * - 2nd-floor balcony with iron railing #3D4A4F, pink bougainvillea #D64F8C, laundry line
 * - Ground floor half-up rolling shutter #8A9399 + tin sign "TRÀ ĐÁ – NƯỚC CHÈ"
 */
export const Building: React.FC<BuildingProps> = ({ lighting = 'day' }) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;

  return (
    <g data-part="stall_building">
      {/* ====================================================================
          OVERSCAN SCREEN-LEFT (-500..0): yellow wall continuation -> neighboring
          light blue-grey tube house (#9FB4C7) with shuttered window + AC unit
         ==================================================================== */}
      <g data-part="neighbor_left">
        {/* Continuation of yellow stall wall behind the bàng tree (-95..0) */}
        <rect
          x={-95}
          y={145}
          width={96}
          height={930}
          fill="#E9C46A"
          stroke={stroke}
          strokeWidth={sw}
        />
        <rect
          x={-95}
          y={132}
          width={96}
          height={22}
          fill="#D6B159"
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Neighboring light blue-grey house (#9FB4C7) */}
        <rect
          x={-500}
          y={175}
          width={406}
          height={900}
          fill="#9FB4C7"
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Roofline cornice */}
        <rect
          x={-500}
          y={162}
          width={408}
          height={20}
          fill="#7E93A6"
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Subtle vertical shade band & weather stain */}
        <rect x={-500} y={965} width={406} height={95} fill="#889EB2" opacity={0.55} />
        {/* 2nd-floor window */}
        <rect
          x={-345}
          y={345}
          width={130}
          height={115}
          rx={4}
          fill={isNight ? '#243047' : '#4E6B66'}
          stroke={stroke}
          strokeWidth={sw}
        />
        <line x1={-280} y1={345} x2={-280} y2={460} stroke={stroke} strokeWidth={sw} />
        {[368, 390, 412, 434].map((ly) => (
          <line key={ly} x1={-338} y1={ly} x2={-222} y2={ly} stroke="#354C48" strokeWidth={2.2} />
        ))}
        <rect x={-353} y={458} width={146} height={12} rx={3} fill="#7E93A6" stroke={stroke} strokeWidth={2.5} />
        {/* Outdoor AC condenser unit + mounting bracket */}
        <g transform="translate(-205, 515)">
          <rect x={0} y={0} width={88} height={58} rx={5} fill="#E5E7EB" stroke={stroke} strokeWidth={sw} />
          <circle cx={30} cy={29} r={20} fill="#4B5563" stroke={stroke} strokeWidth={2.4} />
          <circle cx={30} cy={29} r={6} fill="#9CA3AF" />
          <line x1={58} y1={14} x2={78} y2={14} stroke="#6B7280" strokeWidth={2.4} />
          <line x1={58} y1={24} x2={78} y2={24} stroke="#6B7280" strokeWidth={2.4} />
          <line x1={58} y1={34} x2={78} y2={34} stroke="#6B7280" strokeWidth={2.4} />
          <line x1={58} y1={44} x2={78} y2={44} stroke="#6B7280" strokeWidth={2.4} />
        </g>
        {/* Ground floor closed wooden door */}
        <rect
          x={-360}
          y={675}
          width={175}
          height={355}
          fill="#6C7A86"
          stroke={stroke}
          strokeWidth={sw}
        />
        <line x1={-272} y1={675} x2={-272} y2={1030} stroke={stroke} strokeWidth={3} />
      </g>

      {/* ====================================================================
          OVERSCAN SCREEN-RIGHT (1080..1580): neighboring pale green tube house
          (#A8C686, trim #7E9C63), closed rolling shutter (#8A9399), small balcony + pot
         ==================================================================== */}
      <g data-part="neighbor_right">
        <rect
          x={1080}
          y={168}
          width={500}
          height={907}
          fill="#A8C686"
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Darker green cornice & trim (#7E9C63) */}
        <rect
          x={1078}
          y={154}
          width={504}
          height={22}
          fill="#7E9C63"
          stroke={stroke}
          strokeWidth={sw}
        />
        <rect x={1080} y={965} width={500} height={95} fill="#8FB06E" opacity={0.55} />
        {/* 2nd-floor balcony doorway + small balcony with potted plant */}
        <rect
          x={1165}
          y={340}
          width={130}
          height={165}
          fill={isNight ? '#243047' : '#536A5F'}
          stroke={stroke}
          strokeWidth={sw}
        />
        <rect
          x={1130}
          y={500}
          width={240}
          height={22}
          rx={4}
          fill="#7E9C63"
          stroke={stroke}
          strokeWidth={sw}
        />
        <g stroke="#3D4A4F" strokeWidth={3.8} strokeLinecap="round">
          <line x1={1138} y1={432} x2={1362} y2={432} />
          <line x1={1138} y1={500} x2={1362} y2={500} />
          {[1148, 1188, 1228, 1268, 1308, 1348].map((rx) => (
            <line key={rx} x1={rx} y1={432} x2={rx} y2={500} />
          ))}
        </g>
        {/* Small potted plant on balcony */}
        <g transform="translate(1312, 466)">
          <polygon points="-16,10 16,10 12,34 -12,34" fill="#B5654A" stroke={stroke} strokeWidth={2.5} />
          <ellipse cx={-8} cy={2} rx={16} ry={12} fill="#4F8A3A" stroke={stroke} strokeWidth={2.2} />
          <ellipse cx={10} cy={4} rx={14} ry={10} fill="#6FAE4F" stroke={stroke} strokeWidth={2.2} />
        </g>
        {/* Ground floor closed rolling shutter (#8A9399) */}
        <rect
          x={1135}
          y={655}
          width={345}
          height={375}
          fill="#8A9399"
          stroke={stroke}
          strokeWidth={sw}
        />
        {[685, 715, 745, 775, 805, 835, 865, 895, 925, 955, 985].map((sy) => (
          <line key={sy} x1={1137} y1={sy} x2={1478} y2={sy} stroke="#737B80" strokeWidth={2.8} />
        ))}
        <rect x={1135} y={1016} width={345} height={14} fill="#737B80" stroke={stroke} strokeWidth={2.4} />
      </g>

      {/* Main 3-storey tube house facade (unchanged in 0..1080 WS framing) */}
      <rect
        x={0}
        y={145}
        width={1080}
        height={930}
        fill="#E9C46A"
        stroke={stroke}
        strokeWidth={sw}
      />

      {/* Side neighbor edge strip on screen-right for street depth */}
      <rect
        x={960}
        y={185}
        width={120}
        height={890}
        fill="#D8B668"
        stroke={stroke}
        strokeWidth={sw}
      />

      {/* Roofline cornice & concrete ledge */}
      <rect
        x={0}
        y={132}
        width={965}
        height={22}
        fill="#D6B159"
        stroke={stroke}
        strokeWidth={sw}
      />

      {/* Damp wall stains (#C9A24B) */}
      <path
        d="M 40 280 Q 110 310, 95 430 Q 65 460, 20 420 Z"
        fill="#C9A24B"
        opacity={0.75}
      />
      <path
        d="M 760 210 Q 845 235, 830 340 Q 790 365, 745 315 Z"
        fill="#C9A24B"
        opacity={0.65}
      />
      <path
        d="M 520 555 Q 610 580, 600 660 Q 545 675, 505 630 Z"
        fill="#C9A24B"
        opacity={0.7}
      />
      <rect x={0} y={990} width={960} height={85} fill="#C9A24B" opacity={0.6} />

      {/* Peeled plaster patches showing brick (#B5654A) */}
      {[
        { x: 118, y: 540, w: 66, h: 42 },
        { x: 810, y: 635, w: 72, h: 46 },
        { x: 35, y: 810, w: 54, h: 38 },
      ].map((patch, idx) => (
        <g key={idx}>
          <path
            d={`M ${patch.x} ${patch.y + 8} Q ${patch.x + patch.w * 0.4} ${patch.y - 4}, ${patch.x + patch.w} ${patch.y + 6} L ${patch.x + patch.w - 6} ${patch.y + patch.h} Q ${patch.x + patch.w * 0.5} ${patch.y + patch.h + 5}, ${patch.x + 4} ${patch.y + patch.h - 4} Z`}
            fill="#B5654A"
            stroke="#8E4A35"
            strokeWidth={2}
          />
          {/* Brick mortar lines */}
          <line
            x1={patch.x + 6}
            y1={patch.y + patch.h * 0.35}
            x2={patch.x + patch.w - 6}
            y2={patch.y + patch.h * 0.35}
            stroke="#D6B59C"
            strokeWidth={1.6}
          />
          <line
            x1={patch.x + 6}
            y1={patch.y + patch.h * 0.68}
            x2={patch.x + patch.w - 8}
            y2={patch.y + patch.h * 0.68}
            stroke="#D6B59C"
            strokeWidth={1.6}
          />
          <line
            x1={patch.x + patch.w * 0.5}
            y1={patch.y + 6}
            x2={patch.x + patch.w * 0.5}
            y2={patch.y + patch.h * 0.35}
            stroke="#D6B59C"
            strokeWidth={1.6}
          />
          <line
            x1={patch.x + patch.w * 0.32}
            y1={patch.y + patch.h * 0.35}
            x2={patch.x + patch.w * 0.32}
            y2={patch.y + patch.h * 0.68}
            stroke="#D6B59C"
            strokeWidth={1.6}
          />
        </g>
      ))}

      {/* 3rd-floor shuttered windows (y = 185..295) */}
      {[295, 585].map((wx, idx) => (
        <g key={idx}>
          <rect
            x={wx}
            y={185}
            width={130}
            height={108}
            rx={4}
            fill={isNight ? '#334155' : '#4E6B66'}
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1={wx + 65} y1={185} x2={wx + 65} y2={293} stroke={stroke} strokeWidth={sw} />
          {[205, 225, 245, 265].map((ly) => (
            <line
              key={ly}
              x1={wx + 8}
              y1={ly}
              x2={wx + 122}
              y2={ly}
              stroke="#354C48"
              strokeWidth={2.2}
            />
          ))}
          {/* Window sill */}
          <rect
            x={wx - 8}
            y={291}
            width={146}
            height={12}
            rx={3}
            fill="#C9A24B"
            stroke={stroke}
            strokeWidth={2.5}
          />
        </g>
      ))}

      {/* 2nd-floor balcony doorway & recessed wall (y = 335..510) */}
      <rect
        x={235}
        y={340}
        width={170}
        height={170}
        fill={isNight ? '#243047' : '#586A6B'}
        stroke={stroke}
        strokeWidth={sw}
      />
      <rect
        x={445}
        y={355}
        width={130}
        height={110}
        fill={isNight ? '#243047' : '#5A756D'}
        stroke={stroke}
        strokeWidth={sw}
      />

      {/* Laundry line with clothes across 2nd-floor balcony */}
      <path
        d="M 215 372 Q 520 402, 835 370"
        fill="none"
        stroke="#2E2E2E"
        strokeWidth={2.5}
      />
      {/* Hanging shirt 1 (pale blue) */}
      <g transform="translate(495, 392) rotate(3)">
        <path
          d="M -22 0 L -32 14 L -20 20 L -18 48 L 18 48 L 20 20 L 32 14 L 22 0 Z"
          fill="#8ECAE6"
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>
      {/* Hanging shirt 2 (cream) */}
      <g transform="translate(585, 393) rotate(-2)">
        <path
          d="M -18 0 L -26 12 L -16 17 L -15 44 L 15 44 L 16 17 L 26 12 L 18 0 Z"
          fill="#F5EFE2"
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>
      {/* Hanging towel (coral) */}
      <rect
        x={655}
        y={386}
        width={30}
        height={44}
        rx={3}
        fill="#E07A5F"
        stroke={stroke}
        strokeWidth={2.5}
      />

      {/* 2nd-floor balcony slab & iron railing (#3D4A4F) */}
      <rect
        x={195}
        y={505}
        width={655}
        height={24}
        rx={4}
        fill="#C9A24B"
        stroke={stroke}
        strokeWidth={sw}
      />
      <g stroke="#3D4A4F" strokeWidth={4} strokeLinecap="round">
        <line x1={205} y1={432} x2={840} y2={432} />
        <line x1={205} y1={505} x2={840} y2={505} />
        {[215, 265, 315, 365, 415, 465, 515, 565, 615, 665, 715, 765, 815].map(
          (rx) => (
            <line key={rx} x1={rx} y1={432} x2={rx} y2={505} />
          )
        )}
      </g>

      {/* Pink bougainvillea pots (#D64F8C) spilling over balcony railing */}
      {[
        { x: 265, y: 446 },
        { x: 755, y: 442 },
      ].map((pot, idx) => (
        <g key={idx} transform={`translate(${pot.x}, ${pot.y})`}>
          {/* Terracotta pot */}
          <polygon
            points="-22,22 22,22 16,56 -16,56"
            fill="#B5654A"
            stroke={stroke}
            strokeWidth={2.8}
          />
          {/* Green leaves */}
          <ellipse cx={-12} cy={14} rx={24} ry={16} fill="#4F8A3A" stroke={stroke} strokeWidth={2.5} />
          <ellipse cx={16} cy={18} rx={22} ry={15} fill="#5C9A44" stroke={stroke} strokeWidth={2.5} />
          {/* Pink bougainvillea clusters */}
          {[
            { cx: -22, cy: 6, r: 12 },
            { cx: -2, cy: -4, r: 14 },
            { cx: 20, cy: 4, r: 13 },
            { cx: 8, cy: 18, r: 11 },
            { cx: -14, cy: 22, r: 10 },
          ].map((fl, fIdx) => (
            <circle
              key={fIdx}
              cx={fl.cx}
              cy={fl.cy}
              r={fl.r}
              fill="#D64F8C"
              stroke={stroke}
              strokeWidth={2.2}
            />
          ))}
        </g>
      ))}

      {/* Ground floor rolling shutter half-up (#8A9399, horizontal ribs #737B80)
          wide enough to show beside the counter on screen-left (between fan & counter)
          and screen-right (between counter & power pole), behind the awning */}
      <rect
        x={128}
        y={650}
        width={764}
        height={382}
        fill={isNight ? '#1E2738' : '#3E454B'}
        stroke={stroke}
        strokeWidth={sw}
      />
      {/* Upper half: corrugated rolling shutter pulled halfway up */}
      <rect
        x={128}
        y={650}
        width={764}
        height={240}
        fill="#8A9399"
        stroke={stroke}
        strokeWidth={sw}
      />
      {[674, 698, 722, 746, 770, 794, 818, 842, 866].map((sy) => (
        <line
          key={sy}
          x1={130}
          y1={sy}
          x2={890}
          y2={sy}
          stroke="#737B80"
          strokeWidth={3}
        />
      ))}
      {/* Shutter bottom T-rail + pull handle */}
      <rect
        x={128}
        y={880}
        width={764}
        height={13}
        fill="#737B80"
        stroke={stroke}
        strokeWidth={2.6}
      />
      {/* Side guide tracks */}
      <rect x={122} y={650} width={10} height={382} fill="#737B80" stroke={stroke} strokeWidth={2.2} />
      <rect x={888} y={650} width={10} height={382} fill="#737B80" stroke={stroke} strokeWidth={2.2} />

      {/* Low concrete plinth / step (28px tall) continuing across full overscan width */}
      <g data-part="wall_plinth">
        <rect
          x={-500}
          y={1030}
          width={2080}
          height={28}
          fill="#B8B2A7"
          stroke={stroke}
          strokeWidth={sw}
        />
        {/* Darker top step edge (#9C968B) */}
        <rect
          x={-500}
          y={1030}
          width={2080}
          height={8}
          fill="#9C968B"
          stroke={stroke}
          strokeWidth={2}
        />
        {/* Small concrete chips & wear notches */}
        <polygon points="108,1030 124,1030 119,1040 112,1038" fill="#8C867B" />
        <polygon points="560,1030 578,1030 572,1039 563,1037" fill="#8C867B" />
        <polygon points="862,1030 882,1030 875,1042 865,1038" fill="#8C867B" />
        <line x1={325} y1={1038} x2={332} y2={1056} stroke="#8C867B" strokeWidth={2.2} />
        <line x1={742} y1={1038} x2={736} y2={1055} stroke="#8C867B" strokeWidth={2.2} />
      </g>

      {/* Tin sign: "TRÀ ĐÁ – NƯỚC CHÈ", red letters #C0392B on #F5F1E6 */}
      <g transform="translate(260, 566)">
        <rect
          x={0}
          y={0}
          width={450}
          height={68}
          rx={6}
          fill="#F5F1E6"
          stroke={stroke}
          strokeWidth={sw}
        />
        <rect
          x={6}
          y={6}
          width={438}
          height={56}
          rx={3}
          fill="none"
          stroke="#C0392B"
          strokeWidth={2.2}
        />
        <text
          x={225}
          y={45}
          textAnchor="middle"
          fill="#C0392B"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={34}
          fontWeight={800}
          letterSpacing="0.02em"
        >
          TRÀ ĐÁ – NƯỚC CHÈ
        </text>
      </g>

      {/* Night blue wall tint overlay (#2A3550) across full overscan */}
      {isNight && (
        <rect
          x={-500}
          y={132}
          width={2080}
          height={945}
          fill="#2A3550"
          opacity={0.56}
          pointerEvents="none"
        />
      )}
    </g>
  );
};
