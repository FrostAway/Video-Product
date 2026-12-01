import React from 'react';
import { Composition } from 'remotion';
import { EPISODES } from './episodes/registry';
import { VIDEO_CONFIG } from './shared/theme';

export const CozyShortsRoot: React.FC = () => {
  return (
    <>
      {EPISODES.map((episode) => (
        <Composition
          key={episode.id}
          id={episode.id}
          component={episode.component}
          durationInFrames={episode.durationInFrames}
          fps={episode.fps ?? VIDEO_CONFIG.fps}
          width={episode.width ?? VIDEO_CONFIG.width}
          height={episode.height ?? VIDEO_CONFIG.height}
        />
      ))}
    </>
  );
};
