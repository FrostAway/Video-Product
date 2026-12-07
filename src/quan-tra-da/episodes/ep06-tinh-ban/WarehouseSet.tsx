import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { STALL_STYLE } from '../../sets/tra_da_stall/anchors';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

const STROKE = STALL_STYLE.strokeColor;
const SW = STALL_STYLE.strokeWidth;

/**
 * Flat-2D cardboard package labeled "3 ĐIỂM" (readable at mobile scale).
 */
export const ThreePointBox: React.FC<{
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  showLabel?: boolean;
}> = ({ x = 0, y = 0, width = 94, height = 66, rotation = 0, showLabel = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
    <rect
      x={-width / 2}
      y={-height}
      width={width}
      height={height}
      rx={4}
      fill="#D7A76B"
      stroke={STROKE}
      strokeWidth={SW * 0.9}
    />
    {/* Packing tape strip */}
    <rect
      x={-width * 0.14}
      y={-height}
      width={width * 0.28}
      height={height * 0.22}
      fill="#EFE1C2"
      stroke={STROKE}
      strokeWidth={1.8}
    />
    {/* Bottom shadow fold */}
    <rect x={-width / 2 + 2} y={-10} width={width - 4} height={8} fill="#BD8C50" opacity={0.7} />
    {showLabel && (
      <>
        <rect
          x={-width * 0.42}
          y={-height * 0.72}
          width={width * 0.84}
          height={height * 0.48}
          rx={3}
          fill="#FFF8EB"
          stroke="#B3202A"
          strokeWidth={2}
        />
        <text
          x={0}
          y={-height * 0.38}
          textAnchor="middle"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={Math.max(14, Math.round(height * 0.3))}
          fontWeight={900}
          fill="#B3202A"
        >
          3 ĐIỂM
        </text>
      </>
    )}
  </g>
);

/**
 * Flat-2D supermarket shopping cart (facing right by default; flipX for left-facing).
 */
export const ShoppingCart: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  boxCount?: number;
  wheelRotDeg?: number;
}> = ({ x, y, scale = 1, flipX = false, boxCount = 0, wheelRotDeg = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flipX ? -scale : scale} ${scale})`}>
    {/* Stacked "3 ĐIỂM" boxes inside basket */}
    {boxCount >= 1 && <ThreePointBox x={-18} y={-56} width={78} height={54} />}
    {boxCount >= 2 && <ThreePointBox x={42} y={-56} width={76} height={54} rotation={4} />}
    {boxCount >= 3 && <ThreePointBox x={10} y={-108} width={82} height={56} rotation={-3} />}
    {boxCount >= 4 && <ThreePointBox x={-4} y={-162} width={74} height={50} rotation={5} />}

    {/* Push handle (left/back side) */}
    <path
      d="M -92 -124 L -68 -124 L -56 -44 L 82 -44 L 98 -110 L -64 -110"
      fill="none"
      stroke={STROKE}
      strokeWidth={SW * 1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Red rubber grip */}
    <line x1={-98} y1={-124} x2={-78} y2={-124} stroke="#B3202A" strokeWidth={10} strokeLinecap="round" />

    {/* Wire mesh basket */}
    <polygon
      points="-64,-110 98,-110 82,-44 -56,-44"
      fill="#DCE4EC"
      fillOpacity={0.32}
      stroke="#5C6670"
      strokeWidth={3}
    />
    {[-36, -8, 20, 48, 72].map((gx) => (
      <line key={gx} x1={gx} y1={-110} x2={gx - 6} y2={-44} stroke="#5C6670" strokeWidth={2.4} />
    ))}
    <line x1={-60} y1={-88} x2={93} y2={-88} stroke="#5C6670" strokeWidth={2.4} />
    <line x1={-58} y1={-66} x2={87} y2={-66} stroke="#5C6670" strokeWidth={2.4} />

    {/* Lower chassis bar */}
    <path
      d="M -56 -44 L -66 -16 L 78 -16"
      fill="none"
      stroke={STROKE}
      strokeWidth={SW * 1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Caster wheels */}
    {[-54, 66].map((wx) => (
      <g key={wx} transform={`translate(${wx} -10) rotate(${wheelRotDeg})`}>
        <circle cx={0} cy={0} r={11} fill="#333A42" stroke={STROKE} strokeWidth={2.8} />
        <circle cx={0} cy={0} r={4} fill="#CBD3DC" />
        <line x1={-7} y1={0} x2={7} y2={0} stroke="#CBD3DC" strokeWidth={2} />
      </g>
    ))}
  </g>
);

/**
 * Simplified 2D background football supporter consistent with Quán Trà Đá's flat cel-fill style.
 * Uses distinct club-inspired jersey colors without any real club logos.
 */
export const QueueSupporter: React.FC<{
  x: number;
  y: number;
  scale?: number;
  jerseyColor: string;
  trimColor?: string;
  hairColor?: string;
  facingRight?: boolean;
  happy?: boolean;
  bobY?: number;
}> = ({
  x,
  y,
  scale = 1,
  jerseyColor,
  trimColor = '#FFFFFF',
  hairColor = '#1E1B18',
  facingRight = true,
  happy = false,
  bobY = 0,
}) => (
  <g transform={`translate(${x} ${y + bobY}) scale(${facingRight ? scale : -scale} ${scale})`}>
    {/* Legs */}
    <rect x={-16} y={-76} width={13} height={68} rx={5} fill="#2B3646" stroke={STROKE} strokeWidth={SW * 0.85} />
    <rect x={4} y={-76} width={13} height={68} rx={5} fill="#2B3646" stroke={STROKE} strokeWidth={SW * 0.85} />
    {/* Shoes */}
    <ellipse cx={-7} cy={-5} rx={12} ry={6} fill="#E8E8E8" stroke={STROKE} strokeWidth={2.4} />
    <ellipse cx={13} cy={-5} rx={12} ry={6} fill="#E8E8E8" stroke={STROKE} strokeWidth={2.4} />

    {/* Jersey torso */}
    <path
      d="M -24 -146 Q 0 -154 24 -146 L 20 -72 L -20 -72 Z"
      fill={jerseyColor}
      stroke={STROKE}
      strokeWidth={SW * 0.95}
      strokeLinejoin="round"
    />
    {/* Simple collar trim */}
    <path d="M -10 -147 Q 0 -138 10 -147" fill="none" stroke={trimColor} strokeWidth={4} strokeLinecap="round" />

    {/* Forward arm reaching toward cart handle */}
    <path
      d="M 14 -134 L 46 -112"
      fill="none"
      stroke={STROKE}
      strokeWidth={15}
      strokeLinecap="round"
    />
    <path
      d="M 14 -134 L 46 -112"
      fill="none"
      stroke="#E6BF9C"
      strokeWidth={9}
      strokeLinecap="round"
    />

    {/* Head */}
    <circle cx={0} cy={-174} r={26} fill="#E6BF9C" stroke={STROKE} strokeWidth={SW * 0.95} />
    {/* Hair cap */}
    <path
      d="M -26 -176 C -26 -206, 26 -206, 26 -176 C 14 -188, -10 -188, -26 -176 Z"
      fill={hairColor}
      stroke={STROKE}
      strokeWidth={2.6}
    />
    {/* Eyes & smile */}
    <circle cx={8} cy={-174} r={3} fill={STROKE} />
    <circle cx={19} cy={-174} r={2.8} fill={STROKE} />
    {happy ? (
      <path d="M 6 -162 Q 13 -154 20 -162" fill="none" stroke={STROKE} strokeWidth={2.8} strokeLinecap="round" />
    ) : (
      <line x1={8} y1={-160} x2={18} y2={-160} stroke={STROKE} strokeWidth={2.6} strokeLinecap="round" />
    )}
  </g>
);

/**
 * S11 — Monumental "KHO ĐIỂM" industrial warehouse exterior with animated roller shutter,
 * intense golden heavenly light pouring out, and queueing football supporters with shopping carts.
 */
export const WarehouseExteriorReveal: React.FC<{
  shutterOpen: number;
  lightIntensity: number;
  frame: number;
}> = ({ shutterOpen, lightIntensity, frame }) => {
  const doorTop = 815;
  const doorHeight = 465;
  const visibleShutterH = Math.max(24, doorHeight * (1 - shutterOpen));
  const rayRot = frame * 0.35;

  const queue = [
    { x: 118, y: 1455, scale: 0.92, jersey: '#6CABDD', trim: '#FFFFFF' }, // Sky blue
    { x: 292, y: 1470, scale: 0.96, jersey: '#1D56B5', trim: '#F2C94C' }, // Royal blue
    { x: 472, y: 1485, scale: 1.0, jersey: '#F2F4F8', trim: '#1C2B4A' }, // White
    { x: 662, y: 1475, scale: 0.96, jersey: '#7A263A', trim: '#8ECAE6' }, // Claret
    { x: 848, y: 1460, scale: 0.92, jersey: '#2D7D46', trim: '#FFFFFF' }, // Green
  ];

  return (
    <g data-set="warehouse_exterior_s11">
      <defs>
        <linearGradient id="wh-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1A2233" />
          <stop offset="55%" stopColor="#2B374D" />
          <stop offset="100%" stopColor="#4A3F3A" />
        </linearGradient>
        <radialGradient id="wh-gold-spill" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFF4B8" stopOpacity={0.95} />
          <stop offset="42%" stopColor="#F5C344" stopOpacity={0.58} />
          <stop offset="100%" stopColor="#D97706" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Dramatic dusk/dawn sky */}
      <rect x={0} y={0} width={WIDTH} height={1320} fill="url(#wh-sky)" />

      {/* Concrete apron / loading yard */}
      <rect x={0} y={1275} width={WIDTH} height={HEIGHT - 1275} fill="#7B828A" stroke={STROKE} strokeWidth={SW} />
      {/* Hazard yellow loading bay stripes */}
      {[120, 260, 400, 540, 680, 820, 960].map((lx) => (
        <polygon
          key={lx}
          points={`${lx},1285 ${lx + 65},1285 ${lx + 35},1325 ${lx - 30},1325`}
          fill="#E6B93D"
          opacity={0.75}
        />
      ))}

      {/* Monumental Red-Black-Gold industrial warehouse facade */}
      <g data-part="warehouse_building">
        {/* Main dark industrial body */}
        <rect
          x={56}
          y={455}
          width={968}
          height={825}
          rx={10}
          fill="#22252C"
          stroke={STROKE}
          strokeWidth={SW * 1.5}
        />
        {/* Red architectural upper fascia */}
        <rect
          x={56}
          y={455}
          width={968}
          height={295}
          rx={8}
          fill="#B3202A"
          stroke={STROKE}
          strokeWidth={SW * 1.4}
        />
        {/* Gold accent trim beams */}
        <rect x={56} y={734} width={968} height={24} fill="#E6B93D" stroke={STROKE} strokeWidth={SW} />
        <rect x={56} y={455} width={968} height={20} fill="#E6B93D" stroke={STROKE} strokeWidth={SW} />

        {/* Vertical corrugated wall ribs */}
        {[120, 180, 900, 960].map((rx) => (
          <line key={rx} x1={rx} y1={762} x2={rx} y2={1275} stroke="#343944" strokeWidth={5} />
        ))}

        {/* Giant Vietnamese signboard: "KHO ĐIỂM" (safely inside SHORTS_SAFE_ZONE) */}
        <g transform="translate(540, 602)">
          <rect
            x={-355}
            y={-94}
            width={710}
            height={188}
            rx={18}
            fill="#181A20"
            stroke="#E6B93D"
            strokeWidth={10}
          />
          <rect
            x={-340}
            y={-80}
            width={680}
            height={160}
            rx={12}
            fill="#8F1820"
            stroke={STROKE}
            strokeWidth={SW}
          />
          <text
            x={0}
            y={34}
            textAnchor="middle"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={106}
            fontWeight={900}
            letterSpacing={5}
            fill="#FFE27A"
            stroke={STROKE}
            strokeWidth={3.5}
            paintOrder="stroke"
          >
            KHO ĐIỂM
          </text>
        </g>

        {/* Loading bay opening */}
        <rect
          x={220}
          y={doorTop}
          width={640}
          height={doorHeight}
          fill="#2B2111"
          stroke={STROKE}
          strokeWidth={SW * 1.4}
        />

        {/* Interior shelves visible as shutter opens */}
        <g opacity={Math.min(1, shutterOpen * 1.3)}>
          <rect x={225} y={doorTop + 5} width={630} height={doorHeight - 10} fill="#FFE99B" opacity={0.82} />
          {/* Silhouette racks of 3-point boxes glowing inside */}
          {[960, 1085, 1210].map((shelfY) => (
            <g key={shelfY}>
              <rect x={245} y={shelfY} width={590} height={14} fill="#5E4624" stroke={STROKE} strokeWidth={2.5} />
              {[315, 425, 540, 655, 765].map((bx) => (
                <ThreePointBox key={bx} x={bx} y={shelfY} width={86} height={60} showLabel />
              ))}
            </g>
          ))}
        </g>

        {/* Heavy animated corrugated steel roller shutter */}
        <g data-part="warehouse_shutter">
          <rect
            x={222}
            y={doorTop}
            width={636}
            height={visibleShutterH}
            fill="#666E78"
            stroke={STROKE}
            strokeWidth={SW * 1.2}
          />
          {Array.from({ length: Math.floor(visibleShutterH / 28) }).map((_, idx) => {
            const sy = doorTop + (idx + 1) * 28;
            return (
              <line
                key={idx}
                x1={226}
                y1={sy}
                x2={854}
                y2={sy}
                stroke="#3C424A"
                strokeWidth={3.2}
              />
            );
          })}
          {/* Bottom yellow-black hazard bar on shutter */}
          <rect
            x={222}
            y={doorTop + visibleShutterH - 18}
            width={636}
            height={18}
            fill="#E6B93D"
            stroke={STROKE}
            strokeWidth={2.8}
          />
        </g>

        {/* Intense golden heavenly light rays pouring out of the open bay */}
        {lightIntensity > 0.02 && (
          <g data-fx="warehouse-golden-rays" opacity={lightIntensity}>
            <polygon
              points="225,840 855,840 1080,1750 0,1750"
              fill="url(#wh-gold-spill)"
              opacity={0.72}
            />
            <g transform={`translate(540, 1060) rotate(${rayRot})`}>
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                <polygon
                  key={deg}
                  points="0,0 -34,-680 34,-680"
                  fill="#FFF2A6"
                  opacity={0.18}
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>
        )}
      </g>

      {/* Long queue of eager football supporters with shopping carts outside */}
      <g data-layer="warehouse_queue">
        {queue.map((sup, i) => {
          const hop = lightIntensity > 0.2 ? Math.abs(Math.sin(frame * 0.28 + i * 1.1)) * -8 : 0;
          return (
            <g key={i}>
              <QueueSupporter
                x={sup.x}
                y={sup.y}
                scale={sup.scale}
                jerseyColor={sup.jersey}
                trimColor={sup.trim}
                facingRight={i < 3}
                happy={lightIntensity > 0.3}
                bobY={hop}
              />
              <ShoppingCart
                x={sup.x + (i < 3 ? 86 : -86)}
                y={sup.y + 8}
                scale={sup.scale * 0.68}
                flipX={i >= 3}
                boxCount={0}
              />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/**
 * S12 — Warehouse interior packed with towering racks of "3 ĐIỂM" packages,
 * bustling background shoppers with loaded carts, and foreground slot for Hùng & Lực.
 */
export const WarehouseInteriorDistribution: React.FC<{
  progress: number;
  frame: number;
  children?: React.ReactNode;
}> = ({ progress, frame, children }) => {
  const wheelDeg = frame * 14;
  // Background shoppers rolling loaded carts happily across the aisle
  const bgShopper1X = 180 + progress * 340;
  const bgShopper2X = 960 - progress * 310;

  return (
    <g data-set="warehouse_interior_s12">
      {/* Warm industrial warehouse interior ceiling & walls */}
      <rect x={0} y={0} width={WIDTH} height={1260} fill="#362C24" />
      {/* Hanging golden warehouse lamps */}
      {[240, 540, 840].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1={0} x2={lx} y2={165} stroke="#1C1E24" strokeWidth={6} />
          <polygon points={`${lx - 58},215 ${lx + 58},215 ${lx + 24},165 ${lx - 24},165`} fill="#B3202A" stroke={STROKE} strokeWidth={SW} />
          <polygon points={`${lx - 54},215 ${lx + 54},215 ${lx + 150},960 ${lx - 150},960`} fill="#FFE89C" opacity={0.12} />
        </g>
      ))}

      {/* Banner inside warehouse */}
      <g transform="translate(540, 290)">
        <rect x={-445} y={-48} width={890} height={96} rx={12} fill="#8F1820" stroke="#E6B93D" strokeWidth={6} />
        <text
          x={0}
          y={20}
          textAnchor="middle"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={58}
          fontWeight={900}
          fill="#FFE27A"
        >
          KHO ĐIỂM — PHÁT MIỄN PHÍ
        </text>
      </g>

      {/* Towering industrial shelves stacked with "3 ĐIỂM" packages */}
      <g data-layer="warehouse_racks">
        {/* Vertical red steel rack uprights */}
        {[65, 365, 715, 1015].map((ux) => (
          <rect key={ux} x={ux - 10} y={395} width={20} height={870} fill="#B3202A" stroke={STROKE} strokeWidth={SW} />
        ))}
        {/* 4 tiers of shelves packed with "3 ĐIỂM" boxes */}
        {[565, 745, 925, 1105].map((sy, rowIdx) => (
          <g key={sy}>
            <rect x={55} y={sy} width={970} height={18} fill="#E6B93D" stroke={STROKE} strokeWidth={SW} />
            {[145, 255, 445, 545, 645, 810, 920].map((bx, colIdx) => (
              <ThreePointBox
                key={`${rowIdx}-${colIdx}`}
                x={bx}
                y={sy}
                width={94}
                height={68}
                rotation={((rowIdx + colIdx) % 3 - 1) * 1.5}
              />
            ))}
          </g>
        ))}
      </g>

      {/* Polished concrete warehouse floor */}
      <rect x={0} y={1245} width={WIDTH} height={HEIGHT - 1245} fill="#8A9199" stroke={STROKE} strokeWidth={SW} />
      {/* Yellow aisle lane lines */}
      <line x1={0} y1={1315} x2={WIDTH} y2={1315} stroke="#E6B93D" strokeWidth={8} strokeDasharray="36 22" />
      <line x1={0} y1={1595} x2={WIDTH} y2={1595} stroke="#E6B93D" strokeWidth={8} strokeDasharray="36 22" />

      {/* Background happy supporters pushing loaded "3 ĐIỂM" carts */}
      <g data-layer="warehouse_bg_shoppers">
        <QueueSupporter
          x={bgShopper1X}
          y={1360}
          scale={0.86}
          jerseyColor="#6CABDD"
          facingRight
          happy
          bobY={Math.sin(frame * 0.4) * 3}
        />
        <ShoppingCart
          x={bgShopper1X + 94}
          y={1366}
          scale={0.74}
          boxCount={3}
          wheelRotDeg={wheelDeg}
        />

        <QueueSupporter
          x={bgShopper2X}
          y={1375}
          scale={0.88}
          jerseyColor="#1D56B5"
          trimColor="#F2C94C"
          facingRight={false}
          happy
          bobY={Math.cos(frame * 0.4) * 3}
        />
        <ShoppingCart
          x={bgShopper2X - 96}
          y={1380}
          scale={0.76}
          flipX
          boxCount={3}
          wheelRotDeg={-wheelDeg}
        />
      </g>

      {/* Foreground hero slot: Hùng & Lực pushing a cart overflowing with "3 ĐIỂM" packages */}
      {children}
    </g>
  );
};
