import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import type { Anchor, Shot } from '../../shared/shots';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import {
  EP03_END_CARD_DURATION_SEC,
  EP03_OPENING_DURATION_SEC,
} from './dialogue';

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
 * Episode 3 ("Trả góp điểm") — 45-shot placeholder list (`S01`–`S45`).
 * Every shot currently renders the master wide shot (`WS`) of the staged scene
 * (except `S03` opening text `"4 TRẬN SAU…"`, `S44` freeze + title card `"4 TRẬN HÒA. GÓP ĐỀU."`,
 * and `S45` 1.5s black end card). Later prompts build real framing and actions.
 */
export const EP03_SHOT_META: readonly Ep03ShotMeta[] = [
  // OPENING (0 .. 6.533s)
  {
    id: 'S01',
    beatAnchor: 'reuse-audio(ep03_b07)',
    framing: 'CU',
    note: '1.5 s CU hung (will reuse S13 framing), inner audio ep03_b07',
    start: { beat: 'ep03_b01', at: 'start', offsetSec: -EP03_OPENING_DURATION_SEC },
    end: { beat: 'ep03_b01', at: 'start', offsetSec: -5.033 },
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
    note: 'TaiMotorbike parked in foreground (no bac_tai); on-screen text "4 TRẬN SAU…" (white, thick black outline, upper half); SFX record_scratch at shot start',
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
    note: 'MCU hung flustered bluff: "Mày nghe nhầm rồi. Tao nói MỜI TÀI. Mời bác Tài!"',
    start: { beat: 'ep03_b04', at: 'start' },
    end: { beat: 'ep03_b04', at: 'pauseEnd' },
  },
  {
    id: 'S09',
    beatAnchor: 'ep03_b05',
    framing: 'MS',
    note: 'bac_tai peeks in at ep_peek_right (side_left, unbuckled, curious_hopeful); CHAR-LEFT pushes helmet rim up; raises 2 fingers at "Trà đá hay cuốc xe?"; XE ÔM sign visible below',
    start: { beat: 'ep03_b05', at: 'start' },
    end: { beat: 'ep03_b05', at: 'pauseEnd' },
  },
  {
    id: 'S10',
    beatAnchor: 'ep03_b06',
    framing: 'MCU',
    note: 'MCU hung panicky denial: "Dạ không, không! Cháu có mời đâu ạ!"',
    start: { beat: 'ep03_b06', at: 'start' },
    end: { beat: 'ep03_b06', at: 'pauseEnd' },
  },
  {
    id: 'S11',
    beatAnchor: 'ep03_pb01',
    framing: 'MCU',
    note: 'MCU tuan holding phone playing back ep01: "Ờ. Tụi tao mua tài đấy."',
    start: { beat: 'ep03_pb01', at: 'start' },
    end: { beat: 'ep03_pb01', at: 'end' },
  },
  {
    id: 'S12',
    beatAnchor: 'pause(ep03_pb01)',
    framing: 'CU',
    note: '1.0 s snap-zoom hung',
    start: { beat: 'ep03_pb01', at: 'end' },
    end: { beat: 'ep03_pb01', at: 'pauseEnd' },
  },
  {
    id: 'S13',
    beatAnchor: 'ep03_b07',
    framing: 'CU',
    note: 'CU hung inner whisper (no lip-sync): "Cay thế nhỉ…"',
    start: { beat: 'ep03_b07', at: 'start' },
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
    note: 'WS after b09: bac_tai head (squint) withdraws out of frame to SCREEN-RIGHT within 0.4s; XE ÔM sign swings slightly',
    start: { beat: 'ep03_b09', at: 'end' },
    end: { beat: 'ep03_b09', at: 'end', offsetSec: 0.333 },
  },

  // SCENE 2
  {
    id: 'S19',
    beatAnchor: '~1.0 s',
    framing: 'WS',
    note: 'WS: foreground bike parked with nobody visible; Khải walks in from SCREEN-RIGHT behind the bike and sits',
    start: { beat: 'ep03_b09', at: 'end', offsetSec: 0.333 },
    end: { beat: 'ep03_b09', at: 'end', offsetSec: 0.667 },
  },
  {
    id: 'S20',
    beatAnchor: '~0.8 s',
    framing: 'MS',
    note: 'MS luc watching Khải arrive',
    start: { beat: 'ep03_b09', at: 'end', offsetSec: 0.667 },
    end: { beat: 'ep03_b09', at: 'pauseEnd' },
  },
  {
    id: 'S21',
    beatAnchor: 'ep03_b10',
    framing: 'MS',
    note: 'MS khai boastful: "Bốn điểm thôi đấy. Bên tao trả một cục."',
    start: { beat: 'ep03_b10', at: 'start' },
    end: { beat: 'ep03_b10', at: 'pauseEnd' },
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
    note: 'MS khai stunned in pause(b11)',
    start: { beat: 'ep03_b11', at: 'end' },
    end: { beat: 'ep03_b11', at: 'end', offsetSec: 0.5 },
  },
  {
    id: 'S24',
    beatAnchor: '~0.6 s',
    framing: 'MS',
    note: 'MS luc before Scene 3',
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
    note: '2.2 s INSERT notebook page',
    start: { beat: 'ep03_b14', at: 'end' },
    end: { beat: 'ep03_b14', at: 'pauseEnd' },
  },
  {
    id: 'S29',
    beatAnchor: 'ep03_b15',
    framing: 'INSERT',
    note: 'INSERT notebook page over tuan shouting: "PHÚT TÁM MƯƠI TÁM!"',
    start: { beat: 'ep03_b15', at: 'start' },
    end: { beat: 'ep03_b15', at: 'end' },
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
  },
  {
    id: 'S33',
    beatAnchor: 'pause(ep03_b17)',
    framing: 'CU',
    note: 'Close tuan head-to-waist in pause(b17); scarf tails thrown back over shoulders so DevilFacePrint + hot variant are visible',
    start: { beat: 'ep03_b17', at: 'end' },
    end: { beat: 'ep03_b17', at: 'pauseEnd' },
  },
  {
    id: 'S34',
    beatAnchor: 'ep03_b18',
    framing: 'CU',
    note: 'Same framing as S33 (scarf tails thrown back), tuan inner whisper (no lip-sync) + CayFx(variant="tuan") + ThoughtBubble "Cay thế nhỉ…"',
    start: { beat: 'ep03_b18', at: 'start' },
    end: { beat: 'ep03_b18', at: 'pauseEnd' },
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
    note: 'MS luc confused sleepy: "Ừ đúng… ừ đúng… ừ… ừ đúng cả hai."',
    start: { beat: 'ep03_b20', at: 'start' },
    end: { beat: 'ep03_b20', at: 'pauseEnd' },
  },

  // SCENE 4
  {
    id: 'S37',
    beatAnchor: 'ep03_b21',
    framing: 'WS',
    note: 'WS hung pleading: "Chú Bảy ơi, tiền trà hôm nay cháu xin trả góp."; at "trả góp" XE ÔM sign gives one small jerk',
    start: { beat: 'ep03_b21', at: 'start' },
    end: { beat: 'ep03_b21', at: 'end' },
  },
  {
    id: 'S38',
    beatAnchor: 'pause(ep03_b21)',
    framing: 'INSERT',
    note: 'INSERT handlebar + ignition (XE ÔM sign in frame): bac_tai hand inserts key (red tag) & turns; headlight blinks once; bike switches to idle',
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
    note: 'MS hung stands facing SCREEN-RIGHT (three_quarter_right, pose cup_hands_shout): "BÁC TÀI ƠI! Chở cháu đi!"',
    start: { beat: 'ep03_b23', at: 'start' },
    end: { beat: 'ep03_b23', at: 'end' },
  },
  {
    id: 'S42',
    beatAnchor: 'pause(ep03_b23)',
    framing: 'MS',
    note: 'bac_tai peeks in at ep_peek_right (strap buckled, deadpan -> squint ~1s, withdraws); SFX engine_rev',
    start: { beat: 'ep03_b23', at: 'end' },
    end: { beat: 'ep03_b23', at: 'pauseEnd' },
  },
  {
    id: 'S43',
    beatAnchor: 'ep03_b24',
    framing: 'WS',
    note: 'WS: bac_tai rides TaiMotorbike (ride_straddle, side_left, betweenLegs) across foreground SCREEN-RIGHT -> SCREEN-LEFT in ~0.8s; XE ÔM flaps; ExhaustSmoke engulfs hung (soot 1, hairFrazzled 1, askew); b24 voice fades out; SFX engine_pass_by',
    start: { beat: 'ep03_b24', at: 'start' },
    end: { beat: 'ep03_b24', at: 'end' },
  },
  {
    id: 'S44',
    beatAnchor: 'pause(ep03_b24)',
    framing: 'MCU',
    note: 'MCU hung -> freeze + title card "4 TRẬN HÒA. GÓP ĐỀU."',
    start: { beat: 'ep03_b24', at: 'end' },
    end: { beat: 'ep03_b24', at: 'pauseEnd' },
    freezeAll: true,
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
 * Resolved Remotion `Shot[]` — all shots currently render placeholder WS camera
 * (framing `{ zoom: 1, focus: { x: 540, y: 960 } }`) until later visual prompts.
 */
export const EP03_SHOTS: readonly Shot[] = EP03_SHOT_META.map((meta) => ({
  id: meta.id,
  start: meta.start,
  end: meta.end,
  framing: { preset: 'WS' as const },
  cues: meta.cues,
  overlays: meta.overlays,
}));
