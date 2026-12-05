import React from 'react';
import { Scoreboard } from '../../../shared/Scoreboard';

export const EP02_TV_SCOREBOARD_ID = 'ep02_tv_scoreboard';

export const Ep02TvScoreboard: React.FC = () => (
  <Scoreboard id={EP02_TV_SCOREBOARD_ID} score="NEWCASTLE 2–1" opponent="MAN UTD" />
);
