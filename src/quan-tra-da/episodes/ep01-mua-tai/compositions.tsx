import React from 'react';
import { Composition, Folder } from 'remotion';
import { FPS, HEIGHT, secondsToFrames, WIDTH } from '../../series.config';
import { Episode01 } from './Episode';
import { PROP_SHOWCASE_DURATION, PropShowcase } from './PropShowcase';
import { EP01_TOTAL_DURATION_SEC } from './script';
import { STAGING_SHOWCASE_DURATION, StagingShowcase } from './StagingShowcase';

/**
 * All Episode 1 ("Mùa Tái") compositions registered under `Quan-Tra-Da/Ep01-Mua-Tai`.
 * Everything Episode-1-specific is registered here and nowhere else.
 */
export const Ep01Compositions: React.FC = () => {
  return (
    <Folder name="Ep01-Mua-Tai">
      <Composition
        id="QuanTraDa-Ep01"
        component={Episode01}
        durationInFrames={secondsToFrames(EP01_TOTAL_DURATION_SEC, FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showSubtitles: false }}
      />
      <Composition
        id="QuanTraDa-Ep01-StagingShowcase"
        component={StagingShowcase}
        durationInFrames={STAGING_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="QuanTraDa-Ep01-PropShowcase"
        component={PropShowcase}
        durationInFrames={PROP_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </Folder>
  );
};
