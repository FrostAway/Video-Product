/**
 * L1 [z 0.15] — far Ha Noi: dense TUBE HOUSES (tall, narrow, varied) with rooftop stainless water tanks
 * catching a glint, TV antennas and a few rooftop gardens; scattered lit windows (warm #FFD38A / cool
 * #A9C4FF), 2–3 of which switch on/off during the shot (lateNight: they switch OFF one by one).
 * On the horizon: the iron truss silhouette of Long Bien bridge with a tiny lit train crossing every ~20 s
 * (seeded), and its reflection in the dark Red River band. City bokeh in front.
 * Authored around VIEW_ANCHOR (the window centre).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Bokeh } from '../../../craft/atmos';
import { ParallaxLayer } from '../../../craft/depth';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { rand, randInt, randRange, smoothNoise } from '../../../craft/random';
import { VIEW_ANCHOR, WINDOW } from '../geometry';
import { useSid } from '../ids';
import type { HuyRoomVariantSpec } from '../variants';

const DECK_Y = 612;
const RIVER = { y: 626, h: 74 };
const X0 = -1300;
const X1 = 3700;

interface House {
  x: number;
  w: number;
  top: number;
  color: string;
  tank: boolean;
  antenna: number;
  garden: boolean;
  windows: Array<{ x: number; y: number; w: number; h: number; color: string; lit: boolean; toggle: number; offAt: number }>;
}

const useHouses = () =>
  useMemo(() => {
    const houses: House[] = [];
    let x = X0;
    let i = 0;
    let toggles = 0;
    while (x < X1) {
      const w = randRange(38, 92, 'hr-house', i, 'w');
      const tall = rand('hr-house', i, 'tall') < 0.14;
      const top = tall ? randRange(520, 600, 'hr-house', i, 'top') : randRange(640, 790, 'hr-house', i, 'top');
      const shade = randInt(0, 3, 'hr-house', i, 'c');
      const color = ['#121A2E', '#161F36', '#1A2340', '#141C31'][shade];
      const windows: House['windows'] = [];
      const cols = w > 62 ? 2 : 1;
      for (let r = 0; top + 18 + r * 30 < 1100; r++) {
        for (let c = 0; c < cols; c++) {
          const k = `${i}-${r}-${c}`;
          const lit = rand('hr-win', k, 'lit') < 0.17;
          const cool = rand('hr-win', k, 'cool') < 0.35;
          // 2–3 windows near the view switch on/off during the shot
          const near = x > WINDOW.x - 300 && x < WINDOW.x + WINDOW.w + 300 && top + r * 30 < 820;
          const toggle = near && toggles < 3 && rand('hr-win', k, 'tg') < 0.06 ? randInt(20, 170, 'hr-win', k, 'tgAt') : -1;
          if (toggle >= 0) toggles++;
          windows.push({
            x: x + 7 + c * (w / cols),
            y: top + 16 + r * 30,
            w: w / cols - 14,
            h: 12,
            color: cool ? '#A9C4FF' : '#FFD38A',
            lit: lit || toggle >= 0,
            toggle,
            offAt: randInt(10, 200, 'hr-win', k, 'off'),
          });
        }
      }
      houses.push({ x, w, top, color, tank: rand('hr-house', i, 'tank') < 0.55, antenna: rand('hr-house', i, 'ant') < 0.4 ? randRange(18, 42, 'hr-house', i, 'antH') : 0, garden: rand('hr-house', i, 'garden') < 0.12, windows });
      x += w + randRange(-6, 3, 'hr-house', i, 'gap');
      i++;
    }
    return houses;
  }, []);

/** Long Bien bridge: arched truss spans over the river (silhouette), lamps along the deck. */
const Bridge: React.FC<{ color: string }> = ({ color }) => {
  const spans = useMemo(() => Array.from({ length: 34 }, (_, i) => X0 + i * 150), []);
  return (
    <g data-part="long-bien-bridge">
      <rect x={X0} y={DECK_Y} width={X1 - X0} height={6} fill={color} />
      {spans.map((sx) => (
        <g key={sx} fill="none" stroke={color} strokeWidth={2.2}>
          {/* arched top chord + verticals + diagonals */}
          <path d={`M ${sx} ${DECK_Y} Q ${sx + 75} ${DECK_Y - 62} ${sx + 150} ${DECK_Y}`} />
          {[0.2, 0.4, 0.6, 0.8].map((k) => {
            const xx = sx + 150 * k;
            const yTop = DECK_Y - 124 * k * (1 - k); // on the arched chord (quadratic, control 62 up)
            return <line key={k} x1={xx} y1={DECK_Y} x2={xx} y2={yTop} strokeWidth={1.2} />;
          })}
          <path d={`M ${sx} ${DECK_Y} L ${sx + 37} ${DECK_Y - 23} L ${sx + 75} ${DECK_Y} L ${sx + 112} ${DECK_Y - 23} L ${sx + 150} ${DECK_Y}`} strokeWidth={1} />
          <rect x={sx + 70} y={DECK_Y + 6} width={10} height={RIVER.h} fill={color} stroke="none" />
        </g>
      ))}
    </g>
  );
};

/** A short train of lit windows crossing the deck every ~20 s (seeded events). Registers while visible. */
const Train: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const speed = 3.2;
  const cross = Math.round((X1 - X0) / speed);
  let at = Math.round(randRange(-400, 60, 'hr-train', 'first'));
  let k = 0;
  let start = -1;
  while (at <= f) {
    if (f - at < cross) start = at;
    k++;
    at += Math.round(randRange(16, 24, 'hr-train', 'gap', k) * 30);
  }
  const x = start >= 0 ? X0 + (f - start) * speed : -1e4;
  const vis = start >= 0 && x > WINDOW.x - 900 && x < WINDOW.x + WINDOW.w + 900;
  useLifeMotion(id, 0, undefined, vis);
  if (start < 0) return null;
  return (
    <g transform={`translate(${x}, ${DECK_Y - 9})`} data-part="train">
      {Array.from({ length: 7 }, (_, c) => (
        <g key={c} transform={`translate(${-c * 36}, 0)`}>
          <rect x={0} y={0} width={33} height={8} rx={1.5} fill="#0C1222" />
          {[0, 1, 2, 3].map((w) => (
            <rect key={w} x={3 + w * 7.5} y={2} width={4.5} height={3} fill="#FFE3A6" opacity={0.85} />
          ))}
        </g>
      ))}
    </g>
  );
};

export const Skyline: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const houses = useHouses();
  const anyToggle = houses.some((h) => h.windows.some((w) => w.toggle >= 0 && Math.abs(f - w.toggle) < 20));
  useLifeMotion(sid('city-windows'), 0, { x: WINDOW.x - 300, y: 500, w: WINDOW.w + 600, h: 400 }, anyToggle || v.cityLightsOff);
  const dark = v.dawn > 0 ? '#2A2A44' : '#0B1120';
  const lampDots = useMemo(() => Array.from({ length: 34 }, (_, i) => X0 + 40 + i * 150), []);
  return (
    <ParallaxLayer z={0.15} anchor={VIEW_ANCHOR} atmosphere={0.1} skyColor={v.sky.glow} rect={{ x: X0, y: 300, w: X1 - X0, h: 1400 }}>
      {/* Red River band + reflections */}
      <rect x={X0} y={RIVER.y} width={X1 - X0} height={RIVER.h} fill={v.dawn > 0 ? '#5A5470' : '#0E1628'} />
      {lampDots.map((lx, i) => (
        <rect key={i} x={lx - 6 + smoothNoise(f * 0.05, 'hr-refl', i) * 8} y={RIVER.y + 14 + (i % 3) * 14} width={10 + (i % 4) * 4} height={1.6} fill="#FFD38A" opacity={0.25 + 0.2 * smoothNoise(f * 0.11, 'hr-refl-o', i)} />
      ))}
      <Bridge color={dark} />
      {lampDots.map((lx, i) => (
        <circle key={i} cx={lx} cy={DECK_Y - 2} r={1.6} fill="#FFD9A0" opacity={0.8} />
      ))}
      <Train id={sid('train')} />
      {/* tube houses */}
      {houses.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={h.top} width={h.w} height={1500 - h.top} fill={h.color} />
          <rect x={h.x} y={h.top} width={h.w} height={4} fill="#26304C" opacity={0.7} />
          {h.antenna > 0 && <path d={`M ${h.x + h.w * 0.7} ${h.top} v ${-h.antenna} m -7 6 h 14 m -10 7 h 6`} stroke="#2A3352" strokeWidth={1.4} fill="none" />}
          {h.tank && (
            <g transform={`translate(${h.x + h.w * 0.25}, ${h.top - 13})`}>
              <rect x={0} y={0} width={22} height={13} rx={6} fill="#3A4560" />
              {/* stainless glint */}
              <rect x={4} y={2.5} width={10} height={2} rx={1} fill="#DCE6FF" opacity={0.35 + 0.25 * v.dawn} />
            </g>
          )}
          {h.garden && (
            <g fill="#1E3A2E">
              <circle cx={h.x + h.w * 0.6} cy={h.top - 5} r={7} />
              <circle cx={h.x + h.w * 0.75} cy={h.top - 8} r={5} />
            </g>
          )}
          {h.windows.map((w, j) => {
            // cityLit: the share of lit windows that are on in this variant (lateNight: a third)
            let on = w.lit && (w.toggle >= 0 || rand('hr-win-keep', i, j) < v.cityLit);
            if (w.toggle >= 0) on = (rand('hr-win-dir', i, j) < 0.5) === f >= w.toggle;
            if (v.cityLightsOff && w.lit) on = f < w.offAt;
            return on ? <rect key={j} x={w.x} y={w.y} width={Math.max(4, w.w)} height={w.h} fill={w.color} opacity={0.8} /> : null;
          })}
        </g>
      ))}
      <Bokeh id={sid('city-bokeh')} rect={{ x: WINDOW.x - 60, y: 640, w: WINDOW.w + 120, h: 180 }} count={26} maxR={12} />
    </ParallaxLayer>
  );
};
