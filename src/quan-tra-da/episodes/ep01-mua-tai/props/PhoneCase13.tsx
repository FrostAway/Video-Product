import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export const PHONE_CASE_13_ID = 'phone_case_13';

export interface PhoneCase13Props {
  /**
   * - `back`: dark red phone case with bold white "13" and camera bump (default).
   * - `screen`: front face with usable screen slot (e.g. for match replay gag).
   * - `side`: edge-on / side profile pressed against the character's right ear (screen facing inward toward cheek).
   */
  side?: 'back' | 'screen' | 'side';
  /** Optional custom screen content (24x40 local viewport) when `side="screen"`. */
  screen?: React.ReactNode;
  scale?: number;
  rotationDeg?: number;
  /**
   * Local origin alignment:
   * - `'grip'` (default): places `(0, 0)` near the lower grip edge so the character's palm
   *   holds the bottom of the phone without covering the screen (`leftHandGripMode: 'grip_palm'`).
   * - `'center'`: centers the phone body around `(0, 0)`.
   */
  anchor?: 'grip' | 'center';
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Tuấn "Xỉa"'s phone prop variant for `customSlots.leftHand`/`rightHand`:
 * dark red case with white "13" on the back, or front replay screen mode.
 */
export const PhoneCase13: React.FC<PhoneCase13Props> = ({
  side = 'back',
  screen,
  scale = 1,
  rotationDeg = 0,
  anchor = 'grip',
  strokeColor = '#1E1A18',
  strokeWidth = 2.6,
}) => {
  const outlineW = strokeWidth * 2;
  const clipId = React.useId();
  // Shift body up by 14px in 'grip' mode so (0, 0) sits at the lower grip edge (y: -42..+8)
  const anchorOffsetY = anchor === 'grip' ? -14 : 0;

  if (side === 'side') {
    const sideAnchorOffsetY = anchor === 'grip' ? -3 : 0;
    return (
      <g
        data-prop={PHONE_CASE_13_ID}
        transform={`rotate(${rotationDeg}) scale(${scale}) translate(0, ${sideAnchorOffsetY})`}
      >
        {/* Pass 1: Thick outer silhouette (edge-on profile + subtle camera bump on outer left) */}
        <path
          d="M -5.5 -28 L 4.5 -28 Q 6 -28, 6 -24 L 6 18 Q 6 22, 4.5 22 L -5.5 22 Q -7 22, -7 18 L -7 -13 L -8.5 -14 L -8.5 -24 L -7 -25 Q -7 -28, -5.5 -28 Z"
          fill="none"
          stroke={strokeColor}
          strokeWidth={outlineW}
          strokeLinejoin="round"
        />
        {/* Pass 2: Dark red edge frame + subtle camera bump + glowing inner screen strip */}
        <rect
          x={-8.5}
          y={-24.5}
          width={3}
          height={10.5}
          rx={1.5}
          fill="#521216"
          stroke={strokeColor}
          strokeWidth={1.4}
        />
        <rect x={-7} y={-28} width={5} height={50} rx={3.5} fill="#7A1E24" />
        {/* Side button notch on outer frame */}
        <line
          x1={-7}
          y1={-6}
          x2={-7}
          y2={2}
          stroke="#401014"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Glowing screen edge facing inward toward cheek/ear */}
        <rect x={-3.2} y={-24} width={10.6} height={42} rx={1.2} fill="#CFE8FF" />
      </g>
    );
  }

  return (
    <g
      data-prop={PHONE_CASE_13_ID}
      transform={`rotate(${rotationDeg}) scale(${scale}) translate(0, ${anchorOffsetY})`}
    >
      {/* Pass 1: Thick outer silhouette */}
      <rect
        x={-15}
        y={-28}
        width={30}
        height={50}
        rx={6}
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
      />

      {side === 'back' ? (
        <>
          {/* Dark red case back (#7A1E24) */}
          <rect x={-15} y={-28} width={30} height={50} rx={6} fill="#7A1E24" />
          {/* Camera island */}
          <rect
            x={-11}
            y={-24}
            width={11}
            height={11}
            rx={3}
            fill="#521216"
            stroke={strokeColor}
            strokeWidth={1.6}
          />
          <circle cx={-8} cy={-21} r={2} fill="#1E1A18" />
          <circle cx={-3.5} cy={-16.5} r={2} fill="#1E1A18" />
          {/* Bold white "13" */}
          <text
            x={0}
            y={9}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={18}
            fontWeight={800}
          >
            13
          </text>
        </>
      ) : (
        <>
          {/* Dark red case bezel (#7A1E24) + front screen */}
          <rect x={-15} y={-28} width={30} height={50} rx={6} fill="#7A1E24" />
          <defs>
            <clipPath id={clipId}>
              <rect x={-12} y={-23} width={24} height={40} rx={3} />
            </clipPath>
          </defs>
          <rect
            x={-12}
            y={-23}
            width={24}
            height={40}
            rx={3}
            fill="#1E293B"
            stroke={strokeColor}
            strokeWidth={1.5}
          />
          <g clipPath={`url(#${clipId})`}>
            <g transform="translate(-12, -23)">
              {screen ?? (
                /* Default stylized replay indicator */
                <g>
                  <rect x={0} y={0} width={24} height={40} fill="#2E7D4A" />
                  <polygon points="9,14 9,26 18,20" fill="#FFFFFF" />
                </g>
              )}
            </g>
          </g>
        </>
      )}
    </g>
  );
};
