import React from 'react';
import { Composition, Folder } from 'remotion';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { Ep04 } from './Ep04';
import { EP04_REVIEW_FRAMES, Ep04ReviewSheet } from './ReviewSheet';
import { EP04_DURATION_FRAMES } from './timeline';

export const Ep04Compositions: React.FC = () => (
  <Folder name="ep04-do-goc-quay-thoi">
    <Composition
      id="QuanTraDa-Ep04"
      component={Ep04}
      durationInFrames={EP04_DURATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ showSubtitles: false }}
    />
    <Composition
      id="ep04-review-sheet"
      component={Ep04ReviewSheet}
      durationInFrames={EP04_REVIEW_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </Folder>
);
