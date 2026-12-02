/**
 * Door side (frame-left of the room). Storytelling props:
 * - wooden entrance door (old, repainted; a warm thread of hall light leaks under it, dust in it);
 * - wall hook with Mai's YELLOW SWEATER hanging (prop, Sway — swings more when the fan faces the door side;
 *   'fallen' = heap under the hook for shot 21; 'none' when Huy wears/carries it);
 * - a small mirror (catches a moving sliver of the curtain);
 * - a small shelf with Mai's forgotten hair clip and Huy's keys;
 * - Huy's sneakers by the door and his backpack leaning on the wall.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DustMotes } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway, swayAngle } from '../../../craft/life/motion';
import { HeroProp, Lit, ObjectOcclusion } from '../../../craft/light';
import { moodSaturation } from '../../../craft/grade';
import { SweaterHanging, SweaterHeap } from '../../../cast/props/YellowSweater';
import { DOOR, HOOK, MIRROR, ROOM, SHELF } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, fanGust, phaseOf } from '../motion';
import type { HuyRoomVariantSpec } from '../variants';

export type SweaterOnHook = 'hanging' | 'fallen' | 'none';

export const DoorZone: React.FC<{ v: HuyRoomVariantSpec; sweater: SweaterOnHook }> = ({ v, sweater }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const gust = fanGust(f);
  const D = DOOR;
  // the mirror shows the frame-left curtain: its reflection is the same motion (same group)
  const curtain = swayAngle(f, { amplitude: 1.2, period: PERIOD.curtainL, phase: phaseOf('curtain-l', PERIOD.curtainL) });
  useLifeMotion(sid('mirror'), PERIOD.curtainL, MIRROR, true, sid('curtain-l'));
  const hall = v.mood === 'reunion' ? 0.9 : 0.65;
  return (
    <g data-part="door-zone">
      <ObjectOcclusion id={sid('ao-door')} x={D.x - 10} y={D.y} w={D.w + 20} h={D.h} spread={24} opacity={0.4} />
      <Lit id={sid('door')} bbox={{ x: D.x - 30, y: D.y - 30, w: D.w + 60, h: D.h + 30 }} keyGain={0.6}>
        {/* frame + leaf + two raised panels + knob */}
        <rect x={D.x - 22} y={D.y - 22} width={D.w + 44} height={D.h + 22} fill="#7A5A3E" stroke="#3A2616" strokeWidth={4} />
        <rect x={D.x} y={D.y} width={D.w} height={D.h} fill="#8E6A48" stroke="#3A2616" strokeWidth={4} />
        <rect x={D.x + 40} y={D.y + 50} width={D.w - 80} height={300} rx={6} fill="#97724F" stroke="#4A3220" strokeWidth={3} />
        <rect x={D.x + 40} y={D.y + 420} width={D.w - 80} height={300} rx={6} fill="#97724F" stroke="#4A3220" strokeWidth={3} />
        <path d={`M ${D.x + 30} ${D.y + 380} l 60 -6 M ${D.x + D.w - 120} ${D.y + 760} l 50 4`} stroke="#B89A72" strokeWidth={3} opacity={0.5} />
        <circle cx={D.x + D.w - 38} cy={D.y + 430} r={11} fill="#C8A050" stroke="#5A4018" strokeWidth={3} />
        <rect x={D.x + D.w - 46} y={D.y + 446} width={16} height={22} rx={3} fill="#6A5028" />
        {/* a calendar on the door, two months behind */}
        <rect x={D.x + 120} y={D.y + 140} width={110} height={150} fill="#E8E0CC" stroke="#5A5040" strokeWidth={3} />
        <rect x={D.x + 120} y={D.y + 140} width={110} height={34} fill="#B84A3A" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={D.x + 130 + (i % 4) * 24} y={D.y + 186 + Math.floor(i / 4) * 30} width={16} height={18} fill="#BDB49E" />
        ))}
      </Lit>
      {/* hall light leaking under the door + dust in it */}
      <g style={{ mixBlendMode: 'screen' }}>
        <rect x={D.x + 6} y={ROOM.floorY - 4} width={D.w - 12} height={5} fill="#FFD9A0" opacity={hall} />
        <path d={`M ${D.x + 6} ${ROOM.floorY} L ${D.x + D.w - 6} ${ROOM.floorY} L ${D.x + D.w + 60} ${ROOM.floorY + 70} L ${D.x - 50} ${ROOM.floorY + 70} Z`} fill="#FFC98A" opacity={0.12 * hall} />
      </g>
      <DustMotes id={sid('hall-dust')} rect={{ x: D.x - 30, y: ROOM.floorY - 60, w: D.w + 80, h: 120 }} count={14} color="#FFE0B0" />
      {/* small mirror */}
      <Lit id={sid('mirror')} bbox={MIRROR} keyGain={0.5}>
        <rect x={MIRROR.x - 8} y={MIRROR.y - 8} width={MIRROR.w + 16} height={MIRROR.h + 16} rx={10} fill="#6A4A30" stroke="#3A2616" strokeWidth={3} />
        <rect x={MIRROR.x} y={MIRROR.y} width={MIRROR.w} height={MIRROR.h} rx={4} fill="#5A6E8A" />
      </Lit>
      <g clipPath="none">
        {/* the mirror catches the swaying curtain across the room: a sliver of light that moves with it */}
        <rect x={MIRROR.x + 30 + curtain * 9} y={MIRROR.y + 6} width={14} height={MIRROR.h - 12} fill="#B8C8E8" opacity={0.28} />
        <path d={`M ${MIRROR.x + 8} ${MIRROR.y + 30} l 26 -22`} stroke="#E8F0FF" strokeWidth={3} opacity={0.35} />
      </g>
      {/* shelf: Mai's forgotten hair clip (a small red claw clip) + Huy's keys */}
      <Lit id={sid('shelf')} bbox={{ x: SHELF.x - 10, y: SHELF.y - 50, w: SHELF.w + 20, h: 90 }} keyGain={0.6}>
        <rect x={SHELF.x} y={SHELF.y} width={SHELF.w} height={14} fill="#8A6A4A" stroke="#3A2616" strokeWidth={3} />
        <path d={`M ${SHELF.x + 20} ${SHELF.y + 14} l 10 26 M ${SHELF.x + SHELF.w - 20} ${SHELF.y + 14} l -10 26`} stroke="#3A2616" strokeWidth={4} />
        <g transform={`translate(${SHELF.x + 128}, ${SHELF.y - 9})`} data-part="hair-clip">
          <path d="M -16 6 Q -16 -10 0 -10 Q 16 -10 16 6" fill="none" stroke="#C8443A" strokeWidth={6} strokeLinecap="round" />
          {[-10, -3, 4, 11].map((x) => (
            <line key={x} x1={x} y1={-4} x2={x} y2={8} stroke="#C8443A" strokeWidth={3} strokeLinecap="round" />
          ))}
        </g>
        <g transform={`translate(${SHELF.x + 52}, ${SHELF.y - 6})`}>
          <circle r={9} fill="none" stroke="#B8B0A0" strokeWidth={2.5} />
          <rect x={4} y={-3} width={20} height={6} rx={2} fill="#A8A090" />
        </g>
      </Lit>
      {/* hook + yellow sweater */}
      {sweater === 'hanging' && (
        // hero prop: always reads as yellow (limited night tint, exempt from desaturating grades)
        <HeroProp id={sid('sweater')} bbox={{ x: HOOK.x - 70, y: HOOK.y - 30, w: 140, h: 190 }} saturationBoost={1 / moodSaturation(v.mood)}>
          <Sway id={sid('sweater')} amplitude={0.6 + 2.4 * gust} period={PERIOD.sweater} phase={phaseOf('sweater', PERIOD.sweater)} pivot={HOOK} bbox={{ x: HOOK.x - 60, y: HOOK.y, w: 120, h: 160 }}>
            <SweaterHanging x={HOOK.x} y={HOOK.y} scale={1.3} sway={0.3 * gust} />
          </Sway>
        </HeroProp>
      )}
      {sweater !== 'hanging' && (
        <g transform={`translate(${HOOK.x}, ${HOOK.y}) scale(1.3)`}>
          <path d="M -3 -14 L -3 -2 Q -3 4, 3 4 Q 8 4, 8 -2" fill="none" stroke="#3A342E" strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
      {sweater === 'fallen' && (
        <HeroProp id={sid('sweater-heap')} bbox={{ x: HOOK.x - 90, y: ROOM.standY - 70, w: 180, h: 80 }} saturationBoost={1 / moodSaturation(v.mood)}>
          <SweaterHeap x={HOOK.x + 10} y={ROOM.standY - 30} scale={1.3} />
        </HeroProp>
      )}
      {/* sneakers + backpack */}
      <ObjectOcclusion id={sid('ao-backpack')} x={880} y={1020} w={130} h={170} spread={18} opacity={0.5} />
      <Lit id={sid('floor-door')} bbox={{ x: 560, y: 1000, w: 470, h: 230 }} keyGain={0.6}>
        <g data-part="backpack">
          <path d="M 892 1185 L 884 1060 Q 890 1020 945 1018 Q 1000 1020 1004 1060 L 996 1185 Z" fill="#3E5A6E" stroke="#1E2C38" strokeWidth={4} />
          <rect x={906} y={1100} width={78} height={56} rx={10} fill="#4A687E" stroke="#1E2C38" strokeWidth={3} />
          <path d="M 920 1030 Q 945 996 970 1030" fill="none" stroke="#1E2C38" strokeWidth={5} />
          <rect x={930} y={1112} width={30} height={6} rx={3} fill="#D8C070" />
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${620 + i * 84}, ${ROOM.floorY + 34 + i * 12})`} data-part="sneaker">
            <path d="M -36 0 L -34 -18 Q -20 -30 0 -26 L 22 -14 Q 38 -10 38 0 Z" fill="#E6E2DA" stroke="#4A4640" strokeWidth={3} />
            <rect x={-38} y={-4} width={78} height={7} rx={3} fill="#B8B2A6" />
            <path d="M -14 -24 l 6 10 m 4 -12 l 6 10" stroke="#4A4640" strokeWidth={2} />
          </g>
        ))}
      </Lit>
    </g>
  );
};
