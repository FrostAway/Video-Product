import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  getStaticFiles,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { renderEpisodeEndCard } from '../../shared/EndCard';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { atKeyword } from '../../shared/shots';
import type { GeneratedEpisodeTimeline, SeriesEpisodeProps } from '../../shared/types';
import { stageViewport } from './MasterStage';
import { Scene1 } from './Scene1';
import { Scene2 } from './Scene2';
import { Scene3 } from './Scene3';
import { Scene4 } from './Scene4';
import { Scene5 } from './Scene5';
import {
  AUDIO_BASE,
  buildTimeline,
  measuredTimeline,
  rehearsalTimeline,
  VOICE_PATHS,
  type Ep06Timeline,
} from './timeline';

export type Ep06Props = Pick<SeriesEpisodeProps, 'showSubtitles'> & {
  generated?: GeneratedEpisodeTimeline;
  useMeasuredVoice?: boolean;
};

function BeatVoice({ timeline }: { timeline: Ep06Timeline }) {
  const { fps } = useVideoConfig();
  const files = useMemo(() => new Set(getStaticFiles().map(({ name }) => name)), []);
  return (
    <>
      {VOICE_PATHS.map((rawPath) => {
        const beat = timeline.beats.find(({ id }) => rawPath.endsWith(`/${id}.mp3`));
        if (!beat || !files.has(rawPath)) return null;
        return (
          <Sequence
            key={beat.id}
            from={Math.round(beat.startSec * fps)}
            durationInFrames={Math.max(1, Math.ceil((beat.endSec - beat.startSec) * fps))}
            layout="none"
          >
            <Audio src={staticFile(rawPath)} />
          </Sequence>
        );
      })}
    </>
  );
}

export const Ep06: React.FC<Ep06Props> = ({
  showSubtitles = true,
  generated,
  useMeasuredVoice,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeline = useMemo(
    () =>
      generated
        ? buildTimeline(generated)
        : useMeasuredVoice
          ? measuredTimeline
          : rehearsalTimeline,
    [generated, useMeasuredVoice]
  );
  const cardTime = (frame - timeline.cardFrame) / fps;

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {generated && <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />}
      {!generated && useMeasuredVoice && <BeatVoice timeline={timeline} />}
      {frame < timeline.scene1EndFrame ? (
        <Scene1 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.scene2EndFrame ? (
        <Scene2 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.scene3EndFrame ? (
        <Scene3 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.scene4EndFrame ? (
        <Scene4 timeline={timeline} showSubtitles={showSubtitles} />
      ) : frame < timeline.cardFrame ? (
        <Scene5 timeline={timeline} />
      ) : (
        <svg width={WIDTH} height={HEIGHT} viewBox={stageViewport(WIDTH / 2, HEIGHT / 2, 1)}>
          {renderEpisodeEndCard({
            frame,
            timeSec: frame / fps,
            shotFrame: frame - timeline.cardFrame,
            shotTimeSec: cardTime,
            shotDurationSec: (timeline.durationInFrames - timeline.cardFrame) / fps,
            shotProgress:
              (frame - timeline.cardFrame) /
              Math.max(1, timeline.durationInFrames - timeline.cardFrame),
            fps: FPS,
            atKeyword: (beat, word) => atKeyword(timeline.beats, beat, word),
          })}
        </svg>
      )}
      {frame < timeline.cardFrame && <EpisodeWatermark />}
    </AbsoluteFill>
  );
};
