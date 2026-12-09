import React from 'react';
import { Composition, Folder } from 'remotion';
import { CastLineup } from '../episodes/ep01-mua-tai/Episode';
import { FPS, HEIGHT, WIDTH } from '../series.config';
import { MANH_SHOWCASE_DURATION, ManhShowcase } from './ManhShowcase';
import {
  SET_SHOWCASE_DURATION,
  SetShowcaseDay,
  SetShowcaseNight,
  SetShowcasePowerOff,
} from '../sets/tra_da_stall/SetShowcase';

/**
 * Shared "Quán Trà Đá" compositions registered under `Quan-Tra-Da/Shared`.
 */
export const QuanTraDaSharedCompositions: React.FC = () => {
  return (
    <Folder name="Shared">
      <Composition
        id="QuanTraDa-CastLineup"
        component={CastLineup}
        durationInFrames={90}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="QuanTraDa-Set-Day"
        component={SetShowcaseDay}
        durationInFrames={SET_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showAnchors: false }}
      />
      <Composition
        id="QuanTraDa-Set-PowerOff"
        component={SetShowcasePowerOff}
        durationInFrames={SET_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showAnchors: false }}
      />
      <Composition
        id="QuanTraDa-Set-Night"
        component={SetShowcaseNight}
        durationInFrames={SET_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ showAnchors: true }}
      />
      <Composition
        id="QuanTraDa-Manh-Showcase"
        component={ManhShowcase}
        durationInFrames={MANH_SHOWCASE_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </Folder>
  );
};
