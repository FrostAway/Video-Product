import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { END_CARD_SEC, EPISODE } from './dialogue';

export type Ep07Framing = 'WS' | 'MS' | 'MCU' | 'CU' | 'TWO_SHOT' | 'INSERT';

export interface Ep07Shot {
  id: string;
  scene: 'OPENING' | 'SCENE 1' | 'SCENE 2' | 'SCENE 3' | 'SCENE 4' | 'ENDING';
  beatAnchor: string;
  framing: Ep07Framing;
  note: string;
  startSec: number;
  endSec: number;
}

export interface Ep07ShotPlanItem {
  id: string;
  scene: Ep07Shot['scene'];
  beatAnchor: string;
  framing: Ep07Framing;
  note: string;
  /** Resolve shot start in seconds given the beat map. */
  resolveStartSec: (beats: Map<string, { startSec: number; endSec: number }>) => number;
}

const bStart = (id: string, offset = 0) => (beats: Map<string, { startSec: number; endSec: number }>) =>
  (beats.get(id)?.startSec ?? 0) + offset;

const bEnd = (id: string, offset = 0) => (beats: Map<string, { startSec: number; endSec: number }>) =>
  (beats.get(id)?.endSec ?? 0) + offset;

const bMid = (id: string, frac = 0.5) => (beats: Map<string, { startSec: number; endSec: number }>) => {
  const b = beats.get(id);
  if (!b) return 0;
  return b.startSec + (b.endSec - b.startSec) * frac;
};

export const EP07_SHOT_PLAN: readonly Ep07ShotPlanItem[] = [
  // OPENING
  {
    id: 'S01',
    scene: 'OPENING',
    beatAnchor: 'b01',
    framing: 'CU',
    note: 'CU phong (front, standing at the stall edge)',
    resolveStartSec: bStart('ep07_b01'),
  },
  {
    id: 'S02',
    scene: 'OPENING',
    beatAnchor: 'pause(b01)',
    framing: 'MCU',
    note: 'pause(b01) 0.8s MCU hung; on-screen text "HÀNG XÓM MỚI" (built in Prompt B)',
    resolveStartSec: bEnd('ep07_b01'),
  },

  // SCENE 1
  {
    id: 'S03',
    scene: 'SCENE 1',
    beatAnchor: 'pre(b02)',
    framing: 'WS',
    note: '~1.4s WS (phong walks in from SCREEN-LEFT pulling the suitcase)',
    resolveStartSec: bStart('ep07_b02'),
  },
  {
    id: 'S04',
    scene: 'SCENE 1',
    beatAnchor: 'b02',
    framing: 'MS',
    note: 'MS phong standing',
    resolveStartSec: bStart('ep07_b02', 0.9),
  },
  {
    id: 'S05',
    scene: 'SCENE 1',
    beatAnchor: 'b03',
    framing: 'MCU',
    note: 'MCU hung',
    resolveStartSec: bStart('ep07_b03'),
  },
  {
    id: 'S06',
    scene: 'SCENE 1',
    beatAnchor: 'b04 part 1',
    framing: 'TWO_SHOT',
    note: 'b04 part 1 ("Một… hai") TWO_SHOT phong+hung',
    resolveStartSec: bStart('ep07_b04'),
  },
  {
    id: 'S07',
    scene: 'SCENE 1',
    beatAnchor: 'b04 part 2',
    framing: 'CU',
    note: 'b04 part 2 CU hung',
    resolveStartSec: bMid('ep07_b04', 0.45),
  },
  {
    id: 'S08',
    scene: 'SCENE 1',
    beatAnchor: 'pause(b04)',
    framing: 'TWO_SHOT',
    note: 'pause(b04) 1.2s TWO_SHOT zoomed on hung\'s and phong\'s hands',
    resolveStartSec: bEnd('ep07_b04'),
  },
  {
    id: 'S09',
    scene: 'SCENE 1',
    beatAnchor: 'b05',
    framing: 'MCU',
    note: 'MCU hung',
    resolveStartSec: bStart('ep07_b05'),
  },
  {
    id: 'S10',
    scene: 'SCENE 1',
    beatAnchor: 'b06',
    framing: 'MCU',
    note: 'MCU phong',
    resolveStartSec: bStart('ep07_b06'),
  },
  {
    id: 'S11',
    scene: 'SCENE 1',
    beatAnchor: 'b07',
    framing: 'MCU',
    note: 'MCU chu_bay',
    resolveStartSec: bStart('ep07_b07'),
  },
  {
    id: 'S12',
    scene: 'SCENE 1',
    beatAnchor: 'b08',
    framing: 'MCU',
    note: 'MCU phong',
    resolveStartSec: bStart('ep07_b08'),
  },
  {
    id: 'S13',
    scene: 'SCENE 1',
    beatAnchor: 'pause(b08)',
    framing: 'TWO_SHOT',
    note: 'pause(b08) 1.0s TWO_SHOT phong+luc (luc slides tea glass across table to phong)',
    resolveStartSec: bEnd('ep07_b08'),
  },

  // SCENE 2
  {
    id: 'S14',
    scene: 'SCENE 2',
    beatAnchor: 'b09 part 1',
    framing: 'MS',
    note: 'b09 part 1 MS phong',
    resolveStartSec: bStart('ep07_b09'),
  },
  {
    id: 'S15',
    scene: 'SCENE 2',
    beatAnchor: 'b09 part 2',
    framing: 'INSERT',
    note: 'b09 part 2 INSERT phone screen',
    resolveStartSec: bMid('ep07_b09', 0.55),
  },
  {
    id: 'S16',
    scene: 'SCENE 2',
    beatAnchor: 'h01 (inside pause(b09))',
    framing: 'WS',
    note: 'h01 ~1.6s WS minh walks in',
    resolveStartSec: bStart('ep07_h01'),
  },
  {
    id: 'S17',
    scene: 'SCENE 2',
    beatAnchor: 'pause(b09) tail',
    framing: 'MS',
    note: '~1.4s MS minh',
    resolveStartSec: bEnd('ep07_h01'),
  },
  {
    id: 'S18',
    scene: 'SCENE 2',
    beatAnchor: 'b10',
    framing: 'MCU',
    note: 'MCU tuan',
    resolveStartSec: bStart('ep07_b10'),
  },
  {
    id: 'S19',
    scene: 'SCENE 2',
    beatAnchor: 'pause(b10)',
    framing: 'MS',
    note: '~0.8s MS luc',
    resolveStartSec: bEnd('ep07_b10'),
  },
  {
    id: 'S20',
    scene: 'SCENE 2',
    beatAnchor: 'b11',
    framing: 'MS',
    note: 'MS luc',
    resolveStartSec: bStart('ep07_b11'),
  },
  {
    id: 'S21',
    scene: 'SCENE 2',
    beatAnchor: 'b12',
    framing: 'MCU',
    note: 'MCU hung',
    resolveStartSec: bStart('ep07_b12'),
  },

  // SCENE 3
  {
    id: 'S22',
    scene: 'SCENE 3',
    beatAnchor: 'pause(b12)',
    framing: 'MS',
    note: '~0.6s MS hung (leans back feet up on blue footstool)',
    resolveStartSec: bEnd('ep07_b12'),
  },
  {
    id: 'S23',
    scene: 'SCENE 3',
    beatAnchor: 'b13',
    framing: 'MCU',
    note: 'MCU hung',
    resolveStartSec: bStart('ep07_b13'),
  },
  {
    id: 'S24',
    scene: 'SCENE 3',
    beatAnchor: 'pause(b13)',
    framing: 'MCU',
    note: 'pause(b13) 1.4s push-in phong',
    resolveStartSec: bEnd('ep07_b13'),
  },
  {
    id: 'S25',
    scene: 'SCENE 3',
    beatAnchor: 'b14',
    framing: 'MCU',
    note: 'MCU tuan',
    resolveStartSec: bStart('ep07_b14'),
  },
  {
    id: 'S26',
    scene: 'SCENE 3',
    beatAnchor: 'pause(b14)',
    framing: 'WS',
    note: 'pause(b14) 1.4s (a) WS 0.6s + (b) close tuan head-to-waist 0.8s',
    resolveStartSec: bEnd('ep07_b14'),
  },
  {
    id: 'S27',
    scene: 'SCENE 3',
    beatAnchor: 'b15',
    framing: 'TWO_SHOT',
    note: 'TWO_SHOT phong+hung',
    resolveStartSec: bStart('ep07_b15'),
  },
  {
    id: 'S28',
    scene: 'SCENE 3',
    beatAnchor: 'pause(b15)',
    framing: 'MS',
    note: '~0.8s MS minh',
    resolveStartSec: bEnd('ep07_b15'),
  },

  // SCENE 4
  {
    id: 'S29',
    scene: 'SCENE 4',
    beatAnchor: 'b16',
    framing: 'MS',
    note: 'MS phong',
    resolveStartSec: bStart('ep07_b16'),
  },
  {
    id: 'S30',
    scene: 'SCENE 4',
    beatAnchor: 'pause(b16) part 1',
    framing: 'MCU',
    note: 'pause(b16) 0.6s MCU hung',
    resolveStartSec: bEnd('ep07_b16'),
  },
  {
    id: 'S31',
    scene: 'SCENE 4',
    beatAnchor: 'pause(b16) part 2',
    framing: 'INSERT',
    note: '2.5s INSERT phone screen',
    resolveStartSec: bEnd('ep07_b16', 0.6),
  },
  {
    id: 'S32',
    scene: 'SCENE 4',
    beatAnchor: 'b17',
    framing: 'MCU',
    note: 'MCU hung',
    resolveStartSec: bStart('ep07_b17'),
  },
  {
    id: 'S33',
    scene: 'SCENE 4',
    beatAnchor: 'b18',
    framing: 'MCU',
    note: 'MCU chu_bay',
    resolveStartSec: bStart('ep07_b18'),
  },
  {
    id: 'S34',
    scene: 'SCENE 4',
    beatAnchor: 'b19',
    framing: 'WS',
    note: 'WS master (bac_tai peek from SCREEN-RIGHT edge)',
    resolveStartSec: bStart('ep07_b19'),
  },
  {
    id: 'S35',
    scene: 'SCENE 4',
    beatAnchor: 'b20',
    framing: 'MCU',
    note: 'MCU phong',
    resolveStartSec: bStart('ep07_b20'),
  },
  {
    id: 'S36',
    scene: 'SCENE 4',
    beatAnchor: 'pause(b20) part 1',
    framing: 'WS',
    note: 'pause(b20) 0.5s WS',
    resolveStartSec: bEnd('ep07_b20'),
  },

  // ENDING
  {
    id: 'S37',
    scene: 'ENDING',
    beatAnchor: 'pause(b20) part 2',
    framing: 'MS',
    note: '~1.0s MS phong',
    resolveStartSec: bEnd('ep07_b20', 0.5),
  },
  {
    id: 'S38',
    scene: 'ENDING',
    beatAnchor: 'b21',
    framing: 'MCU',
    note: 'MCU phong',
    resolveStartSec: bStart('ep07_b21'),
  },
  {
    id: 'S39',
    scene: 'ENDING',
    beatAnchor: 'b22',
    framing: 'MCU',
    note: 'MCU chu_bay',
    resolveStartSec: bStart('ep07_b22'),
  },
  {
    id: 'S40',
    scene: 'ENDING',
    beatAnchor: 'pause(b22)',
    framing: 'WS',
    note: 'pause(b22) 1.2s WS-tight phong+table+counter+chu_bay',
    resolveStartSec: bEnd('ep07_b22'),
  },
  {
    id: 'S41',
    scene: 'ENDING',
    beatAnchor: 'b23',
    framing: 'MCU',
    note: 'MCU chu_bay',
    resolveStartSec: bStart('ep07_b23'),
  },
  {
    id: 'S42',
    scene: 'ENDING',
    beatAnchor: 'pause(b23) part 1',
    framing: 'MS',
    note: '~1.0s MS minh',
    resolveStartSec: bEnd('ep07_b23'),
  },
  {
    id: 'S43',
    scene: 'ENDING',
    beatAnchor: 'pause(b23) part 2',
    framing: 'WS',
    note: '~1.2s WS (minh moves to ep_stand_behind_left behind phong)',
    resolveStartSec: bEnd('ep07_b23', 1.0),
  },
  {
    id: 'S44',
    scene: 'ENDING',
    beatAnchor: 'b24 part 1',
    framing: 'TWO_SHOT',
    note: 'b24 part 1 TWO_SHOT minh+phong',
    resolveStartSec: bStart('ep07_b24'),
  },
  {
    id: 'S45',
    scene: 'ENDING',
    beatAnchor: 'b24 part 2',
    framing: 'MCU',
    note: 'b24 part 2 MCU phong',
    resolveStartSec: bMid('ep07_b24', 0.65),
  },
  {
    id: 'S46',
    scene: 'ENDING',
    beatAnchor: 'pause(b24)',
    framing: 'MS',
    note: 'pause(b24) 2.5s MS phong+minh -> freeze + title card "ĐỦ CÚP. THIẾU VÉ."',
    resolveStartSec: bEnd('ep07_b24'),
  },
  {
    id: 'S47',
    scene: 'ENDING',
    beatAnchor: 'end_card',
    framing: 'INSERT',
    note: 'end card 1.5s ("Phim hư cấu, mang tính giải trí.")',
    resolveStartSec: bEnd('ep07_b24', 2.5),
  },
];

/** Extra pause inserted after ep07_b16 so S30 (0.6s) + S31 (2.5s) = 3.1s total (was 1.8s). */
export const S31_EXTRA_PAUSE_SEC = 1.3;

export function resolveEp07Shots(generated?: GeneratedEpisodeTimeline): {
  shots: Ep07Shot[];
  cardStartSec: number;
  totalDurationSec: number;
} {
  const beatMap = new Map<string, { startSec: number; endSec: number }>();
  if (generated) {
    for (const b of generated.beats) {
      const shift = b.id >= 'ep07_b17' && b.id !== 'ep07_h01' ? S31_EXTRA_PAUSE_SEC : 0;
      beatMap.set(b.id, { startSec: b.startSec + shift, endSec: b.endSec + shift });
    }
  } else {
    let cursor = 0;
    for (const b of EPISODE.beats) {
      const startSec = b.startSec ?? cursor;
      const endSec = b.endSec ?? startSec + Math.max(1.35, b.textVn.split(/\s+/).length * 0.24 + 0.42);
      beatMap.set(b.id, { startSec, endSec });
      cursor = endSec + b.pauseAfterSec;
    }
  }

  const lastBeat = beatMap.get('ep07_b24');
  const audioTotalSec = generated
    ? generated.totalDurationSec + S31_EXTRA_PAUSE_SEC
    : (lastBeat?.endSec ?? 110.166) + 2.5;
  const totalDurationSec = audioTotalSec + END_CARD_SEC;

  const starts = EP07_SHOT_PLAN.map((item) => item.resolveStartSec(beatMap));
  const shots: Ep07Shot[] = EP07_SHOT_PLAN.map((item, idx) => {
    const startSec = idx === EP07_SHOT_PLAN.length - 1 ? audioTotalSec : starts[idx];
    const endSec = idx === EP07_SHOT_PLAN.length - 1 ? totalDurationSec : starts[idx + 1];
    return {
      id: item.id,
      scene: item.scene,
      beatAnchor: item.beatAnchor,
      framing: item.framing,
      note: item.note,
      startSec,
      endSec: Math.max(startSec + 0.05, endSec),
    };
  });

  return { shots, cardStartSec: audioTotalSec, totalDurationSec };
}
