/** ep09 SFX cues and street ambience. Smash cuts (S03, S08, S20, S30) cut every running tail dead. */
import React from 'react';
import { Audio, interpolate, random, Sequence, useVideoConfig } from 'remotion';
import bigDrum from '../../assets/sfx/big_drum_hit.wav';
import cameraShutter from '../../assets/sfx/camera_shutter.wav';
import clothRustle from '../../assets/sfx/cloth_rustle.wav';
import gulp from '../../assets/sfx/gulp.wav';
import iceClink from '../../assets/sfx/ice_clink.wav';
import laughGroup from '../../assets/sfx/laugh_group.wav';
import chairCreak from '../../assets/sfx/plastic_stool_creak.wav';
import pop from '../../assets/sfx/pop.wav';
import ambience from '../../assets/sfx/street_ambience.wav';
import swoosh from '../../assets/sfx/swoosh.wav';
import tableSlap from '../../assets/sfx/table_slap.wav';
import thighSlap from '../../assets/sfx/thigh_slap.wav';
import type { DialogueBeat } from '../../shared/types';
import { JAW_DROP_SEC, PAT_SEC } from './acting';
import { AT } from './anchors';
import dunDun from './audio/sfx/dun_dun.wav';
import balloonDeflate from './audio/sfx/balloon_deflate.wav';
import crashThud from './audio/sfx/crash_thud.wav';
import cricketChirp from './audio/sfx/cricket_chirp.wav';
import freezeHit from './audio/sfx/freeze_hit.wav';
import jumpLand from './audio/sfx/jump_land.wav';
import leafFall from './audio/sfx/leaf_fall.wav';
import pianoNote from './audio/sfx/piano_note.wav';
import recordScratch from './audio/sfx/record_scratch.wav';
import shoulderPat from './audio/sfx/shoulder_pat.wav';
import sipSound from './audio/sfx/sip.wav';
import swordSwish from './audio/sfx/sword_swish.wav';
import tvZoomWhoosh from './audio/sfx/tv_zoom_whoosh.wav';
import shutterRattle from './audio/sfx/shutter_rattle_down.wav';
import shutterSlam from './audio/sfx/shutter_slam.wav';
import tableTap from './audio/sfx/table_tap.wav';
import tensionDrone from './audio/sfx/tension_drone.wav';
import tinyPuff from './audio/sfx/tiny_puff.wav';
import titleBoom from './audio/sfx/title_boom.wav';
import windGust from './audio/sfx/wind_gust.wav';
import windWhistle from './audio/sfx/wind_whistle.wav';
import { SHUTTER_DROP_SEC } from './props';
import { S35_LIVE_SEC, shotByNum, type Ep09Shot } from './shots';

const dbToGain = (db: number) => Math.pow(10, db / 20);

/** S01: four camera-flash moments in the first 1.2 s (seconds); the white pops share them. */
export const FLASH_TIMES = [0, 1, 2, 3].map((i) => 0.08 + i * 0.27 + random(`ep09-flash-${i}`) * 0.18);
/** S26: the title card flies in once the shutter has been closed for 0.2 s. */
export const TITLE_DELAY_SEC = SHUTTER_DROP_SEC + 0.2;

interface Cue {
  src: string;
  at: number;
  gainDb: number;
  /** Cut at this time (default: the next smash cut, else natural end). */
  until?: number;
  rate?: number;
  loop?: boolean;
}

export const Ep09Sfx: React.FC<{ shots: readonly Ep09Shot[]; beats: readonly DialogueBeat[] }> = ({ shots, beats }) => {
  const { fps } = useVideoConfig();
  const s = (num: number) => shotByNum(shots, num).startSec;
  const smashCuts = [s(3), s(8), s(20), s(30)];
  const freezeSec = s(35) + S35_LIVE_SEC;
  const slamAt = s(26) + SHUTTER_DROP_SEC;

  const cues: Cue[] = [
    ...FLASH_TIMES.map((at) => ({ src: cameraShutter, at, gainDb: -8 })),
    { src: swoosh, at: s(2), gainDb: -4 },
    { src: cricketChirp, at: s(3) + 0.1, gainDb: -8 },
    { src: cricketChirp, at: s(3) + 0.45, gainDb: -8 },
    { src: chairCreak, at: s(4), gainDb: -8 },
    { src: jumpLand, at: s(4) + 0.26, gainDb: -5 },
    { src: tableTap, at: s(4) + 0.65, gainDb: -6 },
    { src: swoosh, at: s(6), gainDb: -4 },
    { src: windGust, at: s(6), gainDb: -9 },
    // "cloth_swish_slow": the rustle pitched down.
    { src: clothRustle, at: s(6) + 0.72, gainDb: -2, rate: 0.55 },
    { src: freezeHit, at: s(7) + 8 / fps, gainDb: -5 },
    { src: swoosh, at: s(10), gainDb: -4 },
    { src: pop, at: s(10), gainDb: -6 },
    { src: tinyPuff, at: s(11) + 0.75, gainDb: -6 },
    { src: tableSlap, at: AT.slam, gainDb: -4 },
    { src: iceClink, at: AT.slam + 0.05, gainDb: -6 },
    { src: iceClink, at: AT.slam + 0.17, gainDb: -10, rate: 1.15 },
    { src: cricketChirp, at: s(15) + 0.85, gainDb: -8 },
    { src: windWhistle, at: s(16), gainDb: -14 },
    // The 3 s standoff cue has ended: whistle and a very quiet drone hold the tension until the S20 smash cut.
    { src: windWhistle, at: s(16) + 3, gainDb: -15, until: s(20), loop: true },
    { src: tensionDrone, at: s(16) + 3, gainDb: -20, until: s(20), loop: true },
    { src: balloonDeflate, at: s(19) + 0.15, gainDb: -10 },
    { src: thighSlap, at: s(20) + 0.06, gainDb: -5 },
    { src: thighSlap, at: s(20) + 0.31, gainDb: -5 },
    // Shared group laughter under the thigh-slap laugh (cut by the S22 whip pan).
    { src: laughGroup, at: s(20), gainDb: 10, until: s(22) },
    { src: swoosh, at: s(22), gainDb: -4 },
    { src: pop, at: s(22) + 0.06, gainDb: -6 },
    { src: crashThud, at: AT.tong, gainDb: -9 },
    { src: gulp, at: s(24) + 0.15, gainDb: -3 },
    { src: shutterRattle, at: s(26), gainDb: -6 },
    { src: shutterSlam, at: slamAt, gainDb: -4 },
    { src: titleBoom, at: s(26) + TITLE_DELAY_SEC, gainDb: -4 },
    { src: bigDrum, at: s(26) + TITLE_DELAY_SEC, gainDb: -10 },
    /* Scene 2 */
    { src: tvZoomWhoosh, at: s(27) + 0.6, gainDb: -8 },
    { src: leafFall, at: s(27) + 0.75, gainDb: -18 },
    { src: swoosh, at: s(28), gainDb: -6 },
    { src: recordScratch, at: s(30), gainDb: -5 },
    { src: swordSwish, at: AT.catMotPhat + 0.05, gainDb: -6 },
    { src: swoosh, at: s(31), gainDb: -6 },
    { src: sipSound, at: s(31) + 0.45, gainDb: -6 },
    ...PAT_SEC.map((at) => ({ src: shoulderPat, at: s(32) + at, gainDb: -6 })),
    { src: pianoNote, at: s(33), gainDb: -10, until: s(34) },
    { src: dunDun, at: s(35) + JAW_DROP_SEC, gainDb: -5 },
    // Lực and Cường laugh after the pull-out (0.6 s); it rides over the freeze and fades with the tail.
    { src: laughGroup, at: s(35) + 0.6, gainDb: 10, until: s(35) + 3.0 },
    { src: freezeHit, at: freezeSec, gainDb: -6 },
  ];

  /*
   * Street ambience: ducked under dialogue; halved in slow-mo and off in S15 and from the shutter slam to S27.
   * Scene 2 is the quiet morning (−40%), cut dead at the S30 record scratch and back at S31.
   */
  const ambienceGain = (timeSec: number) => {
    const duckDb = Math.min(
      0,
      ...beats.map((b) =>
        interpolate(
          timeSec,
          [(b.startSec ?? 0) - 0.15, b.startSec ?? 0, b.endSec ?? 0, (b.endSec ?? 0) + 0.15],
          [0, -8, -8, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      )
    );
    const slowMo = (timeSec >= s(6) && timeSec < s(7)) || (timeSec >= s(19) && timeSec < s(20)) ? 0.5 : 1;
    const silent = (timeSec >= s(15) && timeSec < s(16)) || (timeSec >= s(30) && timeSec < s(31));
    const morning = timeSec >= s(27) ? 0.6 : 1;
    return silent ? 0 : dbToGain(-15 + duckDb) * slowMo * morning;
  };

  return (
    <>
      <Sequence durationInFrames={Math.round(slamAt * fps)} layout="none">
        <Audio src={ambience} loop volume={(f) => ambienceGain(f / fps)} />
      </Sequence>
      <Sequence from={Math.round(s(27) * fps)} layout="none">
        <Audio src={ambience} loop volume={(f) => ambienceGain(s(27) + f / fps)} />
      </Sequence>
      {cues.map((cue, i) => {
        const from = Math.round(cue.at * fps);
        const until = cue.until ?? smashCuts.find((c) => Math.round(c * fps) > from);
        const frames = until === undefined ? undefined : Math.max(1, Math.round(until * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={frames} layout="none">
            <Audio src={cue.src} loop={cue.loop} playbackRate={cue.rate ?? 1} volume={dbToGain(cue.gainDb)} />
          </Sequence>
        );
      })}
    </>
  );
};
