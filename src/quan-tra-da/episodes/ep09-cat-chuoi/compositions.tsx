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
import { AUDIO_BASE, Ep09, type Ep09Props } from './Ep09';
import { resolveEp09Shots } from './shots';

const defaultDurationFrames = secondsToFrames(resolveEp09Shots().totalDurationSec);

const calculateMetadata: CalculateMetadataFunction<Ep09Props> = async ({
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
    throw new Error(`EP09 audio timing could not be loaded: HTTP ${response.status}`);
  }
  const generated: GeneratedEpisodeTimeline = await response.json();
  return {
    durationInFrames: secondsToFrames(resolveEp09Shots(generated).totalDurationSec),
    props: { ...props, generated },
  };
};

export const Ep09Compositions: React.FC = () => (
  <Folder name="ep09-cat-chuoi">
    <Composition
      id="QuanTraDa-Ep09"
      component={Ep09}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      durationInFrames={defaultDurationFrames}
      calculateMetadata={calculateMetadata}
      defaultProps={{ showSubtitles: true }}
    />
  </Folder>
);
