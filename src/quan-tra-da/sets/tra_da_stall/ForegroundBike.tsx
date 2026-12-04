import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';

export interface ForegroundBikeProps {
  lighting?: StallLighting;
  /** When false, hides the generic motorbike while keeping scattered sidewalk seed shells (default `true`). */
  showBike?: boolean;
}

/**
 * Foreground layer (parallax 1.15, generic, no brand):
 * Full front end of a generic Vietnamese underbone motorbike parked diagonally at
 * bottom-right (front end facing screen-left-down, body extending into screen-right
 * overscan), plus scattered sunflower-seed shells on the tiles.
 *
 * Placement bounds in master WS (1080x1920):
 * - Everything stays at x >= 860 and y >= 1440 so characters and subtitles are never covered.
 */
export const ForegroundBike: React.FC<ForegroundBikeProps> = ({
  lighting = 'day',
  showBike = true,
}) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;

  const tireColor = isNight ? '#1A1E28' : '#2B2B2B';
  const rimColor = isNight ? '#5C6678' : '#9AA1A8';
  const blueMain = isNight ? '#214870' : '#2F6FA8';
  const blueDark = isNight ? '#183654' : '#24557F';
  const chromeColor = isNight ? '#7E8899' : '#C9CED3';
  const sliderColor = isNight ? '#2E333B' : '#4A4F55';
  const basketColor = isNight ? '#3A3F47' : '#5A5F66';
  const gripColor = isNight ? '#121317' : '#1E1E22';
  const headlightColor = isNight ? '#CFCAA8' : '#F3F0D7';
  const signalColor = isNight ? '#B87624' : '#F2A23A';

  return (
    <g data-part="foreground_bike" pointerEvents="none">
      {/* Scattered sunflower-seed shells on lower sidewalk tiles (including overscan) */}
      {[
        { x: -190, y: 1750, r: 22 },
        { x: -120, y: 1820, r: -30 },
        { x: 215, y: 1715, r: -18 },
        { x: 248, y: 1732, r: 32 },
        { x: 495, y: 1768, r: 12 },
        { x: 525, y: 1756, r: -42 },
        { x: 660, y: 1810, r: 25 },
        { x: 1280, y: 1760, r: -14 },
      ].map((sh, idx) => (
        <g key={idx} transform={`translate(${sh.x}, ${sh.y}) rotate(${sh.r})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={6.5}
            ry={2.8}
            fill="#3F3C37"
            stroke={stroke}
            strokeWidth={1.8}
          />
          <line x1={-3.5} y1={0} x2={3.5} y2={0} stroke="#D9D4C7" strokeWidth={1.1} />
        </g>
      ))}

      {/* Generic Vietnamese underbone motorbike parked diagonally at bottom-right.
          Origin (1055, 1795) = front wheel hub. Everything in 0..1080 stays at x >= 860, y >= 1440. */}
      {showBike && (
      <g transform="translate(1055, 1795)">
        {/* Soft ground shadow on tiles under front wheel & extending right under leg shield */}
        {!isNight && (
          <g fill="#4D2418" opacity={0.3}>
            <ellipse cx={-20} cy={112} rx={96} ry={22} />
            <ellipse cx={165} cy={104} rx={165} ry={34} />
          </g>
        )}

        {/* 1. Start of leg shield / front body panel extending off to screen-right overscan */}
        <g data-part="bike_leg_shield">
          {/* Inner dark apron behind fork */}
          <path
            d="M 48 -198 L 155 -208 L 265 -140 L 245 45 L 95 45 L 42 -60 Z"
            fill={isNight ? '#232832' : '#3B4048'}
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          {/* Blue leg shield outer wing (screen-left/front edge visible, fading into overscan) */}
          <path
            d="M 52 -192 C 88 -175, 108 -105, 92 -10 L 145 52 L 325 38 L 355 -135 C 295 -190, 210 -215, 125 -212 Z"
            fill={blueMain}
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          {/* Cel shade along lower leg shield */}
          <path
            d="M 92 -10 C 110 8, 128 32, 145 52 L 325 38 L 334 -18 C 250 -4, 165 -2, 92 -10 Z"
            fill={blueDark}
          />
          {/* Subtle panel crease line (no logos/badges) */}
          <path
            d="M 118 -148 C 142 -96, 152 -32, 148 24"
            fill="none"
            stroke={blueDark}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Hint of lower side fairing & footrest bracket extending into overscan */}
          <path
            d="M 210 25 L 415 10 L 430 68 L 225 76 Z"
            fill={isNight ? '#2B303A' : '#4A4F55'}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </g>

        {/* 2. Front wheel (black tire #2B2B2B, grey rim #9AA1A8, hub, spokes) */}
        <g data-part="bike_front_wheel">
          <ellipse
            cx={0}
            cy={0}
            rx={92}
            ry={118}
            fill={tireColor}
            stroke={stroke}
            strokeWidth={outlineW}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={62}
            ry={84}
            fill={rimColor}
            stroke={stroke}
            strokeWidth={sw}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={50}
            ry={70}
            fill={isNight ? '#2B3242' : '#4E555E'}
            stroke={stroke}
            strokeWidth={2.5}
          />
          <g stroke={isNight ? '#7E8899' : '#D5DCE3'} strokeWidth={2.6}>
            {[-45, -15, 15, 45, 75, 105, 135, 165].map((deg) => (
              <line
                key={deg}
                x1={0}
                y1={0}
                x2={Math.cos((deg * Math.PI) / 180) * 50}
                y2={Math.sin((deg * Math.PI) / 180) * 70}
              />
            ))}
          </g>
          <circle
            cx={0}
            cy={0}
            r={16}
            fill={rimColor}
            stroke={stroke}
            strokeWidth={sw}
          />
          <circle cx={0} cy={0} r={6} fill={sliderColor} />
        </g>

        {/* 3. Front fender over the wheel (#2F6FA8 with darker edge #24557F) */}
        <g data-part="bike_front_fender">
          <path
            d="M -78 -86 C -30 -142, 42 -146, 76 -110 L 62 -78 C 28 -108, -28 -104, -62 -64 Z"
            fill={blueMain}
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          <path
            d="M -76 -84 C -30 -138, 42 -142, 74 -108 L 69 -94 C 34 -126, -26 -122, -68 -72 Z"
            fill={blueDark}
          />
        </g>

        {/* 4. Front fork: two chrome tubes (#C9CED3) with dark lower sliders (#4A4F55) */}
        <g data-part="bike_front_fork">
          {/* Far/right fork leg */}
          <line
            x1={22}
            y1={-10}
            x2={72}
            y2={-215}
            stroke={stroke}
            strokeWidth={18}
            strokeLinecap="round"
          />
          <line
            x1={22}
            y1={-10}
            x2={72}
            y2={-215}
            stroke={chromeColor}
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={22}
            y1={-10}
            x2={44}
            y2={-102}
            stroke={sliderColor}
            strokeWidth={12.5}
            strokeLinecap="round"
          />

          {/* Near/left fork leg */}
          <line
            x1={-12}
            y1={-8}
            x2={42}
            y2={-212}
            stroke={stroke}
            strokeWidth={19}
            strokeLinecap="round"
          />
          <line
            x1={-12}
            y1={-8}
            x2={42}
            y2={-212}
            stroke={chromeColor}
            strokeWidth={12}
            strokeLinecap="round"
          />
          {/* Chrome specular line */}
          <line
            x1={20}
            y1={-136}
            x2={36}
            y2={-202}
            stroke="#FFFFFF"
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.75}
          />
          {/* Dark lower slider */}
          <line
            x1={-12}
            y1={-8}
            x2={12}
            y2={-106}
            stroke={stroke}
            strokeWidth={20}
            strokeLinecap="round"
          />
          <line
            x1={-12}
            y1={-8}
            x2={12}
            y2={-106}
            stroke={sliderColor}
            strokeWidth={13}
            strokeLinecap="round"
          />
        </g>

        {/* 5. Wire front basket under the handlebar (#5A5F66) with crumpled newspaper & small plastic bag */}
        <g data-part="bike_front_basket" transform="translate(-32, -162)">
          {/* Basket back/interior */}
          <polygon
            points="-54,-38 36,-46 28,22 -44,24"
            fill={isNight ? '#1E2229' : '#2C3038'}
            opacity={0.45}
          />
          {/* Crumpled newspaper inside basket */}
          <path
            d="M -38 -24 L -16 -46 L 4 -34 L -4 -12 L -32 -14 Z"
            fill={isNight ? '#9EA296' : '#E8E2D0'}
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <line x1={-26} y1={-32} x2={-10} y2={-26} stroke="#8D887A" strokeWidth={1.8} />
          <line x1={-28} y1={-24} x2={-12} y2={-19} stroke="#8D887A" strokeWidth={1.8} />
          {/* Small semi-transparent plastic bag */}
          <path
            d="M 0 -22 C 4 -42, 22 -44, 26 -24 L 22 -6 L 2 -8 Z"
            fill={isNight ? '#6E8599' : '#DCEEF8'}
            stroke={stroke}
            strokeWidth={2.2}
            strokeLinejoin="round"
            opacity={0.88}
          />

          {/* Wire basket frame + grid (#5A5F66) */}
          <g
            fill="none"
            stroke={stroke}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="-58,-36 38,-44 28,24 -44,26" />
          </g>
          <g
            fill="none"
            stroke={basketColor}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="-58,-36 38,-44 28,24 -44,26" />
            {/* Horizontal wire ribs */}
            <line x1={-54} y1={-16} x2={34} y2={-22} />
            <line x1={-49} y1={4} x2={31} y2={0} />
            {/* Vertical wire ribs */}
            <line x1={-36} y1={-38} x2={-28} y2={25} />
            <line x1={-14} y1={-40} x2={-9} y2={25} />
            <line x1={10} y1={-42} x2={11} y2={24} />
          </g>
        </g>

        {/* 6. Headlight cowl above the fork (#2F6FA8, headlight #F3F0D7, turn signals #F2A23A) */}
        <g data-part="bike_headlight_cowl" transform="translate(32, -238)">
          {/* Cowl outer shell (two-pass) */}
          <path
            d="M -62 4 C -54 -28, -14 -42, 34 -36 L 68 -24 C 72 -4, 62 18, 42 26 L -48 26 C -60 22, -64 14, -62 4 Z"
            fill={blueMain}
            stroke={stroke}
            strokeWidth={outlineW}
            strokeLinejoin="round"
          />
          <path
            d="M -56 14 L 44 16 C 54 12, 62 2, 64 -8 L 42 24 L -48 24 Z"
            fill={blueDark}
          />

          {/* Trapezoid/rounded headlight lens (#F3F0D7) facing screen-left-down */}
          <path
            d="M -42 -14 L 4 -18 L 10 12 L -46 10 Z"
            fill={headlightColor}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* Headlight glass highlight */}
          <polygon
            points="-36,-10 -14,-12 -18,2 -38,0"
            fill="#FFFFFF"
            opacity={0.75}
          />

          {/* Two small amber turn signals (#F2A23A) */}
          <path
            d="M -58 -6 L -46 -12 L -48 8 L -58 6 Z"
            fill={signalColor}
            stroke={stroke}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M 10 -17 L 28 -14 L 26 8 L 12 10 Z"
            fill={signalColor}
            stroke={stroke}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>

        {/* 7. Handlebar: chrome bar, black grips (#1E1E22), brake lever, two round mirrors */}
        <g data-part="bike_handlebar">
          {/* Screen-left mirror stem + round mirror (x >= 940, y >= 1448 -> inside 860/1440 bounds) */}
          <path
            d="M -36 -272 L -62 -318 L -84 -324"
            fill="none"
            stroke={stroke}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -36 -272 L -62 -318 L -84 -324"
            fill="none"
            stroke={chromeColor}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={-94}
            cy={-328}
            r={16}
            fill={isNight ? '#3A4659' : '#DCE6EE'}
            stroke={stroke}
            strokeWidth={outlineW * 0.85}
          />
          <line
            x1={-102}
            y1={-334}
            x2={-88}
            y2={-322}
            stroke="#FFFFFF"
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={0.7}
          />

          {/* Screen-right mirror stem + round mirror (extends into right overscan) */}
          <path
            d="M 76 -284 L 98 -332 L 116 -338"
            fill="none"
            stroke={stroke}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 76 -284 L 98 -332 L 116 -338"
            fill="none"
            stroke={chromeColor}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={126}
            cy={-342}
            r={16}
            fill={isNight ? '#3A4659' : '#DCE6EE'}
            stroke={stroke}
            strokeWidth={outlineW * 0.85}
          />

          {/* Chrome handlebar tube */}
          <path
            d="M -86 -266 Q 18 -282, 118 -292"
            fill="none"
            stroke={stroke}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M -86 -266 Q 18 -282, 118 -292"
            fill="none"
            stroke={chromeColor}
            strokeWidth={8}
            strokeLinecap="round"
          />

          {/* Brake lever under screen-left grip */}
          <path
            d="M -42 -264 L -86 -250"
            fill="none"
            stroke={stroke}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M -42 -264 L -86 -250"
            fill="none"
            stroke={chromeColor}
            strokeWidth={3.5}
            strokeLinecap="round"
          />

          {/* Screen-left black rubber grip (#1E1E22) */}
          <rect
            x={-94}
            y={-275}
            width={48}
            height={16}
            rx={6}
            transform="rotate(-9 -70 -267)"
            fill={gripColor}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Screen-right black rubber grip (#1E1E22) */}
          <rect
            x={82}
            y={-298}
            width={48}
            height={16}
            rx={6}
            transform="rotate(-6 106 -290)"
            fill={gripColor}
            stroke={stroke}
            strokeWidth={sw}
          />
        </g>
      </g>
      )}
    </g>
  );
};
