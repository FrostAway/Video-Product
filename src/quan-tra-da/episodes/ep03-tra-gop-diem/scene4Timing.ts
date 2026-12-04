import React from 'react';
import { FPS } from '../../series.config';
import type { ResolvedShot, ShotCameraOptions, ShotFraming } from '../../shared/shots';
import { alignedPhrase } from './alignment';
import { ForegroundIgnition } from './props/ForegroundIgnition';
import { SCENE4_SMOKE_FRAMES } from './Scene4Motion';

export const SCENE4_CUE = {
  installments: alignedPhrase('ep03_b21', 'trả góp'),
  wearyLine: alignedPhrase('ep03_b22', 'Lại trả góp'),
  call: alignedPhrase('ep03_b23', 'BÁC TÀI ƠI'),
  rideLine: alignedPhrase('ep03_b24', 'Trả góp'),
};
export const WITHDRAW_SEC = 0.55;

export const SCENE4_FRAMING: Readonly<Partial<Record<string, ShotFraming>>> = {
  S37: { preset: 'WS' },
  S38: {
    preset: 'INSERT',
    render: ({ shotTimeSec, timeSec }) => React.createElement(ForegroundIgnition, { shotTimeSec, timeSec }),
  },
  S39: { preset: 'MCU', target: 'chu_bay' },
  S40: { preset: 'MCU', target: 'chu_bay' },
  S41: { preset: 'MS', target: 'hung' },
  S42: { preset: 'MS', target: 'bac_tai' },
  S43: { preset: 'WS' },
  S44: { preset: 'MCU', target: 'hung' },
  S45: { preset: 'WS' },
};

const COUNTER_CAMERA = { zoom: 2.82, x: 10, y: 5 };
export const SCENE4_CAMERA: Readonly<Partial<Record<string, ShotCameraOptions>>> = {
  S39: COUNTER_CAMERA,
  S40: COUNTER_CAMERA,
  S41: { zoom: 2.22, x: 75, y: 15 },
  S44: { zoom: 3.14, x: 99, y: 5 },
};

export function getScene4Timing(shots: readonly ResolvedShot[]) {
  const [plea, ignition, sigh, silence, call, peek, ride, reveal, endCard] = shots.slice(36, 45);
  const rev = peek.startFrame + Math.round(WITHDRAW_SEC * FPS);
  return {
    plea, ignition, sigh, silence, call, peek, ride, reveal, endCard,
    rev, revEnd: ride.startFrame + 5,
    freeze: reveal.startFrame + SCENE4_SMOKE_FRAMES.freezeLead,
  };
}

export type Scene4Timing = ReturnType<typeof getScene4Timing>;
