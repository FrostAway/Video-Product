import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { ACTS, PALETTE, SHOTS, ShotDefinition } from '../constants';
import { ShotS01 } from './act1/ShotS01';
import { ShotS02 } from './act1/ShotS02';
import { ShotS03 } from './act1/ShotS03';
import { ShotS04 } from './act1/ShotS04';
import { ShotS05 } from './act1/ShotS05';
import { ShotS06 } from './act1/ShotS06';
import { ShotS07 } from './act1/ShotS07';

const ACT1_FROM = ACTS.act1.from;
const ACT1_SHOTS = SHOTS.filter((s) => s.act === 1);

const ShotPlaceholder: React.FC<{ shot: ShotDefinition }> = ({ shot }) => (
  <AbsoluteFill
    style={{
      backgroundColor: PALETTE.nightBlue,
      alignItems: 'center',
      justifyContent: 'center',
      color: PALETTE.morningSun,
      fontFamily: '"Inter", "Segoe UI", sans-serif',
    }}
  >
    <div
      style={{
        fontSize: 42,
        fontWeight: 600,
        letterSpacing: '0.18em',
        opacity: 0.85,
      }}
    >
      {shot.id}
    </div>
    <div style={{ fontSize: 20, marginTop: 10, opacity: 0.55 }}>
      {shot.label} ({shot.startFrame}–{shot.endFrame}f)
    </div>
  </AbsoluteFill>
);

const SHOT_COMPONENTS: Record<string, React.FC> = {
  S01: ShotS01,
  S02: ShotS02,
  S03: ShotS03,
  S04: ShotS04,
  S05: ShotS05,
  S06: ShotS06,
  S07: ShotS07,
};

export const Act1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17' }}>
      {ACT1_SHOTS.map((shot) => {
        const ShotComp = SHOT_COMPONENTS[shot.id];
        return (
          <Sequence
            key={shot.id}
            from={shot.startFrame - ACT1_FROM}
            durationInFrames={shot.endFrame - shot.startFrame}
            name={shot.id}
          >
            {ShotComp ? <ShotComp /> : <ShotPlaceholder shot={shot} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
