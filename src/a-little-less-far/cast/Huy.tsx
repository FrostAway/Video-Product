/**
 * Huy — 27, freelance graphic designer, Hanoi. Lives on FRAME-LEFT in cool colours.
 * The only way shots draw Huy (CLAUDE.md rule 1).
 */
import React from 'react';
import { buildCast, CastMember, type CastMemberProps } from './CastMember';
import { HUY_LOOKS, type HuyOutfit } from './looks';

export interface HuyProps extends CastMemberProps {
  outfit?: HuyOutfit;
}

export const huyCast = (p: HuyProps) => ({ ...p, who: 'huy' as const, look: HUY_LOOKS[p.outfit ?? 'home'] });

export const Huy: React.FC<HuyProps> = (p) => <CastMember {...huyCast(p)} />;

/** Appearance/performance/transform exactly as rendered (for sockets, IK and interaction helpers). */
export const buildHuy = (p: HuyProps, frame: number, fps: number) => buildCast(huyCast(p), frame, fps);
