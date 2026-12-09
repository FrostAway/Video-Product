import React from 'react';

export const DEVIL_FACE_PRINT_ID = 'devil_face_print';

export interface DevilFacePrintProps {
  /** Print ink color for black shirt (default `#D12E2E`). */
  color?: string;
  /**
   * 0 = normal smug grinning devil;
   * 1 = squashed/warped shocked devil for the "đứng hình" gag.
   */
  distort?: number;
  /**
   * 0..1 red-hot "cay" variant: tints print to `#FF2A2A` and adds a small rising smoke puff
   * from the top of the devil's head. Combines with `distort`.
   */
  hot?: number;
  /** Optional time in seconds for gentle smoke puff rise when `hot > 0`. */
  timeSec?: number;
  /** Trident ink (defaults to `color`). */
  tridentColor?: string;
  /** Eye ink (defaults to `cutoutColor`). */
  eyeColor?: string;
  /** Shirt colour showing through the mouth cut-out. */
  cutoutColor?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Original grinning cartoon devil face with horns + diagonal trident.
 * Centered at (0, 0) (~42x40 local px) for `@pinla/character-kit`'s `styles.tshirtPrint` slot
 * (use with `wear: 0.5`). No real club logos or crests.
 */
export const DevilFacePrint: React.FC<DevilFacePrintProps> = ({
  color = '#D12E2E',
  distort = 0,
  hot = 0,
  timeSec = 0,
  tridentColor,
  eyeColor,
  cutoutColor = '#18181B',
}) => {
  const d = clamp01(distort);
  const h = clamp01(hot);
  const activeColor = h > 0.35 ? '#FF2A2A' : color;
  const tridentInk = tridentColor ?? activeColor;
  const eyeInk = eyeColor ?? cutoutColor;
  const scaleX = 1 - d * 0.22;
  const scaleY = 1 + d * 0.28;
  const skewX = d * 10;
  const puffPhase = (timeSec * 0.85) % 1;

  return (
    <g
      data-print={DEVIL_FACE_PRINT_ID}
      transform={`scale(${scaleX}, ${scaleY}) skewX(${skewX})`}
    >
      {/* Diagonal trident behind face */}
      <g
        stroke={tridentInk}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line x1={-17} y1={18} x2={15} y2={-14} />
        {/* Trident prongs (top-right) */}
        <path d="M 10 -19 L 15 -14 L 20 -9" />
        <line x1={15} y1={-14} x2={21} y2={-20} />
        <line x1={10} y1={-19} x2={14} y2={-23} />
        <line x1={20} y1={-9} x2={24} y2={-13} />
      </g>

      {/* Curved devil horns */}
      <path
        d="M -11 -9 C -16 -17, -13 -22, -6 -19 C -8 -16, -7 -13, -6 -11 Z"
        fill={activeColor}
      />
      <path
        d="M 11 -9 C 16 -17, 13 -22, 6 -19 C 8 -16, 7 -13, 6 -11 Z"
        fill={activeColor}
      />

      {/* Cartoon devil head silhouette */}
      <path
        d="M -13 -7 C -14 5, -9 14, 0 16 C 9 14, 14 5, 13 -7 C 9 -12, -9 -12, -13 -7 Z"
        fill={activeColor}
      />

      {/* Eyes (cutouts in shirt black `#18181B`) */}
      {d < 0.45 ? (
        /* Normal mischievous slanted eyes */
        <>
          <polygon points="-9,-4 -2,-1 -8,1" fill={eyeInk} />
          <polygon points="9,-4 2,-1 8,1" fill={eyeInk} />
        </>
      ) : (
        /* Shocked wide round eyes when distorted */
        <>
          <circle cx={-5.5} cy={-2} r={3.6} fill={eyeInk} />
          <circle cx={-5.5} cy={-2} r={1.2} fill={activeColor} />
          <circle cx={5.5} cy={-2} r={3.6} fill={eyeInk} />
          <circle cx={5.5} cy={-2} r={1.2} fill={activeColor} />
        </>
      )}

      {/* Mouth: wide grin -> shocked O-mouth as distort increases */}
      {d < 0.45 ? (
        <path
          d="M -8 5 Q 0 12, 8 5 Q 0 8, -8 5 Z"
          fill={cutoutColor}
        />
      ) : (
        <ellipse cx={0} cy={7.5} rx={3.5} ry={5} fill={cutoutColor} />
      )}

      {/* Red-hot variant: small smoke puff rising from the top of the devil's head */}
      {h > 0.02 && (
        <g opacity={h * (1 - puffPhase * 0.65)}>
          <circle
            cx={-2 + puffPhase * 3}
            cy={-16 - puffPhase * 11}
            r={3.2 + puffPhase * 2.2}
            fill="#EDEDED"
            stroke="#9E9E9E"
            strokeWidth={1.1}
          />
          <circle
            cx={3 - puffPhase * 2}
            cy={-21 - puffPhase * 10}
            r={2.2 + puffPhase * 1.5}
            fill="#F5F5F5"
            stroke="#9E9E9E"
            strokeWidth={0.9}
          />
        </g>
      )}
    </g>
  );
};
