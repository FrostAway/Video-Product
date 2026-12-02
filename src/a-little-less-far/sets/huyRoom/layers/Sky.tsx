/**
 * L0 [z 0.05] — Ha Noi night sky seen through Huy's window: gradient #0E1530 → #1E2A4A toward the
 * horizon (city glow), a few faint stars, a thin haze band, the slow blinking plane (period 578 kept from
 * the showcase) and, at dawn, a peach horizon and a few bird silhouettes.
 * Authored around VIEW_ANCHOR (the window centre), wide enough for every camera setup.
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Drift, blink } from '../../../craft/life/motion';
import { rand, randRange } from '../../../craft/random';
import { ParallaxLayer } from '../../../craft/depth';
import { VIEW_ANCHOR } from '../geometry';
import { PERIOD } from '../motion';
import type { HuyRoomVariantSpec } from '../variants';
import { useSid } from '../ids';

const HORIZON = 650;

export const Sky: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const stars = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ x: randRange(-1400, 4200, 'hr-star', i, 'x'), y: randRange(-900, 420, 'hr-star', i, 'y'), r: randRange(0.8, 2, 'hr-star', i, 'r'), tw: rand('hr-star', i, 'tw') })), []);
  const starOpacity = 0.55 * (1 - v.dawn * 0.85);
  return (
    <ParallaxLayer z={0.05} anchor={VIEW_ANCHOR}>
      <defs>
        <linearGradient id={sid('sky')} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor={v.sky.top} />
          <stop offset={0.72} stopColor={v.sky.horizon} />
          <stop offset={1} stopColor={v.sky.glow} />
        </linearGradient>
        <linearGradient id={sid('haze')} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor={v.sky.glow} stopOpacity={0} />
          <stop offset={0.5} stopColor={v.sky.glow} stopOpacity={0.35} />
          <stop offset={1} stopColor={v.sky.glow} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={sid('dawn')}>
          <stop offset={0} stopColor="#FFE2B8" stopOpacity={0.75 * v.dawn} />
          <stop offset={1} stopColor="#F2C9A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-1600} y={-1000} width={6000} height={HORIZON + 1000} fill={`url(#${sid('sky')})`} />
      <rect x={-1600} y={HORIZON} width={6000} height={1400} fill={v.sky.glow} />
      {v.dawn > 0 && <ellipse cx={1900} cy={HORIZON} rx={900} ry={260} fill={`url(#${sid('dawn')})`} />}
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#DCE6FF" opacity={starOpacity * (0.5 + 0.5 * s.tw)} />
      ))}
      <rect x={-1600} y={HORIZON - 170} width={6000} height={120} fill={`url(#${sid('haze')})`} />
      <Drift id={sid('plane')} x0={1320} x1={1840} speed={0.9} y={360}>
        <circle r={2.6} fill="#FF6B6B" opacity={blink(f, 41, 4) * (1 - v.dawn * 0.6)} />
        <circle r={1.2} cx={-6} fill="#E8F0FF" opacity={0.6} />
      </Drift>
      {v.birds && (
        <Drift id={sid('birds')} x0={1050} x1={1050 + PERIOD.birds * 1.2} speed={1.2} y={430} bob={6} bobPeriod={61}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${i * 26 - 8} ${(i % 2) * 9} q 5 -5 8 0 q 3 -5 8 0`} fill="none" stroke="#3A3046" strokeWidth={2} strokeLinecap="round" />
          ))}
        </Drift>
      )}
    </ParallaxLayer>
  );
};
