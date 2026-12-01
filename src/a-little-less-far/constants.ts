export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TOTAL_FRAMES = 5400; // 180 seconds

export const AUDIO_PATH = 'a-little-less-far/audio-music.mp3';
export const SUBTITLE_PATH = 'a-little-less-far/subs.srt';

export const PALETTE = {
  nightBlue: '#182438',
  warmLamp: '#F4A261',
  morningSun: '#F7F1E5',
  coldOffice: '#DCE6EA',
  goldenHour: '#E08E55',
  honey: '#F4B860',
  sweater: '#5D6E64',
} as const;

export type ActId = 1 | 2 | 3 | 4;

export interface ActTiming {
  id: ActId;
  name: string;
  from: number;
  durationInFrames: number;
}

export const ACTS: Record<'act1' | 'act2' | 'act3' | 'act4', ActTiming> = {
  act1: {
    id: 1,
    name: 'Act 1',
    from: 0,
    durationInFrames: 2310, // 0.0s - 77.0s
  },
  act2: {
    id: 2,
    name: 'Act 2',
    from: 2310,
    durationInFrames: 1740, // 77.0s - 135.0s
  },
  act3: {
    id: 3,
    name: 'Act 3',
    from: 4050,
    durationInFrames: 585, // 135.0s - 154.5s
  },
  act4: {
    id: 4,
    name: 'Act 4',
    from: 4635,
    durationInFrames: 765, // 154.5s - 180.0s
  },
};

export interface ShotDefinition {
  id: string;
  act: ActId;
  startFrame: number;
  endFrame: number;
  label: string;
}

export const SHOTS: ShotDefinition[] = [
  // Act 1 (0 - 2310)
  { id: 'S01', act: 1, startFrame: 0, endFrame: 99, label: 'Shot 01' },
  { id: 'S02', act: 1, startFrame: 99, endFrame: 234, label: 'Shot 02' },
  { id: 'S03', act: 1, startFrame: 234, endFrame: 390, label: 'Shot 03' },
  { id: 'S04', act: 1, startFrame: 390, endFrame: 660, label: 'Shot 04' },
  { id: 'S05', act: 1, startFrame: 660, endFrame: 894, label: 'Shot 05' },
  { id: 'S06', act: 1, startFrame: 894, endFrame: 1086, label: 'Shot 06' },
  { id: 'S07', act: 1, startFrame: 1086, endFrame: 1245, label: 'Shot 07' },
  { id: 'S08', act: 1, startFrame: 1245, endFrame: 1395, label: 'Shot 08' },
  { id: 'S09', act: 1, startFrame: 1395, endFrame: 1545, label: 'Shot 09' },
  { id: 'S10', act: 1, startFrame: 1545, endFrame: 1725, label: 'Shot 10' },
  { id: 'S11', act: 1, startFrame: 1725, endFrame: 1875, label: 'Shot 11' },
  { id: 'S12', act: 1, startFrame: 1875, endFrame: 2085, label: 'Shot 12' },
  { id: 'S13', act: 1, startFrame: 2085, endFrame: 2310, label: 'Shot 13' },

  // Act 2 (2310 - 4050)
  { id: 'S14', act: 2, startFrame: 2310, endFrame: 2430, label: 'Shot 14' },
  { id: 'S15', act: 2, startFrame: 2430, endFrame: 2544, label: 'Shot 15' },
  { id: 'S16', act: 2, startFrame: 2544, endFrame: 2730, label: 'Shot 16' },
  { id: 'S17', act: 2, startFrame: 2730, endFrame: 2934, label: 'Shot 17' },
  { id: 'S18', act: 2, startFrame: 2934, endFrame: 3120, label: 'Shot 18' },
  { id: 'S19', act: 2, startFrame: 3120, endFrame: 3270, label: 'Shot 19' },
  { id: 'S20', act: 2, startFrame: 3270, endFrame: 3450, label: 'Shot 20' },
  { id: 'S21', act: 2, startFrame: 3450, endFrame: 3645, label: 'Shot 21' },
  { id: 'S22', act: 2, startFrame: 3645, endFrame: 3885, label: 'Shot 22' },
  { id: 'S23', act: 2, startFrame: 3885, endFrame: 4050, label: 'Shot 23' },

  // Act 3 (4050 - 4635)
  { id: 'S24', act: 3, startFrame: 4050, endFrame: 4194, label: 'Shot 24' },
  { id: 'S25', act: 3, startFrame: 4194, endFrame: 4335, label: 'Shot 25' },
  { id: 'S26', act: 3, startFrame: 4335, endFrame: 4485, label: 'Shot 26' },
  { id: 'S27', act: 3, startFrame: 4485, endFrame: 4635, label: 'Shot 27' },

  // Act 4 (4635 - 5400)
  { id: 'S28', act: 4, startFrame: 4635, endFrame: 4845, label: 'Shot 28' },
  { id: 'S29', act: 4, startFrame: 4845, endFrame: 5085, label: 'Shot 29' },
  { id: 'S30', act: 4, startFrame: 5085, endFrame: 5265, label: 'Shot 30' },
  { id: 'S31', act: 4, startFrame: 5265, endFrame: 5400, label: 'Shot 31' },
];
