/**
 * L2 — the louvered window ("cửa chớp kính lá sách"): 8 angled glass slats, half open, a rusty iron grille,
 * steam fogging the lower slats while the pot boils, a small chili plant on the sill. Drawn in the WALL plane
 * (not z 0.5) so it stays registered with its opening (same reason as HuyRoom's window); depth comes from
 * the alley and sky behind it.
 * L3 shell — ceiling, lime-plaster wall, the white square-tile backsplash (yellowed grout, a few chipped
 * tiles, a grease shadow above the stove), side-wall slivers in one-point perspective, patterned cement
 * floor tiles, and ambient occlusion along every junction (true darks).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EdgeOcclusion, GlassReflections, Lit, ObjectOcclusion, useAmbient } from '../../../craft/light';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway } from '../../../craft/life/motion';
import { rand } from '../../../craft/random';
import { paint } from '../../huyRoom/paint';
import { BACKSPLASH_TOP, COUNTER, ROOM, STOVE, VP, WINDOW, alongRay } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';

const W = WINDOW;
const { minX, maxX, minY, maxY, ceilingY, floorY, cornerX, leftCornerX } = ROOM;
// (4B-2) the window is 1.5× bigger and sits over the sink at the frame-left end of the counter

export const LouvreWindow: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const sid = useSid();
  const slats = 8;
  const sh = W.h / slats;
  const fog = L.boil;
  return (
    <g data-part="louvre-window">
      {/* glass slats, tilted open: each one a pale strip with a dark gap below it */}
      {Array.from({ length: slats }, (_, i) => {
        const y = W.y + i * sh;
        const fogged = fog > 0 && i >= slats - 3;
        return (
          <g key={i}>
            <path d={`M ${W.x + 6} ${y + 6} L ${W.x + W.w - 6} ${y + 2} L ${W.x + W.w - 6} ${y + sh * 0.55} L ${W.x + 6} ${y + sh * 0.6} Z`} fill="#BFD0E0" opacity={0.18} stroke="#5A6A70" strokeWidth={2} />
            <path d={`M ${W.x + 6} ${y + 6} L ${W.x + W.w - 6} ${y + 2}`} stroke="#E8F0F8" strokeWidth={1.5} opacity={0.35} />
            {fogged && <rect x={W.x + 6} y={y + 4} width={W.w - 12} height={sh * 0.56} fill="#E8ECEE" opacity={0.45 * fog * (0.7 + 0.3 * (i - (slats - 3)) / 2)} />}
          </g>
        );
      })}
      <GlassReflections id={sid('louvre-glass')} rect={W} sheen={{ angle: 28, at: 0.3, width: 70, opacity: 0.06 }} />
      {/* rusty iron grille */}
      <g stroke="#5A3A2A" strokeWidth={5} fill="none" strokeLinecap="round">
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1={W.x + (W.w / 8) * (i + 1)} x2={W.x + (W.w / 8) * (i + 1)} y1={W.y} y2={W.y + W.h} />
        ))}
        <line x1={W.x} x2={W.x + W.w} y1={W.y + W.h * 0.33} y2={W.y + W.h * 0.33} />
        <line x1={W.x} x2={W.x + W.w} y1={W.y + W.h * 0.66} y2={W.y + W.h * 0.66} />
        <path d={`M ${W.x + 30} ${W.y + W.h * 0.5} l 20 -20 l 20 20 l -20 20 Z M ${W.x + W.w - 70} ${W.y + W.h * 0.5} l 20 -20 l 20 20 l -20 20 Z`} strokeWidth={3} />
      </g>
      <g stroke="#8A4E2A" strokeWidth={2} opacity={0.5}>
        <path d={`M ${W.x + W.w * 0.375} ${W.y + 40} v 30 M ${W.x + W.w * 0.75} ${W.y + 200} v 26`} />
      </g>
      {/* frame + sill */}
      <Lit id={sid('louvre-frame')} bbox={{ x: W.x - 30, y: W.y - 30, w: W.w + 60, h: W.h + 70 }} keyGain={0.6}>
        <rect x={W.x - 12} y={W.y - 12} width={W.w + 24} height={W.h + 24} fill="none" stroke="#5E6E68" strokeWidth={18} />
        <rect x={W.x - 30} y={W.y + W.h + 4} width={W.w + 60} height={18} rx={3} fill="#C8BFA8" stroke="#5A503E" strokeWidth={3} />
      </Lit>
      {/* chili plant on the sill */}
      <Lit id={sid('chili')} bbox={{ x: W.x + 260, y: W.y + W.h - 110, w: 120, h: 120 }} keyGain={0.7}>
        <rect x={W.x + 296} y={W.y + W.h - 22} width={46} height={26} rx={4} fill="#B06A40" stroke="#4A2616" strokeWidth={3} />
        <Sway id={sid('chili')} amplitude={1.6} period={PERIOD.chili} phase={phaseOf('chili', PERIOD.chili)} pivot={{ x: W.x + 319, y: W.y + W.h - 22 }} bbox={{ x: W.x + 260, y: W.y + W.h - 110, w: 120, h: 100 }}>
          <path d={`M ${W.x + 319} ${W.y + W.h - 22} q -4 -40 6 -70 M ${W.x + 319} ${W.y + W.h - 40} q 20 -14 30 -34 M ${W.x + 319} ${W.y + W.h - 46} q -22 -10 -30 -30`} stroke="#2E5A30" strokeWidth={3} fill="none" />
          {[[-30, -64], [-8, -86], [26, -70], [34, -50], [-26, -44]].map(([dx, dy], i) => (
            <ellipse key={i} cx={W.x + 319 + dx} cy={W.y + W.h + dy} rx={9} ry={5} fill="#3E7A40" transform={`rotate(${i * 37} ${W.x + 319 + dx} ${W.y + W.h + dy})`} />
          ))}
          {[[-14, -52], [12, -58], [22, -40]].map(([dx, dy], i) => (
            <path key={i} d={`M ${W.x + 319 + dx} ${W.y + W.h + dy} q 3 10 -1 18`} stroke="#D8302A" strokeWidth={5} strokeLinecap="round" fill="none" />
          ))}
        </Sway>
      </Lit>
    </g>
  );
};

export const KitchenShell: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const sid = useSid();
  const amb = useAmbient();
  const plaster = paint(L.wall, amb);
  const plasterSide = paint(L.wall, amb, 0.78);
  const ceiling = paint(L.wall, amb, 0.7);
  const floor = paint(L.floor, amb, 0.9);
  const tile = paint('#EEEAE0', amb);
  const grout = paint('#B8A878', amb, 0.85);
  const tiles = useMemo(() => {
    const out: Array<{ x: number; y: number; chip: boolean }> = [];
    for (let x = COUNTER.x; x < COUNTER.x2; x += 44)
      for (let y = BACKSPLASH_TOP; y < COUNTER.topY; y += 44) {
        if (x + 44 > WINDOW.x && x < WINDOW.x + WINDOW.w && y < WINDOW.y + WINDOW.h + 24) continue;
        out.push({ x, y, chip: rand('hk-chip', x, y) < 0.05 });
      }
    return out;
  }, []);
  const fl = useMemo(() => {
    const rows = [1180, 1206, 1238, 1278, 1328, 1392, 1474, 1580, 1700, 1820];
    const cols = Array.from({ length: 31 }, (_, i) => leftCornerX + i * 90).filter((x) => x <= cornerX);
    return { rows, cols };
  }, []);
  const floorX = (x0: number, y: number) => VP.x + (x0 - VP.x) * ((y - VP.y) / (floorY - VP.y));
  const rTop = alongRay(cornerX, ceilingY, maxX + 200);
  const rBot = alongRay(cornerX, floorY, maxX + 200);
  const lTop = alongRay(leftCornerX, ceilingY, minX - 200);
  const lBot = alongRay(leftCornerX, floorY, minX - 200);
  return (
    <g data-part="kitchen-shell">
      <rect x={minX - 200} y={minY - 200} width={maxX - minX + 400} height={ceilingY - minY + 200} fill={ceiling} />
      <path d={`M ${leftCornerX} ${ceilingY} H ${cornerX} V ${floorY} H ${leftCornerX} Z M ${W.x} ${W.y} V ${W.y + W.h} H ${W.x + W.w} V ${W.y} Z`} fill={plaster} fillRule="evenodd" />
      <path d={`M ${cornerX} ${ceilingY} L ${rTop.x} ${rTop.y} L ${rBot.x} ${rBot.y} L ${cornerX} ${floorY} Z`} fill={plasterSide} />
      <path d={`M ${leftCornerX} ${ceilingY} L ${lTop.x} ${lTop.y} L ${lBot.x} ${lBot.y} L ${leftCornerX} ${floorY} Z`} fill={plasterSide} />
      <path d={`M ${leftCornerX} ${floorY} H ${cornerX} L ${rBot.x} ${rBot.y} L ${maxX + 200} ${maxY + 200} H ${minX - 200} L ${lBot.x} ${lBot.y} Z`} fill={floor} />
      {/* patterned cement floor tiles (whole floor here: the kitchen is the old part of the house) */}
      <g data-part="cement-tiles" opacity={0.6}>
        {fl.rows.slice(0, -1).map((y, r) =>
          fl.cols.slice(0, -1).map((x, c) => {
            const y2 = fl.rows[r + 1];
            const ax = floorX(x, y);
            const bx = floorX(x + 90, y);
            const mx = (ax + bx) / 2 + (floorX(x, y2) - ax) / 2;
            const my = (y + y2) / 2;
            return (
              <g key={`${r}-${c}`}>
                <path d={`M ${ax} ${y} L ${bx} ${y} L ${floorX(x + 90, y2)} ${y2} L ${floorX(x, y2)} ${y2} Z`} fill={paint((r + c) % 2 ? '#9A4E3A' : '#3A5E5A', amb)} />
                <ellipse cx={mx} cy={my} rx={(bx - ax) * 0.3} ry={(y2 - y) * 0.3} fill="none" stroke={floor} strokeWidth={2} />
              </g>
            );
          })
        )}
      </g>
      {/* white square-tile backsplash with yellowed grout, a few chipped tiles */}
      <g data-part="backsplash">
        <rect x={COUNTER.x} y={BACKSPLASH_TOP} width={COUNTER.x2 - COUNTER.x} height={COUNTER.topY - BACKSPLASH_TOP} fill={grout} />
        {tiles.map((t, i) => (
          <g key={i}>
            <rect x={t.x + 1.5} y={t.y + 1.5} width={41} height={41} rx={2} fill={tile} />
            {t.chip && <path d={`M ${t.x + 30} ${t.y + 2} l 10 0 l 0 9 Z`} fill={grout} />}
          </g>
        ))}
      </g>
      {/* grease shadow above the stove */}
      <defs>
        <radialGradient id={sid('grease')}>
          <stop offset={0} stopColor="#5A3E1E" stopOpacity={0.35} />
          <stop offset={1} stopColor="#5A3E1E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={(STOVE.x + STOVE.x2) / 2} cy={COUNTER.topY - 200} rx={240} ry={190} fill={`url(#${sid('grease')})`} style={{ mixBlendMode: 'multiply' }} />
      <rect x={leftCornerX} y={floorY - 18} width={cornerX - leftCornerX} height={18} fill={paint('#7A6A58', amb)} />
      {/* ambient occlusion: ceiling line, wall/floor junction, both corners, under the counter top edge */}
      <EdgeOcclusion id={sid('ao-ceil')} x1={leftCornerX} y1={ceilingY} x2={cornerX} y2={ceilingY} width={80} toward={-1} opacity={0.5} />
      <EdgeOcclusion id={sid('ao-floor-wall')} x1={leftCornerX} y1={floorY} x2={cornerX} y2={floorY} width={110} toward={1} opacity={0.6} />
      <EdgeOcclusion id={sid('ao-floor')} x1={leftCornerX} y1={floorY} x2={cornerX} y2={floorY} width={60} toward={-1} opacity={0.5} />
      <EdgeOcclusion id={sid('ao-rc')} x1={cornerX} y1={ceilingY} x2={cornerX} y2={floorY} width={100} toward={-1} opacity={0.6} />
      <EdgeOcclusion id={sid('ao-lc')} x1={leftCornerX} y1={floorY} x2={leftCornerX} y2={ceilingY} width={100} toward={-1} opacity={0.6} />
      <ObjectOcclusion id={sid('ao-rc-foot')} x={cornerX - 60} y={floorY - 80} w={120} h={110} spread={40} opacity={0.75} />
      <ObjectOcclusion id={sid('ao-lc-foot')} x={leftCornerX - 60} y={floorY - 80} w={120} h={110} spread={40} opacity={0.75} />
    </g>
  );
};

/** Life detail: a small gecko ("thạch sùng") near the bulb: dashes a short way every 10–20 s, then freezes. */
export const Gecko: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  let at = Math.round(40 + rand('hk-gecko', 'first') * 200);
  let pos = 0.3;
  let moving = false;
  let i = 0;
  while (at <= f) {
    const target = 0.1 + rand('hk-gecko', 'to', i) * 0.8;
    const dur = 10;
    if (f - at < dur) {
      const t = (f - at) / dur;
      pos = pos + (target - pos) * (1 - Math.pow(1 - t, 3));
      moving = true;
      break;
    }
    pos = target;
    i++;
    at += Math.round(300 + rand('hk-gecko', 'gap', i) * 300);
  }
  useLifeMotion(sid('gecko'), 0, { x: x0, y: y - 30, w: x1 - x0, h: 60 }, moving);
  const x = x0 + (x1 - x0) * pos;
  return (
    <g transform={`translate(${x}, ${y + Math.sin(pos * 9) * 14}) rotate(${moving ? -8 : 4})`} data-part="gecko" fill="#C8B898" stroke="#5A4A38" strokeWidth={1.2}>
      <ellipse cx={0} cy={0} rx={11} ry={4} />
      <circle cx={12} cy={0} r={3.5} />
      <path d="M -10 0 q -10 2 -16 -4" fill="none" strokeWidth={2.4} />
      <path d="M 5 -3 l 3 -6 M 5 3 l 3 6 M -5 -3 l -3 -6 M -5 3 l -3 6" fill="none" />
    </g>
  );
};
