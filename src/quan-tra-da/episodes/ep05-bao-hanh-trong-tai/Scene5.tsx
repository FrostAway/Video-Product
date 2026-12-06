import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { chuBayDefinition, chuBayOutfits, hungDefinition, hungOutfits, minhDefinition, minhOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import { HEIGHT, WIDTH } from '../../series.config';
import street from '../../assets/sfx/street_ambience.wav';
import tableSlap from '../../assets/sfx/table_slap.wav';
import glassShatter from '../../assets/sfx/glass_shatter.wav';
import penScratch from '../../assets/sfx/pen_scratch.wav';
import runningSteps from '../../assets/sfx/running_steps.wav';
import bookHandling from '../../assets/sfx/book_slam.wav';
import { DebtLedger, DebtLedgerCloseUp } from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { Subtitle } from '../../shared/Subtitle';
import { CayFx, computeCayFxState } from '../ep03-tra-gop-diem/fx/CayFx';
import { GlassBreak } from './Effects';
import { masterViewport, stageViewport } from './Hook';
import { EP05_CAST_POSES, EP05_GLASSES, EP05_LEDGER_SCALE, MasterStage, TABLE_FORESHORTEN } from './MasterStage';
import { narrativeState } from './narrativeState';
import { mix, portraitRigs, settle, type EpisodeTiming } from './OpeningActing';
import { MINH_GLASS_FALL, prepareScene5Acting, sampleScene5Acting } from './Scene5Acting';

/** Shot indices in the 61-shot plan: S48 is index 50, S58 (hold before the end card) is index 60. */
export const SCENE5_FIRST = 50;
export const SCENE5_LAST = 60;
const { hung, minh, chu_bay: counterPose } = EP05_CAST_POSES;
const MINH_GLASS = EP05_GLASSES.find(({ id }) => id === 'minh')!;

const parseViewBox = (viewBox: string) => {
  const [x, y, w] = viewBox.split(' ').map(Number);
  return { x, y, zoom: WIDTH / w };
};

type Face = { x: number; y: number };
function scene5Camera(id: string, progress: number, faces: { minh: Face; chuBay: Face; hung: Face }) {
  switch (id) {
    // Minh rises into the table: his face and the pavement in front of the table stay in frame.
    case 'S48': return stageViewport(440, 1120 - 12 * progress, 1.75 + 0.05 * progress);
    case 'S49': return stageViewport(425, 1250, 2.2);
    case 'S50': return stageViewport(432, 1385, 3.0);
    case 'S51': return stageViewport(800, 880, 2.4);
    case 'S52': return masterViewport; // the whole walk around the counter's right end
    case 'S53': return stageViewport(470, 1010, 1.9);
    case 'S55': {
      const cx = (faces.minh.x + faces.chuBay.x) / 2;
      return stageViewport(cx, (faces.minh.y + faces.chuBay.y) / 2 + 95, 1.65);
    }
    case 'S56': return stageViewport(faces.chuBay.x - 20, faces.chuBay.y + 110, 2.2);
    default: { // S57 and the S58 hold: Hùng offering, Minh standing behind the table.
      const zoom = Math.max(1.3, Math.min(2.2, WIDTH / (Math.abs(faces.minh.x - faces.hung.x) + 600)));
      return stageViewport((faces.minh.x + faces.hung.x) / 2 + 20, (faces.minh.y + faces.hung.y) / 2 + 0.1 * HEIGHT / zoom, zoom);
    }
  }
}

/** S54 prop-only ledger insert: the entry appears on "Thiệt hại … nghìn". No hand or pen is drawn. */
const LedgerInsert: React.FC<{ progress: number; time: number; stage: React.ReactNode }> = ({ progress, time, stage }) => (
  <AbsoluteFill>
    <svg width={WIDTH} height={HEIGHT} viewBox={stageViewport(690, 1000, 2.2)}
      style={{ position: 'absolute', filter: 'blur(16px) brightness(.72)' }}>
      {stage}
    </svg>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute' }}>
      <g transform={`translate(${2 * Math.sin(time * 1.3)} ${1.5 * Math.sin(time * 1.7)})`}>
        <DebtLedgerCloseUp entries={['Minh – Vỡ cốc: 30.000đ']} progress={progress} />
      </g>
    </svg>
  </AbsoluteFill>
);

export const Scene5: React.FC<{ timeline: EpisodeTiming; showSubtitles: boolean }> = ({ timeline, showSubtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prepared = useMemo(() => prepareScene5Acting(timeline), [timeline]);
  const shots = timeline.shots.slice(SCENE5_FIRST, SCENE5_LAST + 1);
  const s57 = timeline.shots[SCENE5_LAST - 1];
  // S58 holds the last S57 frame until the series end card.
  const stageFrame = Math.min(frame, s57.endFrame - 1);
  const shot = shots.find(({ endFrame }) => stageFrame < endFrame) ?? s57;
  const id = shot.shot.id;
  const time = stageFrame / fps;
  const progress = (stageFrame - shot.startFrame) / Math.max(1, shot.durationFrames - 1);
  const acting = sampleScene5Acting(time, prepared);
  const { cast, chuBay, tableJolt, glassTime, notebook, cues } = acting;
  const realActive = timeline.beats.slice(35, 41).find(({ startSec, endSec }) => frame / fps >= startSec && frame / fps < endSec);
  const first = shots[0];

  // CayFx from Scene 4 (S46–S47) keeps its own 1 s exit into S48; same start and duration.
  const s46 = timeline.shots[48];
  const cayStart = s46.startFrame;
  const cayFrames = timeline.shots[49].endFrame - s46.startFrame;
  const cay = computeCayFxState(stageFrame, cayStart, cayFrames, fps);

  // ---- Props in hands -------------------------------------------------------------------------------------
  const chuBayProps = cast.chu_bay;
  const chuBayPalm = buildCastState(chuBayDefinition, chuBayOutfits, chuBayProps).worldSockets.leftPalm;
  const { ledger, fan } = chuBay;
  const chuBaySlots = {
    rightHand: fan.inHand ? <g transform={`scale(1 ${fan.flatten})`}><HandFan scale={0.78} rotationDeg={fan.rotation} /></g> : undefined,
    leftHand: ledger.taken ? <g transform={`rotate(${-chuBayPalm.rotation + ledger.tilt}) scale(1 ${0.23 + 0.77 * ledger.lift})`}>
      <DebtLedger x={8 * ledger.lift} y={-10 * ledger.lift} scale={EP05_LEDGER_SCALE / counterPose.scale} />
    </g> : undefined,
  };

  let hungSlot: React.ReactNode;
  if (notebook.grabbed) {
    const palm = buildCastState(hungDefinition, hungOutfits, { ...hung, ...cast.hung }).worldSockets.rightPalm;
    const back = 1 - notebook.lift;
    hungSlot = <g transform={`rotate(${-palm.rotation}) translate(${12 * back / hung.scale} ${4 * back / hung.scale}) rotate(-6) scale(.88) scale(1 ${mix(TABLE_FORESHORTEN, 1, notebook.lift)})`}>
      <InstallmentNotebook state="closed" strokeWidth={1.1} />
    </g>;
  }

  const state = { ...narrativeState(id), notebook: notebook.grabbed ? 'offered' as const : 'table' as const };
  const minhCast = cay.active ? { ...cast.minh, outfit: { faceFlush: cay.faceFlush, faceFlushColor: cay.faceFlushColor } } : cast.minh;
  const minhRig = buildCastState(minhDefinition, minhOutfits, { ...minh, ...minhCast });
  const chuBayRig = buildCastState(chuBayDefinition, chuBayOutfits, chuBayProps);
  const faces = {
    minh: minhRig.worldSockets.faceCenter, chuBay: chuBayRig.worldSockets.faceCenter,
    hung: portraitRigs.hung.worldSockets.faceCenter,
  };
  const viewBox = scene5Camera(id, progress, faces);

  let overlay: React.ReactNode;
  if (cay.active && id !== 'S54') {
    const vb = parseViewBox(viewBox);
    const toScreen = ({ x, y }: { x: number; y: number }) => ({ x: (x - vb.x) * vb.zoom, y: (y - vb.y) * vb.zoom });
    const face = toScreen(minhRig.worldSockets.faceCenter);
    const anchor = { ...face, headRadius: minhRig.appearance.proportions.headRadius * minh.scale * vb.zoom };
    const ears = [minhRig.worldSockets.leftEar, minhRig.worldSockets.rightEar]
      .map((ear) => ({ ...toScreen(ear), visible: ear.visible })).sort((a, b) => a.x - b.x);
    overlay = <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute' }}>
      <CayFx anchor={anchor} ears={ears} startFrame={cayStart} durationFrames={cayFrames} frame={stageFrame} fps={fps} />
    </svg>;
  }

  const stage = <MasterStage state={state} opening={{
    seeds: false,
    cast: {
      hung: { ...cast.hung, customSlots: { rightHand: hungSlot } },
      minh: minhCast, luc: cast.luc, tuan: cast.tuan,
      chu_bay: { ...chuBayProps, freezePose: true, customSlots: chuBaySlots },
    },
    tableJolt,
    minhGlass: <GlassBreak time={glassTime} geometry={MINH_GLASS_FALL} fill={MINH_GLASS.fill} />,
    chuBayLayer: chuBay.layer,
    counterProps: { fan: chuBay.fanOnCounter, ledger: !ledger.taken },
  }} speaker={id === 'S54' ? undefined : { beats: timeline.beats, timeSec: time, fps, viewBox }} />;

  // ---- Audio ---------------------------------------------------------------------------------------------
  const contactFrame = Math.round(prepared.contact * fps);
  const impactFrame = Math.round(prepared.impact * fps);
  const ledgerPickup = Math.round((prepared.s51 + 0.8) * fps);
  const penFrom = Math.round((cues.damage.start - 0.1) * fps);
  const penFrames = Math.max(6, Math.round((cues.thousand.end - cues.damage.start + 0.3) * fps));
  const ledgerProgress = settle(time, cues.damage.start - 0.1, cues.thousand.end + 0.1);

  return <>
    <Sequence from={first.startFrame} durationInFrames={timeline.cardFrame - first.startFrame} layout="none">
      <Audio src={street} loop volume={(f) => 0.07 * settle(f, 0, 4) * (1 - settle(f, timeline.cardFrame - first.startFrame - 12, timeline.cardFrame - first.startFrame))} />
    </Sequence>
    <Sequence from={contactFrame} durationInFrames={Math.round(0.4 * fps)} layout="none">
      <Audio src={tableSlap} volume={(f) => 0.2 * (1 - settle(f, 6, 12))} />
    </Sequence>
    <Sequence from={impactFrame} durationInFrames={Math.round(1.2 * fps)} layout="none">
      <Audio src={glassShatter} volume={(f) => 0.34 * (1 - settle(f, 26, 36))} />
    </Sequence>
    <Sequence from={ledgerPickup} durationInFrames={6} layout="none">
      <Audio src={bookHandling} trimBefore={2} volume={(f) => 0.08 * (1 - f / 6)} />
    </Sequence>
    {acting.walk.footfalls.map((at, i) => (
      <Sequence key={at} from={Math.round(at * fps)} durationInFrames={3} layout="none">
        <Audio src={runningSteps} trimBefore={Math.floor((0.44 + 0.2 * (i % 2)) * fps)} volume={(f) => 0.11 * (1 - f / 3)} />
      </Sequence>
    ))}
    <Sequence from={penFrom} durationInFrames={penFrames} layout="none">
      <Audio src={penScratch} volume={(f) => 0.16 * settle(f, 0, 3) * (1 - settle(f, penFrames - 5, penFrames))} />
    </Sequence>
    {id === 'S54' ? <LedgerInsert progress={ledgerProgress} time={time} stage={stage} /> : (
      <svg width={WIDTH} height={HEIGHT} viewBox={viewBox}>{stage}</svg>
    )}
    {overlay}
    {showSubtitles && <Subtitle text={realActive?.textVn} />}
  </>;
};
