import React from 'react';
import { Audio, interpolate, Sequence, useVideoConfig } from 'remotion';
import comedicSting from '../../assets/sfx/comedic_sting.wav';
import type { DialogueBeat } from '../../shared/types';
import epicChoirFail from './audio/music/epic_choir_fail.wav';
import heroChoir from './audio/music/hero_choir_short.wav';
import sadHero from './audio/music/sad_hero.wav';
import westernStandoff from './audio/music/western_standoff.wav';
import { S33_LIVE_SEC, type Ep09Shot } from './shots';

const dbToGain = (db: number) => Math.pow(10, db / 20);
/** Extra attenuation while someone is speaking, and the ramp into / out of it. */
const DUCK_DB = -8;
const DUCK_RAMP_SEC = 0.1;

const duckDbAt = (timeSec: number, beats: readonly DialogueBeat[]) =>
  Math.min(
    0,
    ...beats.map((b) =>
      interpolate(
        timeSec,
        [(b.startSec ?? 0) - DUCK_RAMP_SEC, b.startSec ?? 0, b.endSec ?? 0, (b.endSec ?? 0) + DUCK_RAMP_SEC],
        [0, DUCK_DB, DUCK_DB, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    )
  );

interface Cue {
  key: string;
  src: string;
  fromSec: number;
  toSec: number;
  gainDb: number;
  loop?: boolean;
  fadeInSec?: number;
  fadeOutSec?: number;
}

export const Ep09Music: React.FC<{ shots: readonly Ep09Shot[]; beats: readonly DialogueBeat[]; totalSec: number }> = ({
  shots,
  beats,
  totalSec,
}) => {
  const { fps } = useVideoConfig();
  const at = (id: string) => shots.find((s) => s.id === id)?.startSec ?? 0;
  const freezeSec = at('S33') + S33_LIVE_SEC;

  const cues: Cue[] = [
    { key: 'hero_choir', src: heroChoir, fromSec: at('S06'), toSec: at('S06') + 1.2, gainDb: -4 },
    // Choir build as long as b11, then the trombone tail in the pause (no dialogue, so no ducking there).
    { key: 'epic_choir_fail', src: epicChoirFail, fromSec: at('S13'), toSec: totalSec, gainDb: -4 },
    { key: 'western_standoff', src: westernStandoff, fromSec: at('S16'), toSec: at('S16') + 3, gainDb: -6 },
    // Sad hero: cut dead at S30, back softly at S32 until the freeze.
    { key: 'sad_hero', src: sadHero, fromSec: at('S29'), toSec: at('S30'), gainDb: -6, loop: true },
    { key: 'sad_hero_return', src: sadHero, fromSec: at('S32'), toSec: freezeSec + 0.3, gainDb: -11, loop: true, fadeInSec: 0.8, fadeOutSec: 0.3 },
    { key: 'sting', src: comedicSting, fromSec: freezeSec, toSec: freezeSec + 1.5, gainDb: -4 },
  ];

  return (
    <>
      {cues.map((cue) => {
        const from = Math.round(cue.fromSec * fps);
        const length = Math.max(1, Math.round(cue.toSec * fps) - from);
        return (
          <Sequence key={cue.key} from={from} durationInFrames={length} layout="none">
            <Audio
              src={cue.src}
              loop={cue.loop}
              volume={(f) => {
                const local = f / fps;
                const fadeIn = cue.fadeInSec ? Math.min(1, local / cue.fadeInSec) : 1;
                const fadeOut = cue.fadeOutSec ? Math.max(0, Math.min(1, (length / fps - local) / cue.fadeOutSec)) : 1;
                return dbToGain(cue.gainDb + duckDbAt(from / fps + local, beats)) * fadeIn * fadeOut;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
