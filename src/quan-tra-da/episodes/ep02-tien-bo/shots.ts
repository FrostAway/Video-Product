import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import {
  clamp01,
  createAtKeyword,
  easeInOutCubic,
  type Anchor,
  type Shot,
} from '../../shared/shots';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { EP02_END_CARD_DURATION_SEC, EPISODE } from './dialogue';
import { EP02_SCENE1_2_SHOTS, type Ep02SceneShot } from './scene1_2';
import { EP02_SCENE3_SHOTS } from './scene3';
import { EP02_SCENE4_5_SHOTS } from './scene4_5';

const kw = createAtKeyword(EPISODE.beats);
const beatStart = (id: string) =>
  EPISODE.beats.find((b) => b.id === id)?.startSec ?? 0;
const B10_CU_DA_NAY_OFF = Number(
  (kw('ep02_b10', 'Cứ đà này') - beatStart('ep02_b10')).toFixed(3)
);
const B17_MAY_NO_OFF = Number(
  (kw('ep02_b17', 'mày nợ') - beatStart('ep02_b17')).toFixed(3)
);
const B17_TIEN_BO_OFF = Number(
  (kw('ep02_b17', 'Tiến bộ đấy') - beatStart('ep02_b17')).toFixed(3)
);

export interface Ep02ShotMeta {
  id: string;
  beatAnchor: string;
  targetFraming: string;
  note: string;
  start: Anchor;
  end: Anchor;
  freezeAll?: boolean;
  overlays?: Shot['overlays'];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/**
 * Episode 2 ("Tiến bộ") — 27-shot placeholder list (`S01`–`S27`).
 * Every shot currently renders the master wide shot (`WS`) of the staged scene
 * (except `S26` freeze + Vietnamese title card and `S27` 1.5s black end card).
 * Prompts C/D will replace placeholder framing and add full actions.
 */
export const EP02_SHOT_META: readonly Ep02ShotMeta[] = [
  {
    id: 'S01',
    beatAnchor: 'ep02_b01',
    targetFraming: 'WS',
    note: 'Tuấn announces MU progress enthusiastically',
    start: { beat: 'ep02_b01', at: 'start' },
    end: { beat: 'ep02_b01', at: 'pauseEnd' },
  },
  {
    id: 'S02',
    beatAnchor: 'ep02_b02',
    targetFraming: 'MCU hung',
    note: 'Hùng flat bored: "Thắng à?"',
    start: { beat: 'ep02_b02', at: 'start' },
    end: { beat: 'ep02_b02', at: 'pauseEnd' },
  },
  {
    id: 'S03',
    beatAnchor: 'ep02_b03',
    targetFraming: 'MCU tuan',
    note: 'Tuấn deflated: "…Thua hai một."',
    start: { beat: 'ep02_b03', at: 'start' },
    end: { beat: 'ep02_b03', at: 'end' },
  },
  {
    id: 'S04',
    beatAnchor: 'pause(ep02_b03)',
    targetFraming: 'WS',
    note: '1.2s awkward silence beat after "Thua hai một."',
    start: { beat: 'ep02_b03', at: 'end' },
    end: { beat: 'ep02_b03', at: 'pauseEnd' },
  },
  {
    id: 'S05',
    beatAnchor: 'ep02_b04',
    targetFraming: 'MS tuan+board',
    note: 'Tuấn lectures at cardboard board',
    start: { beat: 'ep02_b04', at: 'start' },
    end: { beat: 'ep02_b04', at: 'pauseEnd' },
  },
  {
    id: 'S06',
    beatAnchor: 'ep02_b05',
    targetFraming: 'MCU hung',
    note: 'Hùng interrupts mocking',
    start: { beat: 'ep02_b05', at: 'start' },
    end: { beat: 'ep02_b05', at: 'pauseEnd' },
  },
  {
    id: 'S07',
    beatAnchor: 'ep02_b06',
    targetFraming: 'MS tuan+board',
    note: 'Tuấn hyped math: "tăng vô cực phần trăm!"',
    start: { beat: 'ep02_b06', at: 'start' },
    end: { beat: 'ep02_b06', at: 'pauseEnd' },
  },
  {
    id: 'S08',
    beatAnchor: 'ep02_b07',
    targetFraming: 'MCU minh',
    note: 'Minh proud chanting: "Cái bốn không đầu tiên..."',
    start: { beat: 'ep02_b07', at: 'start' },
    end: { beat: 'ep02_b07', at: 'pauseEnd' },
  },
  {
    id: 'S09',
    beatAnchor: 'ep02_b08',
    targetFraming: 'MS tuan+board',
    note: 'Tuấn proud: 60% possession',
    start: { beat: 'ep02_b08', at: 'start' },
    end: { beat: 'ep02_b08', at: 'pauseEnd' },
  },
  {
    id: 'S10',
    beatAnchor: 'ep02_b09',
    targetFraming: 'MCU hung',
    note: 'Hùng smug: "Bóng thì giữ, điểm thì không."',
    start: { beat: 'ep02_b09', at: 'start' },
    end: { beat: 'ep02_b09', at: 'pauseEnd' },
  },
  {
    id: 'S11',
    beatAnchor: 'ep02_b10 (start -> "âm một")',
    targetFraming: 'INSERT board',
    note: 'Board close-up: goal difference -4, -4, -1',
    start: { beat: 'ep02_b10', at: 'start' },
    end: { beat: 'ep02_b10', at: 'start', offsetSec: B10_CU_DA_NAY_OFF },
  },
  {
    id: 'S12',
    beatAnchor: 'ep02_b10 ("Cứ đà này" -> end)',
    targetFraming: 'MCU tuan',
    note: 'Tuấn visionary: Coventry 2-0, champions in Jan',
    start: { beat: 'ep02_b10', at: 'start', offsetSec: B10_CU_DA_NAY_OFF },
    end: { beat: 'ep02_b10', at: 'pauseEnd' },
  },
  {
    id: 'S13',
    beatAnchor: 'ep02_b11',
    targetFraming: 'MS khai',
    note: 'Khải approving from accounting perspective',
    start: { beat: 'ep02_b11', at: 'start' },
    end: { beat: 'ep02_b11', at: 'pauseEnd' },
  },
  {
    id: 'S14',
    beatAnchor: 'ep02_b12',
    targetFraming: 'MS ong_sau',
    note: 'Ông Sáu grumpy: Vinh stadium days',
    start: { beat: 'ep02_b12', at: 'start' },
    end: { beat: 'ep02_b12', at: 'pauseEnd' },
  },
  {
    id: 'S15',
    beatAnchor: 'ep02_b13',
    targetFraming: 'MCU tuan',
    note: 'Tuấn accusing Lực',
    start: { beat: 'ep02_b13', at: 'start' },
    end: { beat: 'ep02_b13', at: 'pauseEnd' },
  },
  {
    id: 'S16',
    beatAnchor: 'ep02_b14',
    targetFraming: 'MS luc',
    note: 'Lực sleepy honest: "Đến phút ba mươi."',
    start: { beat: 'ep02_b14', at: 'start' },
    end: { beat: 'ep02_b14', at: 'pauseEnd' },
  },
  {
    id: 'S17',
    beatAnchor: 'ep02_b15',
    targetFraming: 'CU tuan',
    note: 'Tuấn suspicious: "Thế sau phút ba mươi?"',
    start: { beat: 'ep02_b15', at: 'start' },
    end: { beat: 'ep02_b15', at: 'pauseEnd' },
  },
  {
    id: 'S18',
    beatAnchor: 'ep02_b16',
    targetFraming: 'MS luc',
    note: 'Lực innocent proud: "Newcastle."',
    start: { beat: 'ep02_b16', at: 'start' },
    end: { beat: 'ep02_b16', at: 'end' },
  },
  {
    id: 'S19',
    beatAnchor: 'pause(ep02_b16)',
    targetFraming: 'WS',
    note: '0.8s reaction beat after "Newcastle."',
    start: { beat: 'ep02_b16', at: 'end' },
    end: { beat: 'ep02_b16', at: 'pauseEnd' },
  },
  {
    id: 'S20',
    beatAnchor: 'ep02_b17 (start -> "lần trước nữa")',
    targetFraming: 'MCU chu_bay',
    note: 'Chú Bảy opens Sổ Nợ',
    start: { beat: 'ep02_b17', at: 'start' },
    end: { beat: 'ep02_b17', at: 'start', offsetSec: B17_MAY_NO_OFF },
  },
  {
    id: 'S21',
    beatAnchor: 'ep02_b17 ("mày nợ bốn mươi nghìn" -> "hai mươi mốt nghìn")',
    targetFraming: 'INSERT notebook page',
    note: 'Close-up of Sổ Nợ entries (40k, 40k, 21k)',
    start: { beat: 'ep02_b17', at: 'start', offsetSec: B17_MAY_NO_OFF },
    end: { beat: 'ep02_b17', at: 'start', offsetSec: B17_TIEN_BO_OFF },
  },
  {
    id: 'S22',
    beatAnchor: 'ep02_b17 ("Tiến bộ đấy" -> end)',
    targetFraming: 'MCU chu_bay',
    note: 'Chú Bảy deadpan: "Tiến bộ đấy. Nhưng vẫn là nợ."',
    start: { beat: 'ep02_b17', at: 'start', offsetSec: B17_TIEN_BO_OFF },
    end: { beat: 'ep02_b17', at: 'end' },
  },
  {
    id: 'S23',
    beatAnchor: 'pause(ep02_b17)',
    targetFraming: 'CU tuan',
    note: '0.8s stunned reaction on Tuấn',
    start: { beat: 'ep02_b17', at: 'end' },
    end: { beat: 'ep02_b17', at: 'pauseEnd' },
  },
  {
    id: 'S24',
    beatAnchor: 'ep02_b18',
    targetFraming: 'MS tuan',
    note: 'Tuấn defiant: "Chú cứ đợi thứ Bảy..."',
    start: { beat: 'ep02_b18', at: 'start' },
    end: { beat: 'ep02_b18', at: 'pauseEnd' },
  },
  {
    id: 'S25',
    beatAnchor: 'ep02_b19',
    targetFraming: 'MCU chu_bay',
    note: 'Chú Bảy deadpan: "Trả tiền trà rồi hẵng cãi."',
    start: { beat: 'ep02_b19', at: 'start' },
    end: { beat: 'ep02_b19', at: 'end' },
  },
  {
    id: 'S26',
    beatAnchor: 'pause(ep02_b19)',
    targetFraming: 'WS freeze + title card',
    note: 'Freeze frame + Vietnamese title card: "10 TRẬN CHƯA THẮNG. HẸN THỨ BẢY."',
    start: { beat: 'ep02_b19', at: 'end' },
    end: { beat: 'ep02_b19', at: 'pauseEnd' },
    freezeAll: true,
    overlays: [
      (ctx) => {
        const u = clamp01(ctx.shotTimeSec / 0.2);
        const scale =
          u < 0.72
            ? lerp(0.8, 1.05, easeInOutCubic(u / 0.72))
            : lerp(1.05, 1.0, easeInOutCubic((u - 0.72) / 0.28));
        return React.createElement(
          'g',
          {
            key: 'ep02-s26-title-card',
            transform: `translate(490, 440) scale(${scale}) rotate(-4)`,
          },
          React.createElement('rect', {
            x: -360,
            y: -66,
            width: 720,
            height: 132,
            rx: 14,
            fill: '#C0392B',
            stroke: '#1E1A18',
            strokeWidth: 7,
          }),
          React.createElement(
            'text',
            {
              x: 0,
              y: -8,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 36,
              fontWeight: 900,
              fill: '#FFFFFF',
              stroke: '#1E1A18',
              strokeWidth: 8,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            '10 TRẬN CHƯA THẮNG.'
          ),
          React.createElement(
            'text',
            {
              x: 0,
              y: 38,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 30,
              fontWeight: 900,
              fill: '#FFFFFF',
              stroke: '#1E1A18',
              strokeWidth: 7,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            'HẸN THỨ BẢY.'
          )
        );
      },
    ],
  },
  {
    id: 'S27',
    beatAnchor: 'end card (1.5 s)',
    targetFraming: 'full black',
    note: 'Black screen + "Phim hư cấu, mang tính giải trí."',
    start: { beat: 'ep02_b19', at: 'pauseEnd' },
    end: {
      beat: 'ep02_b19',
      at: 'pauseEnd',
      offsetSec: EP02_END_CARD_DURATION_SEC,
    },
    overlays: [
      (ctx) => {
        const textOpacity = 0.6 * clamp01(ctx.shotTimeSec / 0.2);
        return React.createElement(
          'g',
          { key: 'ep02-s27-end-card' },
          React.createElement('rect', {
            x: 0,
            y: 0,
            width: WIDTH,
            height: HEIGHT,
            fill: '#000000',
          }),
          React.createElement(
            'text',
            {
              x: WIDTH * 0.5,
              y: 1460,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 32,
              fontWeight: 500,
              fill: '#FFFFFF',
              opacity: textOpacity,
            },
            'Phim hư cấu, mang tính giải trí.'
          )
        );
      },
    ],
  },
];

/** Resolved Remotion `Shot[]`: S01–S10 (Scene 1–2), S11–S14 (Scene 3), S15–S27 (Scene 4–5 & Ending). */
export const EP02_SHOTS: readonly Ep02SceneShot[] = [
  ...EP02_SCENE1_2_SHOTS,
  ...EP02_SCENE3_SHOTS,
  ...EP02_SCENE4_5_SHOTS,
];
