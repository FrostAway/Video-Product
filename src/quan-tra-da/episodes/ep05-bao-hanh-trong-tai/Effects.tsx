import React from 'react';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';

type Point = { x: number; y: number };
export interface GlassGeometry {
  start: Point;
  edgeX: number;
  groundY: number;
  scale: number;
  /**
   * Optional depth path. When set, the glass slides from `start` toward the camera to this point on the
   * table's front edge (instead of sideways to `edgeX`), tips over that edge toward the viewer and falls.
   * `edgeX` is ignored in this mode. Without it, the original lateral motion is unchanged.
   */
  frontEdge?: Point;
}

export const GLASS_CONTACT_SEC = 0.45;
const slideSec = 0.33;
const tipSec = 0.19;
const gravity = 1050;
const releaseVelocityY = 40;
const clamp = (n: number, max = 1) => Math.max(0, Math.min(max, n));

export function sampleGlass(time: number, geometry: GlassGeometry) {
  if (geometry.frontEdge) return sampleGlassForward(time, geometry, geometry.frontEdge);
  const { start, edgeX, groundY, scale } = geometry;
  const travel = time - GLASS_CONTACT_SEC;
  const pivot = 11 * scale;
  const tipX = edgeX - pivot;
  const D = tipX - start.x;
  if (travel < 0) return { phase: 'intact', ...start, angle: 0, age: 0 } as const;
  if (travel < slideSec) return {
    phase: 'sliding', x: start.x + D * Math.pow(travel / slideSec, 0.9), y: start.y, angle: 0, age: 0,
  } as const;
  const launchX = tipX + pivot * (1 - Math.cos(Math.PI / 3));
  const launchY = start.y - pivot * Math.sin(Math.PI / 3);
  if (travel < slideSec + tipSec) {
    const angle = 60 * Math.pow((travel - slideSec) / tipSec, 1.4);
    const rad = angle * Math.PI / 180;
    return { phase: 'tipping', x: tipX + pivot * (1 - Math.cos(rad)),
      y: start.y - pivot * Math.sin(rad), angle, age: 0 } as const;
  }
  const air = travel - slideSec - tipSec;
  const bottom = (t: number) => launchY + releaseVelocityY * t + 0.5 * gravity * t ** 2;
  const angleAt = (t: number) => 60 + 138 * t;
  const lowest = (t: number) => {
    const rad = angleAt(t) * Math.PI / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.cos(rad);
    return bottom(t) + 0.9 * scale * (3 + Math.max(12 * sin, 16 * sin - 42 * cos));
  };
  let before = 0;
  let after = Math.sqrt(2 * Math.max(0, groundY - launchY) / gravity);
  for (let i = 0; i < 14; i++) {
    const mid = (before + after) / 2;
    if (lowest(mid) >= groundY) after = mid;
    else before = mid;
  }
  const impact = after;
  const vx = Math.min(140, D / slideSec);
  if (air < impact) return { phase: 'falling', x: launchX + vx * air,
    y: bottom(air), angle: angleAt(air), age: 0 } as const;
  const age = air - impact;
  return { phase: age < 0.07 ? 'impact' : 'broken', x: launchX + vx * impact, y: groundY, angle: 0, age } as const;
}

/**
 * Depth variant of `sampleGlass`. The table has been bumped from behind (its back edge lifts for an instant),
 * so the glass slides toward the viewer, gathering speed, to the front edge. There it tips toward the camera,
 * drawn as a fore-shortening squash plus a small screen-space roll in the direction of its drift, and then
 * falls under the same gravity as the lateral version. It only breaks when its lowest point reaches `groundY`.
 */
const forwardSlideSec = 0.34;
const forwardTipSec = 0.2;
const forwardRoll = 34;
function sampleGlassForward(time: number, { start, groundY, scale }: GlassGeometry, edge: Point) {
  const travel = time - GLASS_CONTACT_SEC;
  const drift = Math.sign(edge.x - start.x) || 1;
  if (travel < 0) return { phase: 'intact', ...start, angle: 0, squash: 1, age: 0 } as const;
  if (travel < forwardSlideSec) {
    const p = Math.pow(travel / forwardSlideSec, 1.35);
    return { phase: 'sliding', x: start.x + (edge.x - start.x) * p, y: start.y + (edge.y - start.y) * p,
      angle: 0, squash: 1, age: 0 } as const;
  }
  if (travel < forwardSlideSec + forwardTipSec) {
    const f = Math.pow((travel - forwardSlideSec) / forwardTipSec, 1.4);
    const pitch = 60 * f * Math.PI / 180;
    // Rotating about the front edge brings the rim toward the camera: the glass shortens and its base drops a little.
    return { phase: 'tipping', x: edge.x + drift * 3 * f, y: edge.y + 6 * scale * Math.sin(pitch),
      angle: drift * forwardRoll * f, squash: Math.cos(pitch * 0.8), age: 0 } as const;
  }
  const air = travel - forwardSlideSec - forwardTipSec;
  const launchY = edge.y + 6 * scale * Math.sin(Math.PI / 3);
  const bottom = (t: number) => launchY + releaseVelocityY * t + 0.5 * gravity * t ** 2;
  const angleAt = (t: number) => drift * (forwardRoll + 190 * t);
  const squashAt = (t: number) => 0.55 + 0.45 * Math.abs(Math.cos((48 + 260 * t) * Math.PI / 180));
  const lowest = (t: number) => {
    const rad = angleAt(t) * Math.PI / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.cos(rad);
    return bottom(t) + 0.9 * scale * squashAt(t) * (3 + Math.max(12 * sin, 16 * sin - 42 * cos));
  };
  const impact = glassAirTime(lowest, groundY, launchY);
  const vx = drift * 18;
  if (air < impact) return { phase: 'falling', x: edge.x + drift * 3 + vx * air, y: bottom(air),
    angle: angleAt(air), squash: squashAt(air), age: 0 } as const;
  const age = air - impact;
  return { phase: age < 0.07 ? 'impact' : 'broken', x: edge.x + drift * 3 + vx * impact, y: groundY,
    angle: 0, squash: 1, age } as const;
}

/** Bisection for the first time the glass's lowest point reaches the ground. */
function glassAirTime(lowest: (t: number) => number, groundY: number, launchY: number) {
  let before = 0;
  let after = Math.sqrt(2 * Math.max(0, groundY - launchY) / gravity) + 0.1;
  for (let i = 0; i < 16; i++) {
    const mid = (before + after) / 2;
    if (lowest(mid) >= groundY) after = mid;
    else before = mid;
  }
  return after;
}

/** Seconds from the start of `sampleGlass` time to ground impact (the first `impact` sample). */
export function glassImpactSec(geometry: GlassGeometry, step = 1 / 240) {
  for (let t = GLASS_CONTACT_SEC; t < GLASS_CONTACT_SEC + 4; t += step) {
    const phase = sampleGlass(t, geometry).phase;
    if (phase === 'impact' || phase === 'broken') return t;
  }
  throw new Error('Glass never reaches the ground.');
}

const shards = [
  [-1.0, 1.1, 7], [-0.72, 1.45, 10], [-0.52, 0.95, 6], [-0.25, 1.7, 12],
  [0.22, 1.38, 8], [0.49, 1.6, 12], [0.68, 1.02, 7], [1.03, 1.27, 9],
  [-0.43, 0.66, 4], [0.32, 0.77, 3],
] as const;

export const GlassBreak: React.FC<{ time: number; geometry: GlassGeometry; fill?: number }> = ({ time, geometry, fill }) => {
  const glass = sampleGlass(time, geometry);
  if (glass.phase !== 'broken' && glass.phase !== 'impact') return (
    <g data-asset="falling_tea_glass" data-phase={glass.phase}
      transform={`translate(${glass.x} ${glass.y}) rotate(${glass.angle}) scale(1 ${'squash' in glass ? glass.squash : 1})`}>
      <TeaGlass scale={geometry.scale} fill={fill} />
    </g>
  );
  const t = glass.age;
  const drift = 1 - Math.exp(-6 * t);
  return (
    <g data-asset="broken_tea_glass" data-phase={glass.phase} transform={`translate(${glass.x} ${glass.y}) scale(${geometry.scale})`}>
      <ellipse cy={-1} rx={5 + 37 * drift} ry={2 + 5 * drift} fill="#C98A2B" opacity={0.78} />
      {shards.map(([dx, lift, size], i) => {
        const y = -size - Math.max(0, 122 * lift * t - 560 * t * t);
        const x = dx * (4 + 68 * drift);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${dx * 80 * drift})`}>
          <path d={`M ${-size} 0 L ${size * 0.65} ${-size * 0.9} L ${size * 0.33} ${size * 0.7} Z`}
            fill="#DAEAF0" stroke="#52676D" strokeWidth={1.4} strokeLinejoin="round" />
        </g>;
      })}
      {shards.slice(0, 6).map(([dx, lift], i) => t < 0.32 && (
        <ellipse key={i} cx={(dx + 0.22) * t * 154} cy={-Math.max(0, 105 * lift * t - 490 * t * t) - 2}
          rx={2.6} ry={1.4} fill="#C98A2B" opacity={1 - t / 0.32} />
      ))}
    </g>
  );
};

const drops = Array.from({ length: 12 }, (_, i) => ({
  delay: i * 0.016, speed: 215 + (i * 47) % 120, up: 22 + (i * 37) % 92, radius: 2.4 + (i % 4) * 0.92,
}));

/**
 * Short tea spray from the mouth.
 * - `direction: -1 | 1`: sideways spray for turned and profile views (the approved default).
 * - `direction: 'forward'`: for a front view. The spray leaves toward the camera in a narrow cone and falls,
 *   so drops spread little sideways, drop under gravity and grow slightly as they approach the viewer.
 * `scale` follows the character's rig scale (default 1 = the reviewed size).
 */
export type TeaSpitDirection = -1 | 1 | 'forward';
export const TeaSpitFx: React.FC<{ origin: Point; direction: TeaSpitDirection; elapsed: number; scale?: number }> =
  ({ origin, direction, elapsed, scale = 1 }) => (
    <g data-asset="tea_spit_fx" data-direction={direction} pointerEvents="none">
      {drops.map(({ delay, speed, up, radius }, i) => {
        const t = elapsed - delay;
        if (t < 0 || t >= 0.51) return null;
        const fade = 1 - clamp((t - 0.39) / 0.12);
        if (direction === 'forward') {
          const lateral = ((i % 6) / 5 - 0.5) * 70 + (i < 6 ? -6 : 6);
          const fall = 0.35 * up * t + 520 * t * t;
          const grow = 1 + 1.3 * clamp(t / 0.45);
          return <ellipse key={i} cx={origin.x + lateral * t * scale} cy={origin.y + 4 * scale + fall * scale}
            rx={radius * grow * scale} ry={radius * grow * 0.86 * scale}
            fill="#C98A2B" stroke="#87551F" strokeWidth={0.7 * scale} opacity={fade} />;
        }
        return <ellipse key={i} cx={origin.x + direction * speed * t * scale}
          cy={origin.y + (-up * t + 290 * t * t) * scale} rx={radius * (1.1 + 0.7 * clamp(t / 0.2)) * scale}
          ry={radius * scale} fill="#C98A2B" stroke="#87551F" strokeWidth={0.7 * scale} opacity={fade} />;
      })}
    </g>
  );
