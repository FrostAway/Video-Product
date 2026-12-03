import React, { useMemo } from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import cricketsWav from '../../assets/sfx/crickets.wav';
import dunDunDunnnWav from '../../assets/sfx/dun_dun_dunnn.wav';
import glassShatterWav from '../../assets/sfx/glass_shatter.wav';
import nightInsectsWav from '../../assets/sfx/night_insects.wav';
import pourSpillWav from '../../assets/sfx/pour_spill.wav';
import powerOffWav from '../../assets/sfx/power_off.wav';
import streetAmbienceWav from '../../assets/sfx/street_ambience.wav';
import tableSlapWav from '../../assets/sfx/table_slap.wav';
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
  crickets: cricketsWav,
  street_ambience: streetAmbienceWav,
  night_insects: nightInsectsWav,
  mafia_sting: mafiaStingWav,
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
            const ducked = computeDuckedAmbienceVolume(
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
