/**
 * Shelf wall + dining corner (frame-right). Storytelling props:
 * - wall shelf: the vacuum flask ("phích nước", red and white), instant-noodle packs (generic, no brands),
 *   a jar of chopsticks, a small radio; above it a tear-off day calendar (big day number, English month and
 *   weekday) and a mosquito racket on a nail;
 * - a small square DINING TABLE at normal height (cream laminate, worn edge, red-and-white checkered plastic
 *   tablecloth) and a simple WOODEN CHAIR WITH A BACKREST behind it — Huy sits there facing camera.
 *   Layering: <DiningChair> before the characters, <DiningTable> after them (his lap is behind the table),
 *   then the shot's `front` slot (his forearms + chopsticks), then <TableItems> (bowl, cup, phone).
 * <Bulb>: the bare warm bulb on its cord (the key light) swinging slightly (197 f), two moths circling it.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Steam } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { LightSource, Lit, ObjectOcclusion } from '../../../craft/light';
import { rand } from '../../../craft/random';
import type { PhoneScreen } from '../../../cast/props/Phone';
import { BULB, CHAIR, DAY_CALENDAR, RACKET, ROOM, SHELF, TABLE } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, bulbSwing, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';
import { weekdayOf } from './Fridge';

/** Table top: back edge / front edge of the top surface (the cloth hangs below the front edge). */
const TOP_BACK = TABLE.topY - 26;
export const TABLE_TOP = { back: TOP_BACK, front: TABLE.topY };
/** The bowl sits on the table right in front of the chair; the phone leans against the cup, screen toward Huy. */
export const BOWL = { x: CHAIR.x + 6, y: TABLE.topY - 8 };
export const CUP = { x: CHAIR.x - 110, y: TABLE.topY - 10 };
export const TABLE_PHONE = { x: CUP.x + 34, y: CUP.y - 26 };
export const CHAIR_SEAT_Y = TABLE.topY + 40;

export const Shelf: React.FC<{ today: number }> = ({ today }) => {
  const sid = useSid();
  const [b1, b2] = SHELF.boards;
  const x0 = SHELF.x;
  return (
    <g data-part="shelf">
      <ObjectOcclusion id={sid('ao-shelf')} x={SHELF.x} y={b1 - 160} w={SHELF.x2 - SHELF.x} h={b2 - b1 + 170} spread={16} opacity={0.35} />
      <Lit id={sid('shelf')} bbox={{ x: SHELF.x - 10, y: DAY_CALENDAR.y - 20, w: SHELF.x2 - SHELF.x + 20, h: b2 - DAY_CALENDAR.y + 40 }} keyGain={0.75}>
        {[b1, b2].map((y) => (
          <g key={y}>
            <rect x={x0} y={y} width={SHELF.x2 - x0} height={12} fill="#8A6A48" stroke="#3A2614" strokeWidth={3} />
            <path d={`M ${x0 + 24} ${y + 12} l 14 22 M ${SHELF.x2 - 24} ${y + 12} l -14 22`} stroke="#3A2614" strokeWidth={4} />
          </g>
        ))}
        <g data-part="vacuum-flask">
          <rect x={x0 + 10} y={b1 - 140} width={50} height={140} rx={13} fill="#C83A30" stroke="#5A1410" strokeWidth={3} />
          <rect x={x0 + 14} y={b1 - 156} width={42} height={22} rx={7} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
          <rect x={x0 + 10} y={b1 - 22} width={50} height={22} rx={6} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
          <path d={`M ${x0 + 22} ${b1 - 110} q 12 -10 24 0 q -12 12 -24 0`} fill="#F2D070" />
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={x0 + 70 + (i % 2) * 4} y={b1 - 20 - i * 20} width={90} height={20} rx={4} fill={['#E8B030', '#D8502A', '#E8B030', '#4A8A4A', '#D8502A'][i]} stroke="#5A3410" strokeWidth={2} />
        ))}
        <rect x={x0 + 170} y={b1 - 66} width={42} height={66} rx={8} fill="#B8C8C0" opacity={0.8} stroke="#4A5A54" strokeWidth={2.5} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={x0 + 178 + i * 8} y1={b1 - 62} x2={x0 + 176 + i * 9} y2={b1 - 112} stroke="#C8A070" strokeWidth={3} />
        ))}
        <g data-part="radio">
          <rect x={x0 + 20} y={b2 - 64} width={140} height={64} rx={8} fill="#5A4A3A" stroke="#1E1610" strokeWidth={3} />
          <circle cx={x0 + 56} cy={b2 - 32} r={20} fill="#3A3028" stroke="#1E1610" strokeWidth={2} />
          <rect x={x0 + 90} y={b2 - 48} width={56} height={14} rx={3} fill="#C8B888" />
          <line x1={x0 + 150} y1={b2 - 64} x2={x0 + 196} y2={b2 - 140} stroke="#B8B0A0" strokeWidth={3} />
        </g>
        {/* tear-off day calendar: English month + weekday, big day number */}
        <g data-part="day-calendar" transform={`translate(${DAY_CALENDAR.x}, ${DAY_CALENDAR.y})`}>
          <rect x={-34} y={0} width={68} height={86} fill="#F4F0E6" stroke="#6A6458" strokeWidth={2} />
          <rect x={-34} y={0} width={68} height={18} fill="#C8302A" />
          <text x={0} y={13} textAnchor="middle" fontSize={10} fontFamily="Arial" fontWeight={700} fill="#FFF4E0">
            DECEMBER
          </text>
          <text x={0} y={62} textAnchor="middle" fontSize={38} fontFamily="Arial Black, Arial" fill="#2A2620">
            {today}
          </text>
          <text x={0} y={80} textAnchor="middle" fontSize={10} fontFamily="Arial" fill={weekdayOf(today) === 'SUN' ? '#C8302A' : '#5A5248'}>
            {weekdayOf(today)}
          </text>
          <path d="M -30 -2 h 60" stroke="#B8B0A0" strokeWidth={3} strokeDasharray="2 3" />
        </g>
        {/* mosquito racket on a nail */}
        <g data-part="mosquito-racket" transform={`translate(${RACKET.x}, ${RACKET.y}) rotate(6)`}>
          <circle cx={0} cy={-4} r={3} fill="#5A5048" />
          <rect x={-5} y={0} width={10} height={70} rx={4} fill="#E8B030" stroke="#6A4A10" strokeWidth={2} />
          <ellipse cx={0} cy={118} rx={36} ry={50} fill="#2A2A2A" opacity={0.15} stroke="#E8B030" strokeWidth={6} />
          <path d="M -30 100 H 30 M -34 118 H 34 M -30 136 H 30 M -14 72 V 166 M 0 68 V 168 M 14 72 V 166" stroke="#5A5A5A" strokeWidth={1} opacity={0.6} />
        </g>
      </Lit>
    </g>
  );
};

/** Wooden chair with a backrest, behind the table — drawn BEFORE the characters. */
export const DiningChair: React.FC = () => {
  const sid = useSid();
  const x = CHAIR.x;
  const seat = CHAIR_SEAT_Y;
  return (
    <Lit id={sid('chair')} bbox={{ x: x - 100, y: seat - 300, w: 200, h: ROOM.standY - seat + 310 }} keyGain={0.7}>
      <ObjectOcclusion id={sid('ao-chair')} x={x - 80} y={ROOM.standY - 16} w={160} h={30} spread={14} opacity={0.6} />
      {/* back legs + backrest rails (simple wood) */}
      <rect x={x - 82} y={seat - 290} width={16} height={ROOM.standY - seat + 290} rx={5} fill="#7A5634" stroke="#2E1C0E" strokeWidth={3} />
      <rect x={x + 66} y={seat - 290} width={16} height={ROOM.standY - seat + 290} rx={5} fill="#7A5634" stroke="#2E1C0E" strokeWidth={3} />
      <rect x={x - 84} y={seat - 296} width={168} height={40} rx={10} fill="#8A6440" stroke="#2E1C0E" strokeWidth={3} />
      <rect x={x - 70} y={seat - 210} width={140} height={14} rx={5} fill="#8A6440" stroke="#2E1C0E" strokeWidth={2.5} />
      {/* seat (mostly hidden by him and the table) */}
      <rect x={x - 88} y={seat} width={176} height={18} rx={4} fill="#9A7048" stroke="#2E1C0E" strokeWidth={3} />
    </Lit>
  );
};

/** The table top + checkered plastic tablecloth + legs — drawn AFTER the characters (his lap is behind it). */
export const DiningTable: React.FC = () => {
  const sid = useSid();
  const { x, x2, topY } = TABLE;
  const cloth = topY + 52;
  const sq = 22;
  return (
    <Lit id={sid('table')} bbox={{ x: x - 20, y: TOP_BACK - 10, w: x2 - x + 40, h: ROOM.standY - TOP_BACK + 20 }} keyGain={0.8}>
      <ObjectOcclusion id={sid('ao-table')} x={x} y={ROOM.standY - 20} w={x2 - x} h={40} spread={18} opacity={0.6} />
      {/* legs below the cloth */}
      {[x + 14, x2 - 30].map((lx) => (
        <rect key={lx} x={lx} y={cloth - 10} width={16} height={ROOM.standY - cloth + 6} fill="#B8A88A" stroke="#4A3E2C" strokeWidth={3} />
      ))}
      {/* the top surface (seen slightly from above) + hanging cloth with a red/white check */}
      <defs>
        <pattern id={sid('check')} width={sq * 2} height={sq * 2} patternUnits="userSpaceOnUse">
          <rect width={sq * 2} height={sq * 2} fill="#F4EEE4" />
          <rect width={sq} height={sq} fill="#D8443A" opacity={0.85} />
          <rect x={sq} y={sq} width={sq} height={sq} fill="#D8443A" opacity={0.85} />
          <rect x={sq} width={sq} height={sq} fill="#E89088" opacity={0.6} />
          <rect y={sq} width={sq} height={sq} fill="#E89088" opacity={0.6} />
        </pattern>
      </defs>
      <path d={`M ${x + 10} ${TOP_BACK} H ${x2 - 10} L ${x2 + 6} ${topY} H ${x - 6} Z`} fill={`url(#${sid('check')})`} stroke="#6A3A30" strokeWidth={3} />
      <path d={`M ${x - 6} ${topY} H ${x2 + 6} L ${x2 + 10} ${cloth} Q ${(x + x2) / 2} ${cloth + 8} ${x - 10} ${cloth} Z`} fill={`url(#${sid('check')})`} stroke="#6A3A30" strokeWidth={3} />
      <path d={`M ${x - 6} ${topY} H ${x2 + 6}`} stroke="#FFFFFF" strokeWidth={2} opacity={0.35} />
      {/* worn cream laminate edge peeking under the cloth corner */}
      <path d={`M ${x2 - 40} ${cloth - 2} L ${x2 + 10} ${cloth - 4} L ${x2 + 12} ${cloth + 6} L ${x2 - 30} ${cloth + 8} Z`} fill="#E8DCC0" stroke="#8A7A5A" strokeWidth={2} />
    </Lit>
  );
};

/** On the table: the bowl of noodles (steaming 0..1), a cup, the phone leaning against the cup. */
export const TableItems: React.FC<{ steam: number; phone: PhoneScreen | null; warm: boolean }> = ({ steam, phone, warm }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  return (
    <g data-part="table-items">
      <Lit id={sid('table-items')} bbox={{ x: CUP.x - 60, y: BOWL.y - 120, w: BOWL.x - CUP.x + 160, h: 140 }} keyGain={0.8}>
        <path d={`M ${BOWL.x - 64} ${BOWL.y - 48} Q ${BOWL.x} ${BOWL.y + 14} ${BOWL.x + 64} ${BOWL.y - 48} Z`} fill={warm ? '#F4F0E8' : '#E8E4DC'} stroke="#5A5650" strokeWidth={3} />
        <path d={`M ${BOWL.x - 64} ${BOWL.y - 48} H ${BOWL.x + 64}`} stroke="#3A6AA8" strokeWidth={4} />
        <path d={`M ${BOWL.x - 52} ${BOWL.y - 52} q 20 -12 40 0 t 40 0 t 20 -2`} stroke="#E8C870" strokeWidth={6} fill="none" />
        {/* chopsticks lying across the bowl rim */}
        <g data-part="bowl-chopsticks" strokeLinecap="round">
          <line x1={BOWL.x - 74} y1={BOWL.y - 46} x2={BOWL.x + 78} y2={BOWL.y - 55} stroke="#C8A070" strokeWidth={4} />
          <line x1={BOWL.x - 72} y1={BOWL.y - 40} x2={BOWL.x + 76} y2={BOWL.y - 51} stroke="#B89060" strokeWidth={4} />
        </g>
        {/* cup (the phone leans on it) */}
        <path d={`M ${CUP.x - 22} ${CUP.y - 58} L ${CUP.x - 18} ${CUP.y} H ${CUP.x + 18} L ${CUP.x + 22} ${CUP.y - 58} Z`} fill="#3E6A9A" stroke="#1E3450" strokeWidth={3} />
        <ellipse cx={CUP.x} cy={CUP.y - 58} rx={22} ry={5} fill="#2A3E58" />
      </Lit>
      {steam > 0 && <Steam id={sid('bowl-steam')} anchor={{ x: BOWL.x, y: BOWL.y - 54 }} height={160 * steam} ribbons={4} setId="hk-kitchen" />}
      {phone && (
        // leaning against the cup, screen toward Huy — we see the back of the case and a rim of screen light
        // (`phone` only switches it on; the screen itself faces him)
        <g transform={`translate(${TABLE_PHONE.x}, ${TABLE_PHONE.y}) rotate(-12)`} data-part="phone-on-table">
          <rect x={-12} y={-24} width={24} height={46} rx={4} fill="#2B2F3A" stroke="#14161C" strokeWidth={2} />
          <circle cx={-4} cy={-16} r={2.4} fill="#14161C" />
          <path d="M 12 -22 V 20" stroke="#CFE3FF" strokeWidth={2} opacity={0.55 + 0.15 * Math.sin(f * 0.35)} />
        </g>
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

/** Bulb position this frame (it swings on its cord). */
export const bulbPos = (frame: number) => {
  const a = (bulbSwing(frame) * Math.PI) / 180;
  const len = BULB.y - BULB.cordTop;
  return { x: BULB.x + Math.sin(a) * len, y: BULB.cordTop + Math.cos(a) * len };
};

/** The bare bulb on its cord — the kitchen's key light. Swings slightly; rare flicker when tired ('bottom'). */
export const Bulb: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const { x: bx, y: by } = bulbPos(f);
  useLifeMotion(sid('bulb'), PERIOD.bulb, { x: bx - 60, y: by - 80, w: 120, h: 140 }, L.bulb > 0);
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
