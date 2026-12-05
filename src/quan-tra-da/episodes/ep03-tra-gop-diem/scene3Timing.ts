import React from 'react';
import { FPS } from '../../series.config';
import type { ResolvedShot, ShotCameraOptions, ShotFraming, ShotRenderContext } from '../../shared/shots';
import { alignedPhrase } from './alignment';
import { EP03_BEATS } from './dialogue';
import { Scene3NotebookInsert } from './props/Scene3Notebook';

export const SCENE3_CUE = {
  television: alignedPhrase('ep03_b12', 'phút tám mươi tám'),
  stands: alignedPhrase('ep03_b12', 'lên khán đài'),
  shade: alignedPhrase('ep03_b13', 'trên cao'),
  raiseStamp: alignedPhrase('ep03_b14', 'góp từ từ'),
  shout: alignedPhrase('ep03_b15', 'PHÚT'),
  closeBook: alignedPhrase('ep03_b17', 'Thế'),
  progress: alignedPhrase('ep03_b19', 'đang tiến bộ'),
  shirtOn: alignedPhrase('ep03_b20', 'ừ đúng', 0),
  shirtOff: alignedPhrase('ep03_b20', 'ừ đúng', 1),
  shirtStart: alignedPhrase('ep03_b20', 'Đang tiến bộ'),
  shirtHalf: alignedPhrase('ep03_b20', 'tiến bộ'),
};

export const S33_REACTION = { distortStart: 6, dotEyes: 10, holdStart: 15 } as const;

function notebookCues(start: number, end: number) {
  const stampHits = [0.27, 0.52, 0.75].map((p) => start + Math.round((end - start) * p));
  const shout = Math.round(SCENE3_CUE.shout * FPS);
  return { stampHits, shout, badHit: shout + 7, skidEnd: shout + 15 };
}

const insertStart = Math.round(EP03_BEATS.find(({ id }) => id === 'ep03_b14')!.endSec! * FPS);
const insertCut = Math.round(EP03_BEATS.find(({ id }) => id === 'ep03_b15')!.startSec! * FPS);
export const NOTEBOOK_INSERT_TIMING = {
  ...notebookCues(insertStart, insertCut),
  stamps: { startFrame: insertStart },
  smear: { startFrame: insertCut },
};
const notebookInsert = ({ frame }: ShotRenderContext) =>
  React.createElement(Scene3NotebookInsert, { frame, timing: NOTEBOOK_INSERT_TIMING });

export const SCENE3_FRAMING: Readonly<Partial<Record<string, ShotFraming>>> = {
  S25: { preset: 'MCU', target: 'tuan' },
  S26: { preset: 'MCU', target: 'hung' },
  S27: { preset: 'MS', target: 'hung' },
  S28: { preset: 'INSERT', render: notebookInsert },
  S29: { preset: 'INSERT', render: notebookInsert },
  S30: { preset: 'CU', target: 'hung' },
  S31: { preset: 'MCU', target: 'tuan' },
  S32: { preset: 'MCU', target: 'hung' },
  S33: { preset: 'MS', target: 'tuan' },
  S34: { preset: 'MS', target: 'tuan' },
  S35: { preset: 'MCU', target: 'tuan' },
  S36: { preset: 'MS', target: 'luc' },
};

export const SCENE3_CAMERA: Readonly<Partial<Record<string, ShotCameraOptions>>> = {
  S25: { zoom: 2.78, x: -104, y: 40 },
  S26: { zoom: 2.73, x: 12, y: 65 },
  S27: { zoom: 2.5, x: 154, y: 76 },
  S30: { zoom: 3.68, x: -28, y: 48 },
  S31: { zoom: 2.9, x: -34, y: 48 },
  S32: { zoom: 2.55, x: 124, y: 64 },
  S35: { zoom: 2.78, x: -43, y: 52 },
  S36: { zoom: 2.48, x: -18, y: 98 },
};

export function getScene3Timing(shots: readonly ResolvedShot[]) {
  const [mock, recover, retrieve, stamps, smear, silence, boast, counter, shock, inner, progress, luc] = shots.slice(24, 36);
  return {
    mock, recover, retrieve, stamps, smear, silence, boast, counter, shock, inner, progress, luc,
    pickup: retrieve.startFrame + 19,
    place: retrieve.startFrame + 65,
    ...notebookCues(stamps.startFrame, stamps.endFrame),
    closeHit: Math.round(SCENE3_CUE.closeBook * FPS),
    paperSlips: luc.startFrame - 9,
    paperRelease: luc.startFrame - 6,
    paperRest: luc.startFrame + 15,
    clothes: [SCENE3_CUE.shirtOn, SCENE3_CUE.shirtOff, SCENE3_CUE.shirtStart].map((t) => Math.round(t * FPS)),
    half: Math.round(SCENE3_CUE.shirtHalf * FPS),
    handoffEnd: shots[36].endFrame,
  };
}

export type Scene3Timing = ReturnType<typeof getScene3Timing>;
