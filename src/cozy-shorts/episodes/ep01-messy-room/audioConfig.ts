export const ENABLE_VOICEOVER = false;

export const VOICEOVER_FILE = 'cozy-shorts/audio/ep01/vo-ep01.mp3';

export interface VoiceoverWindow {
  id: string;
  startFrame: number;
  endFrame: number;
  lipSync: boolean;
}

export const VOICEOVER_WINDOWS: VoiceoverWindow[] = [
  { id: 'vo-01', startFrame: 144, endFrame: 240, lipSync: true },
  { id: 'vo-02', startFrame: 525, endFrame: 615, lipSync: true },
  { id: 'vo-03', startFrame: 765, endFrame: 820, lipSync: true },
  { id: 'vo-04', startFrame: 930, endFrame: 1005, lipSync: false },
];

export const SFX_FILES = {
  doorClose: 'cozy-shorts/audio/ep01/sfx/door-close.wav',
  clockTick: 'cozy-shorts/audio/ep01/sfx/clock-tick.wav',
  tinyNudge: 'cozy-shorts/audio/ep01/sfx/tiny-nudge.wav',
  lampClick: 'cozy-shorts/audio/ep01/sfx/lamp-click.wav',
  mugPlace: 'cozy-shorts/audio/ep01/sfx/mug-place.wav',
  warmChime: 'cozy-shorts/audio/ep01/sfx/warm-chime.wav',
  ambientBed: 'cozy-shorts/audio/ep01/sfx/cozy-ambient-bed.wav',
} as const;

/**
 * Returns true when `frame` falls inside a `lipSync: true` voiceover window.
 */
export function isLipSyncActiveAtFrame(frame: number): boolean {
  return VOICEOVER_WINDOWS.some(
    (w) => w.lipSync && frame >= w.startFrame && frame <= w.endFrame
  );
}

/**
 * Returns true when `frame` falls inside any voiceover window (for BGM ducking).
 */
export function isVoiceoverSpeakingAtFrame(frame: number): boolean {
  return VOICEOVER_WINDOWS.some(
    (w) => frame >= w.startFrame && frame <= w.endFrame
  );
}
