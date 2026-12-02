/**
 * L3 Studio Shell — converted 1900s Toronto brick warehouse (3rd floor):
 * - Exposed red brick walls with faded painted signage ghost ("... & SONS WAREHOUSE")
 * - Heavy timber beams & posts, exposed galvanized HVAC ducts
 * - Warm pendant lamps over shared desks (gently swaying in the draft)
 * - Glass entrance door (frame-left, match cut in shot 8) and heavy steel fire door (frame-right, to stairwell)
 */
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EdgeOcclusion, LightCone, LightSource, Lit, ObjectOcclusion, useAmbient } from '../../../craft/light';
import { Sway } from '../../../craft/life/motion';
import { rand } from '../../../craft/random';
import { paint } from '../../huyRoom/paint';
import { OFFICE_DOOR, PENDANTS, STUDIO, STUDIO_FIRE_DOOR, VP, WINDOW_BAYS, alongRay } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

export const StudioShell: React.FC<{ L: ArchOfficeLook; doorOpen?: number }> = ({ L, doorOpen = 0 }) => {
  const sid = useSid();
  const amb = useAmbient();
  const brick = paint(L.brick, amb);
  const brickSide = paint(L.brick, amb, 0.78);
  const ceiling = paint('#544438', amb, 0.72);
  const floor = paint(L.floor, amb, 0.92);

  const { minX, maxX, minY, maxY, ceilingY, floorY, leftCornerX, rightCornerX } = STUDIO;
  const rTop = alongRay(rightCornerX, ceilingY, maxX + 200);
  const rBot = alongRay(rightCornerX, floorY, maxX + 200);
  const lTop = alongRay(leftCornerX, ceilingY, minX - 200);
  const lBot = alongRay(leftCornerX, floorY, minX - 200);

  // Subtle brick accent courses (seeded, memoized — keeps SVG node count low)
  const bricks = useMemo(() => {
    const out: Array<{ x: number; y: number; w: number; shade: string }> = [];
    for (let row = 0; row < 28; row++) {
      const y = ceilingY + 30 + row * 40;
      for (let col = 0; col < 34; col++) {
        const x = leftCornerX + 20 + col * 92 + (row % 2) * 44;
        if (rand('ao-brick', row, col) > 0.24) continue;
        // Skip window openings
        if (WINDOW_BAYS.some((b) => x + 76 > b.x && x < b.x + b.w && y + 26 > b.y && y < b.y + b.h)) continue;
        out.push({ x, y, w: 72, shade: rand('ao-brick-c', row, col) < 0.5 ? '#6A3024' : '#B66A52' });
      }
    }
    return out;
  }, [ceilingY, leftCornerX]);

  // Cut out the 3 factory window openings from the back brick wall
  const windowCutouts = WINDOW_BAYS.map((b) => `M ${b.x} ${b.y} V ${b.y + b.h} H ${b.x + b.w} V ${b.y} Z`).join(' ');

  return (
    <g data-part="studio-shell">
      {/* ceiling */}
      <rect x={minX - 200} y={minY - 200} width={maxX - minX + 400} height={ceilingY - minY + 200} fill={ceiling} />

      {/* back brick wall with window cutouts */}
      <path d={`M ${leftCornerX} ${ceilingY} H ${rightCornerX} V ${floorY} H ${leftCornerX} Z ${windowCutouts}`} fill={brick} fillRule="evenodd" />

      {/* side-wall slivers in one-point perspective */}
      <path d={`M ${rightCornerX} ${ceilingY} L ${rTop.x} ${rTop.y} L ${rBot.x} ${rBot.y} L ${rightCornerX} ${floorY} Z`} fill={brickSide} />
      <path d={`M ${leftCornerX} ${ceilingY} L ${lTop.x} ${lTop.y} L ${lBot.x} ${lBot.y} L ${leftCornerX} ${floorY} Z`} fill={brickSide} />

      {/* hardwood floor */}
      <path d={`M ${leftCornerX} ${floorY} H ${rightCornerX} L ${rBot.x} ${rBot.y} L ${maxX + 200} ${maxY + 200} H ${minX - 200} L ${lBot.x} ${lBot.y} Z`} fill={floor} />
      <g stroke="#3E2B1E" strokeWidth={2} opacity={0.35}>
        {[1215, 1255, 1305, 1365, 1440, 1530, 1640].map((y) => (
          <line key={y} x1={minX} x2={maxX} y1={y} y2={y} />
        ))}
      </g>

      {/* brick texture accents */}
      <g opacity={0.28}>
        {bricks.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={24} rx={2} fill={b.shade} />
        ))}
      </g>

      {/* faded old painted warehouse signage ghost on the brick wall */}
      <g data-part="ghost-signage" opacity={0.16} fill="#F2E6D2" fontFamily="Georgia, serif" fontWeight={700} letterSpacing={6}>
        <text x={1150} y={225} fontSize={44} textAnchor="middle">
          ... &amp; SONS WAREHOUSE
        </text>
        <text x={1150} y={262} fontSize={18} textAnchor="middle" letterSpacing={10}>
          EST. 1908 · TORONTO
        </text>
      </g>

      {/* exposed galvanized ceiling duct + timber beams and posts */}
      <Lit id={sid('timber-ducts')} bbox={{ x: leftCornerX, y: ceilingY, w: rightCornerX - leftCornerX, h: floorY - ceilingY }} keyGain={0.6}>
        {/* exposed round HVAC duct */}
        <rect x={leftCornerX} y={ceilingY + 22} width={rightCornerX - leftCornerX} height={46} fill="#9BA4AC" stroke="#3A4046" strokeWidth={3} />
        {[600, 1200, 1800, 2400, 3000].map((x) => (
          <rect key={x} x={x} y={ceilingY + 18} width={12} height={54} fill="#7D868E" stroke="#3A4046" strokeWidth={2} />
        ))}
        {/* heavy timber ceiling beam */}
        <rect x={leftCornerX} y={ceilingY + 76} width={rightCornerX - leftCornerX} height={38} fill="#5C3D28" stroke="#28180E" strokeWidth={3.5} />
        {/* heavy timber vertical posts */}
        {[800, 1755, 2985].map((px) => (
          <g key={px}>
            <rect x={px} y={ceilingY + 114} width={44} height={floorY - ceilingY - 114} fill="#5E3E29" stroke="#28180E" strokeWidth={3.5} />
            <path d={`M ${px} ${ceilingY + 165} L ${px - 36} ${ceilingY + 114} M ${px + 44} ${ceilingY + 165} L ${px + 80} ${ceilingY + 114}`} stroke="#3C2516" strokeWidth={10} />
          </g>
        ))}
      </Lit>

      {/* glass entrance door (frame-left; match cut in shot 8) */}
      <g data-part="office-entrance-door">
        <ObjectOcclusion id={sid('ao-door')} x={OFFICE_DOOR.x - 10} y={OFFICE_DOOR.y} w={OFFICE_DOOR.w + 20} h={OFFICE_DOOR.h} spread={14} opacity={0.4} />
        {/* corridor beyond door */}
        <rect x={OFFICE_DOOR.x + 8} y={OFFICE_DOOR.y + 8} width={OFFICE_DOOR.w - 16} height={OFFICE_DOOR.h - 12} fill="#C6CFD8" opacity={0.35 + 0.25 * doorOpen} />
        {/* door leaf (swings inward slightly with doorOpen) */}
        <g transform={`translate(${OFFICE_DOOR.x}, ${OFFICE_DOOR.y}) scale(${1 - doorOpen * 0.28}, 1)`}>
          <rect x={0} y={0} width={OFFICE_DOOR.w} height={OFFICE_DOOR.h} fill="#98B0C2" fillOpacity={0.22} stroke="#232830" strokeWidth={10} />
          <rect x={14} y={240} width={OFFICE_DOOR.w - 28} height={96} fill="#E6EEF4" opacity={0.32} />
          <text x={OFFICE_DOOR.w / 2} y={294} textAnchor="middle" fontSize={22} fontFamily='"Segoe UI", Arial, sans-serif' fontWeight={700} fill="#2A323C" opacity={0.75} letterSpacing={3}>
            STUDIO 302
          </text>
          {/* steel push handle */}
          <rect x={OFFICE_DOOR.w - 42} y={340} width={14} height={110} rx={5} fill="#C6CCD2" stroke="#2A3036" strokeWidth={2.5} />
        </g>
      </g>

      {/* heavy steel fire door (frame-right, leads to emergency stairwell) */}
      <g data-part="studio-fire-door">
        <Lit id={sid('fire-door')} bbox={STUDIO_FIRE_DOOR} keyGain={0.65}>
          <rect x={STUDIO_FIRE_DOOR.x} y={STUDIO_FIRE_DOOR.y} width={STUDIO_FIRE_DOOR.w} height={STUDIO_FIRE_DOOR.h} rx={4} fill="#5C646A" stroke="#24282C" strokeWidth={5} />
          {/* small wired-glass vision slit */}
          <rect x={STUDIO_FIRE_DOOR.x + 150} y={STUDIO_FIRE_DOOR.y + 70} width={36} height={180} rx={3} fill="#98B2B0" stroke="#24282C" strokeWidth={3} />
          {/* push bar */}
          <rect x={STUDIO_FIRE_DOOR.x + 28} y={STUDIO_FIRE_DOOR.y + 345} width={STUDIO_FIRE_DOOR.w - 56} height={20} rx={4} fill="#C8CDD0" stroke="#2E3236" strokeWidth={2.5} />
          <rect x={STUDIO_FIRE_DOOR.x + 56} y={STUDIO_FIRE_DOOR.y + 275} width={118} height={36} rx={4} fill="#C8342A" stroke="#4A120E" strokeWidth={2} />
          <text x={STUDIO_FIRE_DOOR.x + 115} y={STUDIO_FIRE_DOOR.y + 299} textAnchor="middle" fontSize={15} fontFamily="Arial" fontWeight={700} fill="#FFF4E8">
            FIRE DOOR
          </text>
        </Lit>
        {/* small green EXIT sign above fire door */}
        <rect x={STUDIO_FIRE_DOOR.x + 68} y={STUDIO_FIRE_DOOR.y - 54} width={94} height={34} rx={4} fill="#1E5A38" stroke="#102C1C" strokeWidth={2.5} />
        <text x={STUDIO_FIRE_DOOR.x + 115} y={STUDIO_FIRE_DOOR.y - 31} textAnchor="middle" fontSize={18} fontFamily="Arial Black, Arial" fill="#6BFF9B">
          EXIT
        </text>
      </g>

      {/* warm pendant lamps over shared desks */}
      {PENDANTS.map((p, i) => (
        <Sway
          key={i}
          id={sid(`pendant-${i}`)}
          amplitude={0.8}
          period={PERIOD.pendant + i * 12}
          phase={phaseOf(`pendant-${i}`, PERIOD.pendant)}
          pivot={{ x: p.x, y: ceilingY + 114 }}
          bbox={{ x: p.x - 90, y: ceilingY + 114, w: 180, h: p.y - ceilingY + 40 }}
        >
          <line x1={p.x} y1={ceilingY + 114} x2={p.x} y2={p.y - 26} stroke="#1E1C1A" strokeWidth={3.5} />
          <path d={`M ${p.x - 16} ${p.y - 28} H ${p.x + 16} L ${p.x + 68} ${p.y + 18} H ${p.x - 68} Z`} fill="#2C3036" stroke="#121418" strokeWidth={3} />
          <ellipse cx={p.x} cy={p.y + 18} rx={64} ry={8} fill={L.pendants > 0 ? '#FFE4B4' : '#7A766E'} />
          {L.pendants > 0 && (
            <>
              <LightSource id={sid(`pendant-${i}`)} kind="lamp" x={p.x} y={p.y + 24} color="#FFD296" intensity={0.85 * L.pendants} radius={640} core={16} />
              <LightCone
                id={sid(`cone-${i}`)}
                apex={{ x: p.x, y: p.y + 18 }}
                apexHalf={56}
                base={{ y: floorY - 120, x0: p.x - 240, x1: p.x + 240 }}
                color="#FFE0AA"
                intensity={0.14 * L.pendants}
              />
            </>
          )}
        </Sway>
      ))}

      {/* architectural junction occlusion (true darks) */}
      <EdgeOcclusion id={sid('eo-ceil')} x1={leftCornerX} y1={ceilingY} x2={rightCornerX} y2={ceilingY} width={44} opacity={0.45} />
      <EdgeOcclusion id={sid('eo-floor')} x1={leftCornerX} y1={floorY} x2={rightCornerX} y2={floorY} width={38} opacity={0.5} />
    </g>
  );
};
