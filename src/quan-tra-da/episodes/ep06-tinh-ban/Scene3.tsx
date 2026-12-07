import React, { useMemo } from 'react';
import { Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import runningSteps from '../../assets/sfx/running_steps.wav';
import streetAmbience from '../../assets/sfx/street_ambience.wav';
import swoosh from '../../assets/sfx/swoosh.wav';
import warmFriendshipPiano from '../../assets/sfx/warm_friendship_piano.wav';
import { HEIGHT, WIDTH } from '../../series.config';
import { Subtitle } from '../../shared/Subtitle';
import { clamp01 } from '../../shared/shots/armIk';
import {
  EP06_MASTER_VIEWPORT,
  EP06_S08_S09_LOCKED_VIEWPORT,
  Ep06MasterStage,
  stageViewport,
} from './MasterStage';
import {
  getTuanSeatedHeadCenter,
  prepareScene3,
  sampleScene3,
} from './Scene3Acting';
import type { Ep06Timeline } from './timeline';

const TUAN_SEATED_FACE = getTuanSeatedHeadCenter();

const mix = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

/**
 * Purposeful camera framing for Scene 3:
 * - S06: Medium three-character framing centered on Tuấn (495) between Hùng (278) and Lực (712).
 * - S07: Controlled MCU push-in on Tuấn (center) for his emotional gratitude beat.
 * - S08: Medium-wide for the standing 3-person group hug with a subtle push-in at the embrace peak,
 *        then smoothly locking into `EP06_S08_S09_LOCKED_VIEWPORT` before Tuấn exits.
 */
function scene3Viewport(
  shotId: 'S06' | 'S07' | 'S08',
  s07Push: number,
  s08HugPush: number,
  s08LockProgress: number
): string {
  if (shotId === 'S06') {
    return stageViewport(495, 1085, 1.15);
  }
  if (shotId === 'S07') {
    const zoom = 1.72 * (1 + 0.075 * s07Push);
    return stageViewport(TUAN_SEATED_FACE.x, TUAN_SEATED_FACE.y + 42, zoom);
  }
  if (s08LockProgress >= 0.999) {
    return EP06_S08_S09_LOCKED_VIEWPORT;
  }
  const baseZoom = mix(1.08, 1.12, s08LockProgress) * (1 + 0.08 * s08HugPush);
  const cx = mix(510, 495, Math.max(s08HugPush, s08LockProgress));
  const cy = mix(1085, 1072, s08HugPush);
  return stageViewport(cx, cy, baseZoom);
}

/**
 * Restrained warm golden backlight halo behind Tuấn / the embracing trio in S07 & S08.
 */
const WarmSincereBacklight: React.FC<{ intensity: number }> = ({ intensity }) => {
  if (intensity <= 0.01) return null;
  const cx = TUAN_SEATED_FACE.x;
  const cy = TUAN_SEATED_FACE.y + 30;
  return (
    <g data-fx="s07-s08-warm-backlight" opacity={intensity}>
      <defs>
        <radialGradient id="ep06-s07-warm-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE9A8" stopOpacity={0.68} />
          <stop offset="52%" stopColor="#F5C36A" stopOpacity={0.26} />
          <stop offset="100%" stopColor="#E6A13C" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={360} fill="url(#ep06-s07-warm-halo)" />
    </g>
  );
};

export interface Scene3Props {
  timeline: Ep06Timeline;
  showSubtitles?: boolean;
  frameOffset?: number;
}

export const Scene3: React.FC<Scene3Props> = ({
  timeline,
  showSubtitles = true,
  frameOffset = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = rawFrame + frameOffset;
  const timeSec = frame / fps;

  const prepared = useMemo(() => prepareScene3(timeline), [timeline]);
  const sample = sampleScene3(timeSec, prepared);
  const viewBox = scene3Viewport(
    sample.shotId,
    sample.s07Push,
    sample.s08HugPush,
    sample.s08LockProgress
  );

  const s06 = timeline.shots[8];
  const s07 = timeline.shots[9];
  const s08 = timeline.shots[10];
  const scene3Dur = Math.max(1, s08.endFrame - s06.startFrame);

  // Subtle movement/footstep cues in S08
  const hugClothFrame = s08.startFrame + Math.round(1.18 * fps);
  const walkAwayStepsFrame = s08.startFrame + Math.round(4.05 * fps);

  const isSpeakingAt = (absFrame: number) => {
    const t = absFrame / fps;
    return timeline.beats.some((b) => t >= b.startSec && t < b.endSec);
  };

  return (
    <>
      {/* Continuous ordinary tea-stall street ambience */}
      <Sequence from={s06.startFrame - frameOffset} durationInFrames={scene3Dur} layout="none">
        <Audio
          src={streetAmbience}
          volume={(f) => (isSpeakingAt(s06.startFrame + f) ? 0.04 : 0.068)}
        />
      </Sequence>

      {/* One coherent warm emotional piano + strings cue across S06 -> S07 -> S08.
          Swells strongly at the S08 standing group hug climax and does NOT fade out at S08 end. */}
      <Sequence from={s06.startFrame - frameOffset} durationInFrames={scene3Dur} layout="none">
        <Audio
          src={warmFriendshipPiano}
          volume={(f) => {
            const absF = s06.startFrame + f;
            const inFade = clamp01(f / (0.85 * fps));
            const inS07 = absF >= s07.startFrame && absF < s08.startFrame;
            const inS08Hug =
              absF >= s08.startFrame + Math.round(1.0 * fps) &&
              absF < s08.startFrame + Math.round(3.1 * fps);
            const inS08 = absF >= s08.startFrame;
            const baseLevel = inS08Hug ? 0.44 : inS08 ? 0.34 : inS07 ? 0.3 : 0.22;
            const duck = isSpeakingAt(absF) ? 0.56 : 1;
            return baseLevel * inFade * duck;
          }}
        />
      </Sequence>

      {/* Subtle cloth rustle at S08 standing group hug */}
      <Sequence
        from={hugClothFrame - frameOffset}
        durationInFrames={Math.round(0.28 * fps)}
        layout="none"
      >
        <Audio src={swoosh} volume={0.14} />
      </Sequence>

      {/* Subtle footsteps as Tuấn walks happily away in S08 Step 9 */}
      <Sequence
        from={walkAwayStepsFrame - frameOffset}
        durationInFrames={Math.round(1.35 * fps)}
        layout="none"
      >
        <Audio src={runningSteps} volume={0.16} />
      </Sequence>

      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
        <Ep06MasterStage
          acting={{
            ...sample.acting,
            triumphAura: <WarmSincereBacklight intensity={sample.warmBacklightIntensity} />,
          }}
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

export { EP06_MASTER_VIEWPORT, EP06_S08_S09_LOCKED_VIEWPORT };
