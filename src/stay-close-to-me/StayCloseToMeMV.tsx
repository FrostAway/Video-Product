import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { FilmGrainOverlay } from './components/FilmGrainOverlay';
import { LyricSubtitleOverlay } from './components/LyricSubtitleOverlay';
import { MV_CONFIG, getSceneById } from './timeline';
import { Scene01Intro } from './scenes/Scene01Intro';
import { Scene02Verse1 } from './scenes/Scene02Verse1';
import { Scene03PreChorus1 } from './scenes/Scene03PreChorus1';
import { Scene04Chorus1 } from './scenes/Scene04Chorus1';
import { Scene05Verse2 } from './scenes/Scene05Verse2';
import { Scene06PreChorus2 } from './scenes/Scene06PreChorus2';
import { Scene07Chorus2 } from './scenes/Scene07Chorus2';
import { Scene08Rap } from './scenes/Scene08Rap';
import { Scene09Bridge } from './scenes/Scene09Bridge';
import { Scene10FinalChorus } from './scenes/Scene10FinalChorus';
import { Scene11Outro } from './scenes/Scene11Outro';

const scene01 = getSceneById('Scene01-Intro');
const scene02 = getSceneById('Scene02-Verse1');
const scene03 = getSceneById('Scene03-PreChorus1');
const scene04 = getSceneById('Scene04-Chorus1');
const scene05 = getSceneById('Scene05-Verse2');
const scene06 = getSceneById('Scene06-PreChorus2');
const scene07 = getSceneById('Scene07-Chorus2');
const scene08 = getSceneById('Scene08-Rap');
const scene09 = getSceneById('Scene09-Bridge');
const scene10 = getSceneById('Scene10-FinalChorus');
const scene11 = getSceneById('Scene11-Outro');

export const StayCloseToMeMV: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {/* REMINDER: Place your master audio file at public/stay-close-to-me.mp3 */}
      <Audio src={staticFile(MV_CONFIG.audioFile)} />

      <Sequence
        from={scene01.from}
        durationInFrames={scene01.durationInFrames}
        name={scene01.title}
      >
        <Scene01Intro />
      </Sequence>

      <Sequence
        from={scene02.from}
        durationInFrames={scene02.durationInFrames}
        name={scene02.title}
      >
        <Scene02Verse1 />
      </Sequence>

      <Sequence
        from={scene03.from}
        durationInFrames={scene03.durationInFrames}
        name={scene03.title}
      >
        <Scene03PreChorus1 />
      </Sequence>

      <Sequence
        from={scene04.from}
        durationInFrames={scene04.durationInFrames}
        name={scene04.title}
      >
        <Scene04Chorus1 />
      </Sequence>

      <Sequence
        from={scene05.from}
        durationInFrames={scene05.durationInFrames}
        name={scene05.title}
      >
        <Scene05Verse2 />
      </Sequence>

      <Sequence
        from={scene06.from}
        durationInFrames={scene06.durationInFrames}
        name={scene06.title}
      >
        <Scene06PreChorus2 />
      </Sequence>

      <Sequence
        from={scene07.from}
        durationInFrames={scene07.durationInFrames}
        name={scene07.title}
      >
        <Scene07Chorus2 />
      </Sequence>

      <Sequence
        from={scene08.from}
        durationInFrames={scene08.durationInFrames}
        name={scene08.title}
      >
        <Scene08Rap />
      </Sequence>

      <Sequence
        from={scene09.from}
        durationInFrames={scene09.durationInFrames}
        name={scene09.title}
      >
        <Scene09Bridge />
      </Sequence>

      <Sequence
        from={scene10.from}
        durationInFrames={scene10.durationInFrames}
        name={scene10.title}
      >
        <Scene10FinalChorus />
      </Sequence>

      <Sequence
        from={scene11.from}
        durationInFrames={scene11.durationInFrames}
        name={scene11.title}
      >
        <Scene11Outro />
      </Sequence>

      {/* Song lyrics bilingual subtitle (English top, Vietnamese 90% bottom) */}
      <LyricSubtitleOverlay />

      {/* Global analog film grain & subtle vignette */}
      <FilmGrainOverlay />
    </AbsoluteFill>
  );
};
