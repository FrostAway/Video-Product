import type { ShotCameraOptions, ShotFraming } from '../../shared/shots';
import { alignedPhrase } from './alignment';

export const SCENE1_CUE = {
  phao: alignedPhrase('ep03_b01', 'PHÁO'),
  fourMatches: alignedPhrase('ep03_b02', 'bốn trận liền'),
  determined: alignedPhrase('ep03_b04', 'Cuối tuần'),
  rideOffer: alignedPhrase('ep03_b05', 'Bác chở đi'),
  taunt: alignedPhrase('ep03_b07', 'Biết thằng Tốt Gà'),
};

export const SCENE1_FRAMING: Readonly<Partial<Record<string, ShotFraming>>> = {
  S01: { preset: 'MCU', target: 'hung' },
  S02: { preset: 'MCU', target: 'hung' },
  S03: { preset: 'WS' },
  S04: { preset: 'MS', target: 'hung' },
  S05: { preset: 'TWO_SHOT', targets: ['hung', 'tuan'] },
  S06: { preset: 'MCU', target: 'tuan' },
  S07: { preset: 'MS', target: 'luc' },
  S08: { preset: 'MCU', target: 'hung' },
  S09: { preset: 'MS', target: 'bac_tai' },
  S10: { preset: 'MCU', target: 'hung' },
  S11: { preset: 'MS', target: 'bac_tai' },
  S12: { preset: 'MCU', target: 'tuan' },
  S13: { preset: 'MCU', target: 'tuan' },
  S14: { preset: 'MS', target: 'luc' },
  S15: { preset: 'MCU', target: 'hung' },
  S16: { preset: 'MS', target: 'luc' },
  S17: { preset: 'MCU', target: 'hung' },
  S18: { preset: 'WS' },
};

const HUNG_MEDIUM = { zoom: 2.12, x: 42, y: 28 };
const HUNG_MEDIUM_CLOSE = { zoom: 2.83, x: 68, y: 36 };
const TUAN_MEDIUM_CLOSE = { zoom: 2.92, x: -8, y: 28 };
const LUC_MEDIUM = { zoom: 2.06, y: 33 };

export const SCENE1_CAMERA: Readonly<Partial<Record<string, ShotCameraOptions>>> = {
  S02: { zoom: 2.85, x: 74, y: 25 },
  S04: HUNG_MEDIUM,
  S06: TUAN_MEDIUM_CLOSE,
  S07: LUC_MEDIUM,
  S08: HUNG_MEDIUM_CLOSE,
  S10: HUNG_MEDIUM_CLOSE,
  S12: TUAN_MEDIUM_CLOSE,
  S13: { ...TUAN_MEDIUM_CLOSE, zoom: 3.05 },
  S14: LUC_MEDIUM,
  S15: HUNG_MEDIUM_CLOSE,
  S16: LUC_MEDIUM,
  S17: HUNG_MEDIUM_CLOSE,
};
