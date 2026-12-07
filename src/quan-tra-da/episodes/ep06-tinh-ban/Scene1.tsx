import React, { useMemo } from 'react';
import { Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import runningSteps from '../../assets/sfx/running_steps.wav';
import shoeSkid from '../../assets/sfx/shoe_skid.wav';
import stadiumCheer from '../../assets/sfx/stadium_cheer.wav';
import streetAmbience from '../../assets/sfx/street_ambience.wav';
import tableSlap from '../../assets/sfx/table_slap.wav';
import triumphFanfare from '../../assets/sfx/triumph_fanfare.wav';
import { HEIGHT, WIDTH } from '../../series.config';
import { Subtitle } from '../../shared/Subtitle';
import { clamp01 } from '../../shared/shots/armIk';
import { EP06_MASTER_VIEWPORT, Ep06MasterStage, stageViewport } from './MasterStage';
import {
  getTuanStandingHeadCenter,
  prepareScene1,
  S01_TIMING,
  sampleScene1,
} from './Scene1Acting';
import type { Ep06Timeline } from './timeline';

const TUAN_HEAD = getTuanStandingHeadCenter();

/**
 * Computes purposeful camera viewBox per Scene 1 shot:
 * - S01: Wide/medium-wide master view showing full running entrance, table, Hùng & Lực.
 * - S02: Medium / MCU on Tuấn with headroom for raised fists + controlled push-in at victory peak.
 * - S03: Medium shot framing Tuấn and Chú Bảy behind the counter (plus Hùng & Lực context).
 */
function scene1Viewport(shotId: 'S01' | 'S02' | 'S03', s02Push: number): string {
  if (shotId === 'S01') return EP06_MASTER_VIEWPORT;
  if (shotId === 'S02') {
    const zoom = 1.72 * (1 + 0.075 * s02Push);
    // Center on Tuấn's center position with generous headroom for his symmetric raised fists
    const cx = TUAN_HEAD.x;
    const cy = TUAN_HEAD.y + 68 - 18 * s02Push;
    return stageViewport(cx, cy, zoom);
  }
  // S03: Medium shot clearly showing center Tuấn, Chú Bảy behind the counter (x=615), and both friends
  return stageViewport(520, 1068, 1.24);
}

/**
 * Subjective golden stadium backlight + subtle radial light rays behind Tuấn at S02 peak.
 * Fades in cleanly on "chiến thắng!" and exits cleanly before S03.
 */
const TriumphStadiumAura: React.FC<{ intensity: number; frame: number }> = ({
  intensity,
  frame,
}) => {
  if (intensity <= 0.01) return null;
  const cx = TUAN_HEAD.x - 10;
  const cy = TUAN_HEAD.y + 45;
  const rayRot = frame * 0.45;
  const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <g data-fx="s02-triumph-aura" opacity={intensity}>
      <defs>
        <radialGradient id="ep06-triumph-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE680" stopOpacity={0.78} />
          <stop offset="48%" stopColor="#F5B841" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#D97706" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Subtle warm stadium atmosphere wash behind Tuấn */}
      <rect
        x={cx - 600}
        y={cy - 800}
        width={1200}
        height={1600}
        fill="#2C1A04"
        opacity={0.22 * intensity}
      />
      {/* Rotating radial golden light rays */}
      <g transform={`translate(${cx} ${cy}) rotate(${rayRot})`}>
        {rays.map((deg) => (
          <polygon
            key={deg}
            points="0,0 -26,-520 26,-520"
            fill="#FFE27A"
            opacity={0.18}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      {/* Golden backlight halo */}
      <circle cx={cx} cy={cy} r={340} fill="url(#ep06-triumph-glow)" />
    </g>
  );
};

/**
 * Flat-2D dust puffs at ground level when Tuấn brakes abruptly in S01.
 */
const SkidDustPuffs: React.FC<{ intensity: number; x: number }> = ({ intensity, x }) => {
  if (intensity <= 0.01) return null;
  const y = 1404;
  const drift = (1 - intensity) * 24;
  return (
    <g data-fx="s01-skid-dust" opacity={intensity * 0.72}>
      <ellipse cx={x + 18 + drift} cy={y - 6} rx={22} ry={11} fill="#E7DFD1" stroke="#1E1A18" strokeWidth={2.2} />
      <ellipse cx={x + 42 + drift * 1.3} cy={y - 14} rx={16} ry={9} fill="#EFE9DE" stroke="#1E1A18" strokeWidth={2} />
      <ellipse cx={x + 4 + drift * 0.6} cy={y - 3} rx={13} ry={7} fill="#DFD5C3" stroke="#1E1A18" strokeWidth={1.8} />
    </g>
  );
};

export interface Scene1Props {
  timeline: Ep06Timeline;
  showSubtitles?: boolean;
  /** Optional local frame offset when rendering an individual shot preview (S01/S02/S03). */
  frameOffset?: number;
}

export const Scene1: React.FC<Scene1Props> = ({
  timeline,
  showSubtitles = true,
  frameOffset = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = rawFrame + frameOffset;
  const timeSec = frame / fps;

  const prepared = useMemo(() => prepareScene1(timeline), [timeline]);
  const sample = sampleScene1(timeSec, prepared);
  const viewBox = scene1Viewport(sample.shotId, sample.s02Push);

  const [s01, s02, s03] = timeline.shots;
  const impactFrame = s01.startFrame + Math.round(S01_TIMING.impactSec * fps);
  const skidFrame = s01.startFrame + Math.round(S01_TIMING.runEndSec * fps);
  const victoryFrame = Math.round(timeline.cues.s02Victory * fps);
  const fanfareStart = Math.max(s02.startFrame, victoryFrame - Math.round(1.1 * fps));
  const fanfareEnd = s03.startFrame + Math.round(0.45 * fps);
  const fanfareDur = Math.max(1, fanfareEnd - fanfareStart);

  // Duck ambience & music while dialogue is active so voice stays clearly intelligible
  const isSpeakingAt = (absFrame: number) => {
    const t = absFrame / fps;
    return timeline.beats.some((b) => t >= b.startSec && t < b.endSec);
  };

  return (
    <>
      {/* Continuous subtle tea-stall street ambience */}
      <Sequence
        from={s01.startFrame - frameOffset}
        durationInFrames={timeline.scene1EndFrame - s01.startFrame}
        layout="none"
      >
        <Audio
          src={streetAmbience}
          volume={(f) => {
            const absF = s01.startFrame + f;
            const duck = isSpeakingAt(absF) ? 0.55 : 1;
            const cheerMask = absF >= fanfareStart && absF < s03.startFrame ? 0.35 : 1;
            return 0.08 * duck * cheerMask;
          }}
        />
      </Sequence>

      {/* S01: Rapid footsteps synced to running entrance */}
      <Sequence
        from={s01.startFrame - frameOffset}
        durationInFrames={Math.round(S01_TIMING.runEndSec * fps) + 4}
        layout="none"
      >
        <Audio src={runningSteps} volume={0.42} />
      </Sequence>

      {/* S01: Short rubber-shoe skid during deceleration */}
      <Sequence from={skidFrame - frameOffset} durationInFrames={Math.round(0.48 * fps)} layout="none">
        <Audio src={shoeSkid} volume={0.34} />
      </Sequence>

      {/* S01: Table slap + aluminum ring + glass rattle synced to hand-to-table contact */}
      <Sequence from={impactFrame - frameOffset} durationInFrames={fps} layout="none">
        <Audio src={tableSlap} volume={0.55} />
      </Sequence>

      {/* S02: Rising stadium crowd cheer peaking at "chiến thắng!" and exiting cleanly at S03 */}
      <Sequence
        from={fanfareStart - frameOffset}
        durationInFrames={fanfareDur}
        layout="none"
      >
        <Audio
          src={stadiumCheer}
          volume={(f) => {
            const absF = fanfareStart + f;
            const inFade = clamp01(f / (0.35 * fps));
            const outFade = clamp01((fanfareDur - f) / (0.35 * fps));
            const duck = isSpeakingAt(absF) ? 0.58 : 1;
            return 0.24 * inFade * outFade * duck;
          }}
        />
      </Sequence>

      {/* S02: Short triumphant orchestral fanfare cue with crisp cadence into S03 */}
      <Sequence
        from={fanfareStart - frameOffset}
        durationInFrames={fanfareDur}
        layout="none"
      >
        <Audio
          src={triumphFanfare}
          volume={(f) => {
            const absF = fanfareStart + f;
            const outFade = clamp01((fanfareDur - f) / (0.28 * fps));
            const duck = isSpeakingAt(absF) ? 0.62 : 1;
            return 0.3 * outFade * duck;
          }}
        />
      </Sequence>

      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
        <Ep06MasterStage
          acting={{
            ...sample.acting,
            triumphAura: (
              <TriumphStadiumAura intensity={sample.triumphIntensity} frame={frame} />
            ),
            groundEffects: (
              <SkidDustPuffs intensity={sample.skidDustIntensity} x={sample.skidDustX} />
            ),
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
