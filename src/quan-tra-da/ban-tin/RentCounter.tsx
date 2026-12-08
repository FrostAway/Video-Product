import React from 'react';
import { STALL_STYLE } from '../sets/tra_da_stall/anchors';
import { FONT_HAND } from './fonts';

export interface RentCounterStep {
  /** Time in seconds when the counter jumps to `amountVnd`. */
  atSec: number;
  /** Amount in VND (e.g. 0, 3000, 7000, 11000, 15000). */
  amountVnd: number;
  /** Optional shake amplitude in degrees on jump (default ±2°). */
  shakeDeg?: number;
}

export interface RentCounterProps {
  /** Current playback time in seconds. */
  timeSec: number;
  /** Ordered schedule of counter steps (first step = initial value). */
  steps: readonly RentCounterStep[];
  /** Bounding box in 1920x1080 SVG coordinates (default x 3–25%, y 4–11%). */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** Optional visibility (e.g. hidden during title/end cards or before S08). */
  visible?: boolean;
}

/** Formats integer VND with Vietnamese dot thousands separator (e.g. 3000 -> "3.000đ"). */
export function formatVnd(amount: number): string {
  const s = Math.max(0, Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${s}đ`;
}

/**
 * Returns the exact timestamps (seconds) when the counter changes value
 * (skipping the initial step), so the episode can schedule `cash_ching` SFX.
 */
export function getRentCounterChangeTimes(steps: readonly RentCounterStep[]): number[] {
  const times: number[] = [];
  for (let i = 1; i < steps.length; i++) {
    if (steps[i].amountVnd !== steps[i - 1].amountVnd) {
      times.push(steps[i].atSec);
    }
  }
  return times;
}

/**
 * Aged sticky-note "TIỀN THUÊ iPAD" counter (LAYOUT V2 top-right: x 76–96%, y 3–10% on 1920x1080).
 * On value change: old number gets a strike-through stroke, new number appears next to it,
 * then the old number + stroke fade out over 0.3 s while the note shakes ±2°.
 */
export const RentCounter: React.FC<RentCounterProps> = ({
  timeSec,
  steps,
  x = 1498,
  y = 22,
  width = 365,
  height = 76,
  visible = true,
}) => {
  if (!visible || steps.length === 0) return null;

  let activeIdx = 0;
  for (let i = 0; i < steps.length; i++) {
    if (timeSec >= steps[i].atSec) activeIdx = i;
  }

  const current = steps[activeIdx];
  const prev = activeIdx > 0 ? steps[activeIdx - 1] : null;
  const elapsed = timeSec - current.atSec;
  const transitionDur = 0.3;
  const inTransition = prev !== null && elapsed >= 0 && elapsed < transitionDur;
  const t = inTransition ? elapsed / transitionDur : 1;

  // Pop-in scale 0.6 -> 1.0 over first 0.2 s on initial appearance
  const appearElapsed = timeSec - steps[0].atSec;
  const appearT = appearElapsed >= 0 && appearElapsed < 0.2 ? appearElapsed / 0.2 : 1;
  const appearEase = 1 - (1 - appearT) * (1 - appearT);
  const popScale = 0.6 + 0.4 * appearEase;

  // ±shakeDeg (default ±2°) shake during transition
  const shakeAmp = current.shakeDeg ?? 2;
  const shakeDeg = inTransition ? Math.sin(t * Math.PI * 6) * shakeAmp * (1 - t) : 0;
  const cx = x + width / 2;
  const cy = y + height / 2;
  const stroke = STALL_STYLE.strokeColor;

  return (
    <g
      data-prop="rent_counter"
      transform={`translate(${cx}, ${cy}) rotate(${-1.2 + shakeDeg}) scale(${popScale}) translate(${-cx}, ${-cy})`}
    >
      {/* Subtle drop shadow */}
      <path
        d={`M ${x + 6} ${y + 8} L ${x + width + 4} ${y + 6} L ${x + width - 2} ${y + height + 2} Q ${x + width * 0.55} ${y + height + 8}, ${x + 4} ${y + height + 5} Z`}
        fill="#000000"
        opacity={0.16}
      />

      {/* Aged sticky note #F4EBD0 with slightly curled bottom-right corner */}
      <path
        d={`M ${x} ${y} L ${x + width} ${y} L ${x + width} ${y + height - 18} Q ${x + width - 6} ${y + height - 2}, ${x + width - 22} ${y + height} L ${x} ${y + height} Z`}
        fill="#F4EBD0"
        stroke={stroke}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Curled corner underside */}
      <path
        d={`M ${x + width - 22} ${y + height} Q ${x + width - 16} ${y + height - 14}, ${x + width} ${y + height - 18} L ${x + width - 6} ${y + height - 6} Z`}
        fill="#DFD3B0"
        stroke={stroke}
        strokeWidth={2}
      />

      {/* Two diagonal tape strips on top corners (#E8DFA8, opacity 0.8) */}
      <rect
        x={x - 14}
        y={y - 6}
        width={56}
        height={18}
        rx={2}
        transform={`rotate(-28 ${x + 14} ${y + 3})`}
        fill="#E8DFA8"
        opacity={0.8}
        stroke="#C6BC86"
        strokeWidth={1.5}
      />
      <rect
        x={x + width - 42}
        y={y - 6}
        width={56}
        height={18}
        rx={2}
        transform={`rotate(26 ${x + width - 14} ${y + 3})`}
        fill="#E8DFA8"
        opacity={0.8}
        stroke="#C6BC86"
        strokeWidth={1.5}
      />

      {/* Line 1: "TIỀN THUÊ iPAD:" Pangolin 21px ink blue #2B3A67 */}
      <text
        x={x + 18}
        y={y + 24}
        fill="#2B3A67"
        fontFamily={FONT_HAND}
        fontSize={21}
        fontWeight={400}
      >
        TIỀN THUÊ iPAD:
      </text>

      {/* Line 2: Amount Pangolin 42px red #C0392B */}
      {inTransition && prev ? (
        <g>
          {/* Old amount with strike-through fading out */}
          <g opacity={Math.max(0, 1 - t)}>
            <text
              x={x + 20}
              y={y + 64}
              fill="#C0392B"
              fontFamily={FONT_HAND}
              fontSize={34}
            >
              {formatVnd(prev.amountVnd)}
            </text>
            <line
              x1={x + 14}
              y1={y + 54}
              x2={x + 14 + Math.min(1, t * 2.5) * 110}
              y2={y + 50}
              stroke="#C0392B"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          </g>
          {/* New amount written next to it and sliding into place */}
          <text
            x={x + 20 + (1 - t) * 124}
            y={y + 65}
            fill="#C0392B"
            fontFamily={FONT_HAND}
            fontSize={42}
          >
            {formatVnd(current.amountVnd)}
          </text>
        </g>
      ) : (
        <text
          x={x + 20}
          y={y + 65}
          fill="#C0392B"
          fontFamily={FONT_HAND}
          fontSize={42}
        >
          {formatVnd(current.amountVnd)}
        </text>
      )}
    </g>
  );
};
