import React from 'react';
import { Audio, Sequence, useVideoConfig } from 'remotion';
import chairScrapeShortSfx from '../../assets/sfx/chair_scrape_short.wav';
import cameraShutterSfx from '../../assets/sfx/camera_shutter.wav';
import capClickSfx from '../../assets/sfx/cap_click.wav';
import comedicStingSfx from '../../assets/sfx/comedic_sting.wav';
import footstepsSoftSfx from '../../assets/sfx/footsteps_soft.wav';
import zoomBoingSfx from '../../assets/sfx/zoom_boing.wav';
import tinyTickSfx from '../../assets/sfx/tiny_tick.wav';
import cricketsSfx from '../../assets/sfx/crickets.wav';
import fanTapSfx from '../../assets/sfx/fan_tap.wav';
import iceClinkSfx from '../../assets/sfx/ice_clink.wav';
import paperTapSfx from '../../assets/sfx/paper_tap.wav';
import popSfx from '../../assets/sfx/pop.wav';
import streetAmbienceSfx from '../../assets/sfx/street_ambience.wav';
import swooshSfx from '../../assets/sfx/swoosh.wav';
import sweatDripSfx from '../../assets/sfx/sweat_drip.wav';
import tableSlapSfx from '../../assets/sfx/table_slap.wav';
import walletSlapSfx from '../../assets/sfx/wallet_slap.wav';
import bigDrumHitSfx from '../../assets/sfx/big_drum_hit.wav';
import bookOpenSfx from '../../assets/sfx/book_open.wav';
import briefcaseClickSfx from '../../assets/sfx/briefcase_click.wav';
import glassShatterSfx from '../../assets/sfx/glass_shatter.wav';
import gulpSfx from '../../assets/sfx/gulp.wav';
import highlightDingSfx from '../../assets/sfx/highlight_ding.wav';
import iceSpillSfx from '../../assets/sfx/ice_spill.wav';
import lightOffClickSfx from '../../assets/sfx/light_off_click.wav';
import markerSqueakSfx from '../../assets/sfx/marker_squeak.wav';
import pageFlipFastSfx from '../../assets/sfx/page_flip_fast.wav';
import sadTromboneShortSfx from '../../assets/sfx/sad_trombone_short.wav';
import seedCrackSfx from '../../assets/sfx/seed_crack.wav';
import thighSlapSfx from '../../assets/sfx/thigh_slap.wav';
import tingSparkleSfx from '../../assets/sfx/ting_sparkle.wav';
import wireCreakSfx from '../../assets/sfx/wire_creak.wav';
import whooshSmallSfx from '../../assets/sfx/whoosh_small.wav';
import paperFlutterSfx from '../../ban-tin/sfx/paper_flutter.wav';
import type { Ep08Shot } from './shots';

/** [file, shot, seconds after the shot starts, volume, optional length in seconds (cuts a long bed short)] */
const CUES: ReadonlyArray<
  readonly [src: string, shot: string, delaySec: number, volume: number, lengthSec?: number]
> = [
  [whooshSmallSfx, 'S01', 0, 0.5],
  // Pull-back reveal: one flutter per raised stack, then "tèn tèn".
  [paperFlutterSfx, 'S02', 0.25, 0.55],
  [paperFlutterSfx, 'S02', 0.35, 0.45],
  [paperFlutterSfx, 'S02', 0.45, 0.4],
  [sadTromboneShortSfx, 'S02', 0.55, 0.5],
  [bigDrumHitSfx, 'S03', 0, 0.7],
  [iceSpillSfx, 'S03', 0.4, 0.55],
  [pageFlipFastSfx, 'S04', 0.35, 0.6],
  [tingSparkleSfx, 'S05', 0.45, 0.45],
  // S08b: zoom-in sting on the "114" chest close-up.
  [zoomBoingSfx, 'S08b', 0, 0.7],
  [seedCrackSfx, 'S09', 0.18, 0.8],
  [lightOffClickSfx, 'S10', 0, 0.65],
  [gulpSfx, 'S13', 0.12, 0.7],
  // Scene 2: sign on its wire, ledger, highlights.
  [wireCreakSfx, 'S15', 0.1, 0.45],
  [bookOpenSfx, 'S16', 0.5, 0.6],
  [highlightDingSfx, 'S17', 0.2, 0.5],
  [highlightDingSfx, 'S17', 0.8, 0.5],
  // Tuấn's two thigh slaps (contact at 55% of each 0.4 s cycle).
  [thighSlapSfx, 'S20', 0.22, 0.8],
  [thighSlapSfx, 'S20', 0.62, 0.8],
  // Scene 3: briefcase, letter, circles.
  [briefcaseClickSfx, 'S21', 0.62, 0.6],
  [markerSqueakSfx, 'S23', 0.3, 0.5],
  [markerSqueakSfx, 'S24', 0.7, 0.5],
  [glassShatterSfx, 'S24', 1.1, 0.7],
  // Scene 4: wallet and the fan.
  [walletSlapSfx, 'S27', 0.72, 0.9],
  [fanTapSfx, 'S28', 1.54, 0.7],
  // Five sticky notes, 3 frames apart.
  [popSfx, 'S30', 0.05, 0.5],
  [popSfx, 'S30', 0.15, 0.5],
  [popSfx, 'S30', 0.25, 0.5],
  [popSfx, 'S30', 0.35, 0.5],
  [popSfx, 'S30', 0.45, 0.5],
  [cricketsSfx, 'S31', 0.1, 0.35, 0.3],
  [cricketsSfx, 'S31', 0.5, 0.35, 0.3],
  // Scene 5.
  [swooshSfx, 'S34', 0.05, 0.5],
  [chairScrapeShortSfx, 'S34', 0.7, 0.6],
  // Climax: the table slam, louder than the other hits.
  [tableSlapSfx, 'S36', 1.16, 1],
  [iceClinkSfx, 'S36', 1.22, 0.6],
  [iceClinkSfx, 'S36', 1.38, 0.4],
  [cricketsSfx, 'S37', 1.0, 0.4, 0.4],
  [seedCrackSfx, 'S38', 0.5, 0.8],
  [paperTapSfx, 'S38', 0.8, 0.7],
  [paperTapSfx, 'S38', 1.0, 0.7],
  [highlightDingSfx, 'S39', 0.6, 0.5],
  [pageFlipFastSfx, 'S40', 0.85, 0.6],
  [highlightDingSfx, 'S41', 0.8, 0.5],
  [sweatDripSfx, 'S42', 0.3, 0.6],
  [sweatDripSfx, 'S42', 0.7, 0.6],
  // Ending: the cap comes off (S44), he walks out, three squeaks of the marker, the cap goes back on, the photo.
  [capClickSfx, 'S44', 3.3, 0.5],
  [tinyTickSfx, 'S44', 3.73, 0.5],
  [footstepsSoftSfx, 'S45a', 0.5, 0.4],
  [markerSqueakSfx, 'S45b', 0.05, 0.5],
  [markerSqueakSfx, 'S45b', 0.65, 0.5],
  [markerSqueakSfx, 'S45b', 1.55, 0.5],
  [capClickSfx, 'S47', 0.58, 0.6],
  [cameraShutterSfx, 'S48', 0.53, 0.7],
  [comedicStingSfx, 'S48', 0.6, 0.8],
];

/** Street bed: dips in S31, dead silent (0.2 s fade) from the start of S37 until S38. */
const AMBIENCE_VOLUME = 0.1;

export const Ep08Sfx: React.FC<{ shots: Ep08Shot[] }> = ({ shots }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio
        src={streetAmbienceSfx}
        loop
        volume={(f) => {
          const t = f / fps;
          const at = (id: string) => shots.find((s) => s.id === id)?.startSec ?? Infinity;
          const quiet = Math.min(1, Math.max(0, (t - at('S37')) / 0.2)) * (t < at('S38') ? 1 : 0);
          const dip = t >= at('S31') && t < at('S32') ? 0.35 : 1;
          return AMBIENCE_VOLUME * dip * (1 - quiet);
        }}
      />
      {CUES.map(([src, shot, delaySec, volume, lengthSec], i) => {
        const startSec = shots.find((s) => s.id === shot)?.startSec ?? 0;
        return (
          <Sequence
            key={i}
            from={Math.round((startSec + delaySec) * fps)}
            durationInFrames={lengthSec ? Math.round(lengthSec * fps) : undefined}
            layout="none"
          >
            <Audio src={src} volume={volume} />
          </Sequence>
        );
      })}
    </>
  );
};
