/**
 * L4 (shell) — the room's surfaces: ceiling (visible in the wide view) with an unlit fluorescent tube
 * fixture, old lime-plaster back wall (faded cream by day, navy at night) with hairline cracks, damp
 * patches and a cleaner patch where a poster was removed, the frame-right side wall receding from the
 * corner, and the floor: old patterned cement tiles near the door, plain tiles elsewhere.
 * Value structure: ambient occlusion along the ceiling line, the wall/floor junction and the corner,
 * reaching near-black (#0B0F1C) in the deepest corners. TrafficSweep crosses the ceiling + upper wall.
 */
import React, { useMemo } from 'react';
import { useAmbient, EdgeOcclusion, ObjectOcclusion, TrafficSweep } from '../../../craft/light';
import { FillTexture } from '../../../craft/surface';
import { BoilPath } from '../../../craft/life/motion';
import { POSTER_PATCH, ROOM, TUBE, WINDOW } from '../geometry';
import { useSid } from '../ids';
import { paint } from '../paint';
import type { HuyRoomVariantSpec } from '../variants';

const { minX, maxX, minY, maxY, ceilingY, floorY, cornerX } = ROOM;
const VP = { x: 1800, y: 420 };
const ROWS = [1180, 1206, 1238, 1278, 1328, 1392, 1474, 1580, 1700];
const PATTERN_TO_X = 1000;

/** x at depth y of a floor line that meets the wall at x0 (one-point perspective toward VP). */
const floorX = (x0: number, y: number) => VP.x + (x0 - VP.x) * ((y - VP.y) / (floorY - VP.y));

export const RoomShell: React.FC<{ v: HuyRoomVariantSpec }> = ({ v }) => {
  const sid = useSid();
  const amb = useAmbient();
  const wall = paint(v.wall, amb);
  const wallSide = paint(v.wall, amb, 0.78);
  const ceiling = paint(v.wall, amb, 0.7);
  const floor = paint(v.floor, amb, 0.9);
  const grout = paint('#7A6E5E', amb, 0.8);
  const tileA = paint('#A85A3E', amb, 0.95);
  const tileB = paint('#3E6A66', amb, 0.95);
  const cols = useMemo(() => Array.from({ length: 50 }, (_, i) => -400 + i * 92), []);
  const night = v.dawn === 0;
  return (
    <g data-part="room-shell">
      {/* ceiling */}
      <rect x={minX} y={minY} width={cornerX - minX} height={ceilingY - minY} fill={ceiling} />
      <path d={`M ${cornerX} ${ceilingY} L ${maxX} ${minY - 40} L ${minX} ${minY - 40} L ${minX} ${ceilingY} Z`} fill={ceiling} />
      {/* back wall with the window opening */}
      <path d={`M ${minX} ${ceilingY} H ${cornerX} V ${floorY} H ${minX} Z M ${WINDOW.x} ${WINDOW.y} V ${WINDOW.y + WINDOW.h} H ${WINDOW.x + WINDOW.w} V ${WINDOW.y} Z`} fill={wall} fillRule="evenodd" />
      <FillTexture id={sid('wall-tex')} rect={{ x: minX, y: ceilingY, w: cornerX - minX, h: floorY - ceilingY }} top="#FFFFFF" bottom="#000000" speckle="#2A2418" speckleOpacity={0.05} />
      {/* poster removed: cleaner, slightly brighter patch + tape marks */}
      <rect x={POSTER_PATCH.x} y={POSTER_PATCH.y} width={POSTER_PATCH.w} height={POSTER_PATCH.h} fill={paint('#E8DFC8', amb)} opacity={0.55} />
      {[
        [POSTER_PATCH.x + 4, POSTER_PATCH.y + 4],
        [POSTER_PATCH.x + POSTER_PATCH.w - 22, POSTER_PATCH.y + 6],
        [POSTER_PATCH.x + 6, POSTER_PATCH.y + POSTER_PATCH.h - 14],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={18} height={8} fill={paint('#C8B890', amb)} opacity={0.7} transform={`rotate(${i * 17 - 10} ${x} ${y})`} />
      ))}
      {/* hairline cracks + damp near the floor */}
      <g fill="none" stroke={paint('#6A5E4A', amb)} strokeWidth={1.6} strokeLinecap="round">
        <BoilPath id={sid('crack-a')} d="M 1180 120 L 1196 190 L 1188 236 L 1204 300" amp={0.6} />
        <BoilPath id={sid('crack-b')} d="M 2520 160 L 2540 220 L 2531 280 L 2556 330 L 2550 372" amp={0.6} />
        <BoilPath id={sid('crack-c')} d="M 920 980 L 948 1030 L 940 1070" amp={0.6} />
      </g>
      <ellipse cx={560} cy={1150} rx={260} ry={70} fill={paint('#8A7A58', amb)} opacity={0.25} />
      <ellipse cx={2900} cy={1160} rx={300} ry={50} fill={paint('#8A7A58', amb)} opacity={0.2} />
      {/* frame-right side wall receding from the corner */}
      <path d={`M ${cornerX} ${ceilingY} L ${maxX} ${minY - 40} L ${maxX} ${maxY} L ${cornerX} ${floorY} Z`} fill={wallSide} />
      {/* skirting board */}
      <rect x={minX} y={floorY - 22} width={cornerX - minX} height={22} fill={paint('#8A6E52', amb)} />
      <path d={`M ${cornerX} ${floorY - 22} L ${maxX} ${floorY - 22 + (maxX - cornerX) * 0.9} L ${maxX} ${floorY + (maxX - cornerX) * 0.95} L ${cornerX} ${floorY} Z`} fill={paint('#7A5E44', amb)} />
      {/* floor */}
      <path d={`M ${minX} ${floorY} H ${cornerX} L ${maxX} ${maxY} H ${minX} Z`} fill={floor} />
      <g data-part="cement-tiles">
        {ROWS.slice(0, -1).map((y, r) =>
          cols
            .filter((x) => floorX(x, y) < PATTERN_TO_X && floorX(x + 92, y) > minX)
            .map((x, c) => {
              const y2 = ROWS[r + 1];
              const ax = floorX(x, y);
              const bx = floorX(x + 92, y);
              const cx2 = floorX(x + 92, y2);
              const dx = floorX(x, y2);
              const mx = (ax + bx + cx2 + dx) / 4;
              const my = (y + y2) / 2;
              const ry = (y2 - y) / 2;
              const rx = (bx - ax) / 2;
              return (
                <g key={`${r}-${c}`}>
                  <path d={`M ${ax} ${y} L ${bx} ${y} L ${cx2} ${y2} L ${dx} ${y2} Z`} fill={(r + c) % 2 ? tileA : tileB} opacity={0.55} />
                  <ellipse cx={mx} cy={my} rx={rx * 0.62} ry={ry * 0.62} fill="none" stroke={floor} strokeWidth={2.2} opacity={0.8} />
                  <path d={`M ${mx} ${my - ry * 0.85} L ${mx + rx * 0.4} ${my} L ${mx} ${my + ry * 0.85} L ${mx - rx * 0.4} ${my} Z`} fill={floor} opacity={0.65} />
                </g>
              );
            })
        )}
      </g>
      <g stroke={grout} strokeWidth={2} opacity={0.6}>
        {ROWS.map((y) => (
          <line key={y} x1={minX} x2={cornerX + (y - floorY) * 0.65} y1={y} y2={y} />
        ))}
        {cols.map((x) => (
          <line key={x} x1={x} y1={floorY} x2={floorX(x, maxY)} y2={maxY} />
        ))}
      </g>
      {/* unlit fluorescent tube fixture on the ceiling */}
      <g data-part="tube-fixture">
        <rect x={TUBE.x} y={TUBE.y - 14} width={TUBE.x2 - TUBE.x} height={16} rx={4} fill={paint('#C8C4BA', amb, 0.8)} stroke={paint('#4A4640', amb)} strokeWidth={3} />
        <rect x={TUBE.x + 12} y={TUBE.y + 2} width={TUBE.x2 - TUBE.x - 24} height={9} rx={4.5} fill={paint('#E8ECE8', amb, 0.75)} stroke={paint('#5A5A54', amb)} strokeWidth={2} />
        <path d={`M ${(TUBE.x + TUBE.x2) / 2} ${TUBE.y - 14} V ${minY}`} stroke={paint('#3A3630', amb)} strokeWidth={2} />
      </g>
      {/* headlights sweeping the ceiling and the upper wall (never on the glass) */}
      {night && <TrafficSweep id={sid('sweep')} rect={{ x: minX, y: minY, w: cornerX - minX, h: 760 }} exclude={[WINDOW]} firstAt={1.2} opacity={0.17} band={0.05} />}
      {/* ambient occlusion: ceiling line, wall/floor junction, corner — true darks */}
      <EdgeOcclusion id={sid('ao-ceiling')} x1={minX} y1={ceilingY} x2={cornerX} y2={ceilingY} width={90} toward={-1} opacity={0.5} />
      <EdgeOcclusion id={sid('ao-ceiling-up')} x1={minX} y1={ceilingY} x2={cornerX} y2={ceilingY} width={60} toward={1} opacity={0.45} />
      <EdgeOcclusion id={sid('ao-floor-wall')} x1={minX} y1={floorY} x2={cornerX} y2={floorY} width={120} toward={1} opacity={0.62} />
      <EdgeOcclusion id={sid('ao-floor')} x1={minX} y1={floorY} x2={cornerX} y2={floorY} width={70} toward={-1} opacity={0.5} />
      <EdgeOcclusion id={sid('ao-corner-back')} x1={cornerX} y1={ceilingY} x2={cornerX} y2={floorY} width={110} toward={1} opacity={0.6} />
      <EdgeOcclusion id={sid('ao-corner-side')} x1={cornerX} y1={floorY} x2={cornerX} y2={ceilingY} width={90} toward={1} opacity={0.55} />
      <ObjectOcclusion id={sid('ao-corner-foot')} x={cornerX - 60} y={floorY - 80} w={120} h={110} spread={40} opacity={0.75} />
      <ObjectOcclusion id={sid('ao-corner-head')} x={cornerX - 50} y={ceilingY - 40} w={100} h={90} spread={30} opacity={0.6} />
    </g>
  );
};
