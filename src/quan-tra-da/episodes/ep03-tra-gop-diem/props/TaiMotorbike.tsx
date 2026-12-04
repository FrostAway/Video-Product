import React from 'react';
import { getBikePalette } from '../../../sets/tra_da_stall/BikeFrontArt';
import { STALL_STYLE, type StallLighting } from '../../../sets/tra_da_stall/anchors';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export type TaiMotorbikeState = 'parked' | 'idle' | 'riding';

const SEAT_DROP_Y = 14;

/**
 * Bác Tài's bike: a blue step-through "Cub"-style underbone moped drawn in SIDE VIEW
 * (reference art provided by the user), nose toward SCREEN-LEFT when `facing='left'`.
 * Local space: scale 1, origin = FRONT wheel hub, wheel radius 100 -> ground line at y = +100.
 * Same palette & line style as the set (`getBikePalette`, `STALL_STYLE`).
 *
 * Grip naming follows the rider's CHAR side when he sits facing SCREEN-LEFT (`side_left` view,
 * CHAR-LEFT nearer camera): `handlebarGripLeft` = the nearer (lower) grip.
 */
export const TAI_MOTORBIKE_ANCHORS = {
  seatStraddle: { x: 342, y: -256 + SEAT_DROP_Y },
  handlebarGripLeft: { x: 156, y: -318 },
  handlebarGripRight: { x: 178, y: -332 },
  footrestLeft: { x: 290, y: -36 },
  footrestRight: { x: 306, y: -42 },
  ignition: { x: 118, y: -196 },
  exhaustTip: { x: 560, y: 8 },
} as const;

/** Wheel radius (local px) — ground contact is at y = +TAI_MOTORBIKE_WHEEL_R below the hubs. */
export const TAI_MOTORBIKE_WHEEL_R = 100;
/** Rear wheel hub in local space. */
const REAR_HUB = { x: 508, y: 0 } as const;

/** Local tie point on the visible grip of the shared three-quarter front. */
export const TAI_MOTORBIKE_FOREGROUND_SIGN_TIE = { x: -57, y: -268 } as const;

export const TaiMotorbikeSign: React.FC<{
  x: number;
  y: number;
  state: TaiMotorbikeState;
  timeSec: number;
  facing?: 'left' | 'right';
  swayOffsetDeg?: number;
}> = ({ x, y, state, timeSec, facing = 'left', swayOffsetDeg = 0 }) => {
  const sway = state === 'parked' ? 0 : Math.sin(timeSec * 16 - 0.7) * 8;
  const stroke = STALL_STYLE.strokeColor;

  return (
    <g
      data-part="tai_bike_sign"
      transform={`translate(${x}, ${y}) scale(${facing === 'right' ? -1 : 1}, 1) rotate(${6 + sway + swayOffsetDeg})`}
    >
      <path d="M -28 24 L 0 0 L 29 24" fill="none" stroke="#C0392B" strokeWidth={3} strokeLinecap="round" />
      <circle r={3} fill="#C0392B" />
      <path
        d="M -42 23 L 41 22 L 40 31 L 44 36 L 41 59 L 19 61 L 12 58 L -40 61 L -43 45 L -40 39 Z"
        fill="#C9A46A"
        stroke="#A8854F"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <text x={0} y={49} textAnchor="middle" fill={stroke} fontFamily={VIETNAMESE_FONT_FAMILY} fontSize={20} fontWeight={800}>
        XE ÔM
      </text>
    </g>
  );
};

/** Deterministic engine-idle shake (px) — shared by the full bike and the set bike front. */
export function computeIdleJitter(timeSec: number, amount = 1): { x: number; y: number } {
  return {
    x: Math.sin(timeSec * 52) * 1.4 * amount,
    y: Math.cos(timeSec * 64) * 1.6 * amount,
  };
}

export interface ExhaustSmokeProps {
  x: number;
  y: number;
  /** Elapsed time in seconds since smoke burst started (dissolves over 1.2s). */
  timeSec: number;
  /** Caller-given drift vector in px over 1.2s (e.g. `{ x: 160, y: -60 }`). */
  drift?: { x: number; y: number };
  /** Overall scale (default 1.0 = big enough to engulf head & shoulders). */
  scale?: number;
  /** Loop continuously (useful for idle puffs) vs one-shot 1.2s burst. */
  loop?: boolean;
  /** Overall opacity multiplier (default 1). */
  opacity?: number;
}

/**
 * 5 round exhaust smoke puffs (#9E9E9E -> #D6D6D6) growing and drifting in caller-given direction,
 * dissolving over 1.2s.
 */
export const ExhaustSmoke: React.FC<ExhaustSmokeProps> = ({
  x,
  y,
  timeSec,
  drift = { x: 150, y: -55 },
  scale = 1,
  loop = false,
  opacity = 1,
}) => {
  const duration = 1.2;
  const puffs = [
    { delay: 0.0, baseR: 26, endR: 72, dy: -6 },
    { delay: 0.14, baseR: 22, endR: 64, dy: 12 },
    { delay: 0.28, baseR: 28, endR: 78, dy: -16 },
    { delay: 0.42, baseR: 20, endR: 58, dy: 6 },
    { delay: 0.56, baseR: 24, endR: 68, dy: -4 },
  ];

  return (
    <g data-prop="exhaust_smoke" transform={`translate(${x}, ${y}) scale(${scale})`}>
      {puffs.map((p, idx) => {
        const rawT = (timeSec - p.delay) / duration;
        const t = loop ? ((rawT % 1) + 1) % 1 : Math.max(0, Math.min(1, rawT));
        if (!loop && (rawT < 0 || rawT > 1)) return null;
        const ease = 1 - Math.pow(1 - t, 2);
        const r = p.baseR + (p.endR - p.baseR) * ease;
        const px = drift.x * ease;
        const py = drift.y * ease + p.dy * ease;
        const op = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.82);
        const fill = t < 0.45 ? '#9E9E9E' : '#D6D6D6';
        return (
          <circle
            key={idx}
            cx={px}
            cy={py}
            r={r}
            fill={fill}
            stroke="#5C6168"
            strokeWidth={2.5}
            opacity={op * 0.88 * opacity}
          />
        );
      })}
    </g>
  );
};

export interface SmokeTrailProps {
  /** Exhaust-tip world position as a function of time since the ride started (s). */
  emitterAt: (tSec: number) => { x: number; y: number };
  /** Time since the ride started (s). */
  timeSec: number;
  /** Emission window (s) — puffs are only emitted while the bike is on screen. */
  emitUntilSec: number;
  /** Seconds between puffs (default 0.025 -> dense, thick trail). */
  spacingSec?: number;
  /** Puff lifetime (s) before fully dissolved (default 3.2 — lingers after the bike exits). */
  lifeSec?: number;
  /** Start / end radius of each puff (px). */
  startR?: number;
  endR?: number;
  /** How far each puff rises over its life (px, default 150). */
  rise?: number;
  /** Horizontal drift of each puff over its life (px, default 40). */
  driftX?: number;
  seed?: number;
  /** Extra buoyant lift applied to a puff only after emission. */
  liftAt?: (origin: { x: number; y: number }, age: number) => number;
  colors?: readonly [string, string, string];
}

/**
 * Long, thick grey exhaust trail: one puff is emitted every `spacingSec` at the exhaust tip's
 * world position at that moment; each puff then grows, rises a little and dissolves.
 * Deterministic (frame-pure) — no state.
 */
export function sampleSmokeTrail({
  emitterAt,
  timeSec,
  emitUntilSec,
  spacingSec = 0.025,
  lifeSec = 3.2,
  startR = 34,
  endR = 128,
  rise = 150,
  driftX = 40,
  seed = 7,
  liftAt,
  colors = ['#8F9296', '#B3B5B8', '#D3D4D6'],
}: SmokeTrailProps) {
  const puffs = [];
  const count = Math.floor(emitUntilSec / spacingSec) + 1;
  for (let i = 0; i < count; i++) {
    const born = i * spacingSec;
    const age = timeSec - born;
    if (age < 0 || age > lifeSec) continue;
    const u = age / lifeSec;
    const ease = 1 - Math.pow(1 - Math.min(1, age / 1.1), 2);
    const p = emitterAt(born);
    const n1 = Math.sin((i + seed) * 12.9898) * 43758.5453;
    const n2 = Math.sin((i + seed) * 78.233) * 12345.678;
    const jx = (n1 - Math.floor(n1) - 0.5) * 50 * Math.min(1, age * 10);
    const jy = (n2 - Math.floor(n2) - 0.5) * 36 * Math.min(1, age * 10);
    const r = startR + (endR - startR) * ease;
    const op = (age < 0.06 ? age / 0.06 : 1) * Math.max(0, 1 - Math.pow(u, 1.4)) * 0.9;
    puffs.push({
      key: i,
      cx: p.x + jx + driftX * ease,
      cy: p.y + jy - rise * ease - 40 * u - (liftAt?.(p, age) ?? 0),
      r,
      fill: age < 0.5 ? colors[0] : age < 1.1 ? colors[1] : colors[2],
      opacity: op,
    });
  }
  return puffs;
}

export const SmokeTrail: React.FC<SmokeTrailProps> = (props) => {
  return (
    <g data-prop="exhaust_smoke_trail">
      {sampleSmokeTrail(props).map(({ key, ...puff }) => (
        <circle key={key} {...puff} stroke="#6B6F75" strokeWidth={2.5} />
      ))}
    </g>
  );
};

export interface TaiMotorbikeProps {
  x?: number;
  y?: number;
  scale?: number;
  /** Direction the bike faces ('left' = nose toward SCREEN-LEFT like the set bike, 'right' = mirrored). */
  facing?: 'left' | 'right';
  state?: TaiMotorbikeState;
  /** Global time in seconds (drives idle jitter & idle exhaust puffs). */
  timeSec?: number;
  /** Time in seconds since `'riding'` started. */
  rideTimeSec?: number;
  /** Travel in world pixels since departure. The local radius is scaled with the bike. */
  travelPx?: number;
  signWindDeg?: number;
  lighting?: StallLighting;
  /**
   * Which part to draw (for rider sandwiches):
   * - `'body'`  = rear wheel, swing arm, engine, exhaust, frame tube, body, seats, rack, shock, tail — goes in `customSlots.betweenLegs`
   * - `'front'` = front wheel, fender, fork, basket, headlight cowl, handlebar, mirror, ignition/key — drawn above the rider's body
   * - `'all'`   = both (default)
   */
  layer?: 'all' | 'body' | 'front';
  /** Key (red tag) sits in the ignition. */
  keyInserted?: boolean;
  /** Key rotation in the ignition (0 = off, ~70 = on). */
  keyTurnDeg?: number;
  /** Headlight glow 0..1 (blink when the engine starts / riding). */
  headlightGlow?: number;
  /** Draw the ground shadow (default true; turn off inside `betweenLegs`). */
  showShadow?: boolean;
}

/**
 * Side profile of the blue underbone. The prop shares its palette and front-end cues with the
 * set's three-quarter view, while the profile keeps the step-through opening and rider contacts clear.
 */
export const TaiMotorbike: React.FC<TaiMotorbikeProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = 'left',
  state = 'parked',
  timeSec = 0,
  rideTimeSec = 0,
  travelPx,
  signWindDeg = 0,
  lighting = 'day',
  layer = 'all',
  keyInserted = false,
  keyTurnDeg = 0,
  headlightGlow,
  showShadow = true,
}) => {
  const pal = getBikePalette(lighting);
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;
  const dir = facing === 'left' ? 1 : -1;
  const jitter = state === 'idle' ? computeIdleJitter(timeSec) : { x: 0, y: 0 };
  const wheelSpinDeg = state !== 'riding'
    ? 0
    : travelPx === undefined
      ? -rideTimeSec * 900 // The stationary review-sheet preview has no motion path.
      : -travelPx / (TAI_MOTORBIKE_WHEEL_R * scale) * 180 / Math.PI;
  const glow = headlightGlow ?? (state === 'riding' ? 1 : 0);
  const a = TAI_MOTORBIKE_ANCHORS;
  const R = TAI_MOTORBIKE_WHEEL_R;
  const blueHighlight = isNight ? '#386287' : '#5B93C7';
  const engineGrey = isNight ? '#6B7380' : '#A7ADB4';
  const engineDark = isNight ? '#2A2F38' : '#454A51';
  const wornSeat = isNight ? '#2E3036' : '#4A4C52';
  const headlightLens = 'M -2 -285 L 35 -289 L 39 -270 L -1 -267 Q -5 -272 -2 -285 Z';

  /** Two-pass (outline + color) stroke helper for tubes. */
  const tube = (d: string, color: string, w: number) => (
    <g>
      <path d={d} fill="none" stroke={stroke} strokeWidth={w + sw} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  const renderWheel = (cx: number, cy: number, part: string) => (
    <g data-part={part} transform={`translate(${cx}, ${cy})`}>
      <circle r={R} fill={pal.tireColor} stroke={stroke} strokeWidth={outlineW} />
      <circle r={R * 0.83} fill={pal.rimColor} stroke={stroke} strokeWidth={sw} />
      <circle r={R * 0.75} fill={pal.hubDark} stroke={stroke} strokeWidth={2.5} />
      <g stroke={pal.spokeColor} strokeWidth={1.8}>
        {Array.from({ length: 12 }, (_, i) => {
          const deg = i * 30 + wheelSpinDeg;
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={Math.cos(rad) * 10}
              y1={Math.sin(rad) * 10}
              x2={Math.cos(rad + 0.16) * R * 0.75}
              y2={Math.sin(rad + 0.16) * R * 0.75}
            />
          );
        })}
      </g>
      <circle r={14} fill={pal.rimColor} stroke={stroke} strokeWidth={sw} />
      <circle r={5} fill={pal.sliderColor} />
    </g>
  );

  // ---------------- BODY (behind the rider's near leg) ----------------
  const body = (
    <g data-part="tai_bike_body">
      {/* Center stand (parked only) */}
      {state === 'parked' && (
        <g data-part="bike_center_stand">
          {tube('M 302 -4 L 314 94', pal.sliderColor, 7)}
          {tube('M 298 98 L 334 98', pal.sliderColor, 6)}
        </g>
      )}

      {renderWheel(REAR_HUB.x, REAR_HUB.y, 'bike_rear_wheel')}

      {/* Compact engine cradle, narrow chain case and one heat shield. */}
      <path
        d="M 219 -111 Q 249 -101 286 -101 L 311 -72 L 267 -62 L 226 -68 Z"
        fill={pal.sliderColor}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 298 -29 L 510 -12 Q 522 -10 519 1 Q 517 8 508 8 L 301 -9 Z"
        fill={pal.blueMain}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 156 -65 L 267 -75 Q 309 -76 329 -50 L 321 -21 Q 316 -2 293 1 L 181 0 Q 158 -2 156 -24 Z"
        fill={engineDark}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect x={152} y={-58} width={52} height={40} rx={10} fill={engineGrey} stroke={stroke} strokeWidth={sw} />
      <path d="M 167 -51 V -25 M 180 -51 V -25" stroke={engineDark} strokeWidth={2.5} strokeLinecap="round" />
      <path
        d="M 212 -42 Q 222 -66 259 -66 Q 295 -65 301 -36 Q 303 -9 275 -7 L 231 -7 Q 209 -10 212 -42 Z"
        fill={engineGrey}
        stroke={stroke}
        strokeWidth={sw}
      />
      <circle cx={258} cy={-36} r={21} fill={pal.chromeColor} stroke={engineDark} strokeWidth={2.5} />
      {tube('M 171 -18 Q 164 21 218 24 L 290 18', pal.sliderColor, 6)}
      <path
        d="M 283 11 L 547 0 Q 557 0 560 8 Q 558 16 547 17 L 285 28 Q 274 28 276 16 Z"
        fill={engineDark}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path d="M 350 15 L 532 7" stroke={pal.rimColor} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={a.exhaustTip.x} cy={a.exhaustTip.y} rx={3} ry={6} fill={stroke} />
      {[a.footrestRight, a.footrestLeft].map(({ x, y }) => (
        <rect key={x} x={x - 13} y={y - 4} width={26} height={8} rx={4} fill={pal.gripColor} stroke={stroke} strokeWidth={2.5} />
      ))}

      {/* The open step-through is framed by a narrow curved leg shield. */}
      <path
        d="M 59 -260 Q 75 -271 88 -251 C 110 -208 147 -163 196 -137 Q 240 -112 301 -108 L 307 -89 Q 227 -91 182 -117 C 127 -146 85 -194 55 -247 Q 51 -254 59 -260 Z"
        fill={pal.blueMain}
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      <path
        d="M 71 -250 C 106 -198 141 -155 193 -128 Q 241 -103 291 -101"
        fill="none"
        stroke={blueHighlight}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.8}
      />

      {/* Rear fender and a single readable shock. */}
      {tube('M 433 -87 C 470 -124 530 -125 567 -97 Q 606 -69 618 -31', pal.blueMain, 11)}
      {tube('M 476 -185 L 501 -36', pal.chromeColor, 6)}
      {tube('M 486 -127 L 498 -57', pal.blueDark, 8)}

      <path
        d="M 278 -217 L 584 -222 Q 603 -219 602 -204 Q 601 -190 585 -186 L 467 -171 C 426 -162 411 -135 374 -117 Q 340 -94 299 -94 L 280 -101 Q 296 -129 298 -160 Q 301 -190 278 -217 Z"
        fill={pal.blueMain}
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      <path d="M 305 -197 Q 345 -187 459 -206 L 580 -213 Q 588 -206 585 -202 L 454 -188 Q 346 -170 305 -188 Z" fill={pal.blueDark} />
      <path
        d="M 309 -149 Q 330 -164 366 -155 Q 390 -149 380 -134 Q 361 -117 318 -117 Q 299 -118 304 -134 Z"
        fill={pal.blueMain}
        stroke={pal.blueDark}
        strokeWidth={sw}
      />

      {/* Keep the thin bench, grab rail and tail lamp aligned as the rear top line drops. */}
      <g transform={`translate(0, ${SEAT_DROP_Y})`}>
        <path
          d="M 265 -237 Q 282 -251 313 -254 C 376 -258 413 -251 453 -257 Q 510 -266 565 -264 Q 590 -262 599 -248 Q 605 -239 598 -232 L 524 -228 L 286 -226 Q 270 -226 265 -237 Z"
          fill={pal.seatColor}
          stroke={stroke}
          strokeWidth={outlineW}
          strokeLinejoin="round"
        />
        <path d="M 291 -241 Q 353 -251 438 -246 Q 532 -260 576 -251" fill="none" stroke={wornSeat} strokeWidth={3} strokeLinecap="round" />
        {tube('M 536 -227 L 602 -230 Q 621 -231 622 -244 Q 621 -249 615 -252', pal.chromeColor, 4)}
        <path d="M 590 -218 L 614 -218 Q 621 -217 621 -210 L 619 -204 L 593 -203 Z" fill={pal.tailLight} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M 597 -213 H 614" stroke="#FF8A7A" strokeWidth={2} strokeLinecap="round" />
      </g>

      {/* Idle exhaust puffs drifting back (+x) */}
      {state === 'idle' && (
        <ExhaustSmoke
          x={a.exhaustTip.x + 10}
          y={a.exhaustTip.y}
          timeSec={timeSec}
          drift={{ x: 70, y: -30 }}
          scale={0.5}
          loop
        />
      )}
    </g>
  );

  const keySwing = keyInserted
    ? Math.sin(timeSec * (state === 'idle' ? 22 : 6)) * (state === 'idle' ? 10 : 4)
    : 0;

  // ---------------- FRONT (over the rider's body) ----------------
  const front = (
    <g data-part="tai_bike_front">
      {renderWheel(0, 0, 'bike_front_wheel')}

      {/* Blue front fender */}
      <path
        d="M -86 -73 C -64 -111 -14 -127 29 -116 Q 87 -103 108 -57 L 97 -52 Q 76 -92 26 -104 C -20 -115 -58 -95 -78 -66 Z"
        fill={pal.blueMain}
        stroke={stroke}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />
      <path d="M -68 -87 Q -33 -116 20 -111" fill="none" stroke={blueHighlight} strokeWidth={3} strokeLinecap="round" />

      {/* Slim telescopic fork with one dark lower slider. */}
      {tube('M 10 -3 L 74 -258', pal.blueDark, 5)}
      {tube('M -2 0 L 61 -260', pal.chromeColor, 7)}
      {tube('M -2 0 L 23 -101', pal.sliderColor, 9)}

      {/* Ignition on the frame neck (Tai bike only) */}
      <g data-part="tai_bike_ignition" transform={`translate(${a.ignition.x}, ${a.ignition.y})`}>
        <circle cx={0} cy={0} r={11} fill={pal.chromeColor} stroke={stroke} strokeWidth={sw} />
        <circle cx={0} cy={0} r={5.5} fill="#2A2A2A" />
        {!keyInserted && <rect x={-1.2} y={-4} width={2.4} height={8} fill={pal.chromeColor} />}
        {keyInserted && (
          <g transform={`rotate(${keyTurnDeg})`}>
            <rect x={-4} y={-15} width={8} height={12} rx={2} fill="#BFC4C8" stroke={stroke} strokeWidth={2} />
            <circle cx={0} cy={-19} r={7} fill="#BFC4C8" stroke={stroke} strokeWidth={2} />
            <circle cx={0} cy={-21} r={2.4} fill="#2A2A2A" />
            <g transform={`translate(0, -24) rotate(${keySwing - keyTurnDeg})`}>
              <circle cx={0} cy={-4} r={4.5} fill="none" stroke="#BFC4C8" strokeWidth={2} />
              <rect x={-6} y={0} width={12} height={20} rx={3} fill="#C0392B" stroke={stroke} strokeWidth={2} />
            </g>
          </g>
        )}
      </g>

      {/* Open wire basket with a small folded newspaper. */}
      <g data-part="bike_front_basket">
        {tube('M -2 -194 L 39 -188', pal.sliderColor, 3)}
        <path d="M -106 -224 L 4 -228 L -6 -168 L -91 -167 Z" fill={pal.basketColor} fillOpacity={0.18} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M -81 -212 L -65 -239 L -35 -229 L -42 -206 Z" fill={isNight ? '#9EA296' : '#E8E2D0'} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
        <path
          d="M -106 -224 L 4 -228 M -100 -203 L 0 -206 M -96 -185 L -3 -187 M -80 -225 L -70 -168 M -50 -226 L -48 -168 M -22 -227 L -25 -168"
          fill="none"
          stroke={pal.basketColor}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      </g>

      {/* Compact cowl and square lamp, with one amber side marker in profile. */}
      <g data-part="bike_headlight_cowl">
        <path
          d="M -9 -283 Q 4 -301 49 -304 L 69 -303 Q 88 -302 92 -284 Q 95 -268 81 -258 Q 70 -252 50 -253 L 2 -255 Q -13 -258 -12 -271 Z"
          fill={pal.blueMain}
          stroke={stroke}
          strokeWidth={outlineW}
          strokeLinejoin="round"
        />
        <path d="M 2 -262 Q 56 -258 84 -274 Q 80 -257 58 -257 L 4 -258 Z" fill={pal.blueDark} />
        <path d="M 16 -294 Q 39 -300 64 -298" fill="none" stroke={blueHighlight} strokeWidth={3} strokeLinecap="round" />
        <path d={headlightLens} fill={pal.headlightColor} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M 3 -281 L 19 -283 L 17 -277 L 2 -275 Z" fill="#FFFFFF" opacity={0.75} />
        <path d="M 37 -289 L 51 -289 L 52 -272 L 40 -270 Z" fill={pal.signalColor} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />
        {glow > 0 && (
          <g opacity={Math.min(1, glow)} pointerEvents="none">
            <path d={headlightLens} fill="#FFF8C4" />
            <ellipse cx={-4} cy={-277} rx={42} ry={26} fill="#FFF6B0" opacity={0.45} />
            <ellipse cx={-25} cy={-277} rx={76} ry={43} fill="#FFF6B0" opacity={0.18} />
          </g>
        )}
      </g>

      <TaiMotorbikeSign
        x={a.handlebarGripLeft.x - 12}
        y={a.handlebarGripLeft.y}
        state={state}
        timeSec={state === 'riding' ? rideTimeSec : timeSec}
        facing={facing}
        swayOffsetDeg={signWindDeg}
      />

      {/* Short mirror stalk and tapered bars terminating at the existing hand contacts. */}
      <g data-part="bike_handlebar">
        {tube('M 91 -304 L 66 -347 L 47 -355', pal.chromeColor, 3.5)}
        <circle cx={36} cy={-360} r={14} fill={isNight ? '#3A4659' : '#DCE6EE'} stroke={stroke} strokeWidth={4} />
        <path d="M 30 -364 L 39 -357" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
        {tube('M 81 -285 Q 89 -313 111 -321 Q 137 -331 164 -332', pal.chromeColor, 5)}
        {tube('M 83 -291 Q 99 -321 142 -318', pal.chromeColor, 6)}
        {tube('M 144 -309 Q 137 -303 124 -302', pal.chromeColor, 2.5)}
        {[a.handlebarGripRight, a.handlebarGripLeft].map(({ x, y }) => (
          <rect
            key={x}
            x={x - 17}
            y={y - 6}
            width={34}
            height={12}
            rx={4}
            transform={`rotate(-8 ${x} ${y})`}
            fill={pal.gripColor}
            stroke={stroke}
            strokeWidth={sw}
          />
        ))}
      </g>
    </g>
  );

  return (
    <g
      data-prop="tai_motorbike"
      data-state={state}
      transform={`translate(${x + jitter.x}, ${y + jitter.y}) scale(${dir * scale}, ${scale})`}
    >
      {showShadow && layer !== 'front' && !isNight && (
        <ellipse
          cx={254}
          cy={R + 6}
          rx={350}
          ry={17}
          fill="#4D2418"
          opacity={0.3}
          transform={`translate(${-jitter.x}, ${-jitter.y})`}
        />
      )}
      {layer !== 'front' && body}
      {layer !== 'body' && front}
    </g>
  );
};
