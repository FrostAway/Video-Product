import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { ExcavationScene } from './Excavation';
import { OdegaardIllustration } from './FootballGraphics';

export const HistoricalHandballInsert: React.FC<{ shotFrame: number }> = ({ shotFrame }) => {
  const zoom = 1 + 0.035 * Math.min(1, shotFrame / 22);
  return (
    <g data-insert="historical-handball">
      <rect width={WIDTH} height={HEIGHT} fill="#254436" />
      <g transform={`translate(${WIDTH / 2} ${HEIGHT * 0.46}) scale(${WIDTH * 0.92 / 420 * zoom}) translate(-210 -128)`}>
        <OdegaardIllustration />
      </g>
    </g>
  );
};

export const ArchaeologyInsert: React.FC<{ shotFrame: number }> = ({ shotFrame }) => (
  <g data-insert="archaeology">
    <rect width={WIDTH} height={HEIGHT} fill="#A9784F" />
    <rect width={WIDTH} height={HEIGHT * 0.31} fill="#D9B88C" />
    <g transform={`translate(${-WIDTH * 0.27} ${HEIGHT * 0.12}) scale(${WIDTH / 620})`}>
      <ExcavationScene shotFrame={shotFrame} />
    </g>
  </g>
);
