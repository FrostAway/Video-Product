import type React from 'react';
import { PlaceholderShot } from '../animatic/PlaceholderShot';
import type { Shot } from '../timeline/timeline';

export type ShotComponent = React.FC<{ shot: Shot }>;

/**
 * Shot number → component. Every shot starts as the animatic PlaceholderShot;
 * Phase 5 replaces entries with acts/shots/ShotNN.tsx as they are built.
 */
const REGISTRY: Partial<Record<number, ShotComponent>> = {};

export const getShotComponent = (n: number): ShotComponent => REGISTRY[n] ?? PlaceholderShot;
