import React from 'react';
import {
  Composition,
  Folder,
  getStaticFiles,
  staticFile,
  type CalculateMetadataFunction,
} from 'remotion';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { Ep06, type Ep06Props } from './Ep06';
import {
  AUDIO_BASE,
  buildTimeline,
  measuredTimeline,
  rehearsalTimeline,
  VOICE_PATHS,
} from './timeline';

const calculateMetadata: CalculateMetadataFunction<Ep06Props> = async ({
  props,
  abortSignal,
}) => {
  const assets = new Set(getStaticFiles().map(({ name }) => name));
  const timing = `${AUDIO_BASE}_timeline.json`;
  if (!assets.has(timing) || !assets.has(`${AUDIO_BASE}_master_voice.wav`)) {
    const useMeasuredVoice = VOICE_PATHS.every((file) => assets.has(file));
    const timeline = useMeasuredVoice ? measuredTimeline : rehearsalTimeline;
    return {
      durationInFrames: timeline.durationInFrames,
      props: { ...props, generated: undefined, useMeasuredVoice },
    };
  }

  const response = await fetch(staticFile(timing), { signal: abortSignal });
  if (!response.ok) {
    throw new Error(`EP06 audio timing could not be loaded: HTTP ${response.status}`);
  }
  const generated: GeneratedEpisodeTimeline = await response.json();
  const timeline = buildTimeline(generated);
  return { durationInFrames: timeline.durationInFrames, props: { ...props, generated } };
};

export const Ep06Compositions: React.FC = () => (
  <Folder name="ep06-tinh-ban">
    <Composition
      id="QuanTraDa-Ep06"
      component={Ep06}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      durationInFrames={measuredTimeline.durationInFrames}
      calculateMetadata={calculateMetadata}
      defaultProps={{ showSubtitles: false }}
    />
  </Folder>
);
