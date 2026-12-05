import type { ResolvedShot, ShotCameraOptions, ShotFraming } from '../../shared/shots';
import { alignedPhrase } from './alignment';

export const SCENE2_CUE = {
  fourPoints: alignedPhrase('ep03_b10', 'Bốn điểm'),
  money: alignedPhrase('ep03_b10', 'Tiền không phải vấn đề'),
  lumpSum: alignedPhrase('ep03_b10', 'trả một cục'),
  sparkle: alignedPhrase('ep03_b10', 'cục'),
  greet: alignedPhrase('ep03_b11', 'Ông Khải này'),
  repeatLumpSum: alignedPhrase('ep03_b11', 'Trả một cục'),
  books: alignedPhrase('ep03_b11', 'sổ sách kiểm tra xong chưa'),
};

export const LUC_POOF_LEAD_FRAMES = 2;
export const S23_RUN_OFFSET_FRAMES = 8;

export const SCENE2_FRAMING: Readonly<Partial<Record<string, ShotFraming>>> = {
  S19: { preset: 'WS' },
  S20: { preset: 'MS', target: 'luc' },
  S21: { preset: 'MS', target: 'khai' },
  S22: { preset: 'MCU', target: 'hung' },
  S23: { preset: 'MS', target: 'khai' },
  S24: { preset: 'MS', target: 'luc' },
};

export const SCENE2_CAMERA: Readonly<Partial<Record<string, ShotCameraOptions>>> = {
  S20: { zoom: 2.43, x: -42, y: 93 },
  S21: { zoom: 2.73, x: -36, y: 43 },
  S22: { zoom: 2.83, x: 68, y: 36 },
  S23: { zoom: 1.92, x: -280, y: -45 },
  S24: { zoom: 2.27, x: 13, y: 42 },
};

export function getScene2Timing(shots: readonly ResolvedShot[]) {
  const [entrance, poof, boast, counter, startle, paper] = shots.slice(18, 24);
  return {
    entrance,
    poof,
    boast,
    counter,
    startle,
    paper,
    hitGlass: startle.startFrame + Math.round(startle.durationFrames * 0.33),
    release: startle.startFrame + Math.round(startle.durationFrames * 0.33),
    turnAway: startle.startFrame + Math.round(startle.durationFrames * 0.4),
    run: startle.startFrame + S23_RUN_OFFSET_FRAMES,
    open: startle.startFrame + Math.round(startle.durationFrames * 0.53),
    eject: startle.startFrame + Math.round(startle.durationFrames * 0.6),
    hitFace: paper.startFrame + Math.round(paper.durationFrames * 0.36),
  };
}

export type Scene2Timing = ReturnType<typeof getScene2Timing>;
