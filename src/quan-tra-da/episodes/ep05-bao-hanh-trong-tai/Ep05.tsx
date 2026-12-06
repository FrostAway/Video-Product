import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { atKeyword } from '../../shared/shots';
import type { GeneratedEpisodeTimeline, SeriesEpisodeProps } from '../../shared/types';
import { MasterStage } from './MasterStage';
import { initialState } from './narrativeState';
import { AUDIO_BASE, buildTimeline, measuredTimeline, rehearsalTimeline } from './timeline';
import { Hook, hookEndFrame, masterViewport, stageViewport } from './Hook';
import { BeatVoice, OpeningScenes } from './OpeningScenes';
import { Scene3, SCENE3_LAST } from './Scene3';
import { Scene4, SCENE4_LAST } from './Scene4';
import { Scene5 } from './Scene5';

export type Ep05Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
  useMeasuredVoice?: boolean;
};

export const Ep05MasterReview: React.FC = () => (
  <AbsoluteFill>
    <svg width={WIDTH} height={HEIGHT} viewBox={masterViewport}>
      <MasterStage state={initialState} frozen />
    </svg>
  </AbsoluteFill>
);

export const Ep05: React.FC<Ep05Props> = ({ showSubtitles = true, generated, useMeasuredVoice }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeline = useMemo(() => generated ? buildTimeline(generated)
    : useMeasuredVoice ? measuredTimeline : rehearsalTimeline, [generated, useMeasuredVoice]);
  const cardTime = (frame - timeline.cardFrame) / fps;

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {generated && <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />}
      {!generated && useMeasuredVoice && <BeatVoice timeline={timeline} />}
      {frame < hookEndFrame(timeline) ? (
        <Hook timeline={timeline} measured={{ words: timeline.wordsByBeat.get('ep05_b00') ?? [] }}
          showSubtitles={showSubtitles} />
      ) : frame < timeline.shots[24].endFrame ? (
        <OpeningScenes timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.shots[SCENE3_LAST].endFrame ? (
        <Scene3 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.shots[SCENE4_LAST].endFrame ? (
        <Scene4 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.cardFrame ? (
        <Scene5 timeline={timeline} showSubtitles={showSubtitles} />
      ) : (
        // Series end card (GEMINI.md): black screen, centered logo, disclaimer. Shared component, unchanged.
        <svg width={WIDTH} height={HEIGHT} viewBox={stageViewport(WIDTH / 2, HEIGHT / 2, 1)}>
          {renderEpisodeEndCard({
            frame, timeSec: frame / fps, shotFrame: frame - timeline.cardFrame, shotTimeSec: cardTime,
            shotDurationSec: (timeline.durationInFrames - timeline.cardFrame) / fps,
            shotProgress: (frame - timeline.cardFrame) / (timeline.durationInFrames - timeline.cardFrame),
            fps: FPS, atKeyword: (beat, word) => atKeyword(timeline.beats, beat, word),
          })}
        </svg>
      )}
      {/* Series channel watermark (same as EP04): every shot except the end card. */}
      {frame < timeline.cardFrame && <EpisodeWatermark />}
    </AbsoluteFill>
  );
};
