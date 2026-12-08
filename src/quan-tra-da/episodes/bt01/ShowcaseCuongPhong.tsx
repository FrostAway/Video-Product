import React from 'react';
import type { CharacterView } from '@pinla/character-kit/types';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_UI } from '../../ban-tin/fonts';
import { Cuong, Phong } from '../../characters';
import type { SeriesEmotion, SeriesGesture } from '../../shared/types';
import { MiniTrophyKeychain, MirrorPhone } from './props';
import { BT01_FPS, BT01_HEIGHT, BT01_WIDTH, PHONG_BT01_OUTFIT } from './staging';

export const SHOWCASE_CUONG_PHONG_FRAMES = 10 * BT01_FPS; // 10 s = 300 frames

interface ShowcaseStep {
  label: string;
  view: CharacterView;
  cuongEmotion: SeriesEmotion;
  cuongGesture: SeriesGesture;
  cuongPocketsOut?: number;
  phongEmotion: SeriesEmotion;
  phongGesture: SeriesGesture;
  phongFlareJacket?: boolean;
}

const STEPS: readonly ShowcaseStep[] = [
  {
    label: 'VIEW: front (default emotions: neutral_proud / smug_neutral)',
    view: 'front',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'smug_neutral',
    phongGesture: 'idle',
  },
  {
    label: 'VIEW: three_quarter_right (toward SCREEN-RIGHT)',
    view: 'three_quarter_right',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'smug_neutral',
    phongGesture: 'idle',
  },
  {
    label: 'VIEW: three_quarter_left (toward SCREEN-LEFT)',
    view: 'three_quarter_left',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'smug_neutral',
    phongGesture: 'idle',
  },
  {
    label: 'VIEW: side_left (side)',
    view: 'side_left',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'smug_neutral',
    phongGesture: 'idle',
  },
  {
    label: 'VIEW: back',
    view: 'back',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'smug_neutral',
    phongGesture: 'idle',
  },
  {
    label: 'EMOTIONS: cuong=mocking · phong=dismissive',
    view: 'front',
    cuongEmotion: 'mocking',
    cuongGesture: 'idle',
    phongEmotion: 'dismissive',
    phongGesture: 'idle',
  },
  {
    label: 'EMOTIONS: cuong=cheeky · phong=ecstatic',
    view: 'front',
    cuongEmotion: 'cheeky',
    cuongGesture: 'idle',
    phongEmotion: 'ecstatic',
    phongGesture: 'idle',
  },
  {
    label: 'POSES: cuong=turn_out_pockets (pocketsOut 1) · phong=mirror_selfie (provoking)',
    view: 'front',
    cuongEmotion: 'mocking',
    cuongGesture: 'turn_out_pockets',
    cuongPocketsOut: 1,
    phongEmotion: 'provoking',
    phongGesture: 'mirror_selfie',
  },
  {
    label: 'POSES: cuong=turn_out_pockets (cheeky) · phong=show_off_jacket (ecstatic)',
    view: 'front',
    cuongEmotion: 'cheeky',
    cuongGesture: 'turn_out_pockets',
    cuongPocketsOut: 1,
    phongEmotion: 'ecstatic',
    phongGesture: 'show_off_jacket',
    phongFlareJacket: true,
  },
  {
    label: 'POSES: cuong=idle (neutral_proud) · phong=hop_celebrate (ecstatic)',
    view: 'front',
    cuongEmotion: 'neutral_proud',
    cuongGesture: 'idle',
    phongEmotion: 'ecstatic',
    phongGesture: 'hop_celebrate',
  },
];

/**
 * 10 s showcase composition (`Quan-Tra-Da/bt01/showcase-cuong-phong`) displaying `cuong` and `phong`
 * side by side cycling every 1 s through views, bt01 emotions, and K49–K56 poses.
 */
export const ShowcaseCuongPhong: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const idx = Math.min(STEPS.length - 1, Math.floor(timeSec));
  const step = STEPS[idx];

  const cuongX = 620;
  const phongX = 1300;
  const charY = 640;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F5F3EE' }}>
      <svg
        viewBox={`0 0 ${BT01_WIDTH} ${BT01_HEIGHT}`}
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <rect x={0} y={0} width={BT01_WIDTH} height={BT01_HEIGHT} fill="#F5F3EE" />
        {/* Ground guide line */}
        <line x1={180} y1={935} x2={1740} y2={935} stroke="#D8D2C5" strokeWidth={3} />

        {/* Header state label */}
        <text
          x={BT01_WIDTH / 2}
          y={76}
          textAnchor="middle"
          fill="#1F2A44"
          fontFamily={FONT_UI}
          fontSize={30}
          fontWeight={700}
        >
          {`[${idx + 1}/10] ${step.label}`}
        </text>

        {/* Cường (left) + trophy keychain at CHAR-RIGHT hip */}
        <Cuong
          instanceId="showcase-cuong"
          x={cuongX}
          y={charY}
          scale={1.45}
          view={step.view}
          emotion={step.cuongEmotion}
          gesture={step.cuongGesture}
          outfit={
            step.cuongPocketsOut !== undefined
              ? { pocketsOut: step.cuongPocketsOut }
              : undefined
          }
        />
        {step.view !== 'back' && (
          <MiniTrophyKeychain
            x={cuongX - 64}
            y={charY + 18}
            headHeight={125}
            timeSec={timeSec}
            appearAtSec={0}
          />
        )}
        <text
          x={cuongX}
          y={990}
          textAnchor="middle"
          fill="#3A3A3A"
          fontFamily={FONT_UI}
          fontSize={24}
          fontWeight={700}
        >
          {`cuong · ${step.cuongEmotion} · ${step.cuongGesture}${step.cuongPocketsOut ? ' (pocketsOut=1)' : ''}`}
        </text>

        {/* Phong (right) + mirror-case phone in CHAR-LEFT hand */}
        <Phong
          instanceId="showcase-phong"
          x={phongX}
          y={charY}
          scale={1.45}
          view={step.view}
          emotion={step.phongEmotion}
          gesture={step.phongGesture}
          outfit={
            step.phongFlareJacket
              ? {
                  ...PHONG_BT01_OUTFIT,
                  windbreaker: {
                    ...PHONG_BT01_OUTFIT.windbreaker,
                    flaredOpen: true,
                  },
                }
              : PHONG_BT01_OUTFIT
          }
          leftHandGripMode={
            step.view === 'front' ||
            step.view === 'three_quarter_left' ||
            step.view === 'side_left'
              ? 'grip_palm_open'
              : 'auto'
          }
          customSlots={{ leftHand: <MirrorPhone scale={0.95} /> }}
        />
        <text
          x={phongX}
          y={990}
          textAnchor="middle"
          fill="#3A3A3A"
          fontFamily={FONT_UI}
          fontSize={24}
          fontWeight={700}
        >
          {`phong · ${step.phongEmotion} · ${step.phongGesture}`}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
