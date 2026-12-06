import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { fromWordTimings, NEUTRAL_MOUTH, sampleMouth } from '@pinla/character-kit/lipsync';
import streetAmbience from '../../assets/sfx/street_ambience.wav';
import { HEIGHT, WIDTH } from '../../series.config';
import { Subtitle, VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import type { GeneratedBeatTiming } from '../../shared/types';
import { MasterStage } from './MasterStage';
import { narrativeState } from './narrativeState';
import { AUDIO_BASE, buildTimeline, rehearsalTimeline } from './timeline';

type Timeline = ReturnType<typeof buildTimeline>;

export const stageViewport = (x: number, y: number, zoom: number) =>
  `${x - WIDTH / (2 * zoom)} ${y - HEIGHT / (2 * zoom)} ${WIDTH / zoom} ${HEIGHT / zoom}`;
export const masterViewport = stageViewport(540, 1060, 1.16);
export const hookEndFrame = (timeline: Timeline) => timeline.shots[2].endFrame;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const breath = { ...clamp, easing: Easing.inOut(Easing.quad) };
const ramp = (x: number, start: number, end: number) => interpolate(x, [start, end], [0, 1], breath);
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function beatChoreography(beat: Timeline['beats'][0], measured?: Pick<GeneratedBeatTiming, 'words'>) {
  const words = (measured?.words ?? []).flatMap(({ word, startSec, endSec }) => {
    const start = Math.max(startSec, beat.startSec);
    const end = Math.min(endSec, beat.endSec);
    return end > start ? [{ word, start, end }] : [];
  });
  const cue = (phrase: string, fallback: number) => {
    const target = phrase.split(' ').map(plain);
    const aligned = words.find((_, i) => target.every((token, j) => plain(words[i + j]?.word ?? '') === token));
    return aligned?.start ?? beat.startSec + (beat.endSec - beat.startSec) * fallback;
  };

  return {
    attention: cue('Alo', 0),
    emphasize: cue('mua gói VAR', 0.13),
    glance: cue('thua ba không', 0.47),
    ask: cue('bảo hành không ạ', 0.74),
    track: words.length ? fromWordTimings(words, beat.endSec) : undefined,
  };
}

interface HookProps {
  timeline: Timeline;
  measured?: Pick<GeneratedBeatTiming, 'words'>;
  showSubtitles?: boolean;
}

export const Hook: React.FC<HookProps> = ({ timeline, measured, showSubtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [call, reaction, rewind] = timeline.shots;
  const beat = timeline.beats[0];
  const acting = useMemo(() => beatChoreography(beat, measured), [beat, measured]);
  const time = frame / fps;
  const onCall = frame < call.endFrame;
  const onReaction = frame >= reaction.startFrame && frame < reaction.endFrame;
  const onRewind = frame >= rewind.startFrame;
  const id = onCall ? 'H01' : onReaction ? 'H02' : 'H03';
  const reactionSec = (frame - reaction.startFrame) / fps;
  const rewindFrame = frame - rewind.startFrame;

  const phoneLook = ramp(time, acting.attention - 0.12, acting.attention + 0.05) *
    (1 - ramp(time, acting.emphasize - 0.1, acting.emphasize + 0.14));
  const brow = ramp(time, acting.emphasize - 0.08, acting.emphasize + 0.12) *
    (1 - ramp(time, acting.emphasize + 0.31, acting.emphasize + 0.55));
  const lookMinh = ramp(time, acting.glance - 0.06, acting.glance + 0.12) *
    (1 - ramp(time, acting.ask - 0.13, acting.ask + 0.04));
  const question = ramp(time, acting.ask - 0.06, acting.ask + 0.24);
  const recoil = ramp(reactionSec, 0, 0.13) * (1 - 0.82 * ramp(reactionSec, 0.14, 0.53));
  const eyeDart = ramp(reactionSec, 0, 0.11);
  const callZoom = interpolate(frame, [0, call.endFrame - 1], [2.61, 2.69], breath);
  const settle = ramp(rewindFrame, 0, 9);
  const viewBox = onCall ? stageViewport(231, 982, callZoom)
    : onReaction ? stageViewport(414, 994, 4.96) : masterViewport;

  return (
    <AbsoluteFill style={{ backgroundColor: '#101820' }} data-shot={id}>
      <Audio src={streetAmbience} volume={(f) => (0.065 + 0.025 * ramp(f, call.endFrame - 2, call.endFrame + 5))
        * (1 - ramp(f, rewind.endFrame - 5, rewind.endFrame))} />
      <Sequence from={rewind.startFrame} durationInFrames={rewind.durationFrames} layout="none">
        <Audio src={staticFile('office-english/sfx/rewind_whoosh.wav')}
          volume={(f) => 0.24 * (1 - ramp(f, rewind.durationFrames - 6, rewind.durationFrames))} />
      </Sequence>
      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox} style={onRewind ? {
        transform: `translateX(${-30 * (1 - settle)}px) scale(${1 + 0.22 * (1 - settle)})`,
        filter: `blur(${4.5 * (1 - settle)}px)`,
      } : undefined}>
        <MasterStage state={narrativeState(id)} reaction={onReaction}
          speaker={onRewind ? undefined : { beats: timeline.beats, timeSec: time, fps, viewBox }}
          hungActing={!onRewind ? {
            emotion: 'cold_pro',
            eyeLookX: 0.18 + 0.13 * phoneLook + 0.66 * lookMinh,
            eyeLookY: 0.36 * phoneLook + 0.15 * question - 0.07 * lookMinh,
            browAsymmetry: 3.2 * brow + 1.15 * question,
            headTiltOffset: 4.1 * question - 1.3 * phoneLook,
            headPitchOffset: 3.7 * phoneLook - 1.8 * lookMinh,
            mouthParams: onCall && acting.track && time >= beat.startSec && time < beat.endSec
              ? sampleMouth(acting.track, time) : NEUTRAL_MOUTH,
          } : undefined}
          minhActing={onReaction ? {
            eyeLookX: -0.36 - 0.5 * eyeDart,
            eyeLookY: 0.13 + 0.09 * ramp(reactionSec, 0.32, 0.62),
            headTiltOffset: -1.7 * recoil - 2.1 * eyeDart,
            headPitchOffset: -3.1 * recoil + 2.0 * ramp(reactionSec, 0.37, 0.67),
            squashYOffset: -0.013 * recoil,
            blinkOverride: 0,
          } : undefined} />
      </svg>
      {onRewind && <AbsoluteFill style={{
        alignItems: 'center', justifyContent: 'center', color: '#FFF',
        backgroundColor: `rgba(9, 19, 29, ${0.61 * (1 - ramp(rewindFrame, rewind.durationFrames - 7, rewind.durationFrames - 1))})`,
        fontFamily: VIETNAMESE_FONT_FAMILY, fontSize: 70, fontWeight: 900,
        textShadow: '0 3px 12px #000',
      }}>
        <span style={{ opacity: ramp(rewindFrame, 0, 3) *
          (1 - ramp(rewindFrame, rewind.durationFrames - 7, rewind.durationFrames - 1)) }}>
          ÍT PHÚT TRƯỚC…
        </span>
      </AbsoluteFill>}
      {showSubtitles && onCall && time >= beat.startSec && time < beat.endSec && <Subtitle text={beat.textVn} />}
    </AbsoluteFill>
  );
};

export type HookPreviewProps = Pick<HookProps, 'showSubtitles'> & {
  generated?: Parameters<typeof buildTimeline>[0];
};

export const HookPreview: React.FC<HookPreviewProps> = ({ generated, showSubtitles = false }) => {
  const timeline = useMemo(() => generated ? buildTimeline(generated) : rehearsalTimeline, [generated]);
  return <AbsoluteFill>
    {generated && <Sequence durationInFrames={timeline.shots[0].endFrame} layout="none">
      <Audio src={staticFile(`${AUDIO_BASE}_master_voice.wav`)} />
    </Sequence>}
    <Hook timeline={timeline} measured={generated?.beats.find(({ id }) => id === 'ep05_b00')} showSubtitles={showSubtitles} />
  </AbsoluteFill>;
};
