import React, { useMemo } from 'react';
import { Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import cinematicBassHit from '../../assets/sfx/cinematic_bass_hit.wav';
import plasticStoolCreak from '../../assets/sfx/plastic_stool_creak.wav';
import streetAmbience from '../../assets/sfx/street_ambience.wav';
import synchronizedSigh from '../../assets/sfx/synchronized_sigh.wav';
import { HEIGHT, WIDTH } from '../../series.config';
import { Subtitle } from '../../shared/Subtitle';
import { clamp01 } from '../../shared/shots/armIk';
import {
  EP06_S08_S09_LOCKED_VIEWPORT,
  Ep06MasterStage,
  stageViewport,
} from './MasterStage';
import { prepareScene4, sampleScene4 } from './Scene4Acting';
import type { Ep06Timeline } from './timeline';

/**
 * Scene 4 camera:
 * - S09: Reuses `EP06_S08_S09_LOCKED_VIEWPORT` pixel-for-pixel unchanged across the S08->S09 cut!
 * - S10: Medium two-shot of Hùng and Lực with a subtle controlled push-in on Hùng's final punchline.
 */
function scene4Viewport(shotId: 'S09' | 'S10', s10Push: number): string {
  if (shotId === 'S09') return EP06_S08_S09_LOCKED_VIEWPORT;
  const zoom = 1.24 * (1 + 0.075 * s10Push);
  return stageViewport(495, 1075, zoom);
}

export interface Scene4Props {
  timeline: Ep06Timeline;
  showSubtitles?: boolean;
}

export const Scene4: React.FC<Scene4Props> = ({ timeline, showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const prepared = useMemo(() => prepareScene4(timeline), [timeline]);
  const sample = sampleScene4(timeSec, prepared);
  const viewBox = scene4Viewport(sample.shotId, sample.s10Push);

  const s10 = timeline.shots[12];
  const b13 = timeline.beats[12];
  const dropFrame = Math.round(timeline.cues.s09DropSec * fps);
  const b13StartFrame = Math.round(b13.startSec * fps);
  const sighDurFrames = Math.min(Math.round(1.05 * fps), Math.max(8, b13StartFrame - dropFrame - 2));
  const bassHitFrame = Math.round(timeline.cues.s10KhoDiemSec * fps);
  const ambienceStart = dropFrame + Math.round(0.25 * fps);
  const ambienceDur = Math.max(1, s10.endFrame - ambienceStart);

  const isSpeakingAt = (absFrame: number) => {
    const t = absFrame / fps;
    return timeline.beats.some((b) => t >= b.startSec && t < b.endSec);
  };

  return (
    <>
      {/* Brief dead silence from s09.startFrame -> dropFrame (emotional music abruptly cut off at S08 end).
          Ordinary street ambience restores right after the synchronized sigh. */}
      <Sequence from={ambienceStart} durationInFrames={ambienceDur} layout="none">
        <Audio
          src={streetAmbience}
          volume={(f) => {
            const absF = ambienceStart + f;
            const inFade = clamp01(f / (0.35 * fps));
            const duck = isSpeakingAt(absF) ? 0.58 : 1;
            return 0.072 * inFade * duck;
          }}
        />
      </Sequence>

      {/* S09: Exaggerated synchronized sigh of relief — fades out cleanly BEFORE Hùng speaks b13
          so there is zero duplicated sigh overlap with the recorded voice. */}
      <Sequence from={dropFrame} durationInFrames={sighDurFrames} layout="none">
        <Audio
          src={synchronizedSigh}
          volume={(f) => 0.62 * clamp01((sighDurFrames - f) / Math.max(1, 0.15 * fps))}
        />
      </Sequence>

      {/* S09: Subtle plastic-stool creak as both slump backward */}
      <Sequence from={dropFrame + 1} durationInFrames={Math.round(0.45 * fps)} layout="none">
        <Audio src={plasticStoolCreak} volume={0.34} />
      </Sequence>

      {/* S10: Short cinematic bass impact precisely on "kho điểm" */}
      <Sequence
        from={bassHitFrame}
        durationInFrames={Math.max(1, s10.endFrame - bassHitFrame)}
        layout="none"
      >
        <Audio src={cinematicBassHit} volume={0.62} />
      </Sequence>

      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
        <Ep06MasterStage
          acting={sample.acting}
          speaker={{
            beats: timeline.beats,
            timeSec,
            fps,
            viewBox,
          }}
        />
      </svg>

      {showSubtitles && <Subtitle text={sample.activeText} />}
    </>
  );
};
