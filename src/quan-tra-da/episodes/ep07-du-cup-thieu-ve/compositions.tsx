import React from 'react';
import {
  Composition,
  Folder,
  getStaticFiles,
  staticFile,
  type CalculateMetadataFunction,
} from 'remotion';
import { FPS, HEIGHT, WIDTH, secondsToFrames } from '../../series.config';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { AUDIO_BASE, Ep07, type Ep07Props } from './Ep07';
import { resolveEp07Shots } from './shots';

const defaultDurationFrames = secondsToFrames(resolveEp07Shots().totalDurationSec);

const calculateMetadata: CalculateMetadataFunction<Ep07Props> = async ({
  props,
  abortSignal,
}) => {
  const assets = new Set(getStaticFiles().map(({ name }) => name));
  const timing = `${AUDIO_BASE}_timeline.json`;
  if (!assets.has(timing)) {
    return {
      durationInFrames: defaultDurationFrames,
      props: { ...props, generated: undefined },
    };
  }

  const response = await fetch(staticFile(timing), { signal: abortSignal });
  if (!response.ok) {
    throw new Error(`EP07 audio timing could not be loaded: HTTP ${response.status}`);
  }
  const generated: GeneratedEpisodeTimeline = await response.json();
  const { totalDurationSec } = resolveEp07Shots(generated);
  return {
    durationInFrames: secondsToFrames(totalDurationSec),
    props: { ...props, generated },
  };
};

export const Ep07Compositions: React.FC = () => (
  <Folder name="ep07-du-cup-thieu-ve">
    <Composition
      id="QuanTraDa-Ep07"
      component={Ep07}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      durationInFrames={defaultDurationFrames}
      calculateMetadata={calculateMetadata}
      defaultProps={{ showSubtitles: true }}
    />
  </Folder>
);
