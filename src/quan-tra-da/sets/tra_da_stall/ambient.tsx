import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Ambient motion switch for the tea-stall set. `true` (default) = light looping motion
 * (clouds, leaf shadows, laundry, steam, sparrows, falling leaf, sun shafts).
 * `false` = the exact static set. Layers pass it down through this context so memoised
 * static art never needs it as a prop; only the small moving pieces read the frame.
 */
export const StallAmbientContext = React.createContext<boolean>(true);

/** Wraps children in the ambient context when `ambient` is given; otherwise inherits the parent value. */
export const StallAmbientScope: React.FC<{ ambient?: boolean; children: React.ReactNode }> = ({
  ambient,
  children,
}) => {
  const inherited = React.useContext(StallAmbientContext);
  const value = ambient ?? inherited;
  if (value === inherited) return <>{children}</>;
  return <StallAmbientContext.Provider value={value}>{children}</StallAmbientContext.Provider>;
};

/** Current time in seconds when ambient motion is on, `null` when the set must stay static. */
export function useAmbientTime(): number | null {
  const ambient = React.useContext(StallAmbientContext);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return ambient ? frame / fps : null;
}

/** sin(2π (t / period + phase)). */
export const loop = (t: number, period: number, phase = 0) =>
  Math.sin(2 * Math.PI * (t / period + phase));

/** Fractional part, always in [0, 1). */
export const frac = (v: number) => v - Math.floor(v);

export interface SwayBlob {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
}

/**
 * Dappled leaf-shadow ellipses that sway ±4 px and ±1.5° (period 3.5–5 s, a different phase per blob).
 * Static (ambient off) output is identical to the plain `rotate(rot cx cy)` ellipses.
 */
export const SwayingShadowBlobs: React.FC<{ blobs: readonly SwayBlob[]; seed?: number }> = ({
  blobs,
  seed = 0,
}) => {
  const t = useAmbientTime();
  return (
    <>
      {blobs.map((b, idx) => {
        if (t === null) {
          return (
            <ellipse
              key={idx}
              cx={b.cx}
              cy={b.cy}
              rx={b.rx}
              ry={b.ry}
              transform={`rotate(${b.rot} ${b.cx} ${b.cy})`}
            />
          );
        }
        const period = 3.5 + frac((idx + seed) * 0.37) * 1.5;
        const phase = frac((idx + seed) * 0.29);
        const dx = 4 * loop(t, period, phase);
        const dy = 4 * loop(t, period * 1.13, phase + 0.31);
        const dr = 1.5 * loop(t, period * 0.91, phase + 0.57);
        return (
          <ellipse
            key={idx}
            cx={b.cx}
            cy={b.cy}
            rx={b.rx}
            ry={b.ry}
            transform={`translate(${dx} ${dy}) rotate(${b.rot + dr} ${b.cx} ${b.cy})`}
          />
        );
      })}
    </>
  );
};

/**
 * Tea steam: 2 thin wavy strokes above the teapot spout, each rising 30 px while fading 0.5 -> 0
 * (period 2.4 s, second stroke offset 1.2 s). Renders nothing when ambient is off.
 */
export const TeaSteam: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useAmbientTime();
  if (t === null) return null;
  const strokes = [
    { dx: -3, offset: 0 },
    { dx: 6, offset: 1.2 },
  ];
  return (
    <g data-part="tea_steam" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" pointerEvents="none">
      {strokes.map((s) => {
        const u = frac((t + s.offset) / 2.4);
        return (
          <path
            key={s.offset}
            d="M 0 0 C -5 -5, 5 -10, 0 -15 C -5 -20, 4 -24, 0 -28"
            transform={`translate(${x + s.dx} ${y - 30 * u})`}
            opacity={0.5 * (1 - u)}
          />
        );
      })}
    </g>
  );
};

/** Falling almond leaf path (frame coordinates): from inside the tree crown to the tiles left of the table. */
const FALL = {
  period: 7,
  phase: 2.2,
  fallSec: 4.4,
  holdSec: 0.5,
  fadeSec: 0.9,
  start: { x: 252, y: 282 },
  end: { x: 214, y: 1108 },
  swayPx: 38,
  swings: 1.6,
};

/**
 * One falling bàng leaf about every 7 s: appears inside the crown, sways down an S-path, lands on the
 * tiles before the table area, then fades. Renders nothing when ambient is off.
 */
export const FallingAlmondLeaf: React.FC<{ isNight?: boolean }> = ({ isNight = false }) => {
  const t = useAmbientTime();
  if (t === null) return null;
  const u = frac((t + FALL.phase) / FALL.period) * FALL.period;
  const total = FALL.fallSec + FALL.holdSec + FALL.fadeSec;
  if (u >= total) return null;

  const s = Math.min(1, u / FALL.fallSec);
  const swing = 2 * Math.PI * FALL.swings * s;
  // Sway dies out as the leaf settles so it lands exactly on `end`.
  const settle = 1 - s;
  const x = FALL.start.x + (FALL.end.x - FALL.start.x) * s + FALL.swayPx * Math.sin(swing) * settle;
  const y = FALL.start.y + (FALL.end.y - FALL.start.y) * (0.82 * s + 0.18 * s * s);
  const rot = 18 + 38 * Math.cos(swing) * settle;
  const fadeIn = Math.min(1, u / 0.3);
  const fadeOut = u <= FALL.fallSec + FALL.holdSec ? 1 : 1 - (u - FALL.fallSec - FALL.holdSec) / FALL.fadeSec;
  // Lying flat on the tiles once landed.
  const flatten = s >= 1 ? 0.55 : 1;

  return (
    <g
      data-part="falling_almond_leaf"
      transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${flatten})`}
      opacity={Math.max(0, fadeIn * fadeOut)}
      pointerEvents="none"
    >
      <ellipse cx={0} cy={0} rx={17} ry={8.5} fill={isNight ? '#6E3A22' : '#C96A35'} stroke="#1E1A18" strokeWidth={2} />
      <line x1={-12} y1={0} x2={12} y2={0} stroke="#1E1A18" strokeWidth={1.4} />
    </g>
  );
};
