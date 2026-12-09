import React from 'react';
import { computeCharacterRig, getFrontBackWidthScale, resolveViewParameters } from '@pinla/character-kit/rigMath';
import type {
  CharacterAppearance,
  CharacterPerformance,
  TshirtPrintConfig,
} from '@pinla/character-kit/types';
import { DevilFacePrint, type DevilFacePrintProps } from '../shared/prints/DevilFacePrint';

/**
 * Series-side art for Tuấn's retro 90s polo: what the kit cannot draw by itself (white collar with black
 * cuffs, a chest print on a polo, a three-colour scarf whose ends hang behind the shoulders).
 * The kit still draws the red polo, its popped collar and the black sleeve cuffs.
 */
export const TUAN_POLO_COLORS = {
  shirt: '#A8111C',
  collar: '#F4F4F4',
  trim: '#1A1A1A',
  printAccent: '#F2C230',
  scarfRed: '#C4161C',
  scarfWhite: '#F4F4F4',
  scarfBlack: '#151515',
} as const;

const C = TUAN_POLO_COLORS;
/** Chest-print size relative to the 42x40 devil artwork, and its centre below the collar socket. */
const PRINT_SCALE = 1.45;
const PRINT_Y = 67;

/** The devil in the polo colourway: black, with yellow eyes and trident. */
const POLO_DEVIL: DevilFacePrintProps = {
  color: C.trim,
  tridentColor: C.printAccent,
  eyeColor: C.printAccent,
  cutoutColor: C.shirt,
};

/** An episode's `<DevilFacePrint distort={…}/>` keeps its animation and takes the polo colours. */
const recolor = (node: React.ReactNode): React.ReactNode =>
  React.isValidElement<DevilFacePrintProps>(node) && node.type === DevilFacePrint
    ? React.cloneElement(node, { ...POLO_DEVIL, ...node.props })
    : node;

/** Torso metrics matching the kit's own collar and print placement. */
const torsoMetrics = (appearance: CharacterAppearance, performance: CharacterPerformance) => {
  const { turnX: viewTurn, isBack } = resolveViewParameters(performance.view);
  const turnX = performance.customTurnX ?? viewTurn;
  const absTurn = Math.abs(turnX);
  const isProfile = !isBack && absTurn >= 0.85;
  const isThreeQuarter = !isBack && absTurn > 0.15 && absTurn < 0.85;
  const dir = turnX < 0 ? -1 : 1;
  const { shoulderWidth, headRadius, torsoHeight } = appearance.proportions;
  const widthScale = 1 - absTurn * 0.42;
  const halfTopW = Math.max(18, shoulderWidth * 0.52 * widthScale * getFrontBackWidthScale(turnX));
  const neckWidth = Math.max(15, headRadius * 0.38 * widthScale);
  const tqShift = isThreeQuarter ? dir * 4 * Math.sin(((absTurn - 0.15) / 0.7) * Math.PI) : 0;
  const colX = isThreeQuarter ? tqShift : isBack ? 0 : isProfile ? 0 : turnX * halfTopW * 0.38;
  return { turnX, isBack, isProfile, isThreeQuarter, dir, halfTopW, neckWidth, colX, torsoHeight };
};

/** One scarf strip along `d`: red with repeating white and black bars across it. */
const StripedStrip: React.FC<{ d: string; width: number }> = ({ d, width }) => (
  <g fill="none">
    <path d={d} stroke="#18181C" strokeWidth={width + 4} strokeLinecap="round" />
    <path d={d} stroke={C.scarfRed} strokeWidth={width} strokeLinecap="round" />
    <path d={d} stroke={C.scarfWhite} strokeWidth={width} strokeDasharray="6 18" strokeDashoffset={-6} />
    <path d={d} stroke={C.scarfBlack} strokeWidth={width} strokeDasharray="6 18" strokeDashoffset={-12} />
  </g>
);

/** `customSlots.behindBody`: both scarf ends, hanging behind the shoulders. */
export const TuanScarfEnds: React.FC<{
  appearance: CharacterAppearance;
  performance: CharacterPerformance;
}> = ({ appearance, performance }) => {
  const { chest } = computeCharacterRig(appearance, performance);
  const { halfTopW, torsoHeight } = torsoMetrics(appearance, performance);
  const sway = Math.max(-1, Math.min(1, performance.secondary?.scarfSway ?? 0)) * 5;
  const len = torsoHeight * 0.6;
  return (
    <g transform={`translate(${chest.x}, ${chest.y}) rotate(${performance.bodyLean})`}>
      {[-1, 1].map((side) => {
        const x = side * (halfTopW - 2);
        const endX = x + side * 13 + sway;
        return (
          <g key={side}>
            <StripedStrip d={`M ${x} 3 Q ${x + side * 12} ${len * 0.4}, ${endX} ${len}`} width={11} />
            <path
              d={`M ${endX - 4} ${len + 4} v 7 M ${endX} ${len + 5} v 8 M ${endX + 4} ${len + 4} v 7`}
              stroke={C.scarfBlack}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * `customSlots.torsoFront`: fade marks, chest print, the loose scarf loop and the white popped collar
 * (drawn over the kit's collar flaps). The loop stays above the print. The kit skips this slot in back views.
 */
export const TuanPoloFront: React.FC<{
  appearance: CharacterAppearance;
  performance: CharacterPerformance;
  print?: TshirtPrintConfig | null;
}> = ({ appearance, performance, print }) => {
  const m = torsoMetrics(appearance, performance);
  const { isProfile, isThreeQuarter, dir, halfTopW, neckWidth: n, colX, torsoHeight } = m;
  const maskId = `tuan-print-wear-${appearance.id}`;
  const wear = print === null ? 0 : Math.max(0, Math.min(1, print?.wear ?? 0.5));
  const printX = isProfile
    ? dir * halfTopW * 0.74
    : isThreeQuarter
      ? colX + dir * halfTopW * 0.14
      : colX;
  const turnScaleX = isProfile ? 0.28 : isThreeQuarter ? 0.86 : 1;
  const scale = PRINT_SCALE * (print?.scale ?? 1);
  const art = print === undefined ? <DevilFacePrint {...POLO_DEVIL} /> : recolor(print?.component);
  const stroke = { stroke: appearance.strokeColor, strokeWidth: 2, strokeLinejoin: 'round' as const };

  return (
    <g data-part="tuan-polo">
      {/* Faded, washed-out patches */}
      <g stroke="#FFFFFF" strokeLinecap="round" opacity={0.12}>
        <path d={`M ${-halfTopW * 0.62} 22 l ${halfTopW * 0.2} 14`} strokeWidth={9} />
        <path d={`M ${halfTopW * 0.3} ${torsoHeight * 0.7} l ${halfTopW * 0.34} -9`} strokeWidth={8} />
      </g>

      {art && (
        <g
          transform={`translate(${printX + (print?.offsetX ?? 0) * turnScaleX}, ${PRINT_Y + (print?.offsetY ?? 0) * 0.5}) scale(${turnScaleX}, 1) rotate(${print?.rotation ?? 0}) scale(${scale})`}
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x={-40} y={-40} width={80} height={80}>
              <rect x={-40} y={-40} width={80} height={80} fill="white" fillOpacity={1 - wear * 0.24} />
              <g fill="none" stroke="black" strokeWidth={0.5 + wear * 0.9} strokeLinecap="round">
                <path d="M -24 -12 L -10 -6 L 3 -9 L 16 -3 L 27 -7" />
                <path d="M -21 5 L -6 2 L 7 8 L 22 3" />
                <path d="M -13 -19 L -9 -4 L -12 10 L -6 21" />
                <path d="M 10 -18 L 6 -1 L 12 12 L 7 22" />
              </g>
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>{art}</g>
        </g>
      )}

      {/* Scarf wrapped once, hanging loose below the collar */}
      <StripedStrip
        d={`M ${colX - n * 1.35} -1 C ${colX - n * 0.9} 22, ${colX + n * 0.9} 22, ${colX + n * 1.35} -1`}
        width={10}
      />

      {/* White popped collar */}
      {isProfile ? (
        <path
          d={`M ${-n * 0.72} 2 L ${-n * 0.82} -14 Q 0 -17, ${n * 0.82} -14 L ${n * 0.72} 2 Q 0 6, ${-n * 0.72} 2 Z`}
          fill={C.collar}
          {...stroke}
        />
      ) : (
        <g fill={C.collar} {...stroke}>
          <path d={`M ${colX - n * 0.56} -1 L ${colX - n * 0.94} -15 L ${colX - n * 0.14} -10 L ${colX - 3} 9 Z`} />
          <path d={`M ${colX + n * 0.56} -1 L ${colX + n * 0.94} -15 L ${colX + n * 0.14} -10 L ${colX + 3} 9 Z`} />
        </g>
      )}
    </g>
  );
};
