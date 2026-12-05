import React from 'react';
import { Composition, Folder } from 'remotion';
import { FPS, HEIGHT, secondsToFrames, WIDTH } from '../../series.config';
import { EP03_TOTAL_DURATION_SEC } from './dialogue';
import { Ep03 } from './Ep03';
import { EP03_REVIEW_SHEET_FRAMES, Ep03ReviewSheet } from './ReviewSheet';

/**
 * Episode 3 ("Trả góp điểm") compositions registered under `Quan-Tra-Da/ep03-tra-gop-diem`.
 */
export const Ep03Compositions: React.FC = () => {
  return (
    <Folder name="ep03-tra-gop-diem">
      <Composition
        id="QuanTraDa-Ep03"
        component={Ep03}
        durationInFrames={secondsToFrames(EP03_TOTAL_DURATION_SEC, FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showSubtitles: false }}
      />
      <Composition
        id="ep03-review-sheet"
        component={Ep03ReviewSheet}
        durationInFrames={EP03_REVIEW_SHEET_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </Folder>
  );
};
