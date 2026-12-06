import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { hungDefinition, hungOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import street from '../../assets/sfx/street_ambience.wav';
import ding from '../../assets/sfx/ding.wav';
import mafiaSting from '../../assets/music/mafia_sting.wav';
import { Subtitle } from '../../shared/Subtitle';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { EP05_CAST_POSES, MasterStage } from './MasterStage';
import { masterViewport, stageViewport } from './Hook';
import { narrativeState } from './narrativeState';
import { portraitRigs, settle, type EpisodeTiming } from './OpeningActing';
import { portraitViewport } from './OpeningScenes';
import { ServiceNotebook, type ServiceHighlight } from './Props';
import { prepareScene3Acting, sampleScene3Acting, type NotebookPhase, type Scene3Prepared } from './Scene3Acting';

/** Shot indices in the 61-shot plan: S23 is index 25, S35 is index 37. */
export const SCENE3_FIRST = 25;
export const SCENE3_LAST = 37;

export function twoShot(a: keyof typeof portraitRigs, b: keyof typeof portraitRigs) {
  const fa = portraitRigs[a].worldSockets.faceCenter;
  const fb = portraitRigs[b].worldSockets.faceCenter;
  const zoom = Math.max(1.3, Math.min(2.6, WIDTH / (Math.abs(fa.x - fb.x) + 560)));
  return stageViewport((fa.x + fb.x) / 2, (fa.y + fb.y) / 2 + 0.07 * HEIGHT / zoom, zoom);
}

function scene3Camera(id: string, progress: number) {
  switch (id) {
    case 'S23': return twoShot('hung', 'minh');
    case 'S24': return portraitViewport('hung', 0.24, 0.06 * settle(progress, 0.05, 1));
    case 'S25': return portraitViewport('hung', 0.2, 0, 0.36);
    case 'S26': return portraitViewport('hung', 0.22, 0, 0.4);
    case 'S28': return portraitViewport('minh', 0.24);
    case 'S29': return portraitViewport('hung', 0.38);
    case 'S30': case 'S35': return portraitViewport('luc', 0.24);
    case 'S31': return portraitViewport('tuan', 0.24);
    default: return masterViewport; // S34 group shot keeps the validated master framing.
  }
}

/** Notebook in Hùng's right hand, counter-rotated against the palm so the spread stays upright. */
function hungNotebook(phase: NotebookPhase, cast: Parameters<typeof buildCastState>[2]) {
  if (phase.kind === 'pocket') return undefined;
  const palm = buildCastState(hungDefinition, hungOutfits, { ...EP05_CAST_POSES.hung, ...cast }).worldSockets.rightPalm;
  return <g transform={`rotate(${-palm.rotation - 6}) scale(.88)`}>
    {phase.kind === 'closed' ? <InstallmentNotebook state="closed" strokeWidth={1.1} />
      : <ServiceNotebook state={phase.kind === 'opening' ? 'opening' : 'open'}
        progress={phase.kind === 'opening' ? phase.progress : 1} />}
  </g>;
}

/** Prop-only close-up of the open service notebook. No hands are drawn. */
const NotebookInsert: React.FC<{ page: 'spread' | 'basic' | 'premium'; highlight: ServiceHighlight; time: number }> = ({
  page, highlight, time,
}) => {
  const k = page === 'spread' ? 19 : 33;
  const cx = page === 'basic' ? -13 : page === 'premium' ? 13 : 0;
  const w = WIDTH / k;
  const h = HEIGHT / k;
  // A slight hand-held drift keeps it a physical object.
  const sway = 0.45 * Math.sin(time * 1.3);
  const bob = 0.12 * Math.sin(time * 1.7);
  return <AbsoluteFill>
    <svg width={WIDTH} height={HEIGHT} viewBox={portraitViewport('hung', 0.5, 0, 0.2)}
      style={{ position: 'absolute', filter: 'blur(16px) brightness(.72)' }}>
      <MasterStage state={narrativeState('S27')} frozen />
    </svg>
    <svg width={WIDTH} height={HEIGHT} viewBox={`${cx - w / 2} ${-h / 2 + 1} ${w} ${h}`}
      style={{ position: 'absolute', filter: 'drop-shadow(0 18px 22px rgba(0,0,0,.45))' }}>
      <g transform={`translate(0 ${bob}) rotate(${-1.5 + sway})`}>
        <ServiceNotebook state="open" highlight={highlight} />
      </g>
    </svg>
  </AbsoluteFill>;
};

function insertFor(id: string, t: number, { cues }: Scene3Prepared) {
  if (id === 'S27') return { page: 'spread', highlight: t < cues.premium.start - 0.04 ? 'basic_heading' : 'premium_heading' } as const;
  if (id === 'S32') return { page: 'basic', highlight: t < cues.penalty.start - 0.05 ? 'basic_heading' : 'basic_penalty' } as const;
  if (id === 'S33') return { page: 'premium', highlight: t < cues.goal.start - 0.05 ? 'premium_heading' : 'premium_goal' } as const;
  return undefined;
}

export function scene3UnalignedCues(prepared: Scene3Prepared) {
  return Object.entries(prepared.cues).filter(([, cue]) => !cue.aligned).map(([name]) => name);
}

export const Scene3: React.FC<{ timeline: EpisodeTiming; showSubtitles: boolean }> = ({ timeline, showSubtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prepared = useMemo(() => prepareScene3Acting(timeline), [timeline]);
  const shots = timeline.shots.slice(SCENE3_FIRST, SCENE3_LAST + 1);
  const shot = shots.find(({ endFrame }) => frame < endFrame) ?? shots[shots.length - 1];
  const id = shot.shot.id;
  const time = frame / fps;
  const progress = (frame - shot.startFrame) / Math.max(1, shot.durationFrames - 1);
  const { cast, notebook, active, cues } = sampleScene3Acting(time, prepared);
  const insert = insertFor(id, time, prepared);
  const first = shots[0];
  const last = shots[shots.length - 1];
  const s24 = timeline.shots[SCENE3_FIRST + 1];
  const stingFrames = Math.round(1.9 * fps);
  const dingFrame = Math.round((cues.ah.end + 0.04) * fps);

  const hungCast = {
    ...cast.hung,
    backPocketSlot: notebook.kind === 'pocket' ? <InstallmentNotebook state="pocket" /> : undefined,
    customSlots: { rightHand: hungNotebook(notebook, cast.hung) },
  };

  return <>
    <Sequence from={first.startFrame} durationInFrames={last.endFrame - first.startFrame} layout="none">
      <Audio src={street} loop volume={(f) => 0.07 * settle(f, 0, 4)} />
    </Sequence>
    <Sequence from={s24.endFrame - 3} durationInFrames={stingFrames} layout="none">
      <Audio src={mafiaSting} volume={(f) => 0.3 * settle(f, 0, 2) * (1 - settle(f, stingFrames - 16, stingFrames))} />
    </Sequence>
    <Sequence from={dingFrame} durationInFrames={Math.round(0.75 * fps)} layout="none">
      <Audio src={ding} volume={0.26} />
    </Sequence>
    {insert ? <NotebookInsert page={insert.page} highlight={insert.highlight} time={time} /> : (
      <svg width={WIDTH} height={HEIGHT} viewBox={scene3Camera(id, progress)}>
        <MasterStage state={narrativeState(id)} opening={{
          seeds: false,
          cast: { hung: hungCast, minh: cast.minh, luc: cast.luc, tuan: cast.tuan },
        }} speaker={{ beats: timeline.beats, timeSec: time, fps, viewBox: scene3Camera(id, progress) }} />
      </svg>
    )}
    {showSubtitles && <Subtitle text={active?.textVn} />}
  </>;
};
