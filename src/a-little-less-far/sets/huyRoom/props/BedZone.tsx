/**
 * Bed under the window. Storytelling props:
 * - low wooden bed, rumpled duvet;
 * - TWO pillows: Huy's (dented) and the second one, unused and neatly flat — the loneliness detail.
 *   In 'reunion' both are dented (both used);
 * - a book face-down on the duvet (he fell asleep reading);
 * - nightstand (frame-left of the bed): the phone face-up on a charger whose cable trails to the wall socket,
 *   a glass of water throwing a small moving caustic, an earbuds case;
 * - a rug by the bed.
 * <BedBack> is everything behind a character lying in bed; <Duvet> goes in front of him when `over`.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Lit, ObjectOcclusion } from '../../../craft/light';
import { smoothNoise } from '../../../craft/random';
import { Phone, type PhoneScreen } from '../../../cast/props/Phone';
import { BED, NIGHTSTAND, ROOM, RUG } from '../geometry';
import { useSid } from '../ids';
import type { HuyRoomVariantSpec } from '../variants';

const WOOD = '#8A6440';
const WOOD_DARK = '#3A2414';
const DUVET = '#6E80A6';
const DUVET_DARK = '#2A3450';
const SHEET = '#D8D2C4';

export const NIGHTSTAND_PHONE = { x: NIGHTSTAND.x + 52, y: NIGHTSTAND.y - 5 };

export const BedBack: React.FC<{ v: HuyRoomVariantSpec; phoneOnStand: PhoneScreen | null }> = ({ v, phoneOnStand }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const N = NIGHTSTAND;
  const caustic = smoothNoise(f * 0.05, 'hr-caustic');
  useLifeMotion(sid('glass-caustic'), 0, { x: N.x, y: N.y - 60, w: N.w, h: 70 });
  return (
    <g data-part="bed-back">
      {/* rug + AO under bed and nightstand */}
      <Lit id={sid('rug')} bbox={RUG} keyGain={0.7}>
        <path d={`M ${RUG.x + 30} ${RUG.y} H ${RUG.x + RUG.w - 10} L ${RUG.x + RUG.w + 40} ${RUG.y + RUG.h} H ${RUG.x - 20} Z`} fill="#8A4E44" stroke="#4A2620" strokeWidth={3} />
        <path d={`M ${RUG.x + 44} ${RUG.y + 14} H ${RUG.x + RUG.w - 18} L ${RUG.x + RUG.w + 20} ${RUG.y + RUG.h - 14} H ${RUG.x - 4} Z`} fill="none" stroke="#D8B070" strokeWidth={3} strokeDasharray="14 8" />
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={RUG.x - 18 + i * 54} y1={RUG.y + RUG.h} x2={RUG.x - 22 + i * 54} y2={RUG.y + RUG.h + 10} stroke="#8A4E44" strokeWidth={3} />
        ))}
      </Lit>
      <ObjectOcclusion id={sid('ao-bed')} x={BED.x} y={ROOM.floorY - 40} w={BED.x2 - BED.x} h={70} spread={26} opacity={0.7} />
      <ObjectOcclusion id={sid('ao-headboard')} x={BED.x - 30} y={BED.headTop - 20} w={60} h={ROOM.floorY - BED.headTop} spread={22} opacity={0.45} />
      <ObjectOcclusion id={sid('ao-stand')} x={N.x} y={ROOM.floorY - 30} w={N.w} h={50} spread={18} opacity={0.65} />
      {/* wall socket + charger cable to the phone */}
      <rect x={986} y={1078} width={30} height={40} rx={4} fill="#BDB6A6" stroke="#4A4436" strokeWidth={2.5} />
      <path d={`M 1001 1100 Q 1010 1180 1030 1170 Q 1060 1150 ${N.x + 20} ${N.y + 4} Q ${N.x + 36} ${N.y - 4} ${NIGHTSTAND_PHONE.x - 14} ${NIGHTSTAND_PHONE.y}`} stroke="#E8E6E0" strokeWidth={3} fill="none" opacity={0.85} />
      {/* nightstand */}
      <Lit id={sid('stand')} bbox={{ x: N.x - 10, y: N.y - 60, w: N.w + 20, h: N.h + 60 }} keyGain={0.7}>
        <rect x={N.x} y={N.y} width={N.w} height={N.h} fill={WOOD} stroke={WOOD_DARK} strokeWidth={4} />
        <rect x={N.x + 12} y={N.y + 26} width={N.w - 24} height={50} rx={3} fill="#9A7350" stroke={WOOD_DARK} strokeWidth={3} />
        <circle cx={N.x + N.w / 2} cy={N.y + 51} r={5} fill="#C8A050" />
        <rect x={N.x - 6} y={N.y - 8} width={N.w + 12} height={12} rx={3} fill="#9A7350" stroke={WOOD_DARK} strokeWidth={3} />
        {/* glass of water + earbuds case */}
        <path d={`M ${N.x + 92} ${N.y - 8} L ${N.x + 88} ${N.y - 52} H ${N.x + 116} L ${N.x + 112} ${N.y - 8} Z`} fill="#A8C0D8" opacity={0.55} stroke="#5A6A7A" strokeWidth={2} />
        <rect x={N.x + 90} y={N.y - 36} width={24} height={26} fill="#7A9AC0" opacity={0.35} />
        <rect x={N.x + 14} y={N.y - 20} width={26} height={14} rx={7} fill="#E8E6E0" stroke="#5A5650" strokeWidth={2} />
      </Lit>
      {/* water-glass caustic (moves with the tiny tremor of the room) */}
      <ellipse cx={N.x + 100 + caustic * 4} cy={N.y - 2} rx={16} ry={3} fill="#DCE8FF" opacity={0.25 + 0.15 * caustic} style={{ mixBlendMode: 'screen' }} />
      {phoneOnStand && (
        <g transform={`translate(${NIGHTSTAND_PHONE.x}, ${NIGHTSTAND_PHONE.y - 2}) scale(1, 0.35) rotate(90)`}>
          <Phone screen={phoneOnStand} width={22} frame={f} />
        </g>
      )}
      {/* bed frame: headboard (frame-left), footboard, side rail */}
      <Lit id={sid('bed-frame')} bbox={{ x: BED.x - 30, y: BED.headTop - 10, w: BED.x2 - BED.x + 60, h: ROOM.floorY - BED.headTop + 20 }} keyGain={0.6}>
        <rect x={BED.x - 20} y={BED.headTop} width={34} height={ROOM.floorY - BED.headTop + 4} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={4} />
        <rect x={BED.x2 - 14} y={BED.footTop} width={30} height={ROOM.floorY - BED.footTop + 4} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={4} />
        <rect x={BED.x} y={BED.frameY} width={BED.x2 - BED.x} height={70} fill="#7A5634" stroke={WOOD_DARK} strokeWidth={4} />
        <rect x={BED.x + 30} y={BED.frameY + 70} width={22} height={ROOM.floorY - BED.frameY - 66} fill="#6A4A2C" stroke={WOOD_DARK} strokeWidth={3} />
        <rect x={BED.x2 - 70} y={BED.frameY + 70} width={22} height={ROOM.floorY - BED.frameY - 66} fill="#6A4A2C" stroke={WOOD_DARK} strokeWidth={3} />
        {/* mattress + sheet */}
        <rect x={BED.x + 10} y={BED.mattressY} width={BED.x2 - BED.x - 20} height={BED.frameY - BED.mattressY + 4} rx={10} fill={SHEET} stroke="#6A6458" strokeWidth={3} />
        {/* pillows: the far one (unused, neat and flat) behind; Huy's dented one in front */}
        <path d={`M 1236 ${BED.mattressY - 4} Q 1232 922 1262 918 H 1416 Q 1444 922 1440 ${BED.mattressY - 4} Z`} fill="#E6E0D2" stroke="#6A6458" strokeWidth={3} />
        {v.bothPillows && <path d="M 1300 930 Q 1336 944 1372 930" stroke="#A8A294" strokeWidth={3} fill="none" />}
        <path d={`M 1248 ${BED.mattressY + 2} Q 1240 908 1290 904 Q 1330 922 1372 902 Q 1426 906 1424 ${BED.mattressY + 2} Z`} fill="#EEE8DA" stroke="#6A6458" strokeWidth={3} />
        <path d="M 1300 924 Q 1336 940 1380 922" stroke="#B0AA9C" strokeWidth={2.5} fill="none" />
      </Lit>
    </g>
  );
};

/** Rumpled duvet. `over` = Huy lies under it (taller bump over his body, drawn in front of him). */
export const Duvet: React.FC<{ v: HuyRoomVariantSpec; over: boolean }> = ({ over }) => {
  const sid = useSid();
  const top = over
    ? `M 1500 ${BED.frameY + 6} L 1496 902 Q 1540 860 1620 858 Q 1700 852 1760 872 Q 1840 896 1930 906 Q 2010 912 2070 930 L 2096 ${BED.frameY + 6} Z`
    : `M 1460 ${BED.frameY + 6} L 1462 948 Q 1520 926 1600 940 Q 1690 952 1760 930 Q 1840 918 1930 938 Q 2010 950 2074 944 L 2096 ${BED.frameY + 6} Z`;
  return (
    <Lit id={sid(over ? 'duvet-over' : 'duvet')} bbox={{ x: 1450, y: 840, w: 670, h: 220 }} keyGain={0.75}>
      <path d={top} fill={DUVET} stroke={DUVET_DARK} strokeWidth={3.5} strokeLinejoin="round" />
      {/* folds + the edge hanging over the frame */}
      <path d={over ? 'M 1560 900 Q 1600 960 1580 1030 M 1780 900 Q 1760 960 1800 1030 M 1960 926 Q 1940 980 1970 1036' : 'M 1560 950 Q 1600 990 1580 1030 M 1780 940 Q 1760 990 1800 1030 M 1960 948 Q 1940 990 1970 1036'} stroke={DUVET_DARK} strokeWidth={3} fill="none" opacity={0.6} />
      <path d={`M 1470 ${BED.frameY} Q 1700 ${BED.frameY + 26} 2096 ${BED.frameY + 2} L 2096 ${BED.frameY + 30} Q 1700 ${BED.frameY + 52} 1474 ${BED.frameY + 26} Z`} fill="#5E6E92" stroke={DUVET_DARK} strokeWidth={3} />
      {/* book face-down on the duvet */}
      <g transform={`translate(1990, ${over ? 912 : 940}) rotate(-6)`} data-part="book">
        <path d="M -44 0 L 0 -14 L 44 0 L 40 6 L 0 -6 L -40 6 Z" fill="#B85A3E" stroke="#4A2010" strokeWidth={2.5} />
        <path d="M -40 6 L 0 -6 L 40 6" stroke="#E8E0CC" strokeWidth={2} fill="none" />
      </g>
    </Lit>
  );
};
