/**
 * L0 [z 0.05] — the sky strip above the alley: deep blue-violet afterglow in the evening, navy at night.
 * L1 [z 0.2] — the alley ("ngõ") from the 4th floor: the opposite house wall 3 m away; its kitchen window lit
 * warm with the silhouette of a neighbour cooking (seeded events every 6–12 s: stirs, lifts a lid); a tiny
 * balcony with potted plants; a sagging cable bundle; a bare bulb dangling in the alley below, throwing its
 * light UP the wall. Both authored around the ORIGINAL window centre (1480, 520) and shifted by AUTHORED_SHIFT to
 * the current VIEW_ANCHOR (the window moved and grew 1.5× in 4B-2).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxLayer } from '../../../craft/depth';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway } from '../../../craft/life/motion';
import { randInt, randRange } from '../../../craft/random';
import { VIEW_ANCHOR } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';

/** Content is authored around (1480, 520); this moves it to the current window centre. */
const AUTHORED_SHIFT = { x: VIEW_ANCHOR.x - 1480, y: VIEW_ANCHOR.y - 520 };
const OPP = { x: 900, y: 392, w: 1200, h: 1300 };
const NWIN = { x: 1392, y: 430, w: 176, h: 128 };
const ALLEY_BULB = { x: 1520, y: 700 };

/** Neighbour action at frame f: seeded events every 6–12 s, each 'stir' (70 f) or 'lid' (46 f). */
const neighbourAction = (f: number): { kind: 'idle' | 'stir' | 'lid'; t: number } => {
  let at = randInt(20, 160, 'hk-nb', 'first');
  let i = 0;
  while (at <= f) {
    const kind = randRange(0, 1, 'hk-nb', 'kind', i) < 0.6 ? 'stir' : 'lid';
    const len = kind === 'stir' ? 70 : 46;
    if (f - at < len) return { kind, t: (f - at) / len };
    i++;
    at += randInt(180, 360, 'hk-nb', 'gap', i);
  }
  return { kind: 'idle', t: 0 };
};

const NeighbourSilhouette: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const a = neighbourAction(f);
  useLifeMotion(sid('neighbour'), 0, { ...NWIN, x: NWIN.x + AUTHORED_SHIFT.x }, on > 0 && a.kind !== 'idle');
  if (on <= 0) return null;
  // arm: stirring circles / lifting a lid
  const ang = a.kind === 'stir' ? Math.sin(a.t * Math.PI * 6) * 18 : a.kind === 'lid' ? -60 * Math.sin(a.t * Math.PI) : 0;
  const bob = Math.sin(f / 37) * 1.2;
  const cx = NWIN.x + 70;
  return (
    <g fill="#3A2418" opacity={0.85} data-part="neighbour">
      <circle cx={cx} cy={NWIN.y + 52 + bob} r={17} />
      <path d={`M ${cx - 32} ${NWIN.y + NWIN.h} Q ${cx - 30} ${NWIN.y + 74 + bob} ${cx} ${NWIN.y + 72 + bob} Q ${cx + 30} ${NWIN.y + 74 + bob} ${cx + 34} ${NWIN.y + NWIN.h} Z`} />
      <g transform={`rotate(${ang} ${cx + 22} ${NWIN.y + 84 + bob})`}>
        <rect x={cx + 18} y={NWIN.y + 80 + bob} width={48} height={11} rx={5} />
        {a.kind === 'lid' && <ellipse cx={cx + 74} cy={NWIN.y + 84 + bob} rx={16} ry={5} />}
      </g>
      {/* the pot on their stove, steam catching their light */}
      <rect x={cx + 44} y={NWIN.y + NWIN.h - 26} width={44} height={22} rx={4} />
    </g>
  );
};

export const SkyStrip: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const sid = useSid();
  return (
    <ParallaxLayer z={0.05} anchor={VIEW_ANCHOR}>
      <defs>
        <linearGradient id={sid('sky')} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor={L.sky.top} />
          <stop offset={1} stopColor={L.sky.bottom} />
        </linearGradient>
      </defs>
      <g transform={`translate(${AUTHORED_SHIFT.x}, ${AUTHORED_SHIFT.y})`}>
        <rect x={-600} y={-400} width={3600} height={900} fill={`url(#${sid('sky')})`} />
        <rect x={-600} y={500} width={3600} height={1400} fill={L.sky.bottom} />
      </g>
    </ParallaxLayer>
  );
};

export const Alley: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const day = L.bulb === 0;
  const wall = day ? '#8A7A70' : '#2E2836';
  return (
    <ParallaxLayer z={0.2} anchor={VIEW_ANCHOR} atmosphere={0.08} skyColor={L.sky.bottom} rect={{ x: OPP.x - 200 + AUTHORED_SHIFT.x, y: OPP.y - 200, w: OPP.w + 400, h: OPP.h + 400 }}>
      <defs>
        <linearGradient id={sid('opp')} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor={wall} />
          <stop offset={1} stopColor={day ? '#6A5C54' : '#1C1822'} />
        </linearGradient>
        <radialGradient id={sid('nwin-glow')}>
          <stop offset={0} stopColor="#FFC98A" stopOpacity={0.45 * L.neighbor} />
          <stop offset={1} stopColor="#FFC98A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={sid('alley-up')} cx="0.5" cy="0.85" r="0.7">
          <stop offset={0} stopColor="#FFC277" stopOpacity={0.5 * L.alleyBulb} />
          <stop offset={1} stopColor="#FFC277" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${AUTHORED_SHIFT.x}, ${AUTHORED_SHIFT.y})`}>
      {/* the opposite house: plaster, stains, its roof line against the sky strip */}
      <rect x={OPP.x} y={OPP.y} width={OPP.w} height={OPP.h} fill={`url(#${sid('opp')})`} />
      <path d={`M ${OPP.x} ${OPP.y} H ${OPP.x + OPP.w}`} stroke="#14121A" strokeWidth={6} />
      <path d={`M ${OPP.x + 160} ${OPP.y} q 10 80 -4 180 M ${OPP.x + 980} ${OPP.y + 40} q -8 90 6 200`} stroke="#14121A" strokeWidth={10} opacity={0.3} fill="none" />
      {/* the alley bulb's light climbing the wall */}
      {L.alleyBulb > 0 && <ellipse cx={ALLEY_BULB.x} cy={ALLEY_BULB.y - 120} rx={260} ry={260} fill={`url(#${sid('alley-up')})`} style={{ mixBlendMode: 'screen' }} />}
      {/* neighbour's kitchen window */}
      <rect x={NWIN.x - 8} y={NWIN.y - 8} width={NWIN.w + 16} height={NWIN.h + 16} fill="#1E1A22" />
      <rect x={NWIN.x} y={NWIN.y} width={NWIN.w} height={NWIN.h} fill={L.neighbor > 0 ? '#F2B878' : '#14121A'} opacity={L.neighbor > 0 ? 0.55 + 0.45 * L.neighbor : 1} />
      <NeighbourSilhouette on={L.neighbor} />
      {[1, 2, 3].map((i) => (
        <line key={i} x1={NWIN.x + (NWIN.w / 4) * i} x2={NWIN.x + (NWIN.w / 4) * i} y1={NWIN.y} y2={NWIN.y + NWIN.h} stroke="#1E1A22" strokeWidth={4} />
      ))}
      {L.neighbor > 0 && <ellipse cx={NWIN.x + NWIN.w / 2} cy={NWIN.y + NWIN.h / 2} rx={200} ry={150} fill={`url(#${sid('nwin-glow')})`} style={{ mixBlendMode: 'screen' }} />}
      {/* tiny balcony with potted plants */}
      <rect x={NWIN.x - 40} y={NWIN.y + NWIN.h + 26} width={NWIN.w + 80} height={10} fill="#1A1620" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${NWIN.x - 18 + i * 78}, ${NWIN.y + NWIN.h + 26})`}>
          <rect x={-12} y={-20} width={24} height={20} fill="#6A3A28" />
          <circle cx={-6} cy={-30} r={13} fill="#24402A" />
          <circle cx={8} cy={-36} r={11} fill="#2E4E34" />
        </g>
      ))}
      {/* sagging cable bundle across the alley */}
      <Sway id={sid('cables')} amplitude={0.3} period={PERIOD.cables} phase={phaseOf('cables', PERIOD.cables)} pivot={{ x: 1480, y: 360 }} bbox={{ x: 900 + AUTHORED_SHIFT.x, y: 340, w: 1200, h: 160 }}>
        <g fill="none" stroke="#0E0C14" strokeLinecap="round">
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M 900 ${350 + i * 7} Q 1480 ${420 + i * 9 + (i % 2) * 14} 2100 ${342 + i * 8}`} strokeWidth={1.6 + (i % 3) * 0.6} />
          ))}
        </g>
      </Sway>
      {/* the bare bulb dangling in the alley below */}
      <Sway id={sid('alley-bulb')} amplitude={2.4} period={PERIOD.alleyBulb} phase={phaseOf('alley-bulb', PERIOD.alleyBulb)} pivot={{ x: ALLEY_BULB.x, y: 430 }} bbox={{ x: ALLEY_BULB.x - 60 + AUTHORED_SHIFT.x, y: 430, w: 120, h: 320 }}>
        <line x1={ALLEY_BULB.x} y1={430} x2={ALLEY_BULB.x} y2={ALLEY_BULB.y - 10} stroke="#0E0C14" strokeWidth={2} />
        <circle cx={ALLEY_BULB.x} cy={ALLEY_BULB.y} r={9} fill={L.alleyBulb > 0 ? '#FFE2B0' : '#4A4440'} opacity={0.5 + 0.5 * L.alleyBulb} />
      </Sway>
      {/* lit windows lower down the alley */}
      {L.bulb > 0 &&
        [0, 1].map((i) => <rect key={i} x={1050 + i * 640} y={760 + i * 40} width={90} height={60} fill="#FFD9A0" opacity={0.35 + 0.1 * Math.sin(f / (60 + i * 17))} />)}
      </g>
    </ParallaxLayer>
  );
};
