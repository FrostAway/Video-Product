/**
 * The counter run (4B-2 layout, top at Huy's hip). Storytelling props, frame-left → frame-right:
 * - small sink under the window, dripping tap (59 f); the red plastic stool tucked under it (set dressing);
 * - rice cooker with an orange "keep warm" light that blinks (31 f);
 * - 2-burner gas stove, BLUE FLAME under the pot (flicker, emissive); the boiling pot (lid rattle 47 f, Steam);
 *   the second burner bare;
 * - the dented aluminium kettle stands on the COUNTER (the phone leans against it — never on the stove top);
 * - cutting board, plastic dish rack, fish-sauce and chili-sauce bottles, chopstick holder;
 * - on the wall: a steel rail with a ladle, a skimmer and a spatula; a narrow spice shelf with jars; a small
 *   wall clock; plastic bags of garlic and onions on a nail; exposed wires in a white conduit to a switch and an
 *   old socket with a multi-plug; a towel on a hook at the counter end (sways, 127 f); oil and water stains;
 * - below: a short, faded floral cloth curtain (cream #E9DCC4, small red/orange flowers) half hiding the red gas
 *   cylinder, a plastic basin, a bag of rice on the floor.
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Steam } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway, flicker } from '../../../craft/life/motion';
import { Lit, ObjectOcclusion } from '../../../craft/light';
import { rand, randRange } from '../../../craft/random';
import { Phone, type PhoneScreen } from '../../../cast/props/Phone';
import {
  CHOPSTICK_HOLDER,
  CONDUIT_X,
  COUNTER,
  CUTTING_BOARD,
  DISH_RACK,
  GARLIC_NAIL,
  KETTLE,
  POT,
  RICE_BAG,
  RICE_COOKER,
  ROOM,
  SAUCES,
  SINK,
  SOCKET,
  SPICE_SHELF,
  STOOL,
  STOVE,
  TOWEL_HOOK,
  UTENSIL_RAIL,
  WALL_CLOCK,
  WINDOW,
} from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';

const TOP = COUNTER.topY;
/** Where the phone leans against the kettle ON THE COUNTER, screen toward Huy (frame-left). */
export const KETTLE_PHONE = { x: KETTLE.x - 58, y: TOP - 26 };
/** Top of the boiling pot (where the chopsticks stir). */
export const POT_TOP = { x: POT.x, y: TOP - 22 - POT.h };

const Flame: React.FC<{ x: number; level: number; seed: string }> = ({ x, level, seed }) => {
  const f = useCurrentFrame();
  if (level <= 0) return null;
  const k = flicker('candle', f, seed) * level;
  return (
    <g data-part="gas-flame" style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: 9 }, (_, i) => {
        const dx = (i - 4) * 9;
        const h = (10 + 6 * Math.sin(f * 0.9 + i * 1.7)) * k;
        return <path key={i} d={`M ${x + dx - 3} ${TOP - 18} Q ${x + dx} ${TOP - 18 - h * 1.4} ${x + dx + 3} ${TOP - 18} Z`} fill="#6FA8FF" opacity={0.85} />;
      })}
      <ellipse cx={x} cy={TOP - 18} rx={46} ry={6} fill="#A8C8FF" opacity={0.5 * k} />
    </g>
  );
};

/** Faded floral print on cream: small red / orange flowers, seeded once. */
const FloralCurtain: React.FC<{ x0: number; x1: number; top: number; bottom: number; id: string }> = ({ x0, x1, top, bottom, id }) => {
  const flowers = useMemo(
    () =>
      Array.from({ length: Math.round(((x1 - x0) * (bottom - top)) / 2600) }, (_, i) => ({
        x: x0 + 10 + rand('hk-floral', id, i, 'x') * (x1 - x0 - 20),
        y: top + 12 + rand('hk-floral', id, i, 'y') * (bottom - top - 24),
        c: rand('hk-floral', id, i, 'c') < 0.55 ? '#D8604A' : '#E89A4A',
        r: randRange(3.5, 6, 'hk-floral', id, i, 'r'),
      })),
    [x0, x1, top, bottom, id]
  );
  return (
    <g data-part="floral-curtain">
      <path d={`M ${x0} ${top} H ${x1} Q ${x1 + 6} ${(top + bottom) / 2} ${x1 - 4} ${bottom} H ${x0 + 4} Q ${x0 - 6} ${(top + bottom) / 2} ${x0} ${top} Z`} fill="#E9DCC4" stroke="#8A7A5E" strokeWidth={3} />
      {flowers.map((fl, i) => (
        <g key={i} opacity={0.6}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={fl.x + Math.cos((a * Math.PI) / 180) * fl.r * 0.7} cy={fl.y + Math.sin((a * Math.PI) / 180) * fl.r * 0.7} r={fl.r * 0.45} fill={fl.c} />
          ))}
          <circle cx={fl.x} cy={fl.y} r={fl.r * 0.3} fill="#E8C870" />
        </g>
      ))}
      {[0.25, 0.5, 0.75].map((k) => (
        <path key={k} d={`M ${x0 + (x1 - x0) * k} ${top + 4} Q ${x0 + (x1 - x0) * k - 6} ${(top + bottom) / 2} ${x0 + (x1 - x0) * k + 2} ${bottom - 4}`} stroke="#B8A888" strokeWidth={3} opacity={0.5} fill="none" />
      ))}
    </g>
  );
};

export const Counter: React.FC<{ L: KitchenLook; phoneAtKettle: PhoneScreen | null }> = ({ L, phoneAtKettle }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  // pot lid rattles while boiling
  const lidT = f % PERIOD.lid;
  const lidUp = L.boil > 0 && lidT < 8 ? Math.sin((lidT / 8) * Math.PI) * 3 * L.boil : 0;
  useLifeMotion(sid('lid'), PERIOD.lid, { x: POT.x - 70, y: TOP - 120, w: 140, h: 120 }, L.boil > 0);
  // tap drip every 59 f
  const tapY = TOP - 84;
  const dt = f % PERIOD.drip;
  const dripY = tapY + 8 + (dt < 22 ? 0 : (dt - 22) ** 2 * 0.06);
  useLifeMotion(sid('drip'), PERIOD.drip, { x: SINK.tapX - 20, y: tapY - 20, w: 80, h: 120 });
  // rice cooker keep-warm light blinks
  const riceOn = L.riceCooker > 0 && (f + phaseOf('rice', PERIOD.riceBlink)) % PERIOD.riceBlink < 22;
  useLifeMotion(sid('rice-blink'), PERIOD.riceBlink, RICE_COOKER, L.riceCooker > 0);
  const towelAt = TOWEL_HOOK;
  const curtainBottom = ROOM.floorY - 60;
  return (
    <g data-part="counter">
      {/* ---- wall details (behind the counter objects) */}
      <Lit id={sid('wall-details')} bbox={{ x: 1180, y: 380, w: 620, h: 560 }} keyGain={0.7}>
        {/* exposed wires in a white conduit: ceiling → switch → old socket with a multi-plug */}
        <rect x={CONDUIT_X - 7} y={ROOM.ceilingY} width={14} height={SOCKET.y - ROOM.ceilingY - 30} fill="#E8E4DA" stroke="#8A8478" strokeWidth={2} />
        <rect x={CONDUIT_X - 22} y={600} width={44} height={60} rx={5} fill="#F0ECE2" stroke="#6A6458" strokeWidth={3} />
        <rect x={CONDUIT_X - 6} y={616} width={12} height={22} rx={2} fill="#C8C2B4" />
        <rect x={SOCKET.x - 26} y={SOCKET.y - 30} width={52} height={40} rx={4} fill="#E8E2D2" stroke="#6A6458" strokeWidth={3} />
        <rect x={SOCKET.x - 60} y={SOCKET.y - 4} width={96} height={22} rx={5} fill="#F2EEE6" stroke="#5A5650" strokeWidth={2.5} transform={`rotate(-6 ${SOCKET.x} ${SOCKET.y})`} />
        <path d={`M ${SOCKET.x - 40} ${SOCKET.y + 12} Q ${SOCKET.x - 80} ${SOCKET.y + 40} ${RICE_COOKER.x + RICE_COOKER.w - 10} ${RICE_COOKER.y + 40}`} stroke="#2A2A2A" strokeWidth={3} fill="none" />
        {/* small wall clock */}
        <circle cx={WALL_CLOCK.x} cy={WALL_CLOCK.y} r={WALL_CLOCK.r} fill="#F2EEE4" stroke="#5A5048" strokeWidth={4} />
        <line x1={WALL_CLOCK.x} y1={WALL_CLOCK.y} x2={WALL_CLOCK.x - 10} y2={WALL_CLOCK.y - 14} stroke="#2F2A26" strokeWidth={3} strokeLinecap="round" />
        <line x1={WALL_CLOCK.x} y1={WALL_CLOCK.y} x2={WALL_CLOCK.x + 18} y2={WALL_CLOCK.y + 6} stroke="#2F2A26" strokeWidth={2} strokeLinecap="round" />
        {/* garlic + onions in plastic bags on a nail */}
        <circle cx={GARLIC_NAIL.x} cy={GARLIC_NAIL.y} r={3} fill="#5A5048" />
        <path d={`M ${GARLIC_NAIL.x - 4} ${GARLIC_NAIL.y} Q ${GARLIC_NAIL.x - 38} ${GARLIC_NAIL.y + 40} ${GARLIC_NAIL.x - 26} ${GARLIC_NAIL.y + 96} Q ${GARLIC_NAIL.x} ${GARLIC_NAIL.y + 110} ${GARLIC_NAIL.x + 14} ${GARLIC_NAIL.y + 88} Q ${GARLIC_NAIL.x + 14} ${GARLIC_NAIL.y + 40} ${GARLIC_NAIL.x + 4} ${GARLIC_NAIL.y} Z`} fill="#F2F0EA" opacity={0.75} stroke="#9A968C" strokeWidth={2} />
        {[[-12, 70, '#E8E0D0'], [0, 84, '#E8E0D0'], [-18, 90, '#B86A4A'], [4, 66, '#B86A4A']].map(([dx, dy, c], i) => (
          <circle key={i} cx={GARLIC_NAIL.x + (dx as number)} cy={GARLIC_NAIL.y + (dy as number)} r={9} fill={c as string} stroke="#6A5A48" strokeWidth={1.5} />
        ))}
        {/* steel rail with ladle, skimmer, spatula (above the stove) */}
        <rect x={UTENSIL_RAIL.x} y={UTENSIL_RAIL.y - 4} width={UTENSIL_RAIL.x2 - UTENSIL_RAIL.x} height={8} rx={4} fill="#A8ACB0" stroke="#4A4E52" strokeWidth={2} />
        {[
          { x: UTENSIL_RAIL.x + 60, head: 'ladle' },
          { x: UTENSIL_RAIL.x + 140, head: 'skimmer' },
          { x: UTENSIL_RAIL.x + 220, head: 'spatula' },
        ].map((u) => (
          <g key={u.head}>
            <path d={`M ${u.x} ${UTENSIL_RAIL.y} q 6 -10 10 0`} stroke="#4A4E52" strokeWidth={2.5} fill="none" />
            <line x1={u.x + 5} y1={UTENSIL_RAIL.y + 4} x2={u.x + 5} y2={UTENSIL_RAIL.y + 110} stroke="#B8BCC0" strokeWidth={5} />
            {u.head === 'ladle' && <ellipse cx={u.x + 5} cy={UTENSIL_RAIL.y + 124} rx={18} ry={14} fill="#B8BCC0" stroke="#4A4E52" strokeWidth={2.5} />}
            {u.head === 'skimmer' && <circle cx={u.x + 5} cy={UTENSIL_RAIL.y + 126} r={18} fill="none" stroke="#B8BCC0" strokeWidth={4} strokeDasharray="3 3" />}
            {u.head === 'spatula' && <rect x={u.x - 9} y={UTENSIL_RAIL.y + 106} width={28} height={30} rx={4} fill="#B8BCC0" stroke="#4A4E52" strokeWidth={2.5} />}
          </g>
        ))}
        {/* narrow spice shelf with jars */}
        <rect x={SPICE_SHELF.x} y={SPICE_SHELF.y} width={SPICE_SHELF.x2 - SPICE_SHELF.x} height={10} fill="#8A6A48" stroke="#3A2614" strokeWidth={2.5} />
        {['#C8302A', '#E8B030', '#6A4A2A', '#4A8A4A', '#D8C8A0'].map((c, i) => (
          <g key={c}>
            <rect x={SPICE_SHELF.x + 12 + i * 38} y={SPICE_SHELF.y - 44} width={28} height={44} rx={4} fill="#E8ECEE" opacity={0.6} stroke="#5A5E62" strokeWidth={2} />
            <rect x={SPICE_SHELF.x + 14 + i * 38} y={SPICE_SHELF.y - 30} width={24} height={30} fill={c} opacity={0.85} />
            <rect x={SPICE_SHELF.x + 12 + i * 38} y={SPICE_SHELF.y - 52} width={28} height={10} rx={3} fill="#C8443A" />
          </g>
        ))}
      </Lit>
      {/* oil + water stains */}
      <ellipse cx={(STOVE.x + STOVE.x2) / 2} cy={TOP - 120} rx={180} ry={70} fill="#6A4A1E" opacity={0.18} style={{ mixBlendMode: 'multiply' }} />
      <path d={`M ${WINDOW.x + WINDOW.w + 12} ${WINDOW.y + WINDOW.h + 10} q 8 60 -4 140 q 10 30 2 70`} stroke="#6A6248" strokeWidth={16} opacity={0.18} fill="none" style={{ mixBlendMode: 'multiply' }} />
      {/* ---- below the counter: floral curtain + gas cylinder peeking out, basin, rice bag, stool under the sink */}
      <ObjectOcclusion id={sid('ao-under')} x={COUNTER.x} y={TOP + 20} w={COUNTER.x2 - COUNTER.x} h={ROOM.floorY - TOP - 20} spread={10} opacity={0.5} />
      <Lit id={sid('under')} bbox={{ x: COUNTER.x - 20, y: TOP, w: COUNTER.x2 - COUNTER.x + 40, h: ROOM.standY - TOP + 20 }} keyGain={0.6}>
        <rect x={COUNTER.x} y={TOP + 24} width={COUNTER.x2 - COUNTER.x} height={ROOM.floorY - TOP - 24} fill="#4A3E34" />
        <rect x={STOVE.x + 130} y={TOP + 70} width={100} height={ROOM.floorY - TOP - 74} rx={28} fill="#C83A2A" stroke="#5A1A10" strokeWidth={4} />
        <rect x={STOVE.x + 156} y={TOP + 48} width={48} height={28} rx={6} fill="#8A8A8A" stroke="#3A3A3A" strokeWidth={3} />
        <FloralCurtain id="l" x0={SINK.x2 + 20} x1={STOVE.x + 136} top={TOP + 28} bottom={curtainBottom} />
        <FloralCurtain id="r" x0={STOVE.x + 226} x1={COUNTER.x2 - 20} top={TOP + 28} bottom={curtainBottom} />
        <ellipse cx={(SINK.x + SINK.x2) / 2} cy={ROOM.floorY + 18} rx={100} ry={24} fill="#4E8ABF" stroke="#1E3A58" strokeWidth={3} />
        {/* bag of rice at the counter end */}
        <path d={`M ${RICE_BAG.x} ${ROOM.standY - 4} L ${RICE_BAG.x + 6} ${ROOM.standY - 110} Q ${RICE_BAG.x + RICE_BAG.w / 2} ${ROOM.standY - 126} ${RICE_BAG.x + RICE_BAG.w - 6} ${ROOM.standY - 110} L ${RICE_BAG.x + RICE_BAG.w} ${ROOM.standY - 4} Z`} fill="#E8E0C8" stroke="#6A6248" strokeWidth={3} />
        <rect x={RICE_BAG.x + 14} y={ROOM.standY - 80} width={RICE_BAG.w - 28} height={34} fill="#C8443A" opacity={0.8} />
        {/* red plastic stool tucked under the sink (set dressing) */}
        <ellipse cx={STOOL.x} cy={STOOL.topY} rx={56} ry={10} fill="#D8302A" stroke="#5A0E0A" strokeWidth={3} />
        <path d={`M ${STOOL.x - 52} ${STOOL.topY + 4} L ${STOOL.x - 62} ${ROOM.standY - 30} H ${STOOL.x + 62} L ${STOOL.x + 52} ${STOOL.topY + 4} Z`} fill="#C8261E" stroke="#5A0E0A" strokeWidth={3} />
        {/* counter top */}
        <rect x={COUNTER.x - 10} y={TOP} width={COUNTER.x2 - COUNTER.x + 20} height={26} fill="#8A8478" stroke="#3A3630" strokeWidth={4} />
      </Lit>
      {/* ---- sink + tap */}
      <Lit id={sid('sink')} bbox={{ x: SINK.x - 10, y: tapY - 40, w: SINK.x2 - SINK.x + 20, h: 130 }} keyGain={0.7}>
        <rect x={SINK.x} y={TOP - 4} width={SINK.x2 - SINK.x} height={16} rx={4} fill="#9AA0A4" stroke="#3A3E42" strokeWidth={3} />
        <path d={`M ${SINK.tapX} ${TOP - 4} V ${tapY + 14} Q ${SINK.tapX} ${tapY - 6} ${SINK.tapX + 22} ${tapY - 6} H ${SINK.tapX + 30} V ${tapY + 4}`} stroke="#B8BCC0" strokeWidth={9} fill="none" strokeLinecap="round" />
        <rect x={SINK.tapX - 16} y={TOP - 28} width={22} height={10} rx={3} fill="#C8443A" />
      </Lit>
      <ellipse cx={SINK.tapX + 30} cy={dripY} rx={3} ry={4.5} fill="#C8DCF0" opacity={0.85} />
      {/* ---- rice cooker (blinking keep-warm light is emissive) */}
      <Lit id={sid('rice')} bbox={{ x: RICE_COOKER.x - 10, y: RICE_COOKER.y - 20, w: RICE_COOKER.w + 20, h: RICE_COOKER.h + 20 }} keyGain={0.7}>
        <path d={`M ${RICE_COOKER.x} ${TOP} L ${RICE_COOKER.x + 4} ${RICE_COOKER.y + 14} Q ${RICE_COOKER.x + 55} ${RICE_COOKER.y - 10} ${RICE_COOKER.x + RICE_COOKER.w - 4} ${RICE_COOKER.y + 14} L ${RICE_COOKER.x + RICE_COOKER.w} ${TOP} Z`} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
        <path d={`M ${RICE_COOKER.x + 6} ${RICE_COOKER.y + 30} H ${RICE_COOKER.x + RICE_COOKER.w - 6}`} stroke="#C8A070" strokeWidth={4} />
      </Lit>
      <circle cx={RICE_COOKER.x + 80} cy={RICE_COOKER.y + 48} r={4.5} fill={riceOn ? '#FF9A40' : '#6A4A30'} opacity={riceOn ? 1 : 0.8} />
      {/* ---- stove body + knobs; flame; pot; kettle on the counter */}
      <Lit id={sid('stove')} bbox={{ x: STOVE.x - 10, y: TOP - 40, w: STOVE.x2 - STOVE.x + 20, h: 80 }} keyGain={0.6}>
        <rect x={STOVE.x} y={TOP - 22} width={STOVE.x2 - STOVE.x} height={26} rx={4} fill="#3A3E44" stroke="#14161A" strokeWidth={3} />
        {STOVE.burners.map((bx) => (
          <g key={bx}>
            <ellipse cx={bx} cy={TOP - 22} rx={52} ry={7} fill="#1E2024" />
            <path d={`M ${bx - 44} ${TOP - 24} H ${bx + 44} M ${bx} ${TOP - 30} V ${TOP - 18}`} stroke="#2A2C30" strokeWidth={4} />
            <circle cx={bx} cy={TOP - 8} r={7} fill="#C8C4BA" stroke="#3A3630" strokeWidth={2} />
          </g>
        ))}
      </Lit>
      <Flame x={STOVE.burners[0]} level={L.flame} seed={sid('flame')} />
      <Lit id={sid('pot')} bbox={{ x: POT.x - 80, y: TOP - 140, w: 160, h: 130 }} keyGain={0.8}>
        <path d={`M ${POT.x - POT.w / 2} ${TOP - 22 - POT.h} L ${POT.x - POT.w / 2 + 6} ${TOP - 22} H ${POT.x + POT.w / 2 - 6} L ${POT.x + POT.w / 2} ${TOP - 22 - POT.h} Z`} fill="#A8A8A4" stroke="#3A3A38" strokeWidth={3} />
        <path d={`M ${POT.x - POT.w / 2 - 18} ${TOP - 20 - POT.h} h 18 M ${POT.x + POT.w / 2} ${TOP - 20 - POT.h} h 18`} stroke="#3A3A38" strokeWidth={6} strokeLinecap="round" />
        <g transform={`translate(0, ${-lidUp}) rotate(${lidUp * 0.8} ${POT.x} ${TOP - 22 - POT.h})`}>
          {/* the lid sits ajar toward frame-right so the chopsticks can stir */}
          <ellipse cx={POT.x + 22} cy={TOP - 26 - POT.h} rx={POT.w / 2 - 6} ry={8} fill="#B8B8B4" stroke="#3A3A38" strokeWidth={3} transform={`rotate(-8 ${POT.x + 22} ${TOP - 26 - POT.h})`} />
          <circle cx={POT.x + 22} cy={TOP - 36 - POT.h} r={6} fill="#2A2A28" />
        </g>
      </Lit>
      {L.boil > 0 && <Steam id={sid('pot-steam')} anchor={{ x: POT.x - 10, y: TOP - 30 - POT.h }} height={220} ribbons={5} setId="hk-kitchen" />}
      <Lit id={sid('counter-items')} bbox={{ x: KETTLE.x - 70, y: TOP - 160, w: CHOPSTICK_HOLDER.x + 40 - (KETTLE.x - 70), h: 170 }} keyGain={0.8}>
        {/* kettle: dented aluminium, ON THE COUNTER */}
        <path d={`M ${KETTLE.x - 48} ${TOP} Q ${KETTLE.x - 56} ${TOP - 68} ${KETTLE.x} ${TOP - 74} Q ${KETTLE.x + 56} ${TOP - 68} ${KETTLE.x + 48} ${TOP} Z`} fill="#B8BCC0" stroke="#3A3E42" strokeWidth={3} />
        <path d={`M ${KETTLE.x + 44} ${TOP - 38} q 34 -10 44 -36`} stroke="#3A3E42" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M ${KETTLE.x - 30} ${TOP - 82} Q ${KETTLE.x} ${TOP - 118} ${KETTLE.x + 30} ${TOP - 82}`} stroke="#2A2A2A" strokeWidth={6} fill="none" />
        <path d={`M ${KETTLE.x - 20} ${TOP - 38} q 8 -6 16 0`} stroke="#7A7E82" strokeWidth={3} fill="none" />
        {/* cutting board leaning on the tiles */}
        <rect x={CUTTING_BOARD.x} y={TOP - 150} width={CUTTING_BOARD.w} height={150} rx={12} fill="#C8A070" stroke="#6A4A24" strokeWidth={3} transform={`rotate(-5 ${CUTTING_BOARD.x + CUTTING_BOARD.w / 2} ${TOP})`} />
        {/* dish rack */}
        <rect x={DISH_RACK.x} y={TOP - 70} width={DISH_RACK.x2 - DISH_RACK.x} height={70} rx={6} fill="none" stroke="#4E9ABF" strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={DISH_RACK.x + 28 + i * 38} cy={TOP - 52} rx={18} ry={28} fill="#F2EEE6" stroke="#5A5650" strokeWidth={2.5} />
        ))}
        {/* fish sauce + chili sauce, chopstick holder */}
        <path d={`M ${SAUCES.x} ${TOP} V ${TOP - 70} q 0 -10 8 -16 V ${TOP - 108} h 12 V ${TOP - 86} q 8 6 8 16 V ${TOP} Z`} fill="#8A4E1E" opacity={0.85} stroke="#3A1E0A" strokeWidth={2.5} />
        <rect x={SAUCES.x - 2} y={TOP - 56} width={30} height={22} fill="#E8D8A0" />
        <path d={`M ${SAUCES.x + 42} ${TOP} V ${TOP - 60} q 0 -8 8 -12 V ${TOP - 90} h 10 V ${TOP - 72} q 8 4 8 12 V ${TOP} Z`} fill="#C8302A" stroke="#5A1010" strokeWidth={2.5} />
        <rect x={CHOPSTICK_HOLDER.x} y={TOP - 52} width={30} height={52} rx={4} fill="#4A8A5A" stroke="#1E3A24" strokeWidth={2.5} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={CHOPSTICK_HOLDER.x + 6 + i * 6} y1={TOP - 50} x2={CHOPSTICK_HOLDER.x + 4 + i * 7} y2={TOP - 96} stroke="#D8C8A0" strokeWidth={3} />
        ))}
      </Lit>
      {phoneAtKettle && (
        // leaning back against the kettle ON THE COUNTER, screen turned toward Huy (frame-left)
        <g transform={`translate(${KETTLE_PHONE.x}, ${KETTLE_PHONE.y}) rotate(-16) scale(0.72, 1)`} data-part="phone-at-kettle">
          <Phone screen={phoneAtKettle} width={22} frame={f} />
        </g>
      )}
      {/* ---- towel on a hook at the counter end (sways, 127 f) */}
      <Lit id={sid('towel')} bbox={{ x: towelAt.x - 50, y: towelAt.y - 10, w: 100, h: 170 }} keyGain={0.7}>
        <circle cx={towelAt.x} cy={towelAt.y} r={4} fill="#5A5048" />
        <Sway id={sid('towel')} amplitude={2.2} period={PERIOD.towel} phase={phaseOf('towel', PERIOD.towel)} pivot={towelAt} bbox={{ x: towelAt.x - 50, y: towelAt.y, w: 100, h: 160 }}>
          <path d={`M ${towelAt.x - 34} ${towelAt.y + 4} H ${towelAt.x + 34} L ${towelAt.x + 38} ${towelAt.y + 150} Q ${towelAt.x} ${towelAt.y + 162} ${towelAt.x - 38} ${towelAt.y + 150} Z`} fill="#E8E2D2" stroke="#6A6248" strokeWidth={3} />
          {[34, 70, 106, 142].map((y) => (
            <line key={y} x1={towelAt.x - 35} x2={towelAt.x + 35} y1={towelAt.y + y} y2={towelAt.y + y} stroke="#C8443A" strokeWidth={6} opacity={0.75} />
          ))}
        </Sway>
      </Lit>
    </g>
  );
};
