/**
 * L3 — the window itself. Drawn in the WALL plane (z 1.0, not 0.6): the frame has to stay registered with
 * the opening cut in the wall, otherwise it would slide out of its hole when the camera moves; depth comes
 * from L0–L2 behind it.
 * Old wooden frame painted faded green (#4E6B5A, dark at night), two leaves opened outward, a decorative iron
 * security grille ("hoa sắt") with curls and flowers in front of the glass, a potted pothos on the sill with
 * trailing leaves, glass sheen + a faint reflection of the desk lamp, a backlit curtain on a rod and an UNLIT
 * string of fairy lights wrapped on the rod (lit only in 'reunion' — the act 4 payoff).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway } from '../../../craft/life/motion';
import { GlassReflections, HeroProp, Lit, useAmbient } from '../../../craft/light';
import { moodSaturation } from '../../../craft/grade';
import { paint } from '../paint';
import { smoothNoise } from '../../../craft/random';
import { ROD_Y, WINDOW } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, fanGust, phaseOf } from '../motion';
import type { HuyRoomVariantSpec } from '../variants';

const W = WINDOW;
const FRAME_GREEN = '#4E6B5A';

/** Hoa sắt: bars + curls + flowers, in world coordinates of the window opening. Also used as a light occluder. */
export const GrillePattern: React.FC<{ stroke: string; width?: number }> = ({ stroke, width = 5 }) => {
  const cols = 8;
  const cw = W.w / cols;
  const rows = [W.y + W.h / 3, W.y + (2 * W.h) / 3];
  return (
    <g fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" data-part="grille">
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line key={i} x1={W.x + cw * (i + 1)} x2={W.x + cw * (i + 1)} y1={W.y} y2={W.y + W.h} />
      ))}
      {rows.map((y) => (
        <line key={y} x1={W.x} x2={W.x + W.w} y1={y} y2={y} />
      ))}
      {/* curls: an S-scroll in every cell of the middle band, a flower at every middle-band crossing */}
      {Array.from({ length: cols }, (_, i) => {
        const cx = W.x + cw * (i + 0.5);
        const cy = W.y + W.h / 2;
        return (
          <g key={i} strokeWidth={width * 0.6}>
            <path d={`M ${cx} ${cy - 60} c 22 0 22 30 0 30 c -22 0 -22 30 0 30 c 22 0 22 30 0 30`} />
            <circle cx={cx} cy={rows[0] - 40} r={9} />
            <circle cx={cx} cy={rows[1] + 40} r={9} />
          </g>
        );
      })}
      {rows.flatMap((y) =>
        Array.from({ length: cols - 1 }, (_, i) => {
          const x = W.x + cw * (i + 1);
          return (
            <g key={`${y}-${i}`} strokeWidth={width * 0.55}>
              {[0, 90, 180, 270].map((a) => (
                <ellipse key={a} cx={x} cy={y - 9} rx={5} ry={9} transform={`rotate(${a} ${x} ${y})`} />
              ))}
            </g>
          );
        })
      )}
    </g>
  );
};

const Leaf: React.FC<{ x: number; y: number; r: number; a: number; color: string }> = ({ x, y, r, a, color }) => (
  <path d={`M 0 0 C ${r * 0.9} ${-r * 0.5} ${r * 0.9} ${r * 0.9} 0 ${r * 1.4} C ${-r * 0.9} ${r * 0.9} ${-r * 0.9} ${-r * 0.5} 0 0 Z`} transform={`translate(${x}, ${y}) rotate(${a})`} fill={color} stroke="#14281C" strokeWidth={2} />
);

/** Potted pothos on the sill, trailing down over the sill front (sways more when the fan faces it). */
const Pothos: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const gust = fanGust(f);
  const green = v.mood === 'crack' ? '#3E5A48' : '#3F6E4A';
  const trail = useMemo(
    () => [
      { x0: 1418, len: 210, n: 7 },
      { x0: 1440, len: 150, n: 5 },
      { x0: 1462, len: 250, n: 8 },
    ],
    []
  );
  return (
    <g data-part="pothos">
      <rect x={1402} y={776} width={70} height={46} rx={6} fill="#A0593A" stroke="#4A2616" strokeWidth={3} />
      <rect x={1396} y={772} width={82} height={12} rx={4} fill="#B4683F" stroke="#4A2616" strokeWidth={3} />
      {[[-30, 1420, 760], [10, 1446, 752], [40, 1466, 762], [-60, 1404, 770]].map(([a, x, y], i) => (
        <Leaf key={i} x={x} y={y} r={15} a={a + 180} color={green} />
      ))}
      {trail.map((t, k) => (
        <Sway key={k} id={sid(`pothos-${k}`)} amplitude={2.2 + 4 * gust} period={PERIOD.pothos[k]} phase={phaseOf(`pothos-${k}`, PERIOD.pothos[k])} pivot={{ x: t.x0, y: 826 }} bbox={{ x: 1380, y: 760, w: 140, h: 300 }}>
          <path d={`M ${t.x0} 826 q ${8 - k * 6} ${t.len * 0.5} ${-4 + k * 3} ${t.len}`} stroke="#2E4A30" strokeWidth={2.4} fill="none" />
          {Array.from({ length: t.n }, (_, i) => {
            const s = (i + 1) / t.n;
            return <Leaf key={i} x={t.x0 + (8 - k * 6) * s * (1 - s) * 2 - 2} y={826 + t.len * s} r={10 + 3 * Math.sin(i + k)} a={i % 2 ? 40 : -40} color={i % 3 === 0 ? '#4F7E58' : green} />;
          })}
        </Sway>
      ))}
    </g>
  );
};

/** One backlit curtain panel: bright folds where the window light passes through, dark body. */
const CurtainPanel: React.FC<{ x: number; w: number; side: 'frame-left' | 'frame-right'; v: HuyRoomVariantSpec; gradId: string }> = ({ x, w, side, gradId }) => {
  const bottom = 930;
  const folds = [0.22, 0.48, 0.74];
  const glowEdge = side === 'frame-left' ? x + w : x; // the edge over the glass glows
  return (
    <g>
      <path d={`M ${x} ${ROD_Y} L ${x + w} ${ROD_Y} Q ${x + w + (side === 'frame-left' ? -6 : 10)} ${(ROD_Y + bottom) / 2} ${x + w + (side === 'frame-left' ? 4 : 14)} ${bottom} L ${x + (side === 'frame-left' ? -8 : 2)} ${bottom} Q ${x - 4} ${(ROD_Y + bottom) / 2} ${x} ${ROD_Y} Z`} fill={`url(#${gradId})`} stroke="#141A2C" strokeWidth={3} />
      {folds.map((k, i) => (
        <path key={i} d={`M ${x + w * k} ${ROD_Y + 6} Q ${x + w * k - 5} ${(ROD_Y + bottom) / 2} ${x + w * k + 4} ${bottom - 4}`} stroke={i % 2 ? '#151B2E' : '#5A6E9C'} strokeWidth={i % 2 ? 6 : 4} opacity={i % 2 ? 0.45 : 0.5} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M ${glowEdge} ${ROD_Y + 4} L ${glowEdge + (side === 'frame-left' ? 4 : 8)} ${bottom - 6}`} stroke="#93AADB" strokeWidth={2.5} opacity={0.55} />
    </g>
  );
};

/**
 * Fairy lights wrapped on the rod. OFF in every variant except 'reunion': dull grey-amber bulbs lit only by
 * the room's ambient, no glow, no bokeh. ON (reunion): warm dots + soft glow along the rod, gentle twinkle.
 */
const FairyLights: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const amb = useAmbient();
  const dullBulb = paint('#8A8274', amb, 0.9);
  const dullWire = paint('#4A443C', amb);
  useLifeMotion(sid('fairy'), 0, { x: 1240, y: ROD_Y - 20, w: 720, h: 60 }, on > 0);
  const bulbs = useMemo(() => {
    const out: Array<{ x: number; y: number }> = [];
    for (let x = 1258; x <= 1942; x += 19) {
      const k = ((x - 1258) % 114) / 114;
      out.push({ x, y: ROD_Y + 4 + Math.sin(k * Math.PI) * 16 });
    }
    return out;
  }, []);
  const wire = bulbs.map((b, i) => `${i ? 'L' : 'M'} ${b.x} ${b.y - 2}`).join(' ');
  return (
    <g data-part="fairy-lights">
      <defs>
        <radialGradient id={sid('fairy-glow')}>
          <stop offset={0} stopColor="#FFB86B" stopOpacity={0.7} />
          <stop offset={1} stopColor="#FFB86B" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={wire} stroke={on > 0 ? '#2A2620' : dullWire} strokeWidth={1.6} fill="none" />
      {on > 0 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <ellipse cx={1600} cy={ROD_Y + 14} rx={420} ry={70} fill={`url(#${sid('fairy-glow')})`} opacity={0.55 * on} />
          {bulbs.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y + 2} r={14} fill={`url(#${sid('fairy-glow')})`} opacity={on * (0.6 + 0.4 * smoothNoise(f * 0.09, 'hr-fairy', i))} />
          ))}
        </g>
      )}
      {bulbs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y + 2} r={3.2} fill={on > 0 ? '#FFE2B0' : dullBulb} opacity={on > 0 ? 0.75 + 0.25 * smoothNoise(f * 0.09, 'hr-fairy', i) : 1} stroke={on > 0 ? '#2A2620' : dullWire} strokeWidth={0.8} />
      ))}
    </g>
  );
};

export const WindowL3: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const gust = fanGust(f);
  const leafGlass = [
    { x: 1352, y: 312, w: 60, h: 496 },
    { x: 1788, y: 312, w: 60, h: 496 },
  ];
  return (
    <g data-part="window-l3">
      <defs>
        <linearGradient id={sid('curtain')} x1="0" x2="1" y1="0" y2="0">
          <stop offset={0} stopColor="#2A3456" />
          <stop offset={0.5} stopColor="#232C4A" />
          <stop offset={1} stopColor="#2E395E" />
        </linearGradient>
      </defs>
      {/* the two leaves, opened outward (foreshortened, seen through the opening) */}
      <Lit id={sid('leaves')} bbox={{ x: W.x, y: W.y, w: W.w, h: W.h }} keyGain={0.5}>
        <path d={`M ${W.x + 6} ${W.y + 6} L ${W.x + 78} ${W.y + 28} L ${W.x + 78} ${W.y + W.h - 26} L ${W.x + 6} ${W.y + W.h - 6} Z`} fill="#1E2A3A" stroke={FRAME_GREEN} strokeWidth={7} />
        <path d={`M ${W.x + W.w - 6} ${W.y + 6} L ${W.x + W.w - 78} ${W.y + 28} L ${W.x + W.w - 78} ${W.y + W.h - 26} L ${W.x + W.w - 6} ${W.y + W.h - 6} Z`} fill="#1E2A3A" stroke={FRAME_GREEN} strokeWidth={7} />
      </Lit>
      {leafGlass.map((g, i) => (
        <GlassReflections key={i} id={sid(`glass-${i}`)} rect={g} sheen={{ angle: 24, at: 0.5, width: 40, opacity: 0.08 }} glows={i === 1 && v.lamp > 0 ? [{ x: g.x + 40, y: g.y + 380, r: 46, color: '#FFC877', opacity: 0.14 * v.lamp }] : []} />
      ))}
      {/* iron grille in front of the glass */}
      <GrillePattern stroke="#141A26" />
      {/* frame + sill */}
      <Lit id={sid('frame')} bbox={{ x: W.x - 30, y: W.y - 30, w: W.w + 60, h: W.h + 80 }} keyGain={0.6}>
        <rect x={W.x - 14} y={W.y - 14} width={W.w + 28} height={W.h + 28} fill="none" stroke={FRAME_GREEN} strokeWidth={22} />
        <rect x={W.x - 26} y={W.y - 26} width={W.w + 52} height={W.h + 52} fill="none" stroke="#2A3A30" strokeWidth={3} />
        <rect x={W.x - 40} y={W.y + W.h + 4} width={W.w + 80} height={22} rx={3} fill="#C9BFA6" stroke="#5A503E" strokeWidth={3} />
        <path d={`M ${W.x - 4} ${W.y + 30} l 40 -8 M ${W.x + W.w - 60} ${W.y + W.h - 10} l 30 4`} stroke="#7A8E80" strokeWidth={2} opacity={0.5} />
      </Lit>
      <Lit id={sid('pothos')} bbox={{ x: 1380, y: 740, w: 140, h: 330 }} keyGain={0.8}>
        <Pothos v={v} />
      </Lit>
      {/* rod, fairy lights, curtain panels */}
      <rect x={1230} y={ROD_Y - 5} width={740} height={9} rx={4} fill="#5A4A3A" stroke="#2A2018" strokeWidth={2} />
      <Sway id={sid('curtain-l')} amplitude={1.1 + 2.6 * gust} period={PERIOD.curtainL} phase={phaseOf('curtain-l', PERIOD.curtainL)} lifeGroup={sid('curtain-l')} pivot={{ x: 1310, y: ROD_Y }} bbox={{ x: 1240, y: ROD_Y, w: 140, h: 680 }}>
        <CurtainPanel x={1252} w={108} side="frame-left" v={v} gradId={sid('curtain')} />
      </Sway>
      <Sway id={sid('curtain-r')} amplitude={0.9 + 2.2 * gust} period={PERIOD.curtainR} phase={phaseOf('curtain-r', PERIOD.curtainR)} pivot={{ x: 1890, y: ROD_Y }} bbox={{ x: 1830, y: ROD_Y, w: 140, h: 680 }}>
        <CurtainPanel x={1838} w={110} side="frame-right" v={v} gradId={sid('curtain')} />
      </Sway>
      <HeroProp id={sid('fairy')} bbox={{ x: 1240, y: ROD_Y - 30, w: 720, h: 80 }} saturationBoost={v.fairy > 0 ? 1 / moodSaturation(v.mood) : 1} emissive>
        <FairyLights on={v.fairy} />
      </HeroProp>
    </g>
  );
};
