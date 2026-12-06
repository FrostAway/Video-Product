import React from 'react';
import { Composition, Folder, getStaticFiles, staticFile, type CalculateMetadataFunction } from 'remotion';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import type { GeneratedEpisodeTimeline } from '../../shared/types';
import { Ep05, Ep05MasterReview, type Ep05Props } from './Ep05';
import { AUDIO_BASE, buildTimeline, measuredTimeline, rehearsalTimeline, VOICE_PATHS } from './timeline';
import { END_CARD_SEC } from './dialogue';
import { HookPreview, hookEndFrame, type HookPreviewProps } from './Hook';
import {
  CHARACTER_REVIEW_FRAMES, CharacterReview, GlassReview,
  MOTION_REVIEW_FRAMES, MotionReview, PROP_REVIEW_FRAMES, PropReview, TeaSpitReview, WarrantyEndCardReview,
} from './Reviews';

const calculateMetadata: CalculateMetadataFunction<Ep05Props> = async ({ props, abortSignal }) => {
  const assets = new Set(getStaticFiles().map(({ name }) => name));
  const timing = `${AUDIO_BASE}_timeline.json`;
  if (!assets.has(timing) || !assets.has(`${AUDIO_BASE}_master_voice.wav`)) {
    const useMeasuredVoice = VOICE_PATHS.every((file) => assets.has(file));
    return { durationInFrames: (useMeasuredVoice ? measuredTimeline : rehearsalTimeline).durationInFrames,
      props: { ...props, generated: undefined, useMeasuredVoice } };
  }

  const response = await fetch(staticFile(timing), { signal: abortSignal });
  if (!response.ok) throw new Error(`EP05 audio timing could not be loaded: HTTP ${response.status}`);
  const generated: GeneratedEpisodeTimeline = await response.json();
  const timeline = buildTimeline(generated);
  if (timeline.unresolvedCues.length) {
    console.warn('EP05 uses provisional cuts for unaligned cues:', timeline.unresolvedCues);
  }
  return { durationInFrames: timeline.durationInFrames, props: { ...props, generated } };
};

const calculateHookMetadata: CalculateMetadataFunction<HookPreviewProps> = async (input) => {
  const { props } = await calculateMetadata(input);
  return {
    props,
    durationInFrames: hookEndFrame(props?.generated ? buildTimeline(props.generated) : rehearsalTimeline),
  };
};

export const Ep05Compositions: React.FC = () => (
  <Folder name="ep05-bao-hanh-trong-tai">
    <Composition id="QuanTraDa-Ep05" component={Ep05} fps={FPS} width={WIDTH} height={HEIGHT}
      durationInFrames={rehearsalTimeline.durationInFrames} calculateMetadata={calculateMetadata}
      defaultProps={{ showSubtitles: false }} />
    <Composition id="ep05-master-staging" component={Ep05MasterReview} fps={FPS} width={WIDTH} height={HEIGHT}
      durationInFrames={FPS} />
    <Folder name="Asset-Reviews">
      <Composition id="ep05-character-review" component={CharacterReview} durationInFrames={CHARACTER_REVIEW_FRAMES}
        fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ep05-prop-review" component={PropReview} durationInFrames={PROP_REVIEW_FRAMES}
        fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ep05-motion-review" component={MotionReview} durationInFrames={MOTION_REVIEW_FRAMES}
        fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ep05-glass-review" component={GlassReview} durationInFrames={3 * FPS}
        fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ep05-tea-spit-review" component={TeaSpitReview} durationInFrames={3 * FPS}
        fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ep05-hook-review" component={HookPreview} durationInFrames={hookEndFrame(rehearsalTimeline)}
        fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ showSubtitles: false }}
        calculateMetadata={calculateHookMetadata} />
      <Composition id="ep05-end-card-review" component={WarrantyEndCardReview} durationInFrames={Math.round(END_CARD_SEC * FPS)}
        fps={FPS} width={WIDTH} height={HEIGHT} />
    </Folder>
  </Folder>
);
