import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { ActView } from './acts/ActView';
import { AUDIO_SRC } from './constants';
import { ACTS, act, type ActNumber } from './timeline/timeline';

/** Master composition: the full 5400-frame MV. */
export const ALittleLessFar: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Audio src={staticFile(AUDIO_SRC)} />
    {ACTS.map((a) => (
      <Sequence key={a.key} from={a.from} durationInFrames={a.durationInFrames} name={`Act ${a.n} · ${a.name}`}>
        <ActView n={a.n} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export interface ALittleLessFarActProps {
  act: ActNumber;
  [key: string]: unknown;
}

/** One act on its own, with the matching slice of the audio (for faster review renders). */
export const ALittleLessFarAct: React.FC<ALittleLessFarActProps> = ({ act: n }) => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Audio src={staticFile(AUDIO_SRC)} trimBefore={act(n).from} />
    <ActView n={n} />
  </AbsoluteFill>
);
