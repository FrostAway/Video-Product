import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface CayFxState {
  /** Whether the character is actively in the CayFx window (including 1.0s flush fade-out). */
  active: boolean;
  /** Whether the character should use the kit `cay` emotion. */
  useCayEmotion: boolean;
  /** 0..1 red face flush level for `styles.faceFlush`. */
  faceFlush: number;
  /** Flush tint color (`#E53935`). */
  faceFlushColor: string;
  /** 0..1 red-hot devil print level (used when `variant === 'tuan'`). */
  hotDevilPrint: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Pure frame-driven helper computing `CayFx` character parameters (`faceFlush`, `cay` emotion,
 * and `hotDevilPrint` for `variant === 'tuan'`).
 */
export function computeCayFxState(
  frame: number,
  startFrame: number,
  durationFrames: number,
  fps: number = 30,
  variant: 'default' | 'tuan' = 'default'
): CayFxState {
  const elapsedSec = (frame - startFrame) / fps;
  const durSec = durationFrames / fps;

  if (elapsedSec < 0 || elapsedSec > durSec + 1.0) {
    return {
      active: false,
      useCayEmotion: false,
      faceFlush: 0,
      faceFlushColor: '#E53935',
      hotDevilPrint: 0,
    };
  }

  let faceFlush = 0;
  if (elapsedSec <= durSec) {
    faceFlush = clamp01(elapsedSec / 0.8);
  } else {
    // Exit: flush fades 1 -> 0 over 1.0 s after end
    faceFlush = clamp01(1 - (elapsedSec - durSec) / 1.0);
  }

  return {
    active: true,
    useCayEmotion: elapsedSec <= durSec,
    faceFlush,
    faceFlushColor: '#E53935',
    hotDevilPrint: variant === 'tuan' ? faceFlush : 0,
  };
}

export interface FxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Screen-space bounding box of the chili + "CAY" text at its largest (pop 1.2x + ±3° wobble),
 * so other overlays (e.g. `ThoughtBubble`) can keep out of it.
 */
export function getCayFxBounds(
  anchor: { x: number; y: number; headRadius?: number },
  hasCap = false
): FxRect {
  const r = anchor.headRadius ?? 52;
  const chiliY = anchor.y - (hasCap ? r * 1.85 : r * 1.45);
  const chiliShapeScale = r >= 120 ? (2 * r * 0.35) / 36 : 1;
  const k = 1.2;
  const pad = 14;
  const left = anchor.x - 42 - 14 * k * chiliShapeScale - pad;
  const right = anchor.x - 42 + 122 * k + pad;
  const top = chiliY - 34 * k * chiliShapeScale - pad;
  const bottom = chiliY + 30 * k * chiliShapeScale + pad;
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export interface CayFxProps {
  /** Head center anchor in SVG coordinates. */
  anchor: { x: number; y: number; headRadius?: number };
  /** Optional rig sockets ordered from screen-left to screen-right. */
  ears?: readonly { x: number; y: number; visible: boolean }[];
  /** True if the character wears a cap/helmet (places chili + "CAY" above the cap, never on the brim). */
  hasCap?: boolean;
  startFrame: number;
  durationFrames: number;
  variant?: 'default' | 'tuan';
  showSteam?: boolean;
  exitDurationSec?: number;
  frame: number;
  fps?: number;
}

/**
 * "Cay" fuming visual overlay:
 * - Phase 1 (0..0.8s): drives `faceFlush` 0 -> 1 (#E53935)
 * - Phase 2 (0.6s..end): 3 smoke puffs from EACH ear (#EDEDED, outline #9E9E9E), 0.5s loop
 * - Phase 3 (0.8s..end+0.2s): bird's-eye chili (#D32F2F, highlight #FF6F60, stem #2E7D32) +
 *   "CAY" (#FFD600, thick black outline), pop-in 0 -> 1.2 -> 1.0 in 0.25s, wobble ±3°, shrink out 0.2s.
 * - SFX hooks: `kettle_whistle` at `startFrame`, `pop` at `startFrame + 0.8s`.
 */
export const CayFx: React.FC<CayFxProps> = ({
  anchor,
  ears,
  hasCap = false,
  startFrame,
  durationFrames,
  variant = 'default',
  showSteam = true,
  exitDurationSec = 0.2,
  frame,
  fps = 30,
}) => {
  const elapsedSec = (frame - startFrame) / fps;
  const durSec = durationFrames / fps;
  if (elapsedSec < 0 || elapsedSec > durSec + exitDurationSec + 0.05) return null;

  const r = anchor.headRadius ?? 52;
  const headHeight = r * 2;
  const chiliHeight = headHeight * 0.35; // ~36px

  // Phase 2: ear smoke puffs starting at 0.6s
  const showEarSmoke = showSteam && elapsedSec >= 0.6 && elapsedSec <= durSec;
  const smokeDuration = 0.5;
  const smokeDelays = [0, 0.16, 0.32];

  // Phase 3: chili + "CAY" starting at 0.8s, shrinking out over 0.2s after end
  const chiliElapsed = elapsedSec - 0.8;
  let chiliScale = 0;
  if (chiliElapsed >= 0 && elapsedSec <= durSec) {
    if (chiliElapsed < 0.15) {
      chiliScale = (chiliElapsed / 0.15) * 1.2;
    } else if (chiliElapsed < 0.25) {
      chiliScale = 1.2 - ((chiliElapsed - 0.15) / 0.1) * 0.2;
    } else {
      chiliScale = 1.0;
    }
  } else if (elapsedSec > durSec && elapsedSec <= durSec + exitDurationSec) {
    chiliScale = clamp01(1 - (elapsedSec - durSec) / exitDurationSec);
  }

  const wobbleDeg = chiliElapsed > 0.25 ? Math.sin(chiliElapsed * 14) * 3 : 0;
  const chiliY = anchor.y - (hasCap ? r * 1.85 : r * 1.45);

  return (
    <g data-fx="cay_fx" data-variant={variant}>
      {/* Phase 2: 3 smoke puffs from EACH ear */}
      {showEarSmoke &&
        [-1, 1].map((side) =>
          smokeDelays.map((delay, idx) => {
            const ear = ears?.[side === -1 ? 0 : 1];
            if (ear && !ear.visible) return null;
            const rawT = (elapsedSec - 0.6 - delay) / smokeDuration;
            if (rawT < 0) return null;
            const t = rawT % 1;
            const px = (ear?.x ?? anchor.x + side * r * 0.98) + side * t * 38;
            const py = (ear?.y ?? anchor.y - r * 0.1 - idx * 4) - t * 36;
            const puffR = 7 + t * 14;
            const op = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
            return (
              <circle
                key={`ear-${side}-${idx}`}
                cx={px}
                cy={py}
                r={puffR}
                fill="#EDEDED"
                stroke="#9E9E9E"
                strokeWidth={2}
                opacity={op * 0.92}
              />
            );
          })
        )}

      {/* Phase 3: Bird's-eye chili + "CAY" text */}
      {chiliScale > 0.01 && (
        <g
          transform={`translate(${anchor.x - 42}, ${chiliY}) rotate(${wobbleDeg}) scale(${chiliScale})`}
        >
          {/* Curved bird's-eye chili pointing up */}
          <g transform={`scale(${chiliHeight / 36})`}>
            {/* Stem #2E7D32 */}
            <path
              d="M 0 14 Q 3 22, 6 26"
              fill="none"
              stroke="#2E7D32"
              strokeWidth={4}
              strokeLinecap="round"
            />
            {/* Chili body #D32F2F */}
            <path
              d="M -6 14 C -8 2, -5 -12, 2 -22 C 6 -12, 8 2, 5 14 Z"
              fill="#D32F2F"
              stroke="#1E1A18"
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
            {/* Highlight #FF6F60 */}
            <path
              d="M -2 9 C -3 0, -2 -8, 1 -14"
              fill="none"
              stroke="#FF6F60"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>

          {/* "CAY" yellow #FFD600 with thick black outline (~8% of text height) */}
          <text
            x={22}
            y={10}
            textAnchor="start"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={42}
            fontWeight={900}
            fill="#FFD600"
            stroke="#1E1A18"
            strokeWidth={7}
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            CAY
          </text>
        </g>
      )}
    </g>
  );
};
