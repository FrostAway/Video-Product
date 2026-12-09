import ballNetSfx from '../../assets/sfx/ball_net.wav';
import breakingStingSfx from './breaking_sting.wav';
import cashChingSfx from './cash_ching.wav';
import clothPoofSfx from './cloth_poof.wav';
import clothRustleSfx from '../../assets/sfx/cloth_rustle.wav';
import coughSmallSfx from './cough_small.wav';
import counterTickSfx from './counter_tick.wav';
import crowdCheerSmallSfx from '../../assets/sfx/crowd_cheer_small.wav';
import euroStingSfx from './euro_sting.wav';
import fanSlapSfx from './fan_slap.wav';
import fastTickerSfx from './fast_ticker.wav';
import footstepsLeatherSfx from './footsteps_leather.wav';
import footstepsLeatherFastSfx from './footsteps_leather_fast.wav';
import footstepsSlowSfx from '../../assets/sfx/footsteps_slow.wav';
import iceClinkSfx from '../../assets/sfx/ice_clink.wav';
import keychainJingleSfx from './keychain_jingle.wav';
import newsJingleSfx from './news_jingle.wav';
import panelFlipSfx from './panel_flip.wav';
import panelFlipFastSfx from './panel_flip_fast.wav';
import panelWhooshSfx from './panel_whoosh.wav';
import paperFlutterSfx from './paper_flutter.wav';
import paperSlapSfx from './paper_slap.wav';
import penTapSfx from './pen_tap.wav';
import pocketFlapSfx from './pocket_flap.wav';
import recordScratchSfx from './record_scratch.wav';
import rowSlideSfx from './row_slide.wav';
import sadSpeakerTuneSfx from './sad_speaker_tune.wav';
import sadTromboneSfx from './sad_trombone.wav';
import shoutPunchSfx from './shout_punch.wav';
import startleBoingSfx from './startle_boing.wav';
import swipeSfx from './swipe.wav';
import whistleBlowSfx from './whistle_blow.wav';
import whooshSmallSfx from '../../assets/sfx/whoosh_small.wav';

/**
 * Reusable SFX & jingle exports for the `ban-tin` news branch.
 * `newsJingleSfx` (`news_jingle.wav`) and `euroStingSfx` (`euro_sting.wav`) are code-synthesized
 * placeholders; swap the WAV files later when ElevenLabs Music renders are ready.
 */
export const BAN_TIN_SFX = {
  whistleBlow: whistleBlowSfx,
  shoutPunch: shoutPunchSfx,
  iceClink: iceClinkSfx,
  penTap: penTapSfx,
  counterTick: counterTickSfx,
  panelWhoosh: panelWhooshSfx,
  whooshSmall: whooshSmallSfx,
  newsJingle: newsJingleSfx,
  breakingSting: breakingStingSfx,
  panelFlip: panelFlipSfx,
  keychainJingle: keychainJingleSfx,
  pocketFlap: pocketFlapSfx,
  clothRustle: clothRustleSfx,
  cashChing: cashChingSfx,
  footstepsLeather: footstepsLeatherSfx,
  footstepsLeatherFast: footstepsLeatherFastSfx,
  startleBoing: startleBoingSfx,
  paperFlutter: paperFlutterSfx,
  paperSlap: paperSlapSfx,
  clothPoof: clothPoofSfx,
  crowdCheerSmall: crowdCheerSmallSfx,
  sadTrombone: sadTromboneSfx,
  coughSmall: coughSmallSfx,
  euroSting: euroStingSfx,
  fanSlap: fanSlapSfx,
  panelFlipFast: panelFlipFastSfx,
  ballNet: ballNetSfx,
  footstepsSlow: footstepsSlowSfx,
  fastTicker: fastTickerSfx,
  sadSpeakerTune: sadSpeakerTuneSfx,
  rowSlide: rowSlideSfx,
  recordScratch: recordScratchSfx,
  swipe: swipeSfx,
} as const;
