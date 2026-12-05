import React from 'react';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import type { Anchor, Shot } from '../../shared/shots';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import {
  EP03_BEATS,
  EP03_END_CARD_DURATION_SEC,
  EP03_OPENING_DURATION_SEC,
  S19_ENTRANCE_FRAMES,
} from './dialogue';
import { SCENE1_CUE, SCENE1_FRAMING } from './scene1Timing';
import { LUC_POOF_LEAD_FRAMES, S23_RUN_OFFSET_FRAMES, SCENE2_CUE, SCENE2_FRAMING } from './scene2Timing';
import { NOTEBOOK_INSERT_TIMING, SCENE3_CUE, SCENE3_FRAMING } from './scene3Timing';
import { SCENE4_FRAMING } from './scene4Timing';
import { SCENE4_SMOKE_FRAMES } from './Scene4Motion';

const S19_OFFSET_SEC = 10 / FPS;
const S20_OFFSET_SEC = S19_OFFSET_SEC + S19_ENTRANCE_FRAMES / FPS;
const B10_START_SEC = EP03_BEATS.find(({ id }) => id === 'ep03_b10')!.startSec!;
function atWord(beat: string, time: number): Anchor {
  const start = EP03_BEATS.find(({ id }) => id === beat)!.startSec!;
  return { beat, at: 'start', offsetSec: time - start };
}

export interface Ep03ShotMeta {
  id: string;
  beatAnchor: string;
  framing: 'WS' | 'MS' | 'MCU' | 'CU' | 'TWO_SHOT' | 'INSERT';
  note: string;
  start: Anchor;
  end: Anchor;
  freezeAll?: boolean;
  cues?: Shot['cues'];
  overlays?: Shot['overlays'];
}

/**
 * Locked episode shot boundaries and storyboard notes. Scene 1 supplies its live framing below.
 */
export const EP03_SHOT_META: readonly Ep03ShotMeta[] = [
  // OPENING (0 .. 6.533s)
  {
    id: 'S01',
    beatAnchor: 'flash-forward with exhaust SFX',
    framing: 'MCU',
    note: 'Exhaust rushes over soot-covered Hùng, then clears to reveal displaced glasses and frazzled hair',
    freezeAll: true,
    start: { beat: 'ep03_b01', at: 'start', offsetSec: -EP03_OPENING_DURATION_SEC },
    end: { beat: 'ep03_b01', at: 'start', offsetSec: -5.033 },
    cues: [{ id: 'swoosh', at: { beat: 'ep03_b01', at: 'start', offsetSec: -EP03_OPENING_DURATION_SEC + 2 / FPS }, gainOffsetDb: 9 }],
  },
  {
    id: 'S02',
    beatAnchor: 'reuse ep01 audio (ep01_b08)',
    framing: 'MCU',
    note: 'MCU hung flashback ("Ờ. Tụi tao mua tài đấy. Thì sao nào?"); mafia_sting starts here',
    start: { beat: 'ep03_b01', at: 'start', offsetSec: -5.033 },
    end: { beat: 'ep03_b01', at: 'start', offsetSec: -2.3 },
    cues: [{ id: 'mafia_sting', at: { beat: 'ep03_b01', at: 'start', offsetSec: -5.033 } }],
  },
  {
    id: 'S03',
    beatAnchor: '~1.5 s no dialogue',
    framing: 'WS',
    note: 'Set foreground bike front (= bac_tai bike) parked, no bac_tai; on-screen text "4 TRẬN SAU…" (white, thick black outline, upper half); SFX record_scratch at shot start',
    start: { beat: 'ep03_b01', at: 'start', offsetSec: -2.3 },
    end: { beat: 'ep03_b01', at: 'start', offsetSec: -0.8 },
    overlays: [
      () =>
        React.createElement(
          'text',
          {
            key: 'ep03-s03-card',
            x: WIDTH * 0.5,
            y: 420,
            textAnchor: 'middle',
            fontFamily: VIETNAMESE_FONT_FAMILY,
            fontSize: 68,
            fontWeight: 900,
            fill: '#FFFFFF',
            stroke: '#1E1A18',
            strokeWidth: 14,
            paintOrder: 'stroke',
            strokeLinejoin: 'round',
            letterSpacing: '0.03em',
          },
          '4 TRẬN SAU…'
        ),
    ],
  },

  // SCENE 1
  {
    id: 'S04',
    beatAnchor: '~0.8 s',
    framing: 'MS',
    note: 'MS hung before Tuấn shouts',
    start: { beat: 'ep03_b01', at: 'start', offsetSec: -0.8 },
    end: { beat: 'ep03_b01', at: 'start' },
  },
  {
    id: 'S05',
    beatAnchor: 'ep03_b01',
    framing: 'TWO_SHOT',
    note: 'TWO_SHOT hung+tuan: "HÙNG PHÁO!"',
    start: { beat: 'ep03_b01', at: 'start' },
    end: { beat: 'ep03_b01', at: 'pauseEnd' },
  },
  {
    id: 'S06',
    beatAnchor: 'ep03_b02',
    framing: 'MCU',
    note: 'MCU tuan mocking: "Mua tài kiểu gì mà hòa bốn trận liền thế?"',
    start: { beat: 'ep03_b02', at: 'start' },
    end: { beat: 'ep03_b02', at: 'pauseEnd' },
  },
  {
    id: 'S07',
    beatAnchor: 'ep03_b03',
    framing: 'MS',
    note: 'MS luc sleepy agreeing: "Ừ đúng."',
    start: { beat: 'ep03_b03', at: 'start' },
    end: { beat: 'ep03_b03', at: 'pauseEnd' },
  },
  {
    id: 'S08',
    beatAnchor: 'ep03_b04',
    framing: 'MCU',
    note: 'Hùng sighs about installments, then resolves to go to Tốt Gà’s house for points',
    start: { beat: 'ep03_b04', at: 'start' },
    end: { beat: 'ep03_b04', at: 'pauseEnd' },
  },
  {
    id: 'S09',
    beatAnchor: 'ep03_b05',
    framing: 'MS',
    note: 'Bác Tài peeks above his bike and enthusiastically offers Hùng a ride to collect the debt',
    start: { beat: 'ep03_b05', at: 'start' },
    end: { beat: 'ep03_b05', at: 'pauseEnd' },
  },
  {
    id: 'S10',
    beatAnchor: 'ep03_b06',
    framing: 'MCU',
    note: 'Hùng looks at bác Tài, then waves both hands: Dạ không ạ!',
    start: { beat: 'ep03_b06', at: 'start' },
    end: { beat: 'ep03_b06', at: 'end' },
    cues: [{ id: 'swoosh', at: { beat: 'ep03_b06', at: 'start', offsetSec: 0.1 }, gainOffsetDb: -7 }],
  },
  {
    id: 'S11',
    beatAnchor: 'pause(ep03_b06)',
    framing: 'MS',
    note: 'Bác Tài loses enthusiasm and withdraws SCREEN-RIGHT above the bike',
    start: { beat: 'ep03_b06', at: 'end' },
    end: { beat: 'ep03_b06', at: 'pauseEnd' },
  },
  {
    id: 'S12',
    beatAnchor: 'ep03_b07',
    framing: 'MCU',
    note: 'Tuấn scoffs and mocks Hùng for demanding points',
    start: { beat: 'ep03_b07', at: 'start' },
    end: atWord('ep03_b07', SCENE1_CUE.taunt),
  },
  {
    id: 'S13',
    beatAnchor: 'ep03_b07',
    framing: 'MCU',
    note: 'Tuấn leans into the taunt about Tốt Gà’s recent form',
    start: atWord('ep03_b07', SCENE1_CUE.taunt),
    end: { beat: 'ep03_b07', at: 'pauseEnd' },
  },
  {
    id: 'S14',
    beatAnchor: 'ep03_b08',
    framing: 'MS',
    note: 'MS luc sleepy agreeing: "Ừ đúng."',
    start: { beat: 'ep03_b08', at: 'start' },
    end: { beat: 'ep03_b08', at: 'end' },
  },
  {
    id: 'S15',
    beatAnchor: 'pause(ep03_b08)',
    framing: 'MCU',
    note: 'MCU hung reaction in pause(b08)',
    start: { beat: 'ep03_b08', at: 'end' },
    end: { beat: 'ep03_b08', at: 'end', offsetSec: 0.3 },
  },
  {
    id: 'S16',
    beatAnchor: '~0.5 s',
    framing: 'MS',
    note: 'MS luc before b09',
    start: { beat: 'ep03_b08', at: 'end', offsetSec: 0.3 },
    end: { beat: 'ep03_b08', at: 'pauseEnd' },
  },
  {
    id: 'S17',
    beatAnchor: 'ep03_b09',
    framing: 'MCU',
    note: 'MCU hung forced defiant whisper: "…Thì sao nào?"',
    start: { beat: 'ep03_b09', at: 'start' },
    end: { beat: 'ep03_b09', at: 'end' },
  },
  {
    id: 'S18',
    beatAnchor: 'pause(ep03_b09)',
    framing: 'WS',
    note: 'WS master holds on the table with only the parked bike visible at SCREEN-RIGHT',
    start: { beat: 'ep03_b09', at: 'end' },
    end: { beat: 'ep03_b09', at: 'end', offsetSec: S19_OFFSET_SEC },
  },

  // SCENE 2
  {
    id: 'S19',
    beatAnchor: '1.5 s',
    framing: 'WS',
    note: 'WS: Khải walks in from SCREEN-RIGHT and stops beside the tea table, facing it in three-quarter view',
    start: { beat: 'ep03_b09', at: 'end', offsetSec: S19_OFFSET_SEC },
    end: { beat: 'ep03_b09', at: 'end', offsetSec: S20_OFFSET_SEC },
  },
  {
    id: 'S20',
    beatAnchor: '~0.8 s',
    framing: 'MS',
    note: 'MS Lực glances at Khải and switches from the red outer shirt to light blue with a poof',
    start: { beat: 'ep03_b09', at: 'end', offsetSec: S20_OFFSET_SEC },
    end: { beat: 'ep03_b09', at: 'pauseEnd' },
    cues: [{ id: 'pop', at: { beat: 'ep03_b09', at: 'end', offsetSec: S20_OFFSET_SEC + LUC_POOF_LEAD_FRAMES / FPS } }],
  },
  {
    id: 'S21',
    beatAnchor: 'ep03_b10',
    framing: 'MS',
    note: 'MS khai boastful: "Bốn điểm thôi đấy. Bên tao trả một cục."',
    start: { beat: 'ep03_b10', at: 'start' },
    end: { beat: 'ep03_b10', at: 'pauseEnd' },
    cues: [{ id: 'bling', at: { beat: 'ep03_b10', at: 'start', offsetSec: SCENE2_CUE.sparkle - B10_START_SEC } }],
  },
  {
    id: 'S22',
    beatAnchor: 'ep03_b11',
    framing: 'MCU',
    note: 'MCU hung sly: "Ông Khải này. Trả một cục thì sổ sách kiểm tra xong chưa?"',
    start: { beat: 'ep03_b11', at: 'start' },
    end: { beat: 'ep03_b11', at: 'end' },
  },
  {
    id: 'S23',
    beatAnchor: 'pause(ep03_b11)',
    framing: 'MS',
    note: 'MS Khải flinches, drops the briefcase, and runs off SCREEN-RIGHT',
    start: { beat: 'ep03_b11', at: 'end' },
    end: { beat: 'ep03_b11', at: 'end', offsetSec: 0.5 },
    cues: [
      { id: 'pop', at: { beat: 'ep03_b11', at: 'end', offsetSec: 2 / FPS }, gainOffsetDb: 4 },
      { id: 'swoosh', at: { beat: 'ep03_b11', at: 'end', offsetSec: S23_RUN_OFFSET_FRAMES / FPS }, gainOffsetDb: 8 },
    ],
  },
  {
    id: 'S24',
    beatAnchor: '~0.6 s',
    framing: 'MS',
    note: 'MS Lực receives the marked page and nods without removing it',
    start: { beat: 'ep03_b11', at: 'end', offsetSec: 0.5 },
    end: { beat: 'ep03_b11', at: 'pauseEnd' },
  },

  // SCENE 3
  {
    id: 'S25',
    beatAnchor: 'ep03_b12',
    framing: 'MCU',
    note: 'MCU tuan mocking: "Đá thì bị gỡ phút tám mươi tám..."',
    start: { beat: 'ep03_b12', at: 'start' },
    end: { beat: 'ep03_b12', at: 'pauseEnd' },
  },
  {
    id: 'S26',
    beatAnchor: 'ep03_b13',
    framing: 'MCU',
    note: 'MCU hung smug (blue footstool used from S26 on): "Ngồi trên cao cho dễ nhìn..."',
    start: { beat: 'ep03_b13', at: 'start' },
    end: { beat: 'ep03_b13', at: 'pauseEnd' },
  },
  {
    id: 'S27',
    beatAnchor: 'ep03_b14',
    framing: 'MS',
    note: 'MS hung proud lecturing: "Đây gọi là trả góp điểm. Nhà giàu người ta góp từ từ."',
    start: { beat: 'ep03_b14', at: 'start' },
    end: { beat: 'ep03_b14', at: 'end' },
  },
  {
    id: 'S28',
    beatAnchor: 'pause(ep03_b14)',
    framing: 'INSERT',
    note: '2.2 s INSERT notebook page; only the stamp is visible as it strikes each row',
    start: { beat: 'ep03_b14', at: 'end' },
    end: { beat: 'ep03_b14', at: 'pauseEnd' },
    cues: NOTEBOOK_INSERT_TIMING.stampHits.map((frame) => ({
      id: 'pop',
      at: atWord('ep03_b14', frame / FPS),
      gainOffsetDb: 5,
    })),
  },
  {
    id: 'S29',
    beatAnchor: 'ep03_b15',
    framing: 'INSERT',
    note: 'INSERT: the stamp strikes and smears the notebook as Tuấn shouts "PHÚT TÁM MƯƠI TÁM!"',
    start: { beat: 'ep03_b15', at: 'start' },
    end: { beat: 'ep03_b15', at: 'end' },
    cues: [{ id: 'pop', at: atWord('ep03_b15', NOTEBOOK_INSERT_TIMING.badHit / FPS), gainOffsetDb: 2 }],
  },
  {
    id: 'S30',
    beatAnchor: 'pause(ep03_b15)',
    framing: 'CU',
    note: 'CU hung in pause(b15)',
    start: { beat: 'ep03_b15', at: 'end' },
    end: { beat: 'ep03_b15', at: 'pauseEnd' },
  },
  {
    id: 'S31',
    beatAnchor: 'ep03_b16',
    framing: 'MCU',
    note: 'MCU tuan mocking: "Góp kiểu này thì bao giờ mới đủ cúp?"',
    start: { beat: 'ep03_b16', at: 'start' },
    end: { beat: 'ep03_b16', at: 'pauseEnd' },
  },
  {
    id: 'S32',
    beatAnchor: 'ep03_b17',
    framing: 'MCU',
    note: 'MCU hung counterattack: "Thế MU tháng này góp được mấy điểm?"',
    start: { beat: 'ep03_b17', at: 'start' },
    end: { beat: 'ep03_b17', at: 'end' },
    cues: [{ id: 'book_slam', at: atWord('ep03_b17', SCENE3_CUE.closeBook) }],
  },
  {
    id: 'S33',
    beatAnchor: 'pause(ep03_b17)',
    framing: 'CU',
    note: 'Close Tuấn head-to-waist in pause(b17); confidence drops, devil print warps, and dot eyes hold until the CAY payoff',
    start: { beat: 'ep03_b17', at: 'end' },
    end: { beat: 'ep03_b17', at: 'pauseEnd' },
    cues: [{ id: 'glass_shatter', at: { beat: 'ep03_b17', at: 'end' }, gainOffsetDb: -5 }],
  },
  {
    id: 'S34',
    beatAnchor: 'ep03_b18',
    framing: 'CU',
    note: 'Same framing as S33 (scarf tails thrown back), tuan inner whisper (no lip-sync) + CayFx(variant="tuan") + ThoughtBubble "Cay thế nhỉ…"',
    start: { beat: 'ep03_b18', at: 'start' },
    end: { beat: 'ep03_b18', at: 'pauseEnd' },
    cues: [
      { id: 'kettle_whistle', at: { beat: 'ep03_b18', at: 'start' } },
      { id: 'pop', at: { beat: 'ep03_b18', at: 'start', offsetSec: 0.8 } },
    ],
  },
  {
    id: 'S35',
    beatAnchor: 'ep03_b19',
    framing: 'MCU',
    note: 'MCU tuan gritted defiant (scarf returns to normal): "Tụi tao… đang tiến bộ!"',
    start: { beat: 'ep03_b19', at: 'start' },
    end: { beat: 'ep03_b19', at: 'pauseEnd' },
  },
  {
    id: 'S36',
    beatAnchor: 'ep03_b20',
    framing: 'MS',
    note: 'Lực nods twice and delivers “Đang tiến bộ!” firmly. Outfit follows off → on → off → half.',
    start: { beat: 'ep03_b20', at: 'start' },
    end: { beat: 'ep03_b20', at: 'pauseEnd' },
    cues: [SCENE3_CUE.shirtOn, SCENE3_CUE.shirtOff, SCENE3_CUE.shirtStart].map((time, i) => ({
      id: 'pop', at: atWord('ep03_b20', time), gainOffsetDb: -5 + i,
    })),
  },

  // SCENE 4
  {
    id: 'S37',
    beatAnchor: 'ep03_b21',
    framing: 'WS',
    note: 'WS hung pleading: "Chú Bảy ơi, tiền trà hôm nay cháu xin trả góp." (no bac_tai visible)',
    start: { beat: 'ep03_b21', at: 'start' },
    end: { beat: 'ep03_b21', at: 'end' },
  },
  {
    id: 'S38',
    beatAnchor: 'pause(ep03_b21)',
    framing: 'INSERT',
    note: 'INSERT close-up of the SAME bike (shared BikeFrontArt): handlebar + ignition; bac_tai CHAR-LEFT hand enters from SCREEN-RIGHT, inserts key (red tag) & turns; headlight blinks once; bike idles (jitter) — the WS set bike front keeps jittering until S43',
    start: { beat: 'ep03_b21', at: 'end' },
    end: { beat: 'ep03_b21', at: 'pauseEnd' },
  },
  {
    id: 'S39',
    beatAnchor: 'ep03_b22',
    framing: 'MCU',
    note: 'MCU chu_bay weary deadpan sigh: "…Lại trả góp. Kỳ thứ tư rồi đấy."',
    start: { beat: 'ep03_b22', at: 'start' },
    end: { beat: 'ep03_b22', at: 'end' },
  },
  {
    id: 'S40',
    beatAnchor: 'pause(ep03_b22)',
    framing: 'MCU',
    note: 'MCU chu_bay in pause(b22)',
    start: { beat: 'ep03_b22', at: 'end' },
    end: { beat: 'ep03_b22', at: 'pauseEnd' },
  },
  {
    id: 'S41',
    beatAnchor: 'ep03_b23',
    framing: 'MS',
    note: 'MS hung stands facing SCREEN-RIGHT (three_quarter_right, pose cup_hands_shout): "BÁC TÀI ƠI! Chở cháu đến nhà thằng Tốt Gà!"',
    start: { beat: 'ep03_b23', at: 'start' },
    end: { beat: 'ep03_b23', at: 'end' },
  },
  {
    id: 'S42',
    beatAnchor: 'pause(ep03_b23)',
    framing: 'MS',
    note: 'bac_tai HEAD only peeks in at ep_peek_right (strap buckled, deadpan -> squint, looks at hung, withdraws); SFX engine_rev',
    start: { beat: 'ep03_b23', at: 'end' },
    end: { beat: 'ep03_b23', at: 'pauseEnd' },
  },
  {
    id: 'S43',
    beatAnchor: 'ep03_b24',
    framing: 'WS',
    note: 'WS: first frame hides the set bike front and spawns the full TaiMotorbike (riding) at the exact same spot; bac_tai ride_straddle (side_left, bike body in betweenLegs, world-IK grips) crosses the FOREGROUND SCREEN-RIGHT -> SCREEN-LEFT in 0.8s in front of standing hung and exits; long thick SmokeTrail billows over hung (soot 1, hairFrazzled 1, askew, coughs); corner stays empty; b24 voice (far_fade reverb) continues; SFX engine_pass_by',
    start: { beat: 'ep03_b24', at: 'start' },
    end: { beat: 'ep03_b24', at: 'end' },
    cues: [{ id: 'engine_pass_by', at: { beat: 'ep03_b24', at: 'start' } }],
  },
  {
    id: 'S44',
    beatAnchor: 'pause(ep03_b24)',
    framing: 'MCU',
    note: 'MCU hung -> freeze + title card "4 TRẬN HÒA. GÓP ĐỀU."',
    start: { beat: 'ep03_b24', at: 'end' },
    end: { beat: 'ep03_b24', at: 'pauseEnd' },
    cues: [{ id: 'comedic_sting', at: { beat: 'ep03_b24', at: 'end', offsetSec: SCENE4_SMOKE_FRAMES.freezeLead / FPS } }],
    overlays: [
      () =>
        React.createElement(
          'g',
          { key: 'ep03-s44-title-card', transform: `translate(${WIDTH * 0.5}, 420)` },
          React.createElement(
            'text',
            {
              x: 0,
              y: -36,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 72,
              fontWeight: 900,
              fill: '#FFD600',
              stroke: '#1E1A18',
              strokeWidth: 16,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            '4 TRẬN HÒA.'
          ),
          React.createElement(
            'text',
            {
              x: 0,
              y: 54,
              textAnchor: 'middle',
              fontFamily: VIETNAMESE_FONT_FAMILY,
              fontSize: 72,
              fontWeight: 900,
              fill: '#FFD600',
              stroke: '#1E1A18',
              strokeWidth: 16,
              paintOrder: 'stroke',
              strokeLinejoin: 'round',
            },
            'GÓP ĐỀU.'
          )
        ),
    ],
  },
  {
    id: 'S45',
    beatAnchor: 'end card (1.5 s)',
    framing: 'WS',
    note: 'Black screen + logo + "Phim hư cấu, mang tính giải trí."',
    start: { beat: 'ep03_b24', at: 'pauseEnd' },
    end: {
      beat: 'ep03_b24',
      at: 'pauseEnd',
      offsetSec: EP03_END_CARD_DURATION_SEC,
    },
    overlays: [renderEpisodeEndCard],
  },
];

/**
 * Scene 1 uses directed framing. Later shots retain their existing master camera.
 */
export const EP03_SHOTS: readonly Shot[] = EP03_SHOT_META.map((meta) => ({
  id: meta.id,
  start: meta.start,
  end: meta.end,
  framing: SCENE1_FRAMING[meta.id] ?? SCENE2_FRAMING[meta.id] ?? SCENE3_FRAMING[meta.id] ?? SCENE4_FRAMING[meta.id] ?? { preset: 'WS' as const },
  cues: meta.cues,
  overlays: meta.overlays,
}));
