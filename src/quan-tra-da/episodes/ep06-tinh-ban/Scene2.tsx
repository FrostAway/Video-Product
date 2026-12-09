import React, { useMemo } from 'react';
import { Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import pourSpill from '../../assets/sfx/pour_spill.wav';
import refereeWhistleFinal from '../../assets/sfx/referee_whistle_final.wav';
import streetAmbience from '../../assets/sfx/street_ambience.wav';
import tableSlap from '../../assets/sfx/table_slap.wav';
import tragicStrings from '../../assets/sfx/tragic_strings.wav';
import tvFootballAmbience from '../../assets/sfx/tv_football_ambience.wav';
import vehicleHorn from '../../assets/sfx/vehicle_horn.wav';
import { TuanLegacy as Tuan, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { StageSpeakerTag } from '../../shared/StageSpeakerTag';
import { Subtitle } from '../../shared/Subtitle';
import { clamp01 } from '../../shared/shots/armIk';
import { EP06_MASTER_VIEWPORT, Ep06MasterStage } from './MasterStage';
import { MATCH_ROOM_VIEWPORT, MatchRoomSet } from './MatchRoomSet';
import { prepareScene2, sampleScene2 } from './Scene2Acting';
import type { Ep06Timeline } from './timeline';

/**
 * Single glistening teardrop anchored cleanly below Tuấn's near eye in S04c (Match 11).
 */
const SingleRollingTear: React.FC<{ x: number; y: number; progress: number }> = ({
  x,
  y,
  progress,
}) => {
  if (progress <= 0.01) return null;
  const dropY = y + progress * 46;
  const opacity = clamp01(progress * 4) * (1 - clamp01((progress - 0.85) / 0.15));
  return (
    <g data-fx="s04c-single-tear" opacity={opacity} transform={`translate(${x} ${dropY})`}>
      <path
        d="M 0 -9 C 4 -2, 6 4, 0 9 C -6 4, -4 -2, 0 -9 Z"
        fill="#AEE2FF"
        stroke="#1E1A18"
        strokeWidth={2}
      />
      <circle cx={-1.5} cy={1} r={1.8} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
};

export interface Scene2Props {
  timeline: Ep06Timeline;
  showSubtitles?: boolean;
  /** Optional local frame offset when previewing Scene 2 or an individual shot (S04a–S04c, S05). */
  frameOffset?: number;
}

export const Scene2: React.FC<Scene2Props> = ({
  timeline,
  showSubtitles = true,
  frameOffset = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = rawFrame + frameOffset;
  const timeSec = frame / fps;

  const prepared = useMemo(() => prepareScene2(timeline), [timeline]);
  const sample = sampleScene2(timeSec, prepared);

  const s04Intro = timeline.shots[3];
  const s04a = timeline.shots[4];
  const s04c = timeline.shots[6];
  const s05 = timeline.shots[7];
  const b05 = timeline.beats[4];

  const montageStartFrame = s04a.startFrame;
  const montageEndFrame = s04c.endFrame;
  const montageDur = Math.max(1, montageEndFrame - montageStartFrame);

  const tragicStartFrame = Math.round((b05.startSec + 0.35) * fps);
  const tragicEndFrame = s04c.endFrame;
  const tragicDur = Math.max(1, tragicEndFrame - tragicStartFrame);

  const w1Frame = Math.round(timeline.cues.s04aWhistleSec * fps);
  const w2Frame = Math.round(timeline.cues.s04bWhistleSec * fps);
  const w3Frame = Math.round(timeline.cues.s04cWhistleSec * fps);
  const hornFrame = Math.round(timeline.cues.s05HornSec * fps);
  const spillFrame = Math.round(timeline.cues.s05SpillSec * fps);

  const isSpeakingAt = (absFrame: number) => {
    const t = absFrame / fps;
    return timeline.beats.some((b) => t >= b.startSec && t < b.endSec);
  };

  // Compute tear anchor from Tuấn's actual face socket when in Match 11 (S04c)
  const tearPos = useMemo(() => {
    if (!sample.matchRoom || sample.matchRoom.singleTearProgress <= 0.01) return null;
    const { worldSockets, appearance } = buildCastState(
      tuanDefinition,
      tuanOutfits,
      sample.matchRoom.tuanProps
    );
    const scale = sample.matchRoom.tuanProps.scale ?? 1.34;
    const r = appearance.proportions.headRadius * scale;
    return {
      x: worldSockets.faceCenter.x - r * 0.22,
      y: worldSockets.faceCenter.y + r * 0.14,
    };
  }, [sample.matchRoom]);

  return (
    <>
      {/* Tea-stall street ambience during S04_intro */}
      <Sequence
        from={s04Intro.startFrame - frameOffset}
        durationInFrames={s04Intro.durationFrames}
        layout="none"
      >
        <Audio
          src={streetAmbience}
          volume={(f) => (isSpeakingAt(s04Intro.startFrame + f) ? 0.045 : 0.075)}
        />
      </Sequence>

      {/* Subtle TV football broadcast ambience during S04a–S04c (subdued in S04c) */}
      <Sequence from={montageStartFrame - frameOffset} durationInFrames={montageDur} layout="none">
        <Audio
          src={tvFootballAmbience}
          loop
          volume={(f) => {
            const absF = montageStartFrame + f;
            const inS04c = absF >= s04c.startFrame;
            const duck = isSpeakingAt(absF) ? 0.55 : 1;
            return (inS04c ? 0.04 : 0.12) * duck;
          }}
        />
      </Sequence>

      {/* Tragic strings motif: starts subtly under b05 reflection, escalates through Match 1 -> 5 -> 11 */}
      <Sequence from={tragicStartFrame - frameOffset} durationInFrames={tragicDur} layout="none">
        <Audio
          src={tragicStrings}
          volume={(f) => {
            const absF = tragicStartFrame + f;
            const fadeIn = clamp01(f / (0.6 * fps));
            const progress = clamp01(f / tragicDur);
            const fadeOut = clamp01((tragicDur - f) / (0.45 * fps));
            const duck = isSpeakingAt(absF) ? 0.52 : 1;
            return (0.1 + 0.2 * progress) * fadeIn * fadeOut * duck;
          }}
        />
      </Sequence>

      {/* Recurring referee final-whistle motif (3 times: Match 1, Match 5, Match 11) */}
      {[w1Frame, w2Frame, w3Frame].map((wf, idx) => (
        <Sequence
          key={idx}
          from={wf - frameOffset}
          durationInFrames={Math.round(1.05 * fps)}
          layout="none"
        >
          <Audio src={refereeWhistleFinal} volume={idx === 2 ? 0.42 : 0.36} />
        </Sequence>
      ))}

      {/* Tea-stall street ambience during S05 (quiet during awkward silence, then restores) */}
      <Sequence from={s05.startFrame - frameOffset} durationInFrames={s05.durationFrames} layout="none">
        <Audio
          src={streetAmbience}
          volume={(f) => {
            const absF = s05.startFrame + f;
            if (absF >= hornFrame && absF < spillFrame + Math.round(0.45 * fps)) return 0.025;
            return isSpeakingAt(absF) ? 0.045 : 0.075;
          }}
        />
      </Sequence>

      {/* S05: Sudden street vehicle horn (controlled transient, distinct from whistle) */}
      <Sequence from={hornFrame - frameOffset} durationInFrames={Math.round(0.65 * fps)} layout="none">
        <Audio src={vehicleHorn} volume={0.58} />
      </Sequence>

      {/* S05: Short glass rattle & small liquid spill synchronized with hand-to-glass contact */}
      <Sequence from={spillFrame - frameOffset} durationInFrames={Math.round(0.55 * fps)} layout="none">
        <Audio src={tableSlap} volume={0.28} />
      </Sequence>
      <Sequence
        from={spillFrame + 2 - frameOffset}
        durationInFrames={Math.round(0.85 * fps)}
        layout="none"
      >
        <Audio
          src={pourSpill}
          volume={(f) => 0.3 * clamp01((0.85 * fps - f) / (0.3 * fps))}
        />
      </Sequence>

      {sample.mode === 'tea_stall' ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={EP06_MASTER_VIEWPORT}>
          <Ep06MasterStage
            acting={sample.teaStallActing}
            speaker={{
              beats: timeline.beats,
              timeSec,
              fps,
              viewBox: EP06_MASTER_VIEWPORT,
            }}
          />
        </svg>
      ) : (
        <svg width={WIDTH} height={HEIGHT} viewBox={MATCH_ROOM_VIEWPORT}>
          <MatchRoomSet
            stage={sample.matchRoom!.stage}
            frame={frame}
            matchLabel={sample.matchRoom!.matchLabel}
            matchScore={sample.matchRoom!.matchScore}
          >
            <Tuan
              instanceId="ep06-match-tuan"
              {...sample.matchRoom!.tuanProps}
              tshirtPrint={{ component: <DevilFacePrint />, wear: 0.5, scale: 0.95, offsetY: -6 }}
            />
            {tearPos && (
              <SingleRollingTear
                x={tearPos.x}
                y={tearPos.y}
                progress={sample.matchRoom!.singleTearProgress}
              />
            )}
          </MatchRoomSet>
          <StageSpeakerTag
            beats={timeline.beats}
            timeSec={timeSec}
            fps={fps}
            viewBox={MATCH_ROOM_VIEWPORT}
            heads={[
              {
                id: 'tuan',
                definition: tuanDefinition,
                outfits: tuanOutfits,
                props: sample.matchRoom!.tuanProps,
              },
            ]}
          />
        </svg>
      )}

      {showSubtitles && <Subtitle text={sample.activeText} />}
    </>
  );
};
