import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { lucDefinition, lucOutfits, minhDefinition, minhOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import street from '../../assets/sfx/street_ambience.wav';
import bling from '../../assets/sfx/bling.wav';
import comedicSting from '../../assets/sfx/comedic_sting.wav';
import teaSpit from '../../assets/sfx/tea_spit.wav';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { Subtitle } from '../../shared/Subtitle';
import { CayFx, computeCayFxState, getCayFxBounds } from '../ep03-tra-gop-diem/fx/CayFx';
import { ThoughtBubble } from '../ep03-tra-gop-diem/fx/ThoughtBubble';
import { luc_ep05_outfit } from './appearance';
import { TeaSpitFx } from './Effects';
import { stageViewport } from './Hook';
import { EP05_CAST_POSES, EP05_GLASSES, MasterStage } from './MasterStage';
import { narrativeState } from './narrativeState';
import { settle, type EpisodeTiming } from './OpeningActing';
import { portraitViewport } from './OpeningScenes';
import { WarrantyPhone, type WarrantyScreenState } from './Props';
import { twoShot } from './Scene3';
import { prepareScene4Acting, sampleScene4Acting } from './Scene4Acting';

/** Shot indices in the 61-shot plan: S36 is index 38, S47 is index 49. */
export const SCENE4_FIRST = 38;
export const SCENE4_LAST = 49;
const { luc, minh } = EP05_CAST_POSES;
const LUC_GLASS = EP05_GLASSES.find(({ id }) => id === 'luc')!;
const GROUP = stageViewport(505, 1030, 1.4);

function scene4Camera(id: string, progress: number) {
  switch (id) {
    case 'S36': return portraitViewport('hung', 0.22, 0, 0.4);
    case 'S37': case 'S42': return portraitViewport('minh', 0.38);
    // H01 framing and push (Hook.tsx), continued a little tighter for the question.
    case 'S39': return stageViewport(231, 982, 2.61 + 0.08 * progress);
    case 'S40': return stageViewport(231, 982, 2.69 + 0.06 * progress);
    case 'S41': case 'S43': return GROUP;
    case 'S44': return portraitViewport('hung', 0.24);
    case 'S45': return portraitViewport('minh', 0.38, 0.05 * settle(progress, 0, 1));
    case 'S46': return portraitViewport('minh', 0.3, 0, 0.5);
    default: return twoShot('minh', 'luc'); // S47
  }
}

const parseViewBox = (viewBox: string) => {
  const [x, y, w] = viewBox.split(' ').map(Number);
  return { x, y, zoom: WIDTH / w };
};

/** Prop-only phone close-up for S38. No hand or finger is drawn. */
const PhoneInsert: React.FC<{ state: WarrantyScreenState; time: number }> = ({ state, time }) => {
  const k = 17;
  const w = WIDTH / k;
  const h = HEIGHT / k;
  return <AbsoluteFill>
    <svg width={WIDTH} height={HEIGHT} viewBox={portraitViewport('hung', 0.5, 0, 0.2)}
      style={{ position: 'absolute', filter: 'blur(16px) brightness(.72)' }}>
      <MasterStage state={narrativeState('S38')} frozen />
    </svg>
    <svg width={WIDTH} height={HEIGHT} viewBox={`${-w / 2} ${-h / 2 - 2} ${w} ${h}`}
      style={{ position: 'absolute', filter: 'drop-shadow(0 18px 22px rgba(0,0,0,.45))' }}>
      <g transform={`translate(0 ${0.15 * Math.sin(time * 1.7)}) rotate(${-4 + 0.5 * Math.sin(time * 1.3)})`}>
        <WarrantyPhone state={state} />
      </g>
    </svg>
  </AbsoluteFill>;
};

export const Scene4: React.FC<{ timeline: EpisodeTiming; showSubtitles: boolean }> = ({ timeline, showSubtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prepared = useMemo(() => prepareScene4Acting(timeline), [timeline]);
  const shots = timeline.shots.slice(SCENE4_FIRST, SCENE4_LAST + 1);
  const shot = shots.find(({ endFrame }) => frame < endFrame) ?? shots[shots.length - 1];
  const id = shot.shot.id;
  const time = frame / fps;
  const progress = (frame - shot.startFrame) / Math.max(1, shot.durationFrames - 1);
  const acting = sampleScene4Acting(time, prepared);
  const { cast, active, phoneInHand, call, lucGlass, spray, sprayStart } = acting;
  const viewBox = scene4Camera(id, progress);
  const first = shots[0];
  const last = shots[shots.length - 1];
  const s38 = timeline.shots[SCENE4_FIRST + 2];
  const s46 = timeline.shots[SCENE4_FIRST + 10];
  const b30End = Math.round(timeline.beats[30].endSec * fps);
  const b33 = timeline.beats[33];

  // CayFx runs from the silence after b32 through S47 and leaves with its own exit.
  const cayStart = s46.startFrame;
  const cayFrames = last.endFrame - s46.startFrame;
  const cay = computeCayFxState(frame, cayStart, cayFrames, fps);
  const cayOn = frame >= cayStart;
  const minhCast = cayOn ? {
    ...cast.minh,
    ...(cay.useCayEmotion && frame < s46.endFrame ? { emotion: 'cay' as const } : {}),
    outfit: { faceFlush: cay.faceFlush, faceFlushColor: cay.faceFlushColor },
  } : cast.minh;

  // Lực's glass inside his left-hand slot, placed at the acting's world base point.
  let lucGlassNode: React.ReactNode;
  if (lucGlass) {
    const palm = buildCastState(lucDefinition, lucOutfits, { ...luc, outfit: luc_ep05_outfit, ...cast.luc })
      .worldSockets.leftPalm;
    lucGlassNode = <g transform={`rotate(${-palm.rotation}) translate(${(lucGlass.base.x - palm.x) / luc.scale} ${
      (lucGlass.base.y - palm.y) / luc.scale}) rotate(${lucGlass.tilt})`}>
      <TeaGlass scale={LUC_GLASS.scale / luc.scale} fill={LUC_GLASS.fill} />
    </g>;
  }

  const hungCast = {
    ...cast.hung,
    customSlots: { rightHand: phoneInHand ? <PhoneCase13 scale={0.88} rotationDeg={-8} /> : undefined },
  };

  // Screen-space overlay for CayFx and the thought bubble (ThoughtBubble clamps to the 1080x1920 frame).
  let overlay: React.ReactNode;
  if (cayOn && id !== 'S38') {
    const vb = parseViewBox(viewBox);
    const rig = buildCastState(minhDefinition, minhOutfits, { ...minh, ...minhCast });
    const toScreen = ({ x, y }: { x: number; y: number }) => ({ x: (x - vb.x) * vb.zoom, y: (y - vb.y) * vb.zoom });
    const face = toScreen(rig.worldSockets.faceCenter);
    const anchor = { ...face, headRadius: rig.appearance.proportions.headRadius * minh.scale * vb.zoom };
    const ears = [rig.worldSockets.leftEar, rig.worldSockets.rightEar]
      .map((ear) => ({ ...toScreen(ear), visible: ear.visible })).sort((a, b) => a.x - b.x);
    const bubbleStart = Math.round(b33.startSec * fps);
    overlay = <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute' }}>
      <CayFx anchor={anchor} ears={ears} startFrame={cayStart} durationFrames={cayFrames} frame={frame} fps={fps} />
      <ThoughtBubble anchor={anchor} headRadius={anchor.headRadius} side="screen-right" text="Cay thế nhỉ…"
        startFrame={bubbleStart} durationFrames={Math.round((b33.endSec + b33.pauseAfterSec) * fps) - bubbleStart}
        frame={frame} fps={fps} keepOut={[getCayFxBounds(anchor)]} />
    </svg>;
  }

  return <>
    <Sequence from={first.startFrame} durationInFrames={last.endFrame - first.startFrame} layout="none">
      <Audio src={street} loop volume={(f) => 0.07 * settle(f, 0, 4)} />
    </Sequence>
    <Sequence from={s38.startFrame + Math.round(0.4 * fps)} durationInFrames={Math.round(0.6 * fps)} layout="none">
      <Audio src={bling} volume={0.22} />
    </Sequence>
    <Sequence from={b30End + 2} durationInFrames={Math.round(0.9 * fps)} layout="none">
      <Audio src={comedicSting} volume={(f) => 0.16 * (1 - settle(f, 18, 27))} />
    </Sequence>
    {/* S43 Lực's tea spit: procedural SFX (scripts/generate-quan-tra-da-tea-spit.py), loud and clear on purpose. */}
    <Sequence from={Math.round(sprayStart * fps) - 1} durationInFrames={Math.round(0.85 * fps)} layout="none">
      <Audio src={teaSpit} volume={0.9} />
    </Sequence>
    {id === 'S38' ? <PhoneInsert state={call} time={time} /> : (
      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>
        <MasterStage state={narrativeState(id)} opening={{
          seeds: false, lucGlass: lucGlassNode,
          cast: { hung: hungCast, minh: minhCast, luc: cast.luc, tuan: cast.tuan },
        }} speaker={{ beats: timeline.beats, timeSec: time, fps, viewBox }} />
        {spray && <TeaSpitFx origin={spray.origin} direction="forward" elapsed={spray.elapsed} scale={luc.scale} />}
      </svg>
    )}
    {overlay}
    {showSubtitles && <Subtitle text={active?.textVn} />}
  </>;
};
