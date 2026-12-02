/**
 * HuyRoom lights (drawn after the room, before characters):
 * - deskLamp: warm #FFC877, the night key; breathes on chorus downbeats in 'nightWarm'; cone + dust;
 * - monitor: cool #9FB8FF soft rectangle glow on the wall and a pool on the desk (and Huy's face when he sits —
 *   it is a registered 'monitor' light, so CharacterShade picks it up);
 * - window: city/moon spill — the window shape thrown onto the bed and floor with the grille's shadow, the
 *   curtain's edge shadow swaying with it, and dust drifting in it;
 * - neighbourTV: low blue flicker on the ceiling near the window;
 * - fairy lights are drawn with the rod (L3) and declared in huyRoomLights.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DustMotes } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { flicker, swayAngle } from '../../../craft/life/motion';
import { LightCone, LightSource, WindowLightPatch } from '../../../craft/light';
import { beatInBar, pulse } from '../../../timeline/beat';
import { DESK, LAMP, MONITOR, WINDOW } from '../geometry';
import { useSid } from '../ids';
import { PERIOD } from '../motion';
import { monitorLevel } from '../props/DeskZone';
import type { HuyRoomVariantSpec } from '../variants';
import { GrillePattern } from './Window';

/** Window → bed/floor: top of the window lands nearest the viewer, skewed frame-right (light from upper frame-left). */
const PATCH_TRANSFORM = 'matrix(1 0 -0.346 -0.558 344 1467)';

export const HuyRoomLights: React.FC<{ v: HuyRoomVariantSpec; globalFrame: number }> = ({ v, globalFrame }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const breath = v.lampBreath && beatInBar(globalFrame) === 0 ? 1 + 0.08 * pulse(globalFrame, 0.6) : 1;
  const mon = monitorLevel(v, f);
  const tv = v.neighborTV > 0 ? v.neighborTV * flicker('screen', f, sid('tv')) * (0.75 + 0.25 * Math.sin(f * 0.43) * Math.sin(f * 0.17)) : 0;
  const curtain = swayAngle(f, { amplitude: 1.1, period: PERIOD.curtain });
  useLifeMotion(sid('curtain-shadow'), PERIOD.curtain, { x: 1250, y: 980, w: 500, h: 360 });
  return (
    <g data-part="huy-room-lights">
      {/* window spill on the bed and floor, grille + curtain-edge shadows */}
      <WindowLightPatch
        id={sid('win-patch')}
        window={WINDOW}
        cols={1}
        rows={1}
        bar={14}
        color={v.window.color}
        intensity={0.24 * (v.window.intensity / 0.4)}
        brightEdge="bottom"
        transform={PATCH_TRANSFORM}
        soften={5}
        occluder={
          <>
            <GrillePattern stroke="#000000" width={7} />
            <rect x={WINDOW.x - 40} y={WINDOW.y} width={60 + curtain * 14} height={WINDOW.h} fill="#000000" />
            <rect x={WINDOW.x + WINDOW.w - 20 + curtain * 10} y={WINDOW.y} width={80} height={WINDOW.h} fill="#000000" />
          </>
        }
      />
      <DustMotes id={sid('win-dust')} rect={{ x: 1180, y: 840, w: 640, h: 360 }} count={30} color="#C8D8F0" />
      {/* neighbour TV flicker on the ceiling */}
      {tv > 0 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id={sid('tv-ceiling')}>
              <stop offset={0} stopColor="#7FA8FF" stopOpacity={0.32 * tv} />
              <stop offset={1} stopColor="#7FA8FF" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={1720} cy={30} rx={380} ry={70} fill={`url(#${sid('tv-ceiling')})`} />
        </g>
      )}
      {/* monitor: soft rectangle glow on the wall + pool on the desk */}
      {mon > 0 && (
        <>
          <g style={{ mixBlendMode: 'screen' }}>
            <defs>
              <radialGradient id={sid('mon-glow')}>
                <stop offset={0} stopColor="#9FB8FF" stopOpacity={0.4 * mon} />
                <stop offset={0.6} stopColor="#9FB8FF" stopOpacity={0.12 * mon} />
                <stop offset={1} stopColor="#9FB8FF" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={MONITOR.x - 140} y={MONITOR.y - 120} width={MONITOR.w + 280} height={MONITOR.h + 240} rx={120} fill={`url(#${sid('mon-glow')})`} />
          </g>
          <LightSource id={sid('monitor')} kind="monitor" x={MONITOR.x + MONITOR.w / 2} y={MONITOR.y + MONITOR.h / 2} color="#9FB8FF" intensity={mon} radius={300} flicker="screen" pool={{ y: DESK.topY + 4, rx: 200, ry: 14, opacity: 0.4 }} />
        </>
      )}
      {/* desk lamp: the warm key */}
      {v.lamp > 0 && (
        <>
          <LightSource id={sid('lamp')} kind="lamp" x={LAMP.headX - 6} y={LAMP.headY + 20} color="#FFC877" intensity={v.lamp} radius={420} boost={breath} core={10} pool={{ y: DESK.topY + 2, rx: 300, ry: 22, opacity: 0.7 }} />
          <LightCone id={sid('lamp-cone')} apex={{ x: LAMP.headX - 6, y: LAMP.headY + 12 }} apexHalf={22} base={{ y: DESK.topY, x0: LAMP.headX - 170, x1: LAMP.headX + 130 }} color="#FFD49A" intensity={0.2 * v.lamp}>
            <DustMotes id={sid('lamp-dust')} rect={{ x: LAMP.headX - 170, y: LAMP.headY, w: 300, h: DESK.topY - LAMP.headY }} count={36} hot={{ x: LAMP.headX, y: LAMP.headY + 70, r: 90 }} />
          </LightCone>
        </>
      )}
    </g>
  );
};
