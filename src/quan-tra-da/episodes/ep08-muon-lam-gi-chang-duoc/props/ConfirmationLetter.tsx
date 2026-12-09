import React from 'react';
import { PRINT_FONT } from './fonts';
import { KhaiText, MarkerCircle } from './marks';

const W = 74;
const H = 104;
const RING_ID = 'ep08-stamp-ring';

/**
 * A5 confirmation letter centred on (0, 0). The stamp sits in the bottom SCREEN-RIGHT corner;
 * `circleProgress` draws the red circle around "CHỢ".
 */
/** Text block of the letter (local units): vertical centre and width, used to frame the S23 insert. */
export const LETTER_BLOCK = { cy: -19, width: 60 };

export const ConfirmationLetter: React.FC<{ circleProgress?: number }> = ({ circleProgress = 0 }) => (
  <g data-prop="ep08-confirmation-letter">
    <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={2} fill="#FAFAFA" stroke="#1E1A18" strokeWidth={1.8} />
    <text
      x={0}
      y={-H / 2 + 14}
      textAnchor="middle"
      fontFamily={PRINT_FONT}
      fontWeight={900}
      fontSize={7.4}
      textLength={56}
      lengthAdjust="spacingAndGlyphs"
      fill="#1C1C1C"
    >
      GIẤY XÁC NHẬN
    </text>
    <KhaiText x={-30} y={-30.5} size={5.8} width={60} fill="#2B2622">TIỆM VÀNG ÔNG ANH</KhaiText>
    <KhaiText x={-30} y={-23.5} size={5.8} width={40} fill="#2B2622">XIN XÁC NHẬN</KhaiText>
    {/* Main line (the one the red circle goes around) */}
    <KhaiText x={-30} y={-11} size={9} width={29} fill="#2B2622">ĐÃ TÀI</KhaiText>
    <KhaiText x={2} y={-11} size={9} width={19} fill="#2B2622">CHỢ</KhaiText>
    <KhaiText x={-30} y={0} size={8.6} width={58} fill="#2B2622">GÓC XEM BÓNG…</KhaiText>
    <MarkerCircle cx={11.5} cy={-14.2} rx={13} ry={6.8} progress={circleProgress} strokeWidth={1.8} />
    <path
      d="M -29 11 H 20 M -29 19 H 26 M -29 27 H -2 M -29 40 H -8"
      stroke="#B0B0B0"
      strokeWidth={2}
    />
    {/* Round red stamp with rough ink edges */}
    <g transform="translate(17, 33)" opacity={0.85}>
      <circle r={15} fill="none" stroke="#C62828" strokeWidth={2} strokeDasharray="9 0.8 15 1.4 6 0.6" />
      <circle r={8.4} fill="none" stroke="#C62828" strokeWidth={0.8} strokeDasharray="5 0.5" />
      <path id={RING_ID} d="M 0 10.6 A 10.6 10.6 0 1 1 0.01 10.6" fill="none" />
      <text fontFamily={PRINT_FONT} fontWeight={900} fontSize={4.6} fill="#C62828">
        <textPath href={`#${RING_ID}`} textLength={64} lengthAdjust="spacingAndGlyphs">
          TIỆM VÀNG ÔNG ANH
        </textPath>
      </text>
      <path
        d="M 0 -5.5 L 1.4 -1.7 L 5.4 -1.6 L 2.2 0.9 L 3.4 4.8 L 0 2.5 L -3.4 4.8 L -2.2 0.9 L -5.4 -1.6 L -1.4 -1.7 Z"
        fill="#C62828"
      />
    </g>
  </g>
);
