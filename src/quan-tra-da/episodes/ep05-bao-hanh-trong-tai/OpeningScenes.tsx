import React, { useMemo } from 'react';
import { Audio, getStaticFiles, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { buildCastState } from '../../characters/base';
import { tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits } from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import street from '../../assets/sfx/street_ambience.wav';
import crickets from '../../assets/sfx/crickets.wav';
import bling from '../../assets/sfx/bling.wav';
import { Subtitle } from '../../shared/Subtitle';
import { MasterStage, EP05_CAST_POSES, EP05_TUAN_GLASS } from './MasterStage';
import { masterViewport, stageViewport } from './Hook';
import { narrativeState } from './narrativeState';
import { portraitRigs, prepareOpeningActing, sampleOpeningActing, settle, type EpisodeTiming } from './OpeningActing';
import { VOICE_PATHS } from './timeline';
import { INSERT_IMAGES, IncidentImageInsert, OdegaardMuseumInsert, type InsertImageId } from './Inserts';

const portraits = {
  S02: ['hung', .24], S03: ['minh', .40], S04: ['hung', .24], S05: ['minh', .40],
  S06: ['minh', .25], S07: ['hung', .24], S09: ['minh', .25], S10: ['minh', .225],
  S11: ['hung', .24], S12: ['minh', .24], S13: ['hung', .24], S14: ['minh', .37],
  S16: ['tuan', .24], S17: ['hung', .24], S18: ['hung', .38], S19: ['minh', .24],
  S20: ['hung', .38], S21: ['luc', .24],
} as const;

function openingCamera(id: string, t: number, progress: number, warranty: number) {
  if (id === 'S08') return stageViewport(702, 1080, 2.13);
  if (id === 'S22') return stageViewport(304, 1052, 2.16);
  const portrait = portraits[id as keyof typeof portraits];
  if (!portrait) return masterViewport;
  const [speaker, headFrac] = portrait;
  const push = id === 'S04' ? .055 * settle(t, warranty - .04, warranty + .48)
    : id === 'S14' ? .09 * settle(progress, 0, .25) : id === 'S18' ? .035 * progress : 0;
  return portraitViewport(speaker, headFrac, push);
}

/**
 * Single-character framing from the resting rig: `headFrac` is the head height as a share of the frame,
 * `targetY` the face's vertical position in the frame, with lead room in the facing direction.
 */
export function portraitViewport(speaker: keyof typeof portraitRigs, headFrac: number, push = 0,
  targetY = headFrac >= .35 ? .44 : .43) {
  const rig = portraitRigs[speaker];
  const facing = speaker === 'hung' ? 1 : -1;
  const restZoom = headFrac * HEIGHT / (2 * rig.appearance.proportions.headRadius * EP05_CAST_POSES[speaker].scale);
  const zoom = restZoom * (1 + push);
  const face = rig.worldSockets.faceCenter;
  return stageViewport(face.x + (speaker === 'minh' ? 10 : 0) + facing * .054 * WIDTH / zoom,
    face.y + (.5 - targetY) * HEIGHT / zoom, zoom);
}

/**
 * Plays every measured beat file at its timeline position. A processed `<beat>_fx.wav`
 * (phone or inner-voice treatment, scripts/process-quan-tra-da-beat-fx.ts) replaces the raw take when present.
 */
const staticNames = () => new Set(getStaticFiles().map(({ name }) => name));
let staticCache: Set<string> | undefined;
/** True when the file exists in public/ (missing insert images fall back to the character shot). */
const hasStatic = (path: string) => (staticCache ??= staticNames()).has(path);

export function BeatVoice({ timeline }: { timeline: EpisodeTiming }) {
  const { fps } = useVideoConfig();
  const files = useMemo(() => new Set(getStaticFiles().map(({ name }) => name)), []);
  return VOICE_PATHS.map((rawPath) => {
    const beat = timeline.beats.find(({ id }) => rawPath.endsWith(`/${id}.mp3`))!;
    const processed = rawPath.replace(/\.mp3$/, '_fx.wav');
    const path = files.has(processed) ? processed : rawPath;
    return <Sequence key={beat.id} from={Math.round(beat.startSec * fps)}
      durationInFrames={Math.ceil((beat.endSec - beat.startSec) * fps)} layout="none">
      <Audio src={staticFile(path)} />
    </Sequence>;
  });
}

export const OpeningScenes: React.FC<{ timeline: EpisodeTiming; showSubtitles: boolean }> = ({ timeline, showSubtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prepared = useMemo(() => prepareOpeningActing(timeline), [timeline]);
  const shot = timeline.shots.slice(3, 25).find(({ endFrame }) => frame < endFrame)!;
  const time = frame / fps;
  const { cast, holdCup, lift, active, cues, seeds } = sampleOpeningActing(time, prepared);
  const glass = EP05_TUAN_GLASS;
  const tuanPose = EP05_CAST_POSES.tuan;
  const tuanGlass = holdCup && lift > 0 ? (() => {
    const { worldSockets } = buildCastState(tuanDefinition, tuanOutfits, { ...tuanPose, ...cast.tuan });
    const palm = worldSockets.leftPalm;
    const edgeHold = (1 - lift) ** 3;
    const dockX = (glass.x - palm.x) / tuanPose.scale;
    const dockY = (glass.y - palm.y) / tuanPose.scale;
    const offsetX = -2.2 + (dockX + 2.2) * edgeHold;
    const offsetY = 6.8 + (dockY - 6.8) * edgeHold;
    return <g transform={`rotate(${-palm.rotation}) translate(${offsetX} ${offsetY})`}>
      <TeaGlass scale={glass.scale / tuanPose.scale} fill={glass.fill} />
    </g>;
  })() : undefined;
  const silence = timeline.shots[17];
  const progress = (frame - shot.startFrame) / Math.max(1, shot.durationFrames - 1);
  const viewBox = openingCamera(shot.shot.id, time, progress, cues.warranty);

  // ---- Scene 2 cutaways (S10, S11–S12, S18). Word-cued; the stage acting keeps running underneath. -------
  const s10 = timeline.shots[12], s18 = timeline.shots[20];
  const vanDijkFrom = s10.startFrame; // S10 starts on "Quả của Van Dijk"
  const vanDijkTo = Math.round((cues.tiny - .12) * fps); // back to Minh just before "tác động" (gesture starts −0.10 s)
  const kerkezFrom = Math.round(cues.kerkezName * fps); // "Kerkez?" (S11) …
  const kerkezTo = Math.round(cues.lecture * fps); // … through S12 until "Mày phải hiểu luật"
  const imageWindow = (id: InsertImageId, from: number, to: number) =>
    hasStatic(INSERT_IMAGES[id].path) && frame >= from && frame < to
      ? <IncidentImageInsert id={id} elapsed={(frame - from) / fps} duration={(to - from) / fps} /> : null;
  const insert = imageWindow('vanDijk', vanDijkFrom, vanDijkTo) ?? imageWindow('kerkez', kerkezFrom, kerkezTo)
    ?? (shot.shot.id === 'S18' ? <OdegaardMuseumInsert progress={progress} time={(frame - s18.startFrame) / fps} /> : null);

  return <>
    <Sequence from={timeline.shots[3].startFrame}
      durationInFrames={timeline.shots[24].endFrame - timeline.shots[3].startFrame} layout="none">
      <Audio src={street} volume={(f) => .058 + .018 * settle(f, 0, 7)} />
    </Sequence>
    <Sequence from={silence.startFrame + 4} durationInFrames={Math.max(1, silence.durationFrames - 4)} layout="none">
      <Audio src={crickets} volume={(f) => .12 * settle(f, 0, 3) * (1 - settle(f, 9, 18))} />
    </Sequence>
    <Sequence from={s18.startFrame} durationInFrames={Math.round(.6 * fps)} layout="none">
      <Audio src={bling} volume={(f) => .16 * (1 - settle(f, 10, 18))} />
    </Sequence>
    {insert ?? <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
      <MasterStage state={narrativeState(shot.shot.id)} opening={{ cast, tuanGlass, seeds,
        tuanGlassOnTable: !holdCup || lift === 0 }}
        speaker={{ beats: timeline.beats, timeSec: time, fps, viewBox }} />
    </svg>}
    {showSubtitles && <Subtitle text={active?.textVn} />}
  </>;
};
