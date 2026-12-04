import React from 'react';
import { Composition, Folder } from 'remotion';
import { FPS, HEIGHT, secondsToFrames, WIDTH } from '../../series.config';
import {
  EP02_CHARACTER_SHEET_FRAMES,
  Ep02CharacterSheet,
} from './CharacterSheet';
import { EP02_TOTAL_DURATION_SEC } from './dialogue';
import { Ep02 } from './Ep02';

/**
 * Episode 2 ("Tiến bộ") compositions registered under `Quan-Tra-Da/ep02-tien-bo`.
 */
export const Ep02Compositions: React.FC = () => {
  return (
    <Folder name="ep02-tien-bo">
      <Composition
        id="QuanTraDa-Ep02"
        component={Ep02}
        durationInFrames={secondsToFrames(EP02_TOTAL_DURATION_SEC, FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showSubtitles: true }}
      />
      <Composition
        id="ep02-character-sheet"
        component={Ep02CharacterSheet}
        durationInFrames={EP02_CHARACTER_SHEET_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </Folder>
  );
};
