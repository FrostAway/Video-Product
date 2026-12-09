import React from 'react';
import { AbsoluteFill } from 'remotion';
import { HEIGHT, WIDTH } from '../../../series.config';
import { PRINT_FONT } from './fonts';
import { clamp01 } from './util';

/** Slam-in: scale 1.4 → 1.0 in 0.15 s. */
const slamScale = (t: number) => 1.4 - 0.4 * clamp01(t / 0.15);

const ImpactText: React.FC<{
  x: number;
  y: number;
  width: number;
  anchor?: 'start' | 'middle';
  size: number;
  children: React.ReactNode;
}> = ({ x, y, width, anchor = 'middle', size, children }) => {
  const common = {
    textAnchor: anchor,
    fontFamily: PRINT_FONT,
    fontWeight: 900,
    fontSize: size,
    textLength: width,
    lengthAdjust: 'spacingAndGlyphs' as const,
    // 20 px stroke painted under the fill = 10 px visible outline.
    strokeWidth: 20,
    strokeLinejoin: 'round' as const,
    paintOrder: 'stroke' as const,
  };
  return (
    <g>
      <text {...common} x={x + 6} y={y + 8} fill="#000000" stroke="#000000" opacity={0.333}>
        {children}
      </text>
      <text {...common} x={x} y={y} fill="#FFD600" stroke="#111111">
        {children}
      </text>
    </g>
  );
};

const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      {children}
    </svg>
  </AbsoluteFill>
);

/** S03: "958 TRANG", y 16–26% of the frame. */
export const PageCountTitle: React.FC<{ t: number }> = ({ t }) => {
  const cx = WIDTH / 2;
  const cy = HEIGHT * 0.21;
  return (
    <Overlay>
      <g transform={`translate(${cx}, ${cy}) scale(${slamScale(t)}) translate(${-cx}, ${-cy})`}>
        <ImpactText x={cx} y={cy + 68} width={900} size={192}>
          958 <tspan fontSize={148}>TRANG</tspan>
        </ImpactText>
      </g>
    </Overlay>
  );
};

/** S48: two lines on the SCREEN-LEFT upper half (x 6–66%, y 10–27%), clear of the sign. */
export const FinalTitle: React.FC<{ t: number }> = ({ t }) => {
  const left = WIDTH * 0.06 + 10;
  const width = WIDTH * 0.6 - 26;
  const cx = WIDTH * 0.36;
  const cy = HEIGHT * 0.185;
  return (
    <Overlay>
      <g transform={`translate(${cx}, ${cy}) scale(${slamScale(t)}) translate(${-cx}, ${-cy})`}>
        <ImpactText x={left} y={HEIGHT * 0.174} width={width} anchor="start" size={144}>
          MUỐN LÀM GÌ
        </ImpactText>
        <ImpactText x={left} y={HEIGHT * 0.26} width={width} anchor="start" size={144}>
          CHẲNG ĐƯỢC.
        </ImpactText>
      </g>
    </Overlay>
  );
};
