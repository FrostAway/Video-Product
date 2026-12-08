import React from 'react';
import { Composition, Folder } from 'remotion';
import { secondsToFrames } from '../../series.config';
import { Bt01 } from './Bt01';
import { BT01_TOTAL_DURATION_SEC } from './dialogue';
import {
  SHOWCASE_CUONG_PHONG_FRAMES,
  ShowcaseCuongPhong,
} from './ShowcaseCuongPhong';
import { BT01_FPS, BT01_HEIGHT, BT01_WIDTH } from './staging';

/**
 * News-recap Issue 01 ("Tin Nóng Như Trà… Đá", id `bt01`) registered under `Quan-Tra-Da/bt01`.
 * Landscape 1920x1080 @ 30fps, plus the single `showcase-cuong-phong` character showcase.
 */
export const Bt01Compositions: React.FC = () => {
  return (
    <Folder name="bt01">
      <Composition
        id="QuanTraDa-Bt01"
        component={Bt01}
        durationInFrames={secondsToFrames(BT01_TOTAL_DURATION_SEC, BT01_FPS)}
        fps={BT01_FPS}
        width={BT01_WIDTH}
        height={BT01_HEIGHT}
        defaultProps={{ showSubtitles: true }}
      />
      <Composition
        id="showcase-cuong-phong"
        component={ShowcaseCuongPhong}
        durationInFrames={SHOWCASE_CUONG_PHONG_FRAMES}
        fps={BT01_FPS}
        width={BT01_WIDTH}
        height={BT01_HEIGHT}
      />
    </Folder>
  );
};
