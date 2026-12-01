import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { act, shotsInAct, type ActNumber } from '../timeline/timeline';
import { getShotComponent } from './shotRegistry';

/** Renders every shot of one act. Must sit in a Sequence (or composition) that starts at the act. */
export const ActView: React.FC<{ n: ActNumber }> = ({ n }) => {
  const a = act(n);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {shotsInAct(n).map((s) => {
        const ShotComp = getShotComponent(s.n);
        return (
          <Sequence key={s.id} from={s.from - a.from} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.layout}`}>
            <ShotComp shot={s} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
