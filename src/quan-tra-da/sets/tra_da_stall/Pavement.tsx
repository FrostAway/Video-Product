import React from 'react';
import { FallingAlmondLeaf, StallAmbientScope, SwayingShadowBlobs, type SwayBlob } from './ambient';
import { STALL_STYLE, SUN_LIGHT, type StallLighting } from './anchors';

/** Dappled bàng leaf shadows on the tiles near the tree base (sway when ambient motion is on). */
const FLOOR_LEAF_SHADOWS: readonly SwayBlob[] = [
  { cx: 40, cy: 1098, rx: 78, ry: 18, rot: -6 },
  { cx: 175, cy: 1124, rx: 60, ry: 15, rot: 5 },
  { cx: -70, cy: 1140, rx: 84, ry: 20, rot: -4 },
  { cx: 95, cy: 1168, rx: 52, ry: 13, rot: 8 },
  { cx: 250, cy: 1092, rx: 42, ry: 11, rot: -10 },
];

export interface PavementProps {
  lighting?: StallLighting;
  /** Ambient motion (swaying leaf shadows, falling leaf). Defaults to the surrounding set's value, else `true`. */
  ambient?: boolean;
}

/**
 * Vietnamese red-tile sidewalk pavement (#B5654A, grout #8E4A35) from y = 1055 to 1920,
 * with perspective tile grid, cracks, fallen bàng leaves, and warm daylight cast shadows.
 */
export const Pavement: React.FC<PavementProps> = ({ lighting = 'day', ambient }) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const tileBase = isNight ? '#573634' : '#B5654A';
  const grout = isNight ? '#3C2424' : '#8E4A35';

  // Horizontal tile rows with gentle perspective spacing (extended down to 2160 for vertical overscan)
  const rowYs = [1055, 1125, 1205, 1295, 1395, 1505, 1625, 1760, 1920, 2040, 2160];
  // Vertical grout columns fanning slightly outward across full overscan width (-540..1620)
  const colXs = [
    -540, -405, -270, -135, 0, 135, 270, 405, 540, 675, 810, 945, 1080, 1215,
    1350, 1485, 1620,
  ];

  return (
    <StallAmbientScope ambient={ambient}>
    <g data-part="stall_pavement">
      {/* Sidewalk curb base extending across full overscan (-560..1640, y: 1055..2160) */}
      <rect x={-560} y={1055} width={2200} height={1105} fill={tileBase} />
      <line x1={-560} y1={1055} x2={1640} y2={1055} stroke={stroke} strokeWidth={4} />

      {/* Subtle alternating tile tone variation (including overscan zones) */}
      {[
        { x: -270, y: 1205, w: 135, h: 90 },
        { x: -135, y: 1505, w: 135, h: 120 },
        { x: 135, y: 1125, w: 135, h: 80 },
        { x: 675, y: 1205, w: 135, h: 90 },
        { x: 270, y: 1395, w: 135, h: 110 },
        { x: 810, y: 1505, w: 135, h: 120 },
        { x: 405, y: 1625, w: 135, h: 135 },
        { x: 1080, y: 1295, w: 135, h: 100 },
        { x: 1215, y: 1505, w: 135, h: 120 },
      ].map((t, idx) => (
        <rect
          key={idx}
          x={t.x}
          y={t.y}
          width={t.w}
          height={t.h}
          fill={isNight ? '#4B2D2C' : '#A65940'}
          opacity={0.55}
        />
      ))}

      {/* Red square tile grout grid (#8E4A35) across full overscan */}
      <g stroke={grout} strokeWidth={3}>
        {rowYs.map((y) => (
          <line key={y} x1={-560} y1={y} x2={1640} y2={y} />
        ))}
        {colXs.map((x) => {
          const offset = (x - 540) * 0.28;
          return (
            <line
              key={x}
              x1={x}
              y1={1055}
              x2={x + offset}
              y2={2160}
            />
          );
        })}
      </g>

      {/* Hairline tile cracks (including overscan zones) */}
      <g
        fill="none"
        stroke={isNight ? '#2B1818' : '#6F3726'}
        strokeWidth={2.2}
        strokeLinecap="round"
      >
        <path d="M -215 1290 L -185 1322 L -160 1315" />
        <path d="M 165 1315 L 198 1345 L 222 1338 L 245 1368" />
        <path d="M 745 1530 L 772 1562 L 760 1595" />
        <path d="M 455 1705 L 485 1732 L 520 1726" />
        <path d="M 1185 1395 L 1220 1425 L 1245 1418" />
      </g>

      {/* Warm sun pool on the tiles, slightly LEFT of frame centre */}
      {!isNight && (
        <ellipse
          data-part="floor_light_pool"
          cx={470}
          cy={1330}
          rx={400}
          ry={170}
          fill="#F4A27C"
          opacity={0.18}
          pointerEvents="none"
        />
      )}

      {/* Cast shadows falling toward screen-right bottom (day & power_off) */}
      {!isNight ? (
        <g fill="#5C2D1E" opacity={0.24}>
          {/* Awning & counter shadow */}
          <polygon points="195,1085 885,1085 955,1150 245,1150" />
          {/* 1.3x Aluminum table cast shadow (centered x=495, base y~1402) */}
          <ellipse cx={548} cy={1395} rx={220} ry={42} />
        </g>
      ) : (
        /* Night: warm street-lamp glow cast from screen-right across the tiles */
        <g pointerEvents="none">
          <ellipse cx={910} cy={1260} rx={360} ry={280} fill="#F4A259" opacity={0.14} />
          <ellipse cx={820} cy={1360} rx={240} ry={180} fill="#F4A259" opacity={0.09} />
        </g>
      )}

      {!isNight && (
        <g pointerEvents="none">
          {/* Dappled bàng leaf shadows on the tiles near the tree base */}
          <g data-part="floor_leaf_shadows" fill="#6B2E1E" opacity={0.26}>
            <SwayingShadowBlobs blobs={FLOOR_LEAF_SHADOWS} seed={7} />
          </g>
          {/* Contact shadows: along the counter base and under the fan base */}
          <g data-part="floor_contact_shadows" fill={SUN_LIGHT.contactShadow} opacity={SUN_LIGHT.contactShadowOpacity}>
            <rect x={200} y={1056} width={682} height={12} rx={6} />
            <ellipse cx={114} cy={1062} rx={34} ry={7} />
          </g>
        </g>
      )}

      {/* Fallen bàng leaves on the tiles (including overscan zones) */}
      {[
        { x: -185, y: 1215, rot: 28, color: '#9E6128' },
        { x: -95, y: 1485, rot: -15, color: '#B57B32' },
        { x: 145, y: 1255, rot: -22, color: '#B57B32' },
        { x: 895, y: 1320, rot: 35, color: '#9E6128' },
        { x: 185, y: 1585, rot: 14, color: '#6E8A3A' },
        { x: 765, y: 1640, rot: -40, color: '#B57B32' },
        { x: 1240, y: 1265, rot: -18, color: '#9E6128' },
        { x: 1360, y: 1590, rot: 22, color: '#6E8A3A' },
      ].map((leaf, idx) => (
        <g
          key={idx}
          transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rot})`}
          opacity={isNight ? 0.55 : 0.92}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={18}
            ry={8.5}
            fill={leaf.color}
            stroke={stroke}
            strokeWidth={2}
          />
          <line x1={-12} y1={0} x2={12} y2={0} stroke={stroke} strokeWidth={1.5} />
        </g>
      ))}

      {/* Ambient: one falling bàng leaf about every 7 s, landing on the tiles left of the table */}
      <FallingAlmondLeaf isNight={isNight} />
    </g>
    </StallAmbientScope>
  );
};
