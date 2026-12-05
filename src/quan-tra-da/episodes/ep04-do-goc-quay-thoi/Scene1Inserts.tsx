import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { EpisodePhone, TouchlineGraphic, type EpisodePhoneState } from './FootballGraphics';

export const EpisodePhoneInsert: React.FC<{ state?: EpisodePhoneState }> = ({ state = 'touchline_replay' }) => (
  <g data-insert={state === 'touchline_replay' ? 'scene1-phone' : state}>
    <rect width={WIDTH} height={HEIGHT} fill="#705448" />
    <path d={`M0 ${HEIGHT * 0.19}H${WIDTH} M0 ${HEIGHT * 0.79}H${WIDTH}`} stroke="#8D6956" strokeWidth={4} opacity={0.55} />
    <g transform={`translate(${WIDTH / 2} ${HEIGHT * 0.49}) scale(28)`}>
      <EpisodePhone state={state} anchor="center" />
    </g>
  </g>
);

export const Scene1PhoneInsert = EpisodePhoneInsert;

export const Scene1PerspectiveInsert: React.FC<{ view: 'low' | 'elevated' | 'overhead' }> = ({ view }) => {
  const width = WIDTH * 0.94;
  const scale = width / 420;
  const caption = { low: 'GÓC THẤP', elevated: 'GÓC CAO', overhead: 'TỪ TRÊN XUỐNG' }[view];
  return (
    <g data-insert="scene1-perspective">
      <rect width={WIDTH} height={HEIGHT} fill="#203D30" />
      <g transform={`translate(${(WIDTH - width) / 2} ${HEIGHT * 0.33}) scale(${scale})`}>
        <TouchlineGraphic view={view} guides />
      </g>
      <text x={WIDTH / 2} y={HEIGHT * 0.275} textAnchor="middle" fill="#FFF9E8"
        fontFamily={VIETNAMESE_FONT_FAMILY} fontSize={48} fontWeight={800}>{caption}</text>
    </g>
  );
};
