import React from 'react';
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { fromWordTimings, sampleMouth, sampleSpeechCoupling } from '@pinla/character-kit/lipsync';
import { HEIGHT, WIDTH } from '../../series.config';
import { EpisodeEndCard } from '../../shared/EndCard';
import { EpisodeWatermark } from '../../shared/EpisodeWatermark';
import { Subtitle, VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { AudioCues } from '../../shared/shots';
import cupClinks from '../../assets/sfx/pour_spill.wav';
import runningSteps from '../../assets/sfx/running_steps.wav';
import brushScratch from '../../assets/sfx/pen_scratch.wav';
import bookHandling from '../../assets/sfx/book_slam.wav';
import type { SeriesEpisodeProps, SpeakerId } from '../../shared/types';
import { MasterStage } from './MasterStage';
import { scene1Performance } from './Scene1Acting';
import { scene1Camera } from './Scene1Camera';
import { SCENE2_GLASS_CONTACT_OFFSET, SCENE2_LAUGH_OFFSET, SCENE2_STEPS, scene2Performance } from './Scene2Acting';
import { scene2Camera } from './Scene2Camera';
import { BRUSH_STROKES } from './Excavation';
import { scene3Performance } from './Scene3Acting';
import { scene3Camera } from './Scene3Camera';
import { counterDeparture, S41_LEDGER_PICKUP, S42_FOOTFALLS, S52_TUAN_LAUGH, scene4Performance } from './Scene4Acting';
import { scene4Camera } from './Scene4Camera';
import { EP04_BEATS, EP04_END_CARD_FRAME, EP04_RESOLVED_SHOTS, EP04_SHOTS, SCENE1_SLAP_FRAME,
  SCENE4_FREEZE_LEAD, SCENE4_NOTE_CONTACT, ep04AlignedPhrase, ep04Words } from './timeline';

export const EP04_USE_AUDIO = true;
const voice = 'quan-tra-da/audio/ep04-do-goc-quay-thoi_master_voice.wav';
const tracks = new Map(EP04_BEATS.map((beat) => [beat.id, fromWordTimings(ep04Words(beat.id), beat.endSec)]));
const closedMouth = { open: 0, width: 0.48, press: 0.4, round: 0, teeth: 0, tongue: 0, tuck: 0 };
const scene1End = EP04_RESOLVED_SHOTS[13].endFrame;
const reaction = EP04_RESOLVED_SHOTS[13];
const entranceStart = EP04_RESOLVED_SHOTS[15].startFrame;
const glassContact = EP04_RESOLVED_SHOTS[17].startFrame + SCENE2_GLASS_CONTACT_OFFSET;
const laughStart = EP04_RESOLVED_SHOTS[25].startFrame + SCENE2_LAUGH_OFFSET;
const scene2End = EP04_RESOLVED_SHOTS[25].endFrame;
const archaeology = EP04_RESOLVED_SHOTS[34];
const tuanChuckle = 'quan-tra-da/audio/ep03-tra-gop-diem_beats/ep03_b16.wav';
const paymentStart = EP04_RESOLVED_SHOTS.find(({ shot }) => shot.id === 'S42')!.startFrame;
const departureStart = EP04_RESOLVED_SHOTS[40].startFrame;
const paymentNoteContact = EP04_RESOLVED_SHOTS[42].startFrame + SCENE4_NOTE_CONTACT;
const groupLaughStart = EP04_RESOLVED_SHOTS[51].startFrame + S52_TUAN_LAUGH;
const endingFreeze = EP04_RESOLVED_SHOTS[53].startFrame + SCENE4_FREEZE_LEAD;

function streetGainAtTime(time: number) {
  if (time >= archaeology.startSec && time < archaeology.endSec) {
    const fade = Math.min(1, (time - archaeology.startSec) / 0.12, (archaeology.endSec - time) / 0.13);
    return 1 - 0.68 * fade;
  }
  if (time < reaction.startSec || time >= reaction.endSec) return 1;
  const fade = Math.min(1, (time - reaction.startSec) / 0.15, (reaction.endSec - time) / 0.18);
  return 1 - 0.28 * fade;
}

const StageTitle: React.FC<{ children: string; ending?: boolean, color?: string }> = ({ children, ending = false, color = null }) => (
  <text
    x={WIDTH / 2}
    y={HEIGHT * 0.26}
    textAnchor="middle"
    fontFamily={VIETNAMESE_FONT_FAMILY}
    fontSize={72}
    fontWeight={800}
    fill={!color ? (ending ? '#FFD600' : '#FFFFFF') : color}
    stroke="#1A1A1A"
    strokeWidth={8}
    paintOrder="stroke"
  >
    {children}
  </text>
);

export const Ep04: React.FC<SeriesEpisodeProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  if (frame >= EP04_END_CARD_FRAME) {
    return (
      <AbsoluteFill>
        <svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ display: 'block' }}>
          <EpisodeEndCard shotTimeSec={(frame - EP04_END_CARD_FRAME) / fps} />
        </svg>
      </AbsoluteFill>
    );
  }

  const shot = EP04_RESOLVED_SHOTS.find(({ endFrame }) => frame < endFrame)!;
  const inScene1 = frame < scene1End;
  const inScene2 = !inScene1 && frame < scene2End;
  const inScene3 = frame >= scene2End && frame < paymentStart;
  const inScene4 = frame >= paymentStart;
  const activeBeat = EP04_BEATS.find(({ startSec, endSec }) => time >= startSec && time < endSec);
  const sampleSpeech = (speaker: SpeakerId) => {
    const track = activeBeat?.speakerId === speaker ? tracks.get(activeBeat.id) : undefined;
    if (!track) return { mouthParams: closedMouth };
    const coupling = sampleSpeechCoupling(track, time);
    const lockSitting = speaker === 'hung' || speaker === 'tuan';
    return {
      mouthParams: sampleMouth(track, time),
      speechCoupling: lockSitting ? { ...coupling, breathBoost: 0 } : coupling,
    };
  };
  const frozen = frame >= endingFreeze;
  const stageFrame = frozen ? endingFreeze : frame;
  const framing = shot.shot.framing;
  const insert = framing.preset === 'INSERT';
  const acting = inScene1 && !insert ? scene1Performance(time, sampleSpeech) : undefined;
  const nextDay = inScene2 && !insert ? scene2Performance(frame, sampleSpeech) : undefined;
  const history = inScene3 && !insert ? scene3Performance(frame, sampleSpeech) : undefined;
  const departure = shot.shot.id === 'S41' ? counterDeparture(frame) : undefined;
  const paymentScene = inScene4 && !insert ? scene4Performance(stageFrame, sampleSpeech) : undefined;
  const camera = paymentScene ? scene4Camera(shot, stageFrame, paymentScene)
    : history ? scene3Camera(shot, frame) : nextDay ? scene2Camera(shot, frame, nextDay)
    : inScene1 && !insert ? scene1Camera(shot, frame) : undefined;

  return (
    <AbsoluteFill>
      {EP04_USE_AUDIO && (
        <>
          <Audio src={staticFile(voice)} />
          <AudioCues shots={EP04_SHOTS} beats={EP04_BEATS} streetGainAtTime={streetGainAtTime} />
          {/* Short ice transients from the existing glass audio, placed on the two settling taps. */}
          <Sequence from={SCENE1_SLAP_FRAME + 1} durationInFrames={3} layout="none">
            <Audio src={cupClinks} trimBefore={Math.floor(0.55 * fps)} volume={(f) => [0.15, 0.12, 0.035][f] ?? 0} />
          </Sequence>
          <Sequence from={SCENE1_SLAP_FRAME + 4} durationInFrames={3} layout="none">
            <Audio src={cupClinks} trimBefore={Math.floor(0.88 * fps)} volume={(f) => [0.09, 0.08, 0.025][f] ?? 0} />
          </Sequence>
          {SCENE2_STEPS.map((offset, index) => (
            <Sequence key={offset} from={entranceStart + offset} durationInFrames={3} layout="none">
              <Audio src={runningSteps} trimBefore={Math.floor((0.04 + 0.2 * (index % 5)) * fps)}
                volume={(f) => ([0.23, 0.21, 0.07][f] ?? 0) * (1 - index * 0.065)} />
            </Sequence>
          ))}
          <Sequence from={glassContact} durationInFrames={4} layout="none">
            <Audio src={cupClinks} trimBefore={Math.floor(0.55 * fps)} volume={(f) => [0.38, 0.30, 0.14, 0.035][f] ?? 0} />
          </Sequence>
          {/* Reuse Tuấn's isolated chuckle before the first spoken word of ep03_b16. */}
          <Sequence from={laughStart} durationInFrames={Math.round(0.63 * fps)} layout="none">
            <Audio src={staticFile(tuanChuckle)} trimBefore={Math.round(0.06 * fps)}
              volume={(f) => 0.8 * Math.min(1, (f + 1) / 2, Math.max(0, (0.63 * fps - f) / 3))} />
          </Sequence>
          {BRUSH_STROKES.map(({ start, end }) => (
            <Sequence key={start} from={archaeology.startFrame + start} durationInFrames={end - start} layout="none">
              <Audio src={brushScratch} volume={(f) => 0.14 * Math.sin(Math.PI * f / (end - start))} />
            </Sequence>
          ))}
          <Sequence from={departureStart + S41_LEDGER_PICKUP} durationInFrames={6} layout="none">
            <Audio src={bookHandling} trimBefore={2} volume={(f) => 0.09 * (1 - f / 6)} />
          </Sequence>
          {S42_FOOTFALLS.map((offset, i) => (
            <Sequence key={offset} from={paymentStart + offset} durationInFrames={3} layout="none">
              <Audio src={runningSteps} trimBefore={Math.floor((0.44 + 0.2 * i) * fps)} volume={(f) => 0.15 * (1 - f / 3)} />
            </Sequence>
          ))}
          <Sequence from={paymentNoteContact - 4} durationInFrames={10} layout="none">
            <Audio src={brushScratch} volume={(f) => 0.16 * Math.sin(Math.PI * (f + 1) / 11)} />
          </Sequence>
          <Sequence from={groupLaughStart} durationInFrames={21} layout="none">
            <Audio src={staticFile(tuanChuckle)} trimBefore={Math.round(0.03 * fps)}
              volume={(f) => 0.74 * Math.min(1, (f + 1) / 2, (21 - f) / 4)} />
          </Sequence>
        </>
      )}
      <svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ display: 'block' }}>
        {insert ? framing.render({
          frame, fps, timeSec: time, shotFrame: frame - shot.startFrame,
          shotTimeSec: (frame - shot.startFrame) / fps, shotDurationSec: shot.durationFrames / fps,
          shotProgress: (frame - shot.startFrame) / shot.durationFrames,
          atKeyword: (beatId, phrase) => {
            const at = ep04AlignedPhrase(beatId, phrase);
            if (at === undefined) throw new Error(`Unaligned EP04 insert cue: ${beatId} / ${phrase}`);
            return at;
          },
        }) : (
          <Freeze frame={stageFrame} active={frozen}>
            <MasterStage sampleSpeech={sampleSpeech} camera={camera} acting={acting} nextDay={nextDay} history={history}
              departure={departure} paymentScene={paymentScene} />
          </Freeze>
        )}
        {shot.shot.id === 'S15' && <StageTitle color='#19ff38'>MỘT NGÀY SAU…</StageTitle>}
        {frozen && <StageTitle ending color='#19ff38'>DO GÓC QUAY THÔI!</StageTitle>}
      </svg>
      <EpisodeWatermark />
      {showSubtitles && <Subtitle text={activeBeat?.textVn} />}
    </AbsoluteFill>
  );
};
