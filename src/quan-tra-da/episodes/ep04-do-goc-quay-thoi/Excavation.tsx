import React from 'react';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { Minh, minhDefinition, minhOutfits } from '../../characters';
import { buildCastState } from '../../characters/base';
import { naturalElbowBend } from '../../shared/shots/armIk';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { FPS } from '../../series.config';
import { EP04_ARCHAEOLOGIST } from './poses';

export const BRUSH_ANCHORS = { grip: { x: 0, y: 0 }, bristles: { x: 48, y: 0 } } as const;
const edge = '#34291F';
const brushContact = { x: 500, y: 491 };
const archaeologist = {
  x: 300, y: 459, scale: 1.55, view: 'three_quarter_right', gesture: 'squat',
  outfit: EP04_ARCHAEOLOGIST, emotion: 'cold_pro', eyeLookX: 0.36, eyeLookY: 0.7,
} as const;
const excavating = buildCastState(minhDefinition, minhOutfits, archaeologist);
const brushArm = solveWorldArmTarget(excavating.appearance, excavating.performance, archaeologist, 'right',
  { x: brushContact.x - BRUSH_ANCHORS.bristles.x * archaeologist.scale, y: brushContact.y },
  naturalElbowBend(archaeologist.view, 'right'), { palmInset: 9 });

export const BRUSH_STROKES = [{ start: 8, end: 18 }, { start: 24, end: 35 }] as const;
const strokeEase = (frame: number, start: number, end: number) => {
  const p = Math.max(0, Math.min(1, (frame - start) / (end - start)));
  return p * p * (3 - 2 * p);
};

export function excavationBrushAt(frame: number) {
  const approach = strokeEase(frame, 0, BRUSH_STROKES[0].start);
  const first = strokeEase(frame, BRUSH_STROKES[0].start, BRUSH_STROKES[0].end);
  const lift = strokeEase(frame, BRUSH_STROKES[0].end, BRUSH_STROKES[1].start);
  const second = strokeEase(frame, BRUSH_STROKES[1].start, BRUSH_STROKES[1].end);
  const away = strokeEase(frame, BRUSH_STROKES[1].end, 43);
  const tip = { x: 501 + 10 * approach + 53 * first - 39 * lift + 55 * second - 54 * away,
    y: 508 + 9 * approach + 13 * first - 9 * lift + 21 * second - 19 * away - 20 * Math.sin(Math.PI * lift) };
  const rotation = 12 + 10 * first - 12 * lift + 11 * second - 12 * away;
  const radians = rotation * Math.PI / 180;
  const reach = BRUSH_ANCHORS.bristles.x * archaeologist.scale;
  const palmTarget = { x: tip.x - reach * Math.cos(radians), y: tip.y - reach * Math.sin(radians) };
  const pose = { ...archaeologist, x: archaeologist.x + 6, headPitchOffset: 8 + first * 2 + second * 2,
    browAsymmetry: 3, rightWristRotationOverride: rotation - 10 };
  const cast = buildCastState(minhDefinition, minhOutfits, pose);
  const arm = solveWorldArmTarget(cast.appearance, cast.performance, pose, 'right', palmTarget,
    naturalElbowBend(pose.view, 'right'), { palmInset: 0 });
  const palm = buildCastState(minhDefinition, minhOutfits, { ...pose, rightArmTarget: arm }).worldSockets.rightPalm;
  return { pose, arm, rotation, tip, actualTip: { x: palm.x + tip.x - palmTarget.x, y: palm.y + tip.y - palmTarget.y },
    dustCover: 1 - 0.47 * first - 0.53 * second };
}

export const ExcavationBrush: React.FC<{ rotation?: number; scale?: number }> = ({ rotation = 0, scale = 1 }) => (
  <g data-prop="ep04-excavation-brush" transform={`rotate(${rotation}) scale(${scale})`} stroke={edge} strokeLinejoin="round">
    <rect x={-18} y={-4} width={48} height={8} rx={4} fill="#9D643D" strokeWidth={2.8} />
    <path d="M29-6H37L49-9V9L37 6H29Z" fill="#EAD8AE" strokeWidth={2.5} />
    <path d="M31-7H37V7H31Z" fill="#B5A28A" strokeWidth={1.4} />
    <path d="M39-3L47-5 M39 1L47 0 M39 4L47 6" fill="none" stroke="#A18D6B" strokeWidth={1.3} />
  </g>
);

export const DustPuff: React.FC<{ x: number; y: number; intensity?: number; ageSec: number; durationSec?: number }> = ({
  x, y, intensity = 1, ageSec, durationSec = 0.52,
}) => {
  if (ageSec < 0 || ageSec >= durationSec || intensity <= 0) return null;
  const progress = ageSec / durationSec;
  return (
    <g data-fx="ep04-excavation-dust" opacity={Math.min(1, intensity) * (1 - progress) * 0.72}>
      {[-1, -0.5, 0, 0.5, 1].map((spread, i) =>
        <circle key={spread} cx={x + spread * (12 + 37 * progress)} cy={y - (13 + i % 3 * 6) * progress}
          r={4 + (i % 3) * 2 + 8 * progress} fill={i % 2 ? '#D9BE8F' : '#E7CDA4'} />)}
    </g>
  );
};

export const ArchaeologyStone: React.FC<{ x: number; y: number; dustCover?: number }> = ({ x, y, dustCover = 0 }) => (
  <g data-prop="ep04-ancient-stone" transform={`translate(${x} ${y})`}>
    <path d="M-136 83-123-30-85-45 57-41 120-12 139 86Z" fill="#806D57" stroke={edge} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-117 43l12-63 47-12 111 4 52 29 12 66Z" fill="#AA9576" />
    <path d="M-104 2l23-8 8 9 16-23 M89 9l-17 6 4 15-11 12 M109 55l-19 4-8 12" fill="none" stroke="#6A5741" strokeWidth={3} />
    <text x={0} y={43} textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY} fontSize={66} fontWeight={800}
      fill="#4C3B2E" stroke="#CBB592" strokeWidth={5} paintOrder="stroke">2023</text>
    {dustCover > 0 && <path d="M-84-5Q-70-14-51-6Q-40-14-24-8Q0-17 26-9Q54-17 84-4L88 43Q70 53 45 45Q22 54 0 46Q-23 54-43 46Q-70 55-86 43Z"
      fill="#B39A78" opacity={dustCover * 0.97} />}
    <path d="M-149 82q25-13 49-4t48 0q28-12 58 0t66 0q33-9 72 4l10 24h-309Z" fill="#B18255" />
  </g>
);

export const ExcavationScene: React.FC<{ dustAgeSec?: number; shotFrame?: number }> = ({ dustAgeSec, shotFrame }) => {
  const animation = shotFrame === undefined ? undefined : excavationBrushAt(shotFrame);
  return (
  <svg width={800} height={700} viewBox="0 0 800 700" overflow="hidden" data-graphic="ep04-excavation">
    <rect width={800} height={700} fill="#D9B88C" />
    <path d="M0 330L85 275 145 307 236 237 346 292 454 208 535 253 644 223 800 296V700H0Z" fill="#C09A73" />
    <path d="M0 378q185-28 400 8t400-6V700H0Z" fill="#A9784F" />
    <path d="M298 552q70-77 244-69 143 3 224 68l-30 94H322Z" fill="#795439" stroke={edge} strokeWidth={5} />
    <path d="M300 554q131 31 251 7t208-10M342 621l96 16 80-5M80 422l62-15 M650 429l68 4" fill="none" stroke="#D2A16D" strokeWidth={5} strokeLinecap="round" />
    <g fill="#887059" stroke={edge} strokeWidth={3} strokeLinejoin="round">
      <path d="M87 529l16-19 25 6 9 14Z M668 489l17-21 24 4 16 17Z M695 614l31-21 21 12-3 13Z M202 621l8-13 14 4 5 10Z" />
    </g>
    {animation && <ArchaeologyStone x={580} y={535} dustCover={animation.dustCover} />}
    <Minh instanceId="ep04-archaeologist" {...(animation?.pose ?? archaeologist)} freezePose
      rightArmTarget={animation?.arm ?? brushArm} handGesture="hold" rightHandGripMode="grip_back"
      customSlots={{ rightHand: <ExcavationBrush rotation={animation?.rotation} /> }}
    />
    {!animation && <ArchaeologyStone x={580} y={535} />}
    {dustAgeSec !== undefined && <DustPuff {...brushContact} ageSec={dustAgeSec} />}
    {shotFrame !== undefined && BRUSH_STROKES.map(({ start }) => {
      const birth = start + 4;
      const p = excavationBrushAt(birth).actualTip;
      return <DustPuff key={start} {...p} intensity={0.70} ageSec={(shotFrame - birth) / FPS} durationSec={0.38} />;
    })}
  </svg>
  );
};
