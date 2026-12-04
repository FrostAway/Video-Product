import React from 'react';
import { STALL_STYLE, type StallLighting } from './anchors';
import { BikeFrontArt } from './BikeFrontArt';

export interface ForegroundBikeProps {
  lighting?: StallLighting;
  /** When false, hides the generic motorbike while keeping scattered sidewalk seed shells (default `true`). */
  showBike?: boolean;
  /**
   * Optional small offset (px) applied to the parked bike only, e.g. an engine-idle shake computed
   * by the caller per frame. Default `{ x: 0, y: 0 }` = static (identical to ep01/ep02).
   */
  jitter?: { x: number; y: number };
}

/** World position of the parked bike's front wheel hub (local origin of `BikeFrontArt`). */
export const FOREGROUND_BIKE_ORIGIN = { x: 1055, y: 1795, scale: 1 } as const;

/**
 * Foreground layer (parallax 1.15, generic, no brand):
 * Full front end of a generic Vietnamese underbone motorbike parked diagonally at
 * bottom-right (front end facing screen-left-down, body extending into screen-right
 * overscan), plus scattered sunflower-seed shells on the tiles.
 * The bike artwork itself lives in the shared `BikeFrontArt`.
 *
 * Placement bounds in master WS (1080x1920):
 * - Everything stays at x >= 860 and y >= 1440 so characters and subtitles are never covered.
 */
export const ForegroundBike: React.FC<ForegroundBikeProps> = ({
  lighting = 'day',
  showBike = true,
  jitter,
}) => {
  const isNight = lighting === 'night';
  const stroke = STALL_STYLE.strokeColor;
  const jx = jitter?.x ?? 0;
  const jy = jitter?.y ?? 0;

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
      <g
        transform={`translate(${FOREGROUND_BIKE_ORIGIN.x}, ${FOREGROUND_BIKE_ORIGIN.y})`}
      >
        {/* Soft ground shadow on tiles under front wheel & extending right under leg shield */}
        {!isNight && (
          <g fill="#4D2418" opacity={0.3}>
            <ellipse cx={-20} cy={112} rx={96} ry={22} />
            <ellipse cx={165} cy={104} rx={165} ry={34} />
          </g>
        )}

        {/* Jitter moves the bike only (shadow stays on the tiles) */}
        <g transform={jx !== 0 || jy !== 0 ? `translate(${jx}, ${jy})` : undefined}>
          <BikeFrontArt lighting={lighting} />
        </g>
      </g>
      )}
    </g>
  );
};
