/**
 * Mai — 26, architecture intern, Toronto. Lives on FRAME-RIGHT in warm colours.
 * The only way shots draw Mai (CLAUDE.md rule 1). Light resting blush is part of her design.
 */
import React from 'react';
import { buildCast, CastMember, type CastMemberProps } from './CastMember';
import { MAI_BASE_BLUSH, MAI_LOOKS, type MaiOutfit } from './looks';

export interface MaiProps extends CastMemberProps {
  outfit?: MaiOutfit;
}

export const maiCast = (p: MaiProps) => ({ ...p, who: 'mai' as const, look: MAI_LOOKS[p.outfit ?? 'indoor'], baseBlush: MAI_BASE_BLUSH });

export const Mai: React.FC<MaiProps> = (p) => <CastMember {...maiCast(p)} />;

/** Appearance/performance/transform exactly as rendered (for sockets, IK and interaction helpers). */
export const buildMai = (p: MaiProps, frame: number, fps: number) => buildCast(maiCast(p), frame, fps);
