/**
 * L2 — Big steel-frame factory windows (3 bays, many small black-framed panes), RainOnGlass in rain
 * variants, condensation in the bottom corners, plus a hero sliding raindrop at GLASS_HERO for glassECU.
 * Drawn in the wall plane so the mullions stay registered with the brick openings while L0/L1 parallax behind.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { RainOnGlass } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { GlassReflections, Lit, WindowLightPatch } from '../../../craft/light';
import { GLASS_HERO, STUDIO, WINDOW_BAYS, WINDOW_SPAN } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

export const FactoryWindows: React.FC<{ L: ArchOfficeLook; heroDrop?: boolean }> = ({ L, heroDrop = false }) => {
  const f = useCurrentFrame();
  const sid = useSid();

  // Hero raindrop for glassECU (shot 12): slow stick-slip slide down the middle pane
  const dropPhase = ((f + phaseOf('hero-drop', PERIOD.glassDrop)) % PERIOD.glassDrop) / PERIOD.glassDrop;
  const dropY = GLASS_HERO.y - 34 + dropPhase * 68;
  const dropX = GLASS_HERO.x + Math.sin(dropPhase * Math.PI * 3) * 3.5;
  useLifeMotion(sid('hero-drop'), PERIOD.glassDrop, { x: GLASS_HERO.x - 40, y: GLASS_HERO.y - 60, w: 80, h: 120 }, heroDrop || L.rain > 0);

  return (
    <g data-part="factory-windows">
      {WINDOW_BAYS.map((bay, bi) => {
        const cols = 4;
        const rows = 5;
        const pw = bay.w / cols;
        const ph = bay.h / rows;
        return (
          <g key={bi} data-part={`window-bay-${bi}`}>
            {/* subtle glass tint */}
            <rect x={bay.x} y={bay.y} width={bay.w} height={bay.h} fill={L.window.color} opacity={0.12} />

            {/* condensation at bottom corners */}
            <defs>
              <radialGradient id={sid(`cond-l-${bi}`)} cx="0" cy="1" r="1">
                <stop offset="0" stopColor="#DCE6F0" stopOpacity={L.rain > 0 ? 0.34 : 0.14} />
                <stop offset="1" stopColor="#DCE6F0" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={sid(`cond-r-${bi}`)} cx="1" cy="1" r="1">
                <stop offset="0" stopColor="#DCE6F0" stopOpacity={L.rain > 0 ? 0.34 : 0.14} />
                <stop offset="1" stopColor="#DCE6F0" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x={bay.x} y={bay.y + bay.h - 140} width={150} height={140} fill={`url(#${sid(`cond-l-${bi}`)})`} />
            <rect x={bay.x + bay.w - 150} y={bay.y + bay.h - 140} width={150} height={140} fill={`url(#${sid(`cond-r-${bi}`)})`} />

            {/* RainOnGlass in rain variants */}
            {L.rain > 0 && (
              <RainOnGlass id={sid(`rain-${bi}`)} rect={bay} count={Math.round(22 * L.rain)} tint="#1C2A38" />
            )}

            <GlassReflections id={sid(`refl-${bi}`)} rect={bay} sheen={{ angle: 26, at: 0.35, width: 85, opacity: L.sun > 0 ? 0.12 : 0.06 }} />

            {/* black steel factory mullions */}
            <g stroke="#1E2228" fill="none">
              {Array.from({ length: cols - 1 }, (_, c) => (
                <line key={`c-${c}`} x1={bay.x + (c + 1) * pw} x2={bay.x + (c + 1) * pw} y1={bay.y} y2={bay.y + bay.h} strokeWidth={4} />
              ))}
              {Array.from({ length: rows - 1 }, (_, r) => (
                <line key={`r-${r}`} x1={bay.x} x2={bay.x + bay.w} y1={bay.y + (r + 1) * ph} y2={bay.y + (r + 1) * ph} strokeWidth={4} />
              ))}
              <rect x={bay.x} y={bay.y} width={bay.w} height={bay.h} strokeWidth={10} />
            </g>

            {/* brick sill */}
            <Lit id={sid(`sill-${bi}`)} bbox={{ x: bay.x - 16, y: bay.y + bay.h - 4, w: bay.w + 32, h: 30 }} keyGain={0.65}>
              <rect x={bay.x - 12} y={bay.y + bay.h} width={bay.w + 24} height={22} rx={3} fill="#7A4C3E" stroke="#361E18" strokeWidth={3} />
            </Lit>
          </g>
        );
      })}

      {/* Hero raindrop for glassECU (shot 12) */}
      {(heroDrop || L.rain > 0) && (
        <g data-part="glass-hero-drop">
          <line x1={GLASS_HERO.x} y1={GLASS_HERO.y - 68} x2={dropX} y2={dropY - 8} stroke="#1B2A3A" strokeWidth={2.2} opacity={0.22} strokeLinecap="round" />
          <ellipse cx={dropX} cy={dropY} rx={9} ry={12} fill="#25384B" opacity={0.32} stroke="#14202C" strokeWidth={1.2} />
          <ellipse cx={dropX - 3} cy={dropY - 4} rx={2.8} ry={3.8} fill="#FFFFFF" opacity={0.85} />
          <circle cx={dropX + 2.5} cy={dropY + 4.5} r={1.8} fill="#D4E8FF" opacity={0.5} />
        </g>
      )}

      {/* Pale winter sun patch on the studio floor in lunchBright */}
      {L.sun > 0 && (
        <WindowLightPatch
          id={sid('sun-patch')}
          window={WINDOW_SPAN}
          cols={6}
          rows={2}
          bar={14}
          color="#FFF1D4"
          intensity={0.26 * L.sun}
          transform={`translate(${-WINDOW_SPAN.x * 0.15}, ${STUDIO.floorY - WINDOW_SPAN.y - WINDOW_SPAN.h + 40}) skewX(-18) scale(1, 0.28)`}
          soften={4}
        />
      )}
    </g>
  );
};
