/**
 * L2 [z 0.35] — just outside Huy's window: an old plastered neighbour wall (frame-right part of the view)
 * with a stained AC unit (a water drip falls every 47 frames), a sagging TANGLE OF ELECTRIC CABLES crossing
 * the whole view (11 cables, a few coils — the Ha Noi cable bundle), a laundry line with 3 shirts swaying,
 * and one neighbour window with a TV flickering blue.
 * Authored around VIEW_ANCHOR (the window centre).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxLayer } from '../../../craft/depth';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway, flicker } from '../../../craft/life/motion';
import { randRange } from '../../../craft/random';
import { VIEW_ANCHOR } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { HuyRoomVariantSpec } from '../variants';

const WALL = { x: 1700, y: 120, w: 1100, h: 1400 };
const NWIN = { x: 1790, y: 545, w: 96, h: 112 };
const AC = { x: 1718, y: 438, w: 84, h: 54 };

const Shirt: React.FC<{ color: string; sleeve?: boolean }> = ({ color, sleeve = true }) => (
  <path d={sleeve ? 'M -20 0 L -9 -2 Q 0 5 9 -2 L 20 0 L 26 14 L 17 17 L 15 46 L -15 46 L -17 17 L -26 14 Z' : 'M -14 0 L 14 0 L 16 44 L -16 44 Z'} fill={color} stroke="#14182A" strokeWidth={2} strokeLinejoin="round" />
);

export const NeighborWall: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const night = v.dawn === 0;
  const plaster = night ? '#2E3040' : '#6E6466';
  const tv = v.neighborTV > 0 ? v.neighborTV * flicker('screen', f, sid('tv')) * (0.75 + 0.25 * Math.sin(f * 0.43) * Math.sin(f * 0.17)) : 0;
  useLifeMotion(sid('neighbor-tv'), 0, NWIN, tv > 0);
  // drip: forms under the AC, falls, splashes out of view
  const dt = f % PERIOD.drip;
  const dripY = AC.y + AC.h + (dt < 18 ? 0 : (dt - 18) ** 2 * 0.55);
  const dripR = dt < 18 ? 1 + (dt / 18) * 2.2 : 3;
  useLifeMotion(sid('ac-drip'), PERIOD.drip, { x: AC.x, y: AC.y, w: AC.w, h: 500 });
  const cables = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const y0 = 318 + i * 9 + randRange(-6, 6, 'hr-cable', i, 'y0');
        const y1 = 300 + i * 11 + randRange(-8, 8, 'hr-cable', i, 'y1');
        const sag = randRange(40, 110, 'hr-cable', i, 'sag');
        const coil = i % 4 === 1 ? randRange(1450, 1750, 'hr-cable', i, 'coil') : -1;
        return { y0, y1, sag, coil, w: randRange(1.6, 3.2, 'hr-cable', i, 'w') };
      }),
    []
  );
  return (
    <ParallaxLayer z={0.35} anchor={VIEW_ANCHOR}>
      <defs>
        <linearGradient id={sid('plaster')} x1="0" x2="1" y1="0" y2="1">
          <stop offset={0} stopColor={plaster} />
          <stop offset={1} stopColor={night ? '#1C1E2A' : '#4E4648'} />
        </linearGradient>
        <radialGradient id={sid('tv-spill')}>
          <stop offset={0} stopColor="#7FA8FF" stopOpacity={0.55 * tv} />
          <stop offset={1} stopColor="#7FA8FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* neighbour wall: plaster, water stains, a crack */}
      <rect x={WALL.x} y={WALL.y} width={WALL.w} height={WALL.h} fill={`url(#${sid('plaster')})`} stroke="#151724" strokeWidth={4} />
      <path d={`M ${AC.x + 10} ${AC.y + AC.h} q 6 60 -4 140 q 10 40 2 90`} stroke="#1A1C28" strokeWidth={14} opacity={0.35} fill="none" strokeLinecap="round" />
      <path d="M 2050 260 l -14 40 l 8 26 l -12 38" stroke="#171926" strokeWidth={1.6} fill="none" />
      {/* neighbour window with TV light */}
      <rect x={NWIN.x - 6} y={NWIN.y - 6} width={NWIN.w + 12} height={NWIN.h + 12} fill="#22232E" stroke="#121420" strokeWidth={3} />
      <rect x={NWIN.x} y={NWIN.y} width={NWIN.w} height={NWIN.h} fill="#141826" />
      <rect x={NWIN.x} y={NWIN.y} width={NWIN.w} height={NWIN.h} fill="#5C86E0" opacity={0.55 * tv} />
      <ellipse cx={NWIN.x + NWIN.w / 2} cy={NWIN.y + NWIN.h / 2} rx={150} ry={120} fill={`url(#${sid('tv-spill')})`} style={{ mixBlendMode: 'screen' }} />
      <path d={`M ${NWIN.x} ${NWIN.y + 40} h ${NWIN.w} M ${NWIN.x + NWIN.w / 2} ${NWIN.y} v ${NWIN.h}`} stroke="#22232E" strokeWidth={4} />
      {/* stained AC unit + drip */}
      <rect x={AC.x} y={AC.y} width={AC.w} height={AC.h} rx={4} fill={night ? '#4A4C56' : '#9A968C'} stroke="#1A1C26" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={AC.x + 8} x2={AC.x + 52} y1={AC.y + 9 + i * 7} y2={AC.y + 9 + i * 7} stroke="#2A2C36" strokeWidth={1.6} />
      ))}
      <circle cx={AC.x + 66} cy={AC.y + 27} r={13} fill="#33353F" stroke="#1A1C26" strokeWidth={2} />
      <path d={`M ${AC.x + 4} ${AC.y + AC.h} q 20 8 40 2`} stroke="#6A5A40" strokeWidth={5} opacity={0.4} fill="none" />
      <ellipse cx={AC.x + 70} cy={dripY} rx={dripR * 0.7} ry={dripR} fill="#9FB8E0" opacity={0.7} />
      {/* laundry line, 3 shirts */}
      <path d="M 1380 452 Q 1540 486 1700 458" stroke="#2A2E40" strokeWidth={1.6} fill="none" />
      <Sway id={sid('shirt-a')} amplitude={3} period={PERIOD.shirts[0]} phase={phaseOf('shirt-a', PERIOD.shirts[0])} pivot={{ x: 1440, y: 466 }}>
        <g transform="translate(1440, 466)">
          <Shirt color={night ? '#4A5070' : '#C9B9A0'} />
        </g>
      </Sway>
      <Sway id={sid('shirt-b')} amplitude={2.4} period={PERIOD.shirts[1]} phase={phaseOf('shirt-b', PERIOD.shirts[1])} pivot={{ x: 1530, y: 474 }}>
        <g transform="translate(1530, 474)">
          <Shirt color={night ? '#5A3A44' : '#B86A60'} />
        </g>
      </Sway>
      <Sway id={sid('shirt-c')} amplitude={3.6} period={PERIOD.shirts[2]} phase={phaseOf('shirt-c', PERIOD.shirts[2])} pivot={{ x: 1620, y: 470 }}>
        <g transform="translate(1620, 470)">
          <Shirt color={night ? '#3C4A44' : '#7E9A86'} sleeve={false} />
        </g>
      </Sway>
      {/* the cable bundle (sways as one, slowly) */}
      <Sway id={sid('cables')} amplitude={0.25} period={PERIOD.cables} pivot={{ x: 1600, y: 300 }} bbox={{ x: 1000, y: 280, w: 1400, h: 260 }}>
        <g fill="none" stroke="#0E1020" strokeLinecap="round">
          {cables.map((c, i) => (
            <g key={i}>
              <path d={`M 1000 ${c.y0} Q 1600 ${(c.y0 + c.y1) / 2 + c.sag * 2} 2400 ${c.y1}`} strokeWidth={c.w} />
              {c.coil > 0 && <ellipse cx={c.coil} cy={(c.y0 + c.y1) / 2 + c.sag * 0.92} rx={14} ry={11} strokeWidth={c.w * 0.9} />}
            </g>
          ))}
        </g>
      </Sway>
    </ParallaxLayer>
  );
};
