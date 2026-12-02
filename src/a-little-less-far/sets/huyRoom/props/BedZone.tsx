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
import type { LyingSockets } from '@pinla/character-kit/interaction';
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
        {/* pillows: the far one (second pillow) sits higher on the mattress — neat and flat, untouched
            (dented only in 'reunion', when both are used); Huy's dented pillow in front */}
        {/* second pillow: taller and wider than his, so it reads beside / behind his head (top + both ends) */}
        <path d={`M 1222 ${BED.mattressY - 36} Q 1216 812 1256 804 H 1440 Q 1480 812 1474 ${BED.mattressY - 36} Z`} fill="#E2DCCE" stroke="#6A6458" strokeWidth={3} />
        {v.bothPillows ? (
          <path d="M 1280 836 Q 1348 866 1420 836" stroke="#A8A294" strokeWidth={3} fill="none" />
        ) : (
          <>
            {/* untouched: crisp seam + plump, unbroken top */}
            <path d="M 1240 820 H 1456" stroke="#F2EEE4" strokeWidth={2.5} opacity={0.75} />
            <path d="M 1232 870 Q 1226 840 1240 822 M 1464 870 Q 1470 840 1456 822" stroke="#B8B2A4" strokeWidth={2} fill="none" />
          </>
        )}
        <path d={`M 1244 ${BED.mattressY + 2} Q 1236 912 1286 906 Q 1330 924 1372 904 Q 1430 908 1428 ${BED.mattressY + 2} Z`} fill="#EEE8DA" stroke="#6A6458" strokeWidth={3} />
        <path d="M 1296 926 Q 1336 942 1384 924" stroke="#B0AA9C" strokeWidth={2.5} fill="none" />
      </Lit>
    </g>
  );
};

/** Smooth path through points (Catmull-Rom → cubic Béziers). */
const smoothThrough = (pts: ReadonlyArray<{ x: number; y: number }>): string => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return d;
};

/**
 * Rumpled duvet.
 * - `body` given (kit KR-10 getLyingSockets of the lying character): the duvet starts at the DUVET LINE
 *   (chest), drapes along the body's top contour — shoulder, hip and bent-knee bumps, lifted by the
 *   duvet's thickness — then falls to the footboard; 4 soft folds run from the bumps to the hem and the
 *   top edge is folded back at the chest. Drawn in front of the character.
 * - no body: loosely spread over the empty bed, a few humps.
 */
export const Duvet: React.FC<{ v: HuyRoomVariantSpec; body?: LyingSockets }> = ({ body }) => {
  const sid = useSid();
  const F = BED.frameY;
  const T = 9; // duvet thickness over the body
  let top: string;
  let startX: number;
  let folds: number[][];
  if (body) {
    const c = body.contour;
    const lift = (p: { x: number; y: number }, k = 1) => ({ x: p.x, y: p.y - T * k });
    const pts = [lift(body.duvetLine.top, 0.6), lift(c.waist), lift(c.hip), lift({ x: (c.hip.x + c.knee.x) / 2, y: Math.max(c.hip.y, c.knee.y) + 6 }), lift(c.knee), lift(c.ankle), { x: c.ankle.x + 60, y: c.ankle.y + 24 }, { x: BED.x2 - 14, y: BED.mattressY - 6 }];
    top = smoothThrough(pts);
    startX = body.duvetLine.top.x;
    folds = [
      [c.waist.x, c.waist.y, c.waist.x - 14, F + 20],
      [c.hip.x + 30, c.hip.y + 4, c.hip.x + 44, F + 24],
      [c.knee.x, c.knee.y - 4, c.knee.x + 18, F + 26],
      [c.ankle.x + 30, c.ankle.y + 8, c.ankle.x + 24, F + 20],
    ];
  } else {
    top = 'M 1462 948 C 1520 926 1560 938 1600 940 C 1650 944 1700 952 1760 930 C 1820 912 1880 930 1930 938 C 2000 950 2050 944 2088 944';
    startX = 1462;
    folds = [
      [1560, 944, 1546, F + 18],
      [1780, 930, 1800, F + 24],
      [1960, 944, 1972, F + 16],
    ];
  }
  return (
    <Lit id={sid(body ? 'duvet-over' : 'duvet')} bbox={{ x: 1400, y: 780, w: 720, h: 300 }} keyGain={0.75}>
      <path d={`${top} L ${BED.x2 - 2} ${F + 8} Q 1790 ${F + 34} ${startX + 4} ${F + 22} Z`} fill={DUVET} stroke={DUVET_DARK} strokeWidth={3.5} strokeLinejoin="round" />
      {folds.map(([x1, y1, x2, y2], i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={`M ${x1} ${y1 + 8} Q ${(x1 + x2) / 2 + (i % 2 ? 14 : -14)} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke={DUVET_DARK} strokeWidth={3} opacity={0.45} />
          <path d={`M ${x1 + 8} ${y1 + 12} Q ${(x1 + x2) / 2 + 8 + (i % 2 ? 14 : -14)} ${(y1 + y2) / 2} ${x2 + 8} ${y2 - 4}`} stroke="#93A4C8" strokeWidth={2.5} opacity={0.35} />
        </g>
      ))}
      {body && (
        // folded-back top edge at the chest (duvet line): the lighter lining turned over
        <path
          d={`M ${body.duvetLine.top.x - 4} ${body.duvetLine.top.y - T * 0.6} Q ${body.duvetLine.top.x + 14} ${body.duvetLine.top.y - T} ${body.duvetLine.top.x + 26} ${body.duvetLine.top.y - T * 0.4} L ${body.duvetLine.top.x + 30} ${F + 20} Q ${body.duvetLine.top.x + 12} ${F + 24} ${body.duvetLine.top.x - 2} ${F + 20} Z`}
          fill="#D8D2C4"
          stroke={DUVET_DARK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      )}
      {/* the hem hanging over the bed frame */}
      <path d={`M ${startX + 6} ${F + 18} Q 1790 ${F + 32} ${BED.x2 - 2} ${F + 6} L ${BED.x2 - 2} ${F + 34} Q 1790 ${F + 58} ${startX + 10} ${F + 44} Z`} fill="#5E6E92" stroke={DUVET_DARK} strokeWidth={3} />
      {/* book face-down on the duvet (by his feet) */}
      <g transform={`translate(2030, ${body ? body.contour.ankle.y + 20 : 940}) rotate(${body ? 10 : -6})`} data-part="book">
        <path d="M -44 0 L 0 -14 L 44 0 L 40 6 L 0 -6 L -40 6 Z" fill="#B85A3E" stroke="#4A2010" strokeWidth={2.5} />
        <path d="M -40 6 L 0 -6 L 40 6" stroke="#E8E0CC" strokeWidth={2} fill="none" />
      </g>
    </Lit>
  );
};
