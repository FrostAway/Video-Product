/**
 * Desk in the frame-right corner — Huy works here (freelance designer). Storytelling props:
 * - second-hand wooden desk (a drawer that never closes fully);
 * - monitor showing a soft design file (screen #9FB8FF, tiny brightness noise), sticky notes on the bezel,
 *   a PHOTO-BOOTH STRIP of Huy and Mai taped to the bezel (4 tiny frames);
 * - drawing tablet + pen, a mug full of pens, a cold coffee cup (ring stain), a small cactus;
 * - the desk lamp (warm #FFC877 — its light is drawn by HuyRoom's lights);
 * - wall above: corkboard with sketches and a Toronto postcard; TWO WALL CLOCKS with handwritten sticky-note
 *   labels "HN" and "TO" (12 h apart, correct story time; time-lapse in 'lateNight');
 * - desk chair.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Caveat';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Clock } from '../../../craft/life/motion';
import { HeroProp, Lit, ObjectOcclusion } from '../../../craft/light';
import { moodSaturation } from '../../../craft/grade';
import { smoothNoise } from '../../../craft/random';
import { CLOCKS, CORKBOARD, DESK, LAMP, MONITOR, ROOM } from '../geometry';
import { useSid } from '../ids';
import type { HuyRoomVariantSpec } from '../variants';

const { fontFamily: CAVEAT } = loadFont();

const WOOD = '#9A7048';
const WOOD_DARK = '#3E2614';

/** Monitor screen brightness this frame (0 = off). Shared with the light that it throws. */
export const monitorLevel = (v: HuyRoomVariantSpec, frame: number) => (v.monitor > 0 && v.monitorMode !== 'off' ? v.monitor * (0.96 + 0.04 * smoothNoise(frame * 0.6, 'hr-monitor')) : 0);

const StickyLabel: React.FC<{ x: number; y: number; text: string; color: string; rot: number }> = ({ x, y, text, color, rot }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <rect x={-26} y={-18} width={52} height={40} fill={color} stroke="#6A5A2A" strokeWidth={2} />
    <text x={0} y={12} textAnchor="middle" fontFamily={CAVEAT} fontSize={30} fill="#2A2A3A">
      {text}
    </text>
  </g>
);

export const DeskZone: React.FC<{ v: HuyRoomVariantSpec; hanoiHours: number; chair: boolean }> = ({ v, hanoiHours, chair }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const M = MONITOR;
  const lvl = monitorLevel(v, f);
  useLifeMotion(sid('monitor'), 0, M, lvl > 0);
  const topY = DESK.topY;
  return (
    <g data-part="desk-zone">
      {/* corkboard: sketches + Toronto postcard (CN tower) */}
      <ObjectOcclusion id={sid('ao-cork')} x={CORKBOARD.x} y={CORKBOARD.y} w={CORKBOARD.w} h={CORKBOARD.h} spread={14} opacity={0.35} />
      <Lit id={sid('cork')} bbox={CORKBOARD} keyGain={0.7}>
        <rect x={CORKBOARD.x} y={CORKBOARD.y} width={CORKBOARD.w} height={CORKBOARD.h} fill="#B88A58" stroke="#5A3A1E" strokeWidth={5} />
        <g transform={`translate(${CORKBOARD.x + 18}, ${CORKBOARD.y + 16}) rotate(-4)`}>
          <rect width={84} height={110} fill="#F2EEE4" stroke="#7A7262" strokeWidth={2} />
          <path d="M 12 70 Q 30 30 44 60 T 74 40 M 16 90 h 50" stroke="#4A5A7A" strokeWidth={2} fill="none" />
          <circle cx={42} cy={30} r={14} fill="none" stroke="#4A5A7A" strokeWidth={2} />
        </g>
        <g transform={`translate(${CORKBOARD.x + 118}, ${CORKBOARD.y + 22}) rotate(5)`} data-part="toronto-postcard">
          <rect width={112} height={74} fill="#E8A070" stroke="#6A4A30" strokeWidth={2} />
          <rect y={48} width={112} height={26} fill="#3E5A7E" />
          <path d="M 60 52 L 58 18 L 56 18 L 55 10 L 57 4 L 59 10 L 58 18 M 52 52 v -14 h 14 v 14 M 20 52 v -10 h 10 v 10 M 80 52 v -16 h 12 v 16" stroke="#2A2030" strokeWidth={2.4} fill="#2A2030" />
          <text x={8} y={68} fontFamily={CAVEAT} fontSize={14} fill="#F2E6D2">Toronto</text>
        </g>
        <g transform={`translate(${CORKBOARD.x + 120}, ${CORKBOARD.y + 108}) rotate(-3)`}>
          <rect width={90} height={70} fill="#EDE7D8" stroke="#7A7262" strokeWidth={2} />
          <path d="M 10 50 L 30 22 L 46 40 L 60 26 L 80 50" stroke="#7A5A4A" strokeWidth={2} fill="none" />
        </g>
        {[[CORKBOARD.x + 58, CORKBOARD.y + 18, '#C8443A'], [CORKBOARD.x + 174, CORKBOARD.y + 26, '#3A7AC8'], [CORKBOARD.x + 166, CORKBOARD.y + 112, '#E0B030']].map(([x, y, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r={5} fill={c as string} stroke="#2A2018" strokeWidth={1.5} />
        ))}
      </Lit>
      {/* two wall clocks: Hanoi and Toronto (12 h apart) */}
      {(['hn', 'to'] as const).map((k) => {
        const c = CLOCKS[k];
        return (
          <g key={k}>
            <ObjectOcclusion id={sid(`ao-clock-${k}`)} x={c.x - CLOCKS.r} y={c.y - CLOCKS.r} w={CLOCKS.r * 2} h={CLOCKS.r * 2} spread={10} opacity={0.35} />
            <Lit id={sid(`clock-${k}`)} bbox={{ x: c.x - 60, y: c.y - 60, w: 120, h: 160 }} keyGain={0.6} wrap={0.05}>
              {/* day/night readable: Toronto = cream face + sun, Hanoi = navy face, light hands + moon */}
              <Clock
                id={sid(`clock-${k}`)}
                lifeGroup={sid('clocks')}
                x={c.x}
                y={c.y}
                r={CLOCKS.r}
                city={k === 'hn' ? 'hanoi' : 'toronto'}
                hanoiHoursAtStart={hanoiHours}
                secondsAtStart={7}
                rate={v.clockRate}
                icon={k === 'hn' ? 'moon' : 'sun'}
                face={k === 'hn' ? '#1E2A4A' : '#F3EBDD'}
                rim={k === 'hn' ? '#9AA8CC' : '#5A5048'}
                hand={k === 'hn' ? '#E8ECF6' : '#2F2A26'}
                secondHand={k === 'hn' ? '#F08070' : '#C0392B'}
              />
              <StickyLabel x={c.x} y={c.y + 84} text={k === 'hn' ? 'HN' : 'TO'} color={k === 'hn' ? '#F2E27A' : '#F2A8B8'} rot={k === 'hn' ? -5 : 4} />
            </Lit>
          </g>
        );
      })}
      {/* desk */}
      <ObjectOcclusion id={sid('ao-desk')} x={DESK.x} y={ROOM.floorY - 40} w={DESK.x2 - DESK.x} h={60} spread={26} opacity={0.72} />
      <ObjectOcclusion id={sid('ao-desk-wall')} x={DESK.x + 20} y={topY - 30} w={DESK.x2 - DESK.x - 40} h={50} spread={16} opacity={0.4} />
      <Lit id={sid('desk')} bbox={{ x: DESK.x - 10, y: topY - 10, w: DESK.x2 - DESK.x + 20, h: ROOM.floorY - topY + 14 }} keyGain={0.8}>
        <rect x={DESK.x} y={topY} width={DESK.x2 - DESK.x} height={26} fill={WOOD} stroke={WOOD_DARK} strokeWidth={4} />
        <rect x={DESK.x + 18} y={topY + 26} width={22} height={ROOM.floorY - topY - 22} fill="#86603C" stroke={WOOD_DARK} strokeWidth={3} />
        <rect x={DESK.x2 - 40} y={topY + 26} width={22} height={ROOM.floorY - topY - 22} fill="#86603C" stroke={WOOD_DARK} strokeWidth={3} />
        <rect x={DESK.x + 200} y={topY + 26} width={300} height={46} fill="#8E663F" stroke={WOOD_DARK} strokeWidth={3} />
        {/* the drawer that never closes fully */}
        <rect x={DESK.x + 214} y={topY + 34} width={270} height={36} fill="#9A7048" stroke={WOOD_DARK} strokeWidth={3} transform="translate(6, 4)" />
        <rect x={DESK.x + 330} y={topY + 48} width={40} height={8} rx={3} fill="#C8A050" />
        <path d={`M ${DESK.x + 40} ${topY + 8} l 120 2 M ${DESK.x2 - 200} ${topY + 14} l 90 -2`} stroke="#B89060" strokeWidth={2} opacity={0.6} />
      </Lit>
      {/* monitor frame + stand */}
      <Lit id={sid('monitor')} bbox={{ x: M.x - 20, y: M.y - 20, w: M.w + 60, h: M.h + 70 }} keyGain={0.5}>
        <rect x={M.x + M.w / 2 - 14} y={M.y + M.h} width={28} height={topY - M.y - M.h} fill="#3A3E48" stroke="#16181E" strokeWidth={3} />
        <rect x={M.x + M.w / 2 - 54} y={topY - 8} width={108} height={10} rx={3} fill="#3A3E48" stroke="#16181E" strokeWidth={3} />
        <rect x={M.x - 12} y={M.y - 12} width={M.w + 24} height={M.h + 24} rx={8} fill="#2A2E38" stroke="#121418" strokeWidth={4} />
        {/* sticky notes on the bezel */}
        <rect x={M.x - 16} y={M.y + 20} width={34} height={34} fill="#F2E27A" transform={`rotate(-8 ${M.x} ${M.y + 36})`} />
        <rect x={M.x - 14} y={M.y + 62} width={32} height={32} fill="#9FE0B8" transform={`rotate(5 ${M.x} ${M.y + 78})`} />
        <path d={`M ${M.x - 10} ${M.y + 32} h 18 M ${M.x - 10} ${M.y + 40} h 12`} stroke="#5A5030" strokeWidth={1.6} transform={`rotate(-8 ${M.x} ${M.y + 36})`} />
      </Lit>
      {/* screen (emissive: not lit, but its own brightness) */}
      <g data-part="monitor-screen">
        <rect x={M.x} y={M.y} width={M.w} height={M.h} fill={lvl > 0 ? '#1A2640' : '#0C0E14'} />
        {lvl > 0 && v.monitorMode === 'screensaver' && (
          // asleep: dark screen, one dim drifting blob
          <circle cx={M.x + M.w / 2 + Math.sin(f / 97) * 80} cy={M.y + M.h / 2 + Math.cos(f / 131) * 50} r={26} fill="#5A6E9E" opacity={0.35} />
        )}
        {lvl > 0 && v.monitorMode === 'design' && (
          <g opacity={0.55 + lvl * 0.8}>
            <rect x={M.x} y={M.y} width={M.w} height={18} fill="#2E3A58" />
            <rect x={M.x} y={M.y + 18} width={36} height={M.h - 18} fill="#26324E" />
            <rect x={M.x + 56} y={M.y + 34} width={170} height={130} fill="#DCE4F4" />
            <circle cx={M.x + 120} cy={M.y + 92} r={34} fill="#F2B880" />
            <path d={`M ${M.x + 70} ${M.y + 150} Q ${M.x + 140} ${M.y + 110} ${M.x + 214} ${M.y + 146}`} stroke="#6E86C8" strokeWidth={6} fill="none" />
            <rect x={M.x + 236} y={M.y + 34} width={34} height={12} fill="#9FB8FF" opacity={0.7} />
            <rect x={M.x + 236} y={M.y + 54} width={34} height={12} fill="#9FB8FF" opacity={0.5} />
            <rect x={M.x} y={M.y} width={M.w} height={M.h} fill="#9FB8FF" opacity={0.08 * lvl} />
          </g>
        )}
      </g>
      {/* photo-booth strip taped to the bezel: 4 frames of Huy (navy) and Mai (warm) */}
      <HeroProp id={sid('photostrip')} bbox={{ x: M.x + M.w + 2, y: M.y - 10, w: 34, h: 170 }} saturationBoost={1 / moodSaturation(v.mood)}>
        <g transform={`translate(${M.x + M.w + 6}, ${M.y - 4}) rotate(3)`} data-part="photo-booth-strip">
          <rect width={26} height={150} fill="#F4F0E6" stroke="#6A6458" strokeWidth={1.5} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(3, ${4 + i * 36})`}>
              <rect width={20} height={32} fill="#8A90A8" />
              <circle cx={6} cy={13} r={4.5} fill="#2A3048" />
              <circle cx={14} cy={i === 2 ? 12 : 14} r={4.5} fill="#5A3428" />
              <rect x={2} y={19} width={7} height={13} fill="#4A5A80" />
              <rect x={11} y={20} width={7} height={12} fill={i === 3 ? '#F4B942' : '#C87A5A'} />
            </g>
          ))}
          <rect x={4} y={-6} width={18} height={9} fill="#E8E2C8" opacity={0.8} />
        </g>
      </HeroProp>
      {/* desk items: cactus, pen mug, tablet + pen, cold coffee, lamp */}
      <Lit id={sid('desk-items')} bbox={{ x: DESK.x, y: LAMP.headY - 40, w: DESK.x2 - DESK.x, h: topY - LAMP.headY + 44 }} keyGain={0.85}>
        <g data-part="cactus">
          <path d={`M 2646 ${topY} L 2642 ${topY - 30} H 2686 L 2682 ${topY} Z`} fill="#C8784A" stroke="#5A2E18" strokeWidth={3} />
          <path d={`M 2664 ${topY - 30} Q 2652 ${topY - 74} 2664 ${topY - 84} Q 2678 ${topY - 74} 2666 ${topY - 30} Z M 2660 ${topY - 56} q -12 -2 -12 -16 M 2670 ${topY - 60} q 12 -2 12 -14`} fill="#4E7A4A" stroke="#1E3A1E" strokeWidth={3} />
        </g>
        <g data-part="pen-mug">
          <rect x={2706} y={topY - 46} width={36} height={46} rx={4} fill="#3E6A9A" stroke="#1A2E48" strokeWidth={3} />
          {[[2712, -78, '#E0B030'], [2720, -88, '#C8443A'], [2730, -72, '#2A2A2A'], [2736, -84, '#4A8A5A']].map(([x, h, c], i) => (
            <line key={i} x1={x as number} y1={topY - 44} x2={(x as number) + (i - 1.5) * 3} y2={topY + (h as number)} stroke={c as string} strokeWidth={4} strokeLinecap="round" />
          ))}
        </g>
        <g data-part="tablet">
          <path d={`M 2760 ${topY - 2} L 2774 ${topY - 12} H 2868 L 2858 ${topY - 2} Z`} fill="#2A2C34" stroke="#121418" strokeWidth={2.5} />
          <line x1={2790} y1={topY - 16} x2={2850} y2={topY - 24} stroke="#3A3C44" strokeWidth={4} strokeLinecap="round" />
        </g>
        <g data-part="cold-coffee">
          <ellipse cx={3196} cy={topY - 1} rx={26} ry={4} fill="none" stroke="#6A4A30" strokeWidth={2} opacity={0.6} />
          <path d={`M 3176 ${topY - 2} L 3172 ${topY - 44} H 3214 L 3210 ${topY - 2} Z`} fill="#E8E2D6" stroke="#5A5248" strokeWidth={3} />
          <path d={`M 3214 ${topY - 34} q 16 2 14 14 q -2 8 -16 6`} fill="none" stroke="#5A5248" strokeWidth={3} />
          <ellipse cx={3193} cy={topY - 42} rx={19} ry={3} fill="#4A2E1A" />
        </g>
        <g data-part="desk-lamp">
          <rect x={LAMP.baseX - 30} y={topY - 10} width={60} height={10} rx={4} fill="#5A3E1E" stroke="#2A1A0A" strokeWidth={2} />
          <path d={`M ${LAMP.baseX} ${topY - 8} L ${LAMP.baseX + 4} ${LAMP.headY + 80} L ${LAMP.headX + 10} ${LAMP.headY + 4}`} fill="none" stroke="#6A4A26" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${LAMP.headX - 40} ${LAMP.headY - 22} L ${LAMP.headX + 30} ${LAMP.headY - 22} L ${LAMP.headX + 18} ${LAMP.headY + 12} L ${LAMP.headX - 28} ${LAMP.headY + 12} Z`} fill="#C88A3A" stroke="#4A2E14" strokeWidth={4} />
        </g>
      </Lit>
      {/* desk chair (seen from the side, back toward frame-left) */}
      {chair && (
        <Lit id={sid('chair')} bbox={{ x: 2690, y: 760, w: 260, h: 440 }} keyGain={0.7}>
          <ObjectOcclusion id={sid('ao-chair')} x={2720} y={ROOM.standY - 30} w={200} h={40} spread={14} opacity={0.6} />
          <rect x={2712} y={780} width={30} height={260} rx={8} fill="#4A4E5A" stroke="#1A1C22" strokeWidth={3} />
          <rect x={2720} y={1010} width={200} height={34} rx={10} fill="#5A5E6A" stroke="#1A1C22" strokeWidth={3} />
          <rect x={2812} y={1044} width={16} height={150} fill="#2A2C34" />
          <path d={`M 2740 ${ROOM.standY - 6} L 2820 1190 L 2900 ${ROOM.standY - 6}`} fill="none" stroke="#2A2C34" strokeWidth={8} strokeLinecap="round" />
        </Lit>
      )}
    </g>
  );
};
