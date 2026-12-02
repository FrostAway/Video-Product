/**
 * Shelf + eating corner (frame-right). Storytelling props:
 * - wall shelf: a Vietnamese vacuum flask ("phích nước", red and white), a stack of instant-noodle packs
 *   (generic — no brand names or logos), a jar of chopsticks, a small radio;
 * - a low plastic table and the RED PLASTIC STOOL ("ghế nhựa đỏ");
 * - a bowl of noodles on the table (steaming `steam` 0..1 — cold and untouched by shot 31 in 'bottom'),
 *   chopsticks across it, and the phone propped against the bowl when the shot needs it.
 * <Bulb>: the bare warm bulb on its cord (the key light), swinging slightly (197 f), two moths circling it.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Steam } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { LightSource, Lit, ObjectOcclusion } from '../../../craft/light';
import { rand } from '../../../craft/random';
import { Phone, type PhoneScreen } from '../../../cast/props/Phone';
import { BULB, ROOM, SHELF, STOOL, TABLE } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, bulbSwing, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';

/** The phone propped against the noodle bowl, screen toward the stool (frame-right). */
export const TABLE_PHONE = { x: TABLE.x + 210, y: TABLE.topY - 26 };
const BOWL = { x: TABLE.x + 120, y: TABLE.topY };

export const Shelf: React.FC = () => {
  const sid = useSid();
  const [b1, b2] = SHELF.boards;
  return (
    <g data-part="shelf">
      <ObjectOcclusion id={sid('ao-shelf')} x={SHELF.x} y={b1 - 160} w={SHELF.x2 - SHELF.x} h={b2 - b1 + 170} spread={16} opacity={0.35} />
      <Lit id={sid('shelf')} bbox={{ x: SHELF.x - 10, y: b1 - 200, w: SHELF.x2 - SHELF.x + 20, h: b2 - b1 + 230 }} keyGain={0.75}>
        {[b1, b2].map((y) => (
          <g key={y}>
            <rect x={SHELF.x} y={y} width={SHELF.x2 - SHELF.x} height={14} fill="#8A6A48" stroke="#3A2614" strokeWidth={3} />
            <path d={`M ${SHELF.x + 30} ${y + 14} l 16 26 M ${SHELF.x2 - 30} ${y + 14} l -16 26`} stroke="#3A2614" strokeWidth={4} />
          </g>
        ))}
        {/* phích nước: red body, white cap and base */}
        <g data-part="vacuum-flask">
          <rect x={SHELF.x + 30} y={b1 - 150} width={56} height={150} rx={14} fill="#C83A30" stroke="#5A1410" strokeWidth={3} />
          <rect x={SHELF.x + 34} y={b1 - 168} width={48} height={24} rx={8} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
          <rect x={SHELF.x + 30} y={b1 - 24} width={56} height={24} rx={6} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
          <path d={`M ${SHELF.x + 44} ${b1 - 120} q 14 -12 28 0 q -14 14 -28 0`} fill="#F2D070" />
        </g>
        {/* instant-noodle packs (generic) */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={SHELF.x + 120 + (i % 2) * 4} y={b1 - 22 - i * 22} width={110} height={22} rx={4} fill={['#E8B030', '#D8502A', '#E8B030', '#4A8A4A', '#D8502A'][i]} stroke="#5A3410" strokeWidth={2} />
        ))}
        {/* jar of chopsticks + radio */}
        <rect x={SHELF.x + 270} y={b1 - 70} width={46} height={70} rx={8} fill="#B8C8C0" opacity={0.8} stroke="#4A5A54" strokeWidth={2.5} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={SHELF.x + 278 + i * 7} y1={b1 - 66} x2={SHELF.x + 276 + i * 8} y2={b1 - 120} stroke="#C8A070" strokeWidth={3} />
        ))}
        <g data-part="radio">
          <rect x={SHELF.x + 60} y={b2 - 70} width={150} height={70} rx={8} fill="#5A4A3A" stroke="#1E1610" strokeWidth={3} />
          <circle cx={SHELF.x + 100} cy={b2 - 35} r={22} fill="#3A3028" stroke="#1E1610" strokeWidth={2} />
          <rect x={SHELF.x + 136} y={b2 - 52} width={56} height={16} rx={3} fill="#C8B888" />
          <line x1={SHELF.x + 190} y1={b2 - 70} x2={SHELF.x + 240} y2={b2 - 150} stroke="#B8B0A0" strokeWidth={3} />
        </g>
        <rect x={SHELF.x + 250} y={b2 - 50} width={120} height={50} rx={6} fill="#3E6A9A" stroke="#1E3450" strokeWidth={3} />
      </Lit>
    </g>
  );
};

export const EatingCorner: React.FC<{ L: KitchenLook; steam: number; phoneOnTable: PhoneScreen | null; stool: boolean }> = ({ L, steam, phoneOnTable, stool }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const warm = L.warmBoost > 0;
  return (
    <g data-part="eating-corner">
      <ObjectOcclusion id={sid('ao-table')} x={TABLE.x} y={ROOM.standY - 20} w={TABLE.x2 - TABLE.x} h={40} spread={18} opacity={0.6} />
      <ObjectOcclusion id={sid('ao-stool')} x={STOOL.x - 60} y={ROOM.standY - 14} w={120} h={30} spread={14} opacity={0.6} />
      <Lit id={sid('table')} bbox={{ x: TABLE.x - 20, y: TABLE.topY - 120, w: TABLE.x2 - TABLE.x + 40, h: ROOM.standY - TABLE.topY + 140 }} keyGain={0.8}>
        {/* low plastic table */}
        <rect x={TABLE.x} y={TABLE.topY} width={TABLE.x2 - TABLE.x} height={16} rx={4} fill="#4E8ABF" stroke="#1E3A58" strokeWidth={3} />
        <path d={`M ${TABLE.x + 20} ${TABLE.topY + 16} L ${TABLE.x + 10} ${ROOM.standY} M ${TABLE.x2 - 20} ${TABLE.topY + 16} L ${TABLE.x2 - 10} ${ROOM.standY}`} stroke="#3E7AAF" strokeWidth={14} strokeLinecap="round" />
        {/* bowl of noodles + chopsticks across it */}
        <path d={`M ${BOWL.x - 62} ${BOWL.y - 46} Q ${BOWL.x} ${BOWL.y + 14} ${BOWL.x + 62} ${BOWL.y - 46} Z`} fill={warm ? '#F4F0E8' : '#E8E4DC'} stroke="#5A5650" strokeWidth={3} />
        <path d={`M ${BOWL.x - 62} ${BOWL.y - 46} H ${BOWL.x + 62}`} stroke="#3A6AA8" strokeWidth={4} />
        <path d={`M ${BOWL.x - 50} ${BOWL.y - 50} q 20 -12 40 0 t 40 0 t 20 -2`} stroke="#E8C870" strokeWidth={6} fill="none" />
        <line x1={BOWL.x - 70} y1={BOWL.y - 58} x2={BOWL.x + 80} y2={BOWL.y - 46} stroke="#C8A070" strokeWidth={4} />
        <line x1={BOWL.x - 70} y1={BOWL.y - 52} x2={BOWL.x + 80} y2={BOWL.y - 42} stroke="#C8A070" strokeWidth={4} />
      </Lit>
      {steam > 0 && <Steam id={sid('bowl-steam')} anchor={{ x: BOWL.x, y: BOWL.y - 52 }} height={160 * steam} ribbons={4} setId="hk-kitchen" />}
      {phoneOnTable && (
        <g transform={`translate(${TABLE_PHONE.x}, ${TABLE_PHONE.y}) rotate(12) scale(0.7, 1)`} data-part="phone-on-table">
          <Phone screen={phoneOnTable} width={22} frame={f} />
        </g>
      )}
      {stool && (
        <Lit id={sid('stool')} bbox={{ x: STOOL.x - 80, y: STOOL.topY - 10, w: 160, h: ROOM.standY - STOOL.topY + 20 }} keyGain={0.8}>
          {/* red plastic stool: round top, splayed legs, the cut-out on the side */}
          <ellipse cx={STOOL.x} cy={STOOL.topY} rx={64} ry={12} fill="#D8302A" stroke="#5A0E0A" strokeWidth={3} />
          <path d={`M ${STOOL.x - 60} ${STOOL.topY + 4} L ${STOOL.x - 72} ${ROOM.standY} H ${STOOL.x + 72} L ${STOOL.x + 60} ${STOOL.topY + 4} Z`} fill="#C8261E" stroke="#5A0E0A" strokeWidth={3} />
          <path d={`M ${STOOL.x - 20} ${ROOM.standY} Q ${STOOL.x} ${STOOL.topY + 50} ${STOOL.x + 20} ${ROOM.standY} Z`} fill="#3A1A18" />
        </Lit>
      )}
    </g>
  );
};

/** Two moths circling the bulb (37 / 41 f), on slightly wobbling ellipses. */
const Moths: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  useLifeMotion(sid('moth-a'), PERIOD.moths[0], { x: x - 80, y: y - 60, w: 160, h: 120 });
  useLifeMotion(sid('moth-b'), PERIOD.moths[1], { x: x - 80, y: y - 60, w: 160, h: 120 });
  return (
    <g data-part="moths" fill="#E8DCC0" opacity={0.85}>
      {PERIOD.moths.map((p, i) => {
        const a = ((f + phaseOf(`moth-${i}`, p)) / p) * Math.PI * 2;
        const rx = 46 + i * 18 + rand('hk-moth', i) * 10;
        const mx = x + Math.cos(a) * rx;
        const my = y + Math.sin(a * (i ? 1 : -1)) * (22 + i * 8) + Math.sin(a * 3) * 4;
        const flap = Math.abs(Math.sin(f * 1.7 + i));
        return (
          <g key={i} transform={`translate(${mx}, ${my})`}>
            <ellipse cx={-3} cy={0} rx={4} ry={2 + 2 * flap} />
            <ellipse cx={3} cy={0} rx={4} ry={2 + 2 * flap} />
          </g>
        );
      })}
    </g>
  );
};

/** The bare bulb on its cord — the kitchen's key light. Swings slightly; rare flicker when tired ('bottom'). */
export const Bulb: React.FC<{ L: KitchenLook; globalFrame: number }> = ({ L }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const a = (bulbSwing(f) * Math.PI) / 180;
  const len = BULB.y - BULB.cordTop;
  const bx = BULB.x + Math.sin(a) * len;
  const by = BULB.cordTop + Math.cos(a) * len;
  useLifeMotion(sid('bulb'), PERIOD.bulb, { x: bx - 60, y: by - 80, w: 120, h: 140 }, L.bulb > 0);
  // a tired bulb: a rare short dip (seeded windows ~ every 4–9 s)
  const dip = L.bulbFlicker && rand('hk-bulb-dip', Math.floor(f / 18)) < 0.07 ? 0.45 + 0.3 * rand('hk-bulb-dip-k', f) : 1;
  const I = L.bulb * dip * (L.warmBoost > 0 ? 1.1 : 1);
  return (
    <g data-part="bulb">
      <line x1={BULB.x} y1={BULB.cordTop} x2={bx} y2={by - 16} stroke="#1E1A16" strokeWidth={3} />
      <rect x={bx - 9} y={by - 24} width={18} height={14} rx={2} fill="#3A3630" />
      {L.bulb > 0 && <LightSource id={sid('bulb')} kind="lamp" x={bx} y={by} color="#FFC277" intensity={I} radius={620} core={12} pool={{ y: ROOM.floorY + 40, rx: 520, ry: 46, opacity: 0.35 }} />}
      <ellipse cx={bx} cy={by} rx={14} ry={17} fill={L.bulb > 0 ? '#FFEACC' : '#9A948A'} opacity={L.bulb > 0 ? 0.7 + 0.3 * dip : 0.8} />
      {L.bulb > 0 && <Moths x={bx} y={by} />}
    </g>
  );
};
