import React from 'react';
import { VIDEO_CONFIG } from '../shared/theme';
import { TemplateEpisode } from './_template';
import { Ep01MessyRoom } from './ep01-messy-room';

export interface CozyEpisodeDefinition {
  id: string;
  title: string;
  durationInFrames: number;
  fps?: number;
  width?: number;
  height?: number;
  component: React.FC;
}

export const EPISODES: CozyEpisodeDefinition[] = [
  {
    id: 'cozy-template',
    title: 'Template — Rest Is Part of Healing',
    durationInFrames: 300,
    fps: VIDEO_CONFIG.fps,
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    component: TemplateEpisode,
  },
  {
    id: 'Ep01-MessyRoom',
    title: 'Ep 01 — The Messy Room',
    durationInFrames: 1080,
    fps: VIDEO_CONFIG.fps,
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    component: Ep01MessyRoom,
  },
];
