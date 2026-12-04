import React, { useMemo } from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import blingWav from '../../assets/sfx/bling.wav';
import bookSlamWav from '../../assets/sfx/book_slam.wav';
import caneTapWav from '../../assets/sfx/cane_tap.wav';
import comedicStingWav from '../../assets/sfx/comedic_sting.wav';
import cricketsWav from '../../assets/sfx/crickets.wav';
import crowCawWav from '../../assets/sfx/crow_caw.wav';
import dingWav from '../../assets/sfx/ding.wav';
import dunDunDunnnWav from '../../assets/sfx/dun_dun_dunnn.wav';
import enginePassByWav from '../../assets/sfx/engine_pass_by.wav';
import engineRevWav from '../../assets/sfx/engine_rev.wav';
import glassShatterWav from '../../assets/sfx/glass_shatter.wav';
import kettleWhistleWav from '../../assets/sfx/kettle_whistle.wav';
import markerSqueakWav from '../../assets/sfx/marker_squeak.wav';
import nightInsectsWav from '../../assets/sfx/night_insects.wav';
import penScratchWav from '../../assets/sfx/pen_scratch.wav';
import popWav from '../../assets/sfx/pop.wav';
import pourSpillWav from '../../assets/sfx/pour_spill.wav';
import powerOffWav from '../../assets/sfx/power_off.wav';
import radioStaticWav from '../../assets/sfx/radio_static.wav';
import runningStepsWav from '../../assets/sfx/running_steps.wav';
import streetAmbienceWav from '../../assets/sfx/street_ambience.wav';
import swooshWav from '../../assets/sfx/swoosh.wav';
import tableSlapWav from '../../assets/sfx/table_slap.wav';
import whooshRiseWav from '../../assets/sfx/whoosh_rise.wav';
import mafiaStingWav from '../../assets/music/mafia_sting.wav';
import { AUDIO_ASSETS, type AudioAssetId } from '../audio/audioAssets';
import type { DialogueBeat } from '../types';
import {
  computeAmbienceCrossfade,
  computeDuckedAmbienceVolume,
  resolveShotSfxCues,
  type SfxCue,
} from './sfx';
import { resolveAnchorSec } from './timing';
import type { Shot } from './types';

/**
 * Bundled URLs for generated audio assets.
 * Assets not yet present on disk (e.g. `mafia_sting` while awaiting ElevenLabs permission)
 * are gracefully skipped at playback time while keeping cue definitions intact in shot lists.
 */
const AUDIO_ASSET_URLS: Partial<Record<AudioAssetId, string>> = {
  dun_dun_dunnn: dunDunDunnnWav,
  pour_spill: pourSpillWav,
  table_slap: tableSlapWav,
  glass_shatter: glassShatterWav,
  power_off: powerOffWav,
  bling: blingWav,
  book_slam: bookSlamWav,
  cane_tap: caneTapWav,
  comedic_sting: comedicStingWav,
  crickets: cricketsWav,
  crow_caw: crowCawWav,
  ding: dingWav,
  marker_squeak: markerSqueakWav,
  pen_scratch: penScratchWav,
  kettle_whistle: kettleWhistleWav,
  pop: popWav,
  radio_static: radioStaticWav,
  running_steps: runningStepsWav,
  street_ambience: streetAmbienceWav,
  swoosh: swooshWav,
  whoosh_rise: whooshRiseWav,
  night_insects: nightInsectsWav,
  mafia_sting: mafiaStingWav,
  engine_rev: engineRevWav,
  engine_pass_by: enginePassByWav,
  ep01_b29_phone: staticFile(
    'quan-tra-da/audio/ep01-mua-tai_beats/ep01_b29_phone.wav'
  ),
};

export interface AudioCuesProps {
  /** All shots in the episode (their `cues` are collected & resolved automatically). */
  shots: readonly Shot[];
  /** Dialogue beats used to resolve cue anchors and drive ambience ducking. */
  beats: readonly DialogueBeat[];
  /** Global timestamp (seconds) where the Tag starts (crossfade `street_ambience` -> `night_insects`). */
  tagStartSec?: number;
  /** Disable ambience beds if needed for solo preview. */
  disableAmbience?: boolean;
  /** Optional episode-specific gain envelope for the street ambience. */
  streetGainAtTime?: (timeSec: number) => number;
}

/**
 * Plays all shot SFX/music cues from `AUDIO_ASSETS` (honoring each asset's `gainDb`)
 * plus looping `street_ambience` (Scenes 1–4) crossfading into `night_insects` (Tag)
 * with automatic -6 dB dialogue ducking.
 */
export const AudioCues: React.FC<AudioCuesProps> = ({
  shots,
  beats,
  tagStartSec,
  disableAmbience = false,
  streetGainAtTime,
}) => {
  const { fps } = useVideoConfig();

  const resolvedCues = useMemo(() => {
    const rawCues: SfxCue[] = [];
    for (const shot of shots) {
      if (!shot.cues) continue;
      for (const cue of shot.cues) {
        const startSec = resolveAnchorSec(
          cue.at,
          beats,
          `AudioCues(${shot.id}.${cue.id})`
        );
        rawCues.push({
          id: cue.id,
          startSec,
          gainOffsetDb: cue.gainOffsetDb,
        });
      }
    }
    return resolveShotSfxCues(rawCues);
  }, [shots, beats]);

  const streetAsset = AUDIO_ASSETS.street_ambience;
  const nightAsset = AUDIO_ASSETS.night_insects;

  return (
    <>
      {/* Looping street ambience (Scenes 1–4) with dialogue ducking & Tag crossfade */}
      {!disableAmbience && AUDIO_ASSET_URLS.street_ambience && (
        <Audio
          src={AUDIO_ASSET_URLS.street_ambience}
          loop
          volume={(f) => {
            const t = f / fps;
            const ducked = (streetGainAtTime?.(t) ?? 1) * computeDuckedAmbienceVolume(
              t,
              beats,
              streetAsset.gainDb
            );
            if (tagStartSec === undefined) return ducked;
            const { streetWeight } = computeAmbienceCrossfade(t, tagStartSec);
            return ducked * streetWeight;
          }}
        />
      )}

      {/* Looping night insects (Tag) with dialogue ducking & Tag crossfade */}
      {!disableAmbience &&
        tagStartSec !== undefined &&
        AUDIO_ASSET_URLS.night_insects && (
          <Audio
            src={AUDIO_ASSET_URLS.night_insects}
            loop
            volume={(f) => {
              const t = f / fps;
              const ducked = computeDuckedAmbienceVolume(
                t,
                beats,
                nightAsset.gainDb
              );
              const { nightWeight } = computeAmbienceCrossfade(t, tagStartSec);
              return ducked * nightWeight;
            }}
          />
        )}

      {/* One-shot SFX & music cues */}
      {resolvedCues.map((cue, idx) => {
        const src = AUDIO_ASSET_URLS[cue.id];
        if (!src) return null;
        const fromFrame = Math.max(0, Math.round(cue.startSec * fps));
        const durationInFrames = Math.max(
          1,
          Math.ceil(cue.asset.durationSec * fps)
        );
        return (
          <Sequence
            key={`${cue.id}-${fromFrame}-${idx}`}
            from={fromFrame}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <Audio src={src} volume={cue.volume} />
          </Sequence>
        );
      })}
    </>
  );
};
