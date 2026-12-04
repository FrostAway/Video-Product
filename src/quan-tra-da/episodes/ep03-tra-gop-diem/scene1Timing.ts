import type { ShotCameraOptions, ShotFraming } from '../../shared/shots';
import { alignedPhrase } from './alignment';

export const SCENE1_CUE = {
  phao: alignedPhrase('ep03_b01', 'PHÁO'),
  fourMatches: alignedPhrase('ep03_b02', 'bốn trận liền'),
  moiTai: alignedPhrase('ep03_b04', 'MỜI TÀI'),
  callBacTai: alignedPhrase('ep03_b04', 'Mời bác Tài'),
  twoChoices: alignedPhrase('ep03_b05', 'Trà đá hay cuốc xe'),
};

export const SCENE1_FRAMING: Readonly<Partial<Record<string, ShotFraming>>> = {
  S01: { preset: 'CU', target: 'hung' },
  S02: { preset: 'MCU', target: 'hung' },
  S03: { preset: 'WS' },
  S04: { preset: 'MS', target: 'hung' },
  S05: { preset: 'TWO_SHOT', targets: ['hung', 'tuan'] },
  S06: { preset: 'MCU', target: 'tuan' },
  S07: { preset: 'MS', target: 'luc' },
  S08: { preset: 'MCU', target: 'hung' },
  S09: { preset: 'MS', target: 'bac_tai' },
  S10: { preset: 'MCU', target: 'hung' },
  S11: { preset: 'MCU', target: 'tuan' },
  S12: { preset: 'CU', target: 'hung' },
  S13: { preset: 'CU', target: 'hung' },
  S14: { preset: 'MS', target: 'luc' },
  S15: { preset: 'MCU', target: 'hung' },
  S16: { preset: 'MS', target: 'luc' },
  S17: { preset: 'MCU', target: 'hung' },
  S18: { preset: 'WS' },
};

const CAY_CLOSE = { zoom: 3.8, x: 145, y: 18 };
const HUNG_MEDIUM = { zoom: 2.12, x: 42, y: 28 };
const HUNG_MEDIUM_CLOSE = { zoom: 2.83, x: 68, y: 36 };
const TUAN_MEDIUM_CLOSE = { zoom: 2.92, x: -8, y: 28 };
const LUC_MEDIUM = { zoom: 2.06, y: 33 };

export const SCENE1_CAMERA: Readonly<Partial<Record<string, ShotCameraOptions>>> = {
  S01: CAY_CLOSE,
  S02: { zoom: 2.85, x: 74, y: 25 },
  S04: HUNG_MEDIUM,
  S06: TUAN_MEDIUM_CLOSE,
  S07: LUC_MEDIUM,
  S08: HUNG_MEDIUM_CLOSE,
  S10: HUNG_MEDIUM_CLOSE,
  S11: TUAN_MEDIUM_CLOSE,
  S13: CAY_CLOSE,
  S14: LUC_MEDIUM,
  S15: HUNG_MEDIUM_CLOSE,
  S16: LUC_MEDIUM,
  S17: HUNG_MEDIUM_CLOSE,
};

export const S12_SNAP_CAMERA = { MS: HUNG_MEDIUM, MCU: HUNG_MEDIUM_CLOSE, CU: CAY_CLOSE };
