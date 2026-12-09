import {
  fromTextAndDuration,
  fromWordTimings,
  NEUTRAL_MOUTH,
  sampleMouth,
  sampleSpeechCoupling,
  type MouthParams,
  type SpeechCouplingSample,
  type VisemeTrack,
} from '@pinla/character-kit/lipsync';
import { HEIGHT, WIDTH } from '../../series.config';
import { SET_LAYER_BOUNDS } from '../../sets/tra_da_stall/anchors';
import { stageViewport } from '../../shared/masterStageBaseline';
import { atKeyword } from '../../shared/shots/timing';
import type { DialogueBeat, GeneratedEpisodeTimeline, SpeakerId } from '../../shared/types';
import { EP07_STAGING } from './staging';

export interface Ep07LipSyncSample {
  speakerId: SpeakerId;
  mouthParams: MouthParams;
  speechCoupling: SpeechCouplingSample;
}

export interface PreparedEp07LipSync {
  beats: readonly DialogueBeat[];
  tracks: Map<string, VisemeTrack>;
}

export function prepareEp07LipSync(
  beats: readonly DialogueBeat[],
  generated?: GeneratedEpisodeTimeline
): PreparedEp07LipSync {
  const tracks = new Map<string, VisemeTrack>();
  const genById = new Map(generated?.beats.map((b) => [b.id, b]));

  for (const beat of beats) {
    if (beat.id === 'ep07_h01') continue; // no lip-sync on hum
    const g = genById.get(beat.id);
    const start = g?.startSec ?? beat.startSec;
    const end = g?.endSec ?? beat.endSec;
    if (start === undefined || end === undefined || end <= start) continue;
    const words = g?.words;
    let track: VisemeTrack;
    if (words && words.length > 0) {
      const w0 = words[0].startSec;
      const wN = words[words.length - 1].endSec;
      // Align word timings if timeline generation shifted them past the beat window (e.g. post-hum offset).
      const shift =
        w0 > start + 1.0 || wN > end + 1.0
          ? Math.max(0, Math.min(wN - end, w0 - start))
          : 0;
      track = fromWordTimings(
        words.map((w) => ({
          word: w.word,
          start: w.startSec - shift,
          end: w.endSec - shift,
        })),
        end
      );
    } else {
      track = fromTextAndDuration(beat.textVn, start, end);
    }
    tracks.set(beat.id, track);
  }

  return { beats, tracks };
}

export function sampleEp07LipSync(
  timeSec: number,
  prepared: PreparedEp07LipSync
): Ep07LipSyncSample | undefined {
  const active = prepared.beats.find(
    (b) =>
      b.id !== 'ep07_h01' &&
      b.startSec !== undefined &&
      b.endSec !== undefined &&
      timeSec >= b.startSec &&
      timeSec < b.endSec
  );
  if (!active || active.startSec === undefined) return undefined;
  const track = prepared.tracks.get(active.id);
  if (!track) return undefined;
  return {
    speakerId: active.speakerId,
    mouthParams: sampleMouth(track, timeSec),
    speechCoupling: sampleSpeechCoupling(track, timeSec),
  };
}

/**
 * Clamps `(cx, cy, zoom)` so the SVG `viewBox` never reveals outside `SET_LAYER_BOUNDS.near`.
 */
function clampedStageViewport(cx: number, cy: number, zoom: number): string {
  const halfW = WIDTH / (2 * zoom);
  const halfH = HEIGHT / (2 * zoom);
  const b = SET_LAYER_BOUNDS.near;
  const clampedX = Math.max(b.minX + halfW, Math.min(b.maxX - halfW, cx));
  const clampedY = Math.max(b.minY + halfH, Math.min(b.maxY - halfH, cy));
  return stageViewport(clampedX, clampedY, zoom);
}

/**
 * Camera framing for S01–S13 using EP06's `stageViewport` helper.
 * Head-height targets: CU ≈ 40%, MCU ≈ 24%, MS ≈ 15%, TWO_SHOT ≈ 13%, eyes on upper third.
 */
export function getS01ToS28Viewport(
  shotId: string,
  shotTimeSec: number = 0,
  shotDurationSec: number = 1,
  shake: { x: number; y: number } = { x: 0, y: 0 }
): string {
  const phong = EP07_STAGING.characters.phong;
  const hung = EP07_STAGING.characters.hung;
  const luc = EP07_STAGING.characters.luc;
  const tuan = EP07_STAGING.characters.tuan;
  const minh = EP07_STAGING.characters.minh;
  const chuBay = EP07_STAGING.characters.chu_bay;
  switch (shotId) {
    case 'S01':
      // CU phong standing at ep_stall_edge (x=160, y=1142, scale=1.22); eyes on upper third
      return clampedStageViewport(phong.stallEdge.x + 8, phong.stallEdge.y - 165, 3.65);
    case 'S02':
      // MCU hung (luc visible behind him), plus 4-frame slam shake
      return clampedStageViewport(
        hung.x + 30 + shake.x,
        hung.y - 135 + shake.y,
        2.15
      );
    case 'S03':
      // WS master
      return EP07_STAGING.masterViewport;
    case 'S04':
      // MS phong standing at ep_side_left_mid; hung's shoulder/cap at SCREEN-LEFT edge
      return clampedStageViewport(phong.x - 10, phong.y - 75, 1.62);
    case 'S05':
      // MCU hung
      return clampedStageViewport(hung.x + 15, hung.y - 140, 2.25);
    case 'S06':
      // TWO_SHOT hung (SCREEN-LEFT) + phong (SCREEN-RIGHT, behind)
      return clampedStageViewport((hung.x + phong.x) * 0.5 + 15, 1045, 1.48);
    case 'S07':
      // CU hung; phong's 2 fingers enter from SCREEN-RIGHT
      return clampedStageViewport(hung.x + 28, hung.y - 175, 3.35);
    case 'S08':
      // TWO_SHOT zoomed on hung's and phong's hands (hung head ~18-20%, both faces partly visible at top)
      return clampedStageViewport((hung.x + phong.x) * 0.5 + 10, 1095, 2.15);
    case 'S09':
      // MCU hung
      return clampedStageViewport(hung.x + 15, hung.y - 135, 2.25);
    case 'S10':
      // MCU phong (hung's cap edge visible at SCREEN-LEFT)
      return clampedStageViewport(phong.x - 18, phong.y - 130, 2.35);
    case 'S11':
      // MCU chu_bay behind counter
      return clampedStageViewport(chuBay.x - 10, chuBay.y - 80, 2.95);
    case 'S12':
      // MCU phong
      return clampedStageViewport(phong.x - 8, phong.y - 130, 2.35);
    case 'S13':
      // TWO_SHOT phong + luc (MS width)
      return clampedStageViewport((phong.x + luc.x) * 0.5, 1080, 1.48);
    case 'S14':
      return clampedStageViewport(phong.x + 15, phong.y - 90, 1.58);
    case 'S15':
      return `0 0 ${WIDTH} ${HEIGHT}`;
    case 'S16':
      return EP07_STAGING.masterViewport;
    case 'S17':
      return clampedStageViewport(minh.x, minh.y - 80, 1.62);
    case 'S18':
      return clampedStageViewport(tuan.x - 30, tuan.y - 135, 2.25);
    case 'S19':
    case 'S20':
      return clampedStageViewport(luc.x, luc.y - 80, 1.58);
    case 'S21':
      return clampedStageViewport(hung.x + 45, hung.y - 140, 2.05);
    case 'S22':
      return clampedStageViewport(hung.x + 15, hung.y - 75, 1.58);
    case 'S23':
      return clampedStageViewport(hung.x + 15, hung.y - 140, 2.25);
    case 'S24': {
      // Slow push-in MCU -> CU on phong (1.4s ease-in-out)
      const p = Math.max(0, Math.min(1, shotTimeSec / Math.max(0.1, shotDurationSec)));
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const zoom = 2.35 + (3.55 - 2.35) * ease;
      const cy = phong.y - 130 - 25 * ease;
      return clampedStageViewport(phong.x - 6, cy, zoom);
    }
    case 'S25':
      return clampedStageViewport(tuan.x - 15, tuan.y - 135, 2.25);
    case 'S26':
      // (a) 0.6s WS master, (b) 0.8s close-up of tuan head-to-waist (~22% head height)
      return shotTimeSec < 0.6
        ? EP07_STAGING.masterViewport
        : clampedStageViewport(tuan.x - 5, tuan.y - 95, 2.1);
    case 'S27':
      return clampedStageViewport((hung.x + phong.x) * 0.5 + 25, 1050, 1.48);
    case 'S28':
      // MS minh (luc visible at SCREEN-LEFT edge)
      return clampedStageViewport(minh.x - 45, minh.y - 80, 1.55);
    case 'S29': {
      // MS phong, widening as he stands up (camera follows his head)
      const standP = Math.min(1, shotTimeSec / 0.35);
      const ease = standP * (2 - standP);
      const zoom = 1.72 - 0.2 * ease;
      const cy = phong.y - 90 - 42 * ease;
      return clampedStageViewport(phong.x - 20 * ease, cy, zoom);
    }
    case 'S30':
      // MCU hung, phong's arm + phone entering from upper SCREEN-RIGHT
      return clampedStageViewport(hung.x + 28, hung.y - 140, 2.25);
    case 'S31':
      return `0 0 ${WIDTH} ${HEIGHT}`;
    case 'S32':
      // MCU hung
      return clampedStageViewport(hung.x + 20, hung.y - 140, 2.25);
    case 'S33':
      // MCU chu_bay (scale 0.79 -> zoom 3.0)
      return clampedStageViewport(chuBay.x, chuBay.y - 105, 3.0);
    case 'S34':
      // WS master: bac_tai peeks in from SCREEN-RIGHT edge above foreground bike handlebar + XE OM sign
      return EP07_STAGING.masterViewport;
    case 'S35':
      // MCU phong, standing, body front
      return clampedStageViewport(phong.x, phong.y - 160, 2.25);
    case 'S36':
      return EP07_STAGING.masterViewport;
    case 'S37':
      // MS phong (drops onto chair and swivels to side_right)
      return clampedStageViewport(phong.x, phong.y - 100, 1.62);
    case 'S38':
      // MCU phong (side toward SCREEN-RIGHT)
      return clampedStageViewport(phong.x + 5, phong.y - 135, 2.35);
    case 'S39':
      // MCU chu_bay (front)
      return clampedStageViewport(chuBay.x, chuBay.y - 105, 3.0);
    case 'S40':
      // WS-tight on phong + table + counter + chu_bay behind
      return clampedStageViewport(535, 1110, 1.38);
    case 'S41':
      // MCU chu_bay (front)
      return clampedStageViewport(chuBay.x, chuBay.y - 105, 3.0);
    case 'S42':
      // MS minh at ep_side_right_back
      return clampedStageViewport(minh.x, minh.y - 95, 1.62);
    case 'S43':
      return EP07_STAGING.masterViewport;
    case 'S44':
      // TWO_SHOT: minh standing on SCREEN-LEFT (x=274), phong seated on SCREEN-RIGHT (x=348)
      return clampedStageViewport(311, 1060, 1.65);
    case 'S45':
      // MCU phong; minh's arm on his shoulder & minh's face partly in at SCREEN-LEFT edge; phong's V (CHAR-LEFT, SCREEN-RIGHT) folds 2->1
      return clampedStageViewport(335, 1020, 2.2);
    case 'S46':
      // MS phong (V=1) + minh (arm over shoulder + scarf high) + hung in background on SCREEN-LEFT cracking a seed
      return clampedStageViewport(285, 1080, 1.48);
    case 'S47':
      return `0 0 ${WIDTH} ${HEIGHT}`;
    default:
      return EP07_STAGING.masterViewport;
  }
}

export interface S01ToS13SfxCue {
  id: string;
  asset: string;
  startSec: number;
  loop?: boolean;
  durationSec?: number;
  volume?: number;
}

export function buildS01ToS28SfxCues(
  shots: readonly { id: string; startSec: number; endSec: number }[],
  beats: readonly DialogueBeat[]
): S01ToS13SfxCue[] {
  const byId = new Map(shots.map((s) => [s.id, s]));
  const cues: S01ToS13SfxCue[] = [];

  const s01 = byId.get('S01');
  if (s01) cues.push({ id: 'sfx_s01_whoosh', asset: 'whoosh_small', startSec: s01.startSec, volume: 0.8 });

  const s02 = byId.get('S02');
  if (s02) {
    cues.push({ id: 'sfx_s02_drum', asset: 'big_drum_hit', startSec: s02.startSec, volume: 0.9 });
    cues.push({ id: 'sfx_s02_seed', asset: 'seed_drop', startSec: s02.startSec + 0.25, volume: 0.75 });
  }

  const s03 = byId.get('S03');
  if (s03) {
    const dur = s03.endSec - s03.startSec;
    const stopAt = s03.startSec + dur * 0.48;
    cues.push({
      id: 'sfx_s03_wheels',
      asset: 'suitcase_wheels',
      startSec: s03.startSec,
      durationSec: Math.max(0.2, stopAt - s03.startSec),
      loop: true,
      volume: 0.55,
    });
    cues.push({ id: 'sfx_s03_stop', asset: 'stop_click', startSec: stopAt, volume: 0.8 });
  }

  const s06 = byId.get('S06');
  if (s06) cues.push({ id: 'sfx_s06_creak', asset: 'plastic_stool_creak', startSec: s06.startSec + 0.05, volume: 0.75 });

  const s08 = byId.get('S08');
  if (s08) {
    for (let k = 0; k < 4; k++) {
      cues.push({
        id: `sfx_s08_tick_${k}`,
        asset: 'tiny_tick',
        startSec: s08.startSec + k * 0.3,
        volume: 0.7,
      });
    }
  }

  const s09 = byId.get('S09');
  if (s09) {
    const tapT = atKeyword(beats, 'ep07_b05', 'vô địch') ?? s09.startSec + 1.0;
    cues.push({ id: 'sfx_s09_thump', asset: 'chest_thump', startSec: tapT, volume: 0.85 });
  }

  const s13 = byId.get('S13');
  if (s13) {
    cues.push({ id: 'sfx_s13_slide', asset: 'glass_slide', startSec: s13.startSec, volume: 0.75 });
    cues.push({ id: 'sfx_s13_glass', asset: 'glass_set_down', startSec: s13.startSec + 0.5, volume: 0.8 });
  }

  const s15 = byId.get('S15');
  if (s15) {
    cues.push({ id: 'sfx_s15_cheer', asset: 'phone_crowd_cheer', startSec: s15.startSec, durationSec: Math.max(0.5, s15.endSec - s15.startSec), volume: 0.55 });
    cues.push({ id: 'sfx_s15_net', asset: 'ball_net', startSec: s15.startSec + 1.4, volume: 0.8 });
  }

  const s16 = byId.get('S16');
  if (s16) {
    cues.push({ id: 'sfx_s16_steps', asset: 'footsteps_slow', startSec: s16.startSec, durationSec: 1.15, volume: 0.55 });
  }

  const s17 = byId.get('S17');
  if (s17) cues.push({ id: 'sfx_s17_cloth', asset: 'cloth_rustle', startSec: s17.startSec, volume: 0.5 });

  const s19 = byId.get('S19');
  if (s19) cues.push({ id: 'sfx_s19_cloth', asset: 'cloth_rustle', startSec: s19.startSec, volume: 0.7 });

  const s21 = byId.get('S21');
  if (s21) cues.push({ id: 'sfx_s21_whip', asset: 'whip_turn', startSec: s21.startSec, volume: 0.75 });

  const s22 = byId.get('S22');
  if (s22) cues.push({ id: 'sfx_s22_seed', asset: 'seed_crack', startSec: s22.startSec + 0.25, volume: 0.75 });

  const s24 = byId.get('S24');
  if (s24) {
    [0.15, 0.55, 0.95].forEach((off, idx) => {
      cues.push({ id: `sfx_s24_cricket_${idx}`, asset: 'crickets', startSec: s24.startSec + off, durationSec: 0.32, volume: 0.5 });
    });
  }

  const s26 = byId.get('S26');
  if (s26) cues.push({ id: 'sfx_s26_deflate', asset: 'deflate_whistle', startSec: s26.startSec + 0.6, volume: 0.75 });

  const s27 = byId.get('S27');
  if (s27) {
    [0.25, 0.55, 0.85, 1.15].forEach((off, idx) => {
      cues.push({ id: `sfx_s27_ice_${idx}`, asset: 'ice_clink', startSec: s27.startSec + off, durationSec: 0.22, volume: 0.55 });
    });
    cues.push({ id: 'sfx_s27_cloth', asset: 'cloth_rustle', startSec: Math.max(s27.startSec, s27.endSec - 0.45), volume: 0.45 });
  }

  const s28 = byId.get('S28');
  if (s28) cues.push({ id: 'sfx_s28_slide', asset: 'tiny_slide', startSec: s28.startSec, volume: 0.65 });

  const s29 = byId.get('S29');
  if (s29) {
    cues.push({ id: 'sfx_s29_creak', asset: 'plastic_stool_creak', startSec: s29.startSec + 0.15, volume: 0.75 });
  }

  const s31 = byId.get('S31');
  if (s31) {
    cues.push({ id: 'sfx_s31_pinch_1', asset: 'tiny_tick', startSec: s31.startSec + 0.05, volume: 0.65 });
    cues.push({ id: 'sfx_s31_pinch_2', asset: 'tiny_tick', startSec: s31.startSec + 0.32, volume: 0.65 });
    cues.push({ id: 'sfx_s31_shatter', asset: 'glass_shatter', startSec: s31.startSec + 1.8, volume: 0.8 });
  }

  const s34 = byId.get('S34');
  if (s34) {
    cues.push({
      id: 'sfx_s34_horn',
      asset: 'vehicle_horn',
      startSec: s34.startSec + 0.05,
      durationSec: 0.28,
      volume: 0.45,
    });
  }

  const s35 = byId.get('S35');
  if (s35) {
    cues.push({ id: 'sfx_s35_whoosh', asset: 'whoosh_small', startSec: s35.startSec + 0.05, volume: 0.75 });
  }

  const s37 = byId.get('S37');
  if (s37) {
    cues.push({ id: 'sfx_s37_creak', asset: 'plastic_stool_creak', startSec: s37.startSec + 0.15, volume: 0.75 });
  }

  const s39 = byId.get('S39');
  if (s39) {
    const tapT = atKeyword(beats, 'ep07_b22', 'tính') ?? s39.startSec + 1.4;
    cues.push({ id: 'sfx_s39_fan_tap', asset: 'cane_tap', startSec: tapT, volume: 0.45 });
  }

  const s40 = byId.get('S40');
  if (s40) {
    cues.push({ id: 'sfx_s40_bill_slap', asset: 'paper_money_slap', startSec: s40.startSec + 0.42, volume: 0.85 });
  }

  const s41 = byId.get('S41');
  if (s41) {
    cues.push({ id: 'sfx_s41_pop', asset: 'pop', startSec: s41.startSec + 0.12, volume: 0.75 });
  }

  const s42 = byId.get('S42');
  if (s42) {
    cues.push({ id: 'sfx_s42_cloth', asset: 'cloth_rustle', startSec: s42.startSec + 0.05, durationSec: 0.35, volume: 0.85 });
  }

  const s43 = byId.get('S43');
  if (s43) {
    cues.push({ id: 'sfx_s43_steps', asset: 'footsteps_slow', startSec: s43.startSec, durationSec: 1.0, volume: 0.55 });
  }

  const s46 = byId.get('S46');
  if (s46) {
    cues.push({ id: 'sfx_s46_sting', asset: 'comedic_sting', startSec: s46.startSec, volume: 0.85 });
  }

  return cues;
}

export { NEUTRAL_MOUTH };
