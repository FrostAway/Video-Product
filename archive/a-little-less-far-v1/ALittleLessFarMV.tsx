import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, Track } from 'remotion';
import { ACTS, AUDIO_PATH } from './constants';
import { SubtitleOverlay } from './components/SubtitleOverlay';
import { Act1 } from './scenes/Act1';
import { Act2 } from './scenes/Act2';
import { Act3 } from './scenes/Act3';
import { Act4 } from './scenes/Act4';

export const ALittleLessFarMV: React.FC = () => {
  return (
    <>
      <AbsoluteFill>
        <Audio src={staticFile(AUDIO_PATH)} />
      
        <Sequence
          from={ACTS.act1.from}
          durationInFrames={ACTS.act1.durationInFrames}
          name="Act 1"
        >
          <Act1 />
        </Sequence>
      
        <Sequence
          from={ACTS.act2.from}
          durationInFrames={ACTS.act2.durationInFrames}
          name="Act 2"
        >
          <Act2 />
        </Sequence>
      
        <Sequence
          from={ACTS.act3.from}
          durationInFrames={ACTS.act3.durationInFrames}
          name="Act 3"
        >
          <Act3 />
        </Sequence>
      
        <Sequence
          from={ACTS.act4.from}
          durationInFrames={ACTS.act4.durationInFrames}
          name="Act 4"
        >
          <Act4 />
        </Sequence>
      
        <SubtitleOverlay />
      </AbsoluteFill>
      <Track />
    </>
  );
};
