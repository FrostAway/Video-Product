import React from 'react';
import { staticFile } from 'remotion';
import { HEIGHT, WIDTH } from '../../series.config';
import { ExcavationScene } from './Excavation';

export const HistoricalHandballInsert: React.FC<{ shotFrame: number }> = ({ shotFrame }) => {
  const zoom = 1 + 0.035 * Math.min(1, shotFrame / 22);
  const imageWidth = WIDTH * 0.92 * zoom;
  const imageHeight = imageWidth * 625 / 768;
  return (
    <g data-insert="historical-handball">
      <rect width={WIDTH} height={HEIGHT} fill="#254436" />
      <image href={staticFile('quan-tra-da/images/o8.png')}
        x={(WIDTH - imageWidth) / 2} y={HEIGHT * 0.46 - imageHeight / 2}
        width={imageWidth} height={imageHeight} />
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
