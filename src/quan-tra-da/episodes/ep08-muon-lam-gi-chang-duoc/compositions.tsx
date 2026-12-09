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
import { AUDIO_BASE, Ep08, type Ep08Props } from './Ep08';
import { resolveEp08Shots } from './shots';

const defaultDurationFrames = secondsToFrames(resolveEp08Shots().totalDurationSec);

const calculateMetadata: CalculateMetadataFunction<Ep08Props> = async ({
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
    throw new Error(`EP08 audio timing could not be loaded: HTTP ${response.status}`);
  }
  const generated: GeneratedEpisodeTimeline = await response.json();
  return {
    durationInFrames: secondsToFrames(resolveEp08Shots(generated).totalDurationSec),
    props: { ...props, generated },
  };
};

export const Ep08Compositions: React.FC = () => (
  <Folder name="ep08-muon-lam-gi-chang-duoc">
    <Composition
      id="QuanTraDa-Ep08"
      component={Ep08}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      durationInFrames={defaultDurationFrames}
      calculateMetadata={calculateMetadata}
      defaultProps={{ showSubtitles: true }}
    />
  </Folder>
);
