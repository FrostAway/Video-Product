/**
 * Floor between the bed and the desk. Storytelling props:
 * - a STANDING ELECTRIC FAN ("quạt cây") slowly oscillating its head frame-left ↔ frame-right (217 f);
 *   when it faces frame-left the curtain, pothos and sweater move more (motion.fanGust);
 * - a stack of design books (the top one bristling with sticky tabs);
 * - a guitar leaning against the wall (one string missing — he hasn't played in a while).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Lit, ObjectOcclusion } from '../../../craft/light';
import { FAN, ROOM } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, fanYaw } from '../motion';

const Fan: React.FC = () => {
  const f = useCurrentFrame();
  const sid = useSid();
  const yaw = fanYaw(f);
  const k = Math.cos((yaw * Math.PI) / 180); // foreshortening of the guard
  const dir = Math.sin((yaw * Math.PI) / 180); // + facing frame-right
  useLifeMotion(sid('fan'), PERIOD.fan, { x: FAN.x - 120, y: FAN.headY - 120, w: 240, h: ROOM.floorY - FAN.headY + 140 });
  const spin = (f * 47) % 360;
  return (
    <g data-part="standing-fan">
      {/* base + pole */}
      <ellipse cx={FAN.x} cy={ROOM.floorY + 12} rx={70} ry={14} fill="#D8D4CA" stroke="#4A4640" strokeWidth={3} />
      <rect x={FAN.x - 7} y={FAN.headY + 40} width={14} height={ROOM.floorY - FAN.headY - 30} fill="#C8C4BA" stroke="#4A4640" strokeWidth={3} />
      <rect x={FAN.x - 12} y={FAN.headY + 150} width={24} height={40} rx={4} fill="#E2DED4" stroke="#4A4640" strokeWidth={3} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={FAN.x} cy={FAN.headY + 160 + i * 11} r={3} fill={i === 1 ? '#7AB0E0' : '#8A8680'} />
      ))}
      {/* motor housing turns with the head */}
      <ellipse cx={FAN.x - dir * 34} cy={FAN.headY + 4} rx={24} ry={28} fill="#D8D4CA" stroke="#4A4640" strokeWidth={3} />
      {/* guard + blades (blades blur into a disc) */}
      <g transform={`translate(${FAN.x + dir * 8}, ${FAN.headY}) scale(${Math.max(0.25, k)}, 1)`}>
        <circle r={FAN.r} fill="#B8C4D0" opacity={0.25} stroke="#4A4640" strokeWidth={3} />
        <g transform={`rotate(${spin})`} opacity={0.5}>
          {[0, 120, 240].map((a) => (
            <ellipse key={a} cx={0} cy={-38} rx={20} ry={36} fill="#9AB4CC" transform={`rotate(${a})`} />
          ))}
        </g>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} y1={0} x2={0} y2={-FAN.r} stroke="#5A5650" strokeWidth={1.4} transform={`rotate(${i * 30})`} />
        ))}
        <circle r={FAN.r * 0.55} fill="none" stroke="#5A5650" strokeWidth={1.4} />
        <circle r={13} fill="#E2DED4" stroke="#4A4640" strokeWidth={3} />
      </g>
    </g>
  );
};

export const FloorZone: React.FC = () => {
  const sid = useSid();
  return (
    <g data-part="floor-zone">
      <ObjectOcclusion id={sid('ao-guitar')} x={2460} y={880} w={110} h={310} spread={18} opacity={0.45} />
      <ObjectOcclusion id={sid('ao-books')} x={2170} y={ROOM.floorY - 30} w={130} h={40} spread={14} opacity={0.6} />
      <Lit id={sid('floor-items')} bbox={{ x: 2160, y: 700, w: 440, h: 520 }} keyGain={0.75}>
        <g data-part="design-books">
          {[
            ['#3E5A7E', 0, 0],
            ['#C8A050', 6, -1],
            ['#8A3E3E', -4, 2],
            ['#E6E0D2', 3, -2],
            ['#4E6A4A', -2, 1],
          ].map(([c, dx, rot], i) => (
            <rect key={i} x={2182 + (dx as number)} y={ROOM.floorY + 6 - (i + 1) * 22} width={108 - i * 4} height={22} fill={c as string} stroke="#2A2420" strokeWidth={2.5} transform={`rotate(${rot as number} ${2236} ${ROOM.floorY - i * 22})`} />
          ))}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={2196 + i * 22} y={ROOM.floorY + 6 - 5 * 22 - 10} width={7} height={12} fill={['#F2E27A', '#F2A8B8', '#9FE0B8'][i]} />
          ))}
        </g>
        <g data-part="guitar" transform={`rotate(-9 2515 ${ROOM.floorY})`}>
          <path d={`M 2515 ${ROOM.floorY} m -52 -20 q 0 -70 30 -86 q -14 -40 10 -58 q 12 -10 24 0 q 24 18 10 58 q 30 16 30 86 q 0 30 -52 30 q -52 0 -52 -30 z`} fill="#B8783E" stroke="#4A2410" strokeWidth={3.5} />
          <circle cx={2515} cy={ROOM.floorY - 104} r={14} fill="#2A1A10" />
          <rect x={2508} y={ROOM.floorY - 330} width={14} height={190} fill="#5A3A1E" stroke="#2A1A0A" strokeWidth={2.5} />
          <rect x={2502} y={ROOM.floorY - 372} width={26} height={44} rx={4} fill="#3A2410" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={2510 + i * 2.5} y1={ROOM.floorY - 330} x2={2510 + i * 2.5} y2={ROOM.floorY - 40} stroke="#D8D4C8" strokeWidth={0.8} opacity={0.7} />
          ))}
        </g>
      </Lit>
      <Lit id={sid('fan')} bbox={{ x: FAN.x - 120, y: FAN.headY - 110, w: 240, h: ROOM.floorY - FAN.headY + 140 }} keyGain={0.7}>
        <Fan />
      </Lit>
    </g>
  );
};
