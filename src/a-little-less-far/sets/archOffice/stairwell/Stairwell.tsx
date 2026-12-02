/**
 * ArchOffice Stairwell sub-set (1920 × 1200) — cold, echoing, empty emergency stairwell behind the fire door:
 * - Concrete stairs: riser 0.10 H (108 px), tread 0.16 H (173 px), 6 steps + upper & lower landings
 * - Chipped safety-yellow painted steel handrail
 * - Glowing green EXIT sign (running-man pictogram + "EXIT")
 * - Big stenciled floor number "3" on the concrete wall
 * - Fire extinguisher
 * - Small wired-glass window with grey winter sky and slow <Snow> outside
 * - Ceiling water stain with a rare drip (113 f)
 * - Recycling bin on the lower landing holding Mai's slightly crushed REJECTED house model + red "X" note (181 f)
 * - Cold fluorescent tube (#BFD8D2) with a rare stutter (flicker 'fluorescent')
 * - Heavy fire door with push bar opening to the studio (warm light spill when `doorOpen > 0`)
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DustMotes, Snow } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway, flicker } from '../../../craft/life/motion';
import { EdgeOcclusion, LightSource, Lit, ObjectOcclusion, useAmbient } from '../../../craft/light';
import { paint } from '../../huyRoom/paint';
import {
  STAIR_BIN,
  STAIR_COUNT,
  STAIR_EXIT_SIGN,
  STAIR_EXTINGUISHER,
  STAIR_FIRE_DOOR,
  STAIR_FLOOR_NUM,
  STAIR_FLUORESCENT,
  STAIR_RISER,
  STAIR_STAIN,
  STAIR_TREAD,
  STAIR_WINDOW,
  STAIRWELL,
  stairStep,
} from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

export const Stairwell: React.FC<{ L: ArchOfficeLook; doorOpen?: number; characters?: React.ReactNode }> = ({
  L,
  doorOpen = 0,
  characters,
}) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const amb = useAmbient();
  const wall = paint('#8A9496', amb);
  const ceiling = paint('#6E787A', amb, 0.85);
  const concrete = paint('#7A8486', amb, 0.92);
  const riserCol = paint('#5E686A', amb, 0.9);

  // Fluorescent tube stutter (aperiodic)
  const fl = flicker('fluorescent', f, sid('fl'));
  useLifeMotion(sid('fl-stutter'), 0, { x: STAIR_FLUORESCENT.x - 200, y: STAIR_FLUORESCENT.y - 20, w: 400, h: 80 });

  // Rare ceiling water-stain drip falling toward the lower landing near the bin (113 f)
  const dt = (f + phaseOf('stair-drip', PERIOD.stairDrip)) % PERIOD.stairDrip;
  const dripFall = dt < 65 ? 0 : Math.min(STAIRWELL.lowerLandingY - STAIR_STAIN.y - 16, (dt - 65) ** 2 * 0.42);
  const dripVisible = dt >= 65 && dripFall < STAIRWELL.lowerLandingY - STAIR_STAIN.y - 20;
  useLifeMotion(sid('stair-drip'), PERIOD.stairDrip, { x: STAIR_STAIN.x - 30, y: STAIR_STAIN.y, w: 60, h: STAIRWELL.lowerLandingY - STAIR_STAIN.y });

  // Build stair silhouette polygon (upper landing → 6 steps → lower landing → bottom)
  const stepPoints: string[] = [
    `M ${STAIRWELL.minX} ${STAIRWELL.upperLandingY}`,
    `H ${STAIRWELL.upperLandingX}`,
  ];
  for (let i = 0; i < STAIR_COUNT; i++) {
    const s = stairStep(i);
    stepPoints.push(`V ${s.y + STAIR_RISER}`, `H ${s.x + STAIR_TREAD}`);
  }
  stepPoints.push(`H ${STAIRWELL.maxX}`, `V ${STAIRWELL.maxY}`, `H ${STAIRWELL.minX}`, 'Z');
  const stairsPath = stepPoints.join(' ');

  // Handrail slope along the stairs
  const railStart = { x: STAIRWELL.upperLandingX - 40, y: STAIRWELL.upperLandingY - 125 };
  const railEnd = { x: STAIRWELL.lowerLandingX + 40, y: STAIRWELL.lowerLandingY - 125 };

  return (
    <g data-part="arch-office-stairwell">
      {/* concrete ceiling & back wall */}
      <rect x={STAIRWELL.minX} y={STAIRWELL.minY} width={STAIRWELL.maxX - STAIRWELL.minX} height={STAIRWELL.ceilingY - STAIRWELL.minY} fill={ceiling} />
      <rect x={STAIRWELL.minX} y={STAIRWELL.ceilingY} width={STAIRWELL.maxX - STAIRWELL.minX} height={STAIRWELL.maxY - STAIRWELL.ceilingY} fill={wall} />

      {/* subtle concrete panel seams */}
      <g stroke="#4E585A" strokeWidth={2} opacity={0.3}>
        {[420, 860, 1300, 1740].map((x) => (
          <line key={x} x1={x} x2={x} y1={STAIRWELL.ceilingY} y2={STAIRWELL.maxY} />
        ))}
      </g>

      {/* ceiling water stain */}
      <ellipse cx={STAIR_STAIN.x} cy={STAIR_STAIN.y + 8} rx={72} ry={18} fill="#444E4A" opacity={0.45} />
      <path d={`M ${STAIR_STAIN.x - 16} ${STAIR_STAIN.y + 18} q 16 14 32 0`} stroke="#38423E" strokeWidth={3} fill="none" opacity={0.4} />

      {/* big stenciled floor number "3" */}
      <g data-part="floor-stencil" opacity={0.42}>
        <text x={STAIR_FLOOR_NUM.x} y={STAIR_FLOOR_NUM.y} fontSize={180} fontFamily="Arial Black, Arial" fill="#323C3E">
          3
        </text>
        <text x={STAIR_FLOOR_NUM.x + 12} y={STAIR_FLOOR_NUM.y + 34} fontSize={22} fontFamily="Arial" fontWeight={700} fill="#323C3E" letterSpacing={5}>
          FLOOR
        </text>
      </g>

      {/* small wired-glass window with grey winter light and slow Snow outside */}
      <g data-part="stair-window">
        <defs>
          <clipPath id={sid('swin-clip')}>
            <rect x={STAIR_WINDOW.x} y={STAIR_WINDOW.y} width={STAIR_WINDOW.w} height={STAIR_WINDOW.h} />
          </clipPath>
        </defs>
        <rect x={STAIR_WINDOW.x} y={STAIR_WINDOW.y} width={STAIR_WINDOW.w} height={STAIR_WINDOW.h} fill={L.sky.bottom} />
        <g clipPath={`url(#${sid('swin-clip')})`}>
          <Snow id={sid('stair-snow')} rect={STAIR_WINDOW} counts={[12, 10, 6]} setId="ao-stairs" color="#EEF4FA" />
        </g>
        {/* wire mesh grid */}
        <g stroke="#44525A" strokeWidth={1.2} opacity={0.45}>
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v-${i}`} x1={STAIR_WINDOW.x + (i + 1) * (STAIR_WINDOW.w / 8)} x2={STAIR_WINDOW.x + (i + 1) * (STAIR_WINDOW.w / 8)} y1={STAIR_WINDOW.y} y2={STAIR_WINDOW.y + STAIR_WINDOW.h} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h-${i}`} x1={STAIR_WINDOW.x} x2={STAIR_WINDOW.x + STAIR_WINDOW.w} y1={STAIR_WINDOW.y + (i + 1) * (STAIR_WINDOW.h / 9)} y2={STAIR_WINDOW.y + (i + 1) * (STAIR_WINDOW.h / 9)} />
          ))}
        </g>
        <rect x={STAIR_WINDOW.x} y={STAIR_WINDOW.y} width={STAIR_WINDOW.w} height={STAIR_WINDOW.h} fill="none" stroke="#2D3538" strokeWidth={10} />
      </g>

      {/* fire door on upper landing (opens to studio; warm light spills in when doorOpen > 0) */}
      <g data-part="stair-fire-door">
        <rect x={STAIR_FIRE_DOOR.x} y={STAIR_FIRE_DOOR.y} width={STAIR_FIRE_DOOR.w} height={STAIR_FIRE_DOOR.h} fill={doorOpen > 0 ? '#FFD294' : '#3C4648'} stroke="#1E2426" strokeWidth={5} />
        <g transform={`translate(${STAIR_FIRE_DOOR.x}, ${STAIR_FIRE_DOOR.y}) scale(${1 - doorOpen * 0.45}, 1)`}>
          <rect x={0} y={0} width={STAIR_FIRE_DOOR.w} height={STAIR_FIRE_DOOR.h} fill="#5C6668" stroke="#1E2426" strokeWidth={4} />
          <rect x={144} y={28} width={28} height={84} rx={2} fill="#8FA2A4" stroke="#242C2E" strokeWidth={2.5} />
          {/* push bar */}
          <rect x={22} y={136} width={STAIR_FIRE_DOOR.w - 44} height={14} rx={3} fill="#C6CCCE" stroke="#2C3234" strokeWidth={2} />
        </g>
        {doorOpen > 0.02 && (
          <path
            d={`M ${STAIR_FIRE_DOOR.x + STAIR_FIRE_DOOR.w * (1 - doorOpen * 0.45)} ${STAIR_FIRE_DOOR.y} L ${STAIR_FIRE_DOOR.x + STAIR_FIRE_DOOR.w + 260} ${STAIRWELL.upperLandingY + 220} L ${STAIR_FIRE_DOOR.x + STAIR_FIRE_DOOR.w} ${STAIRWELL.upperLandingY} Z`}
            fill="#FFD494"
            opacity={0.34 * doorOpen}
            style={{ mixBlendMode: 'screen' }}
          />
        )}
      </g>

      {/* glowing green EXIT sign (running-man pictogram + "EXIT") */}
      <g data-part="exit-sign">
        <LightSource
          id={sid('exit')}
          kind="neon"
          x={STAIR_EXIT_SIGN.x + STAIR_EXIT_SIGN.w / 2}
          y={STAIR_EXIT_SIGN.y + STAIR_EXIT_SIGN.h / 2}
          color="#45E07A"
          intensity={0.45}
          radius={260}
        />
        <rect x={STAIR_EXIT_SIGN.x} y={STAIR_EXIT_SIGN.y} width={STAIR_EXIT_SIGN.w} height={STAIR_EXIT_SIGN.h} rx={4} fill="#144E2C" stroke="#0C2A18" strokeWidth={3} />
        {/* running-man pictogram */}
        <g transform={`translate(${STAIR_EXIT_SIGN.x + 22}, ${STAIR_EXIT_SIGN.y + 8})`} fill="#8AFFB0" stroke="#8AFFB0" strokeWidth={2.2} strokeLinecap="round">
          <circle cx={10} cy={4} r={3} stroke="none" />
          <path d="M 10 9 L 8 17 L 2 24 M 8 17 L 15 24 M 10 11 L 17 13 M 10 11 L 4 14" fill="none" />
        </g>
        <text x={STAIR_EXIT_SIGN.x + 84} y={STAIR_EXIT_SIGN.y + 28} textAnchor="middle" fontSize={20} fontFamily="Arial Black, Arial" fill="#8AFFB0">
          EXIT
        </text>
      </g>

      {/* fire extinguisher on upper landing wall */}
      <Lit id={sid('extinguisher')} bbox={{ x: STAIR_EXTINGUISHER.x - 30, y: STAIR_EXTINGUISHER.y - 20, w: 60, h: 110 }} keyGain={0.7}>
        <rect x={STAIR_EXTINGUISHER.x - 16} y={STAIR_EXTINGUISHER.y + 12} width={32} height={74} rx={10} fill="#C63228" stroke="#4E120E" strokeWidth={3} />
        <rect x={STAIR_EXTINGUISHER.x - 7} y={STAIR_EXTINGUISHER.y} width={14} height={14} rx={2} fill="#2A2E32" />
        <path d={`M ${STAIR_EXTINGUISHER.x + 7} ${STAIR_EXTINGUISHER.y + 8} Q ${STAIR_EXTINGUISHER.x + 24} ${STAIR_EXTINGUISHER.y + 22} ${STAIR_EXTINGUISHER.x + 18} ${STAIR_EXTINGUISHER.y + 52}`} stroke="#1E2224" strokeWidth={4} fill="none" />
      </Lit>

      {/* fluorescent ceiling tube with rare stutter */}
      <g data-part="fluorescent-tube">
        <LightSource id={sid('fl')} kind="lamp" x={STAIR_FLUORESCENT.x} y={STAIR_FLUORESCENT.y + 12} color="#BFD8D2" intensity={0.92 * fl} radius={780} core={14} />
        <rect x={STAIR_FLUORESCENT.x - STAIR_FLUORESCENT.w / 2} y={STAIR_FLUORESCENT.y - 10} width={STAIR_FLUORESCENT.w} height={14} rx={3} fill="#464E50" stroke="#1E2426" strokeWidth={2.5} />
        <rect x={STAIR_FLUORESCENT.x - STAIR_FLUORESCENT.w / 2 + 12} y={STAIR_FLUORESCENT.y + 4} width={STAIR_FLUORESCENT.w - 24} height={10} rx={4} fill="#E2F4F0" opacity={0.45 + 0.55 * fl} />
      </g>

      {/* concrete stairs (6 visible steps + upper & lower landings) */}
      <g data-part="concrete-stairs">
        <path d={stairsPath} fill={concrete} stroke="#2E3638" strokeWidth={4} />
        {Array.from({ length: STAIR_COUNT }, (_, i) => {
          const s = stairStep(i);
          return (
            <g key={i}>
              {/* riser shadow */}
              <rect x={s.x} y={s.y} width={10} height={STAIR_RISER} fill={riserCol} />
              {/* anti-slip nosing strip */}
              <line x1={s.x} x2={s.x + STAIR_TREAD} y1={s.y + STAIR_RISER + 2} y2={s.y + STAIR_RISER + 2} stroke="#363E40" strokeWidth={4} />
            </g>
          );
        })}
      </g>

      {/* chipped safety-yellow painted steel handrail */}
      <Lit id={sid('handrail')} bbox={{ x: railStart.x - 20, y: railStart.y - 20, w: railEnd.x - railStart.x + 40, h: railEnd.y - railStart.y + 170 }} keyGain={0.75}>
        {[0, 2, 4, 6].map((i) => {
          const t = i / STAIR_COUNT;
          const px = railStart.x + (railEnd.x - railStart.x) * t;
          const py = railStart.y + (railEnd.y - railStart.y) * t;
          return <line key={i} x1={px} y1={py} x2={px} y2={py + 125} stroke="#D8A828" strokeWidth={10} strokeLinecap="round" />;
        })}
        <line x1={railStart.x} y1={railStart.y} x2={railEnd.x} y2={railEnd.y} stroke="#4E3B0E" strokeWidth={18} strokeLinecap="round" />
        <line x1={railStart.x} y1={railStart.y} x2={railEnd.x} y2={railEnd.y} stroke="#E2B230" strokeWidth={12} strokeLinecap="round" />
        {/* chipped paint flecks */}
        {[0.22, 0.51, 0.78].map((t, i) => (
          <circle key={i} cx={railStart.x + (railEnd.x - railStart.x) * t} cy={railStart.y + (railEnd.y - railStart.y) * t} r={4} fill="#5C6266" />
        ))}
      </Lit>

      {/* characters on the stairs */}
      {characters}

      {/* recycling bin on the lower landing holding Mai's slightly crushed REJECTED house model + red "X" note */}
      <Lit id={sid('recycling-bin')} bbox={{ x: STAIR_BIN.x - 20, y: STAIR_BIN.y - 60, w: STAIR_BIN.w + 40, h: STAIR_BIN.h + 80 }} keyGain={0.8}>
        <ObjectOcclusion id={sid('ao-bin')} x={STAIR_BIN.x} y={STAIRWELL.lowerLandingY - 12} w={STAIR_BIN.w} h={24} spread={14} opacity={0.55} />
        <g data-part="rejected-model-in-bin">
          {/* crushed house model sticking out of the bin rim */}
          <g transform={`translate(${STAIR_BIN.x + 56}, ${STAIR_BIN.y + 12}) rotate(-18)`}>
            <rect x={-34} y={-28} width={68} height={40} fill="#EAE4D8" stroke="#5A544A" strokeWidth={2.5} />
            {/* cracked / slightly crushed roof */}
            <path d="M -38 -26 L -4 -52 L 10 -44 L 38 -24 Z" fill="#D2C9B8" stroke="#5A544A" strokeWidth={2.5} />
            <path d="M -8 -48 L 4 -16" stroke="#5A544A" strokeWidth={2} />
            <rect x={-22} y={-18} width={13} height={13} fill="#5C646C" stroke="#363C42" strokeWidth={1.8} />
            <rect x={8} y={-16} width={13} height={13} fill="#5C646C" stroke="#363C42" strokeWidth={1.8} />
          </g>
          {/* red "X" marker note pinned to the crushed model (sways gently in draft, 181 f) */}
          <Sway
            id={sid('bin-note')}
            amplitude={2.4}
            period={PERIOD.binNote}
            phase={phaseOf('bin-note', PERIOD.binNote)}
            pivot={{ x: STAIR_BIN.x + 86, y: STAIR_BIN.y - 16 }}
            bbox={{ x: STAIR_BIN.x + 62, y: STAIR_BIN.y - 20, w: 50, h: 52 }}
          >
            <g transform={`translate(${STAIR_BIN.x + 70}, ${STAIR_BIN.y - 16}) rotate(8)`}>
              <rect width={38} height={38} fill="#F6E088" stroke="#7A6826" strokeWidth={2} />
              <path d="M 8 8 L 30 30 M 30 8 L 8 30" stroke="#C82824" strokeWidth={4.5} strokeLinecap="round" />
            </g>
          </Sway>
          {/* blue recycling bin body (front wall overlaps lower half of the model) */}
          <path d={`M ${STAIR_BIN.x} ${STAIR_BIN.y + 8} H ${STAIR_BIN.x + STAIR_BIN.w} L ${STAIR_BIN.x + STAIR_BIN.w - 12} ${STAIR_BIN.y + STAIR_BIN.h} H ${STAIR_BIN.x + 12} Z`} fill="#2E5F8A" stroke="#162E44" strokeWidth={3.5} />
          <rect x={STAIR_BIN.x - 6} y={STAIR_BIN.y} width={STAIR_BIN.w + 12} height={14} rx={4} fill="#3A72A4" stroke="#162E44" strokeWidth={3} />
          <text x={STAIR_BIN.x + STAIR_BIN.w / 2} y={STAIR_BIN.y + 72} textAnchor="middle" fontSize={14} fontFamily="Arial" fontWeight={700} fill="#DCEAF6" opacity={0.85}>
            RECYCLE
          </text>
        </g>
      </Lit>

      {/* falling water drop from ceiling stain */}
      {dripVisible && <ellipse cx={STAIR_STAIN.x} cy={STAIR_STAIN.y + 18 + dripFall} rx={2.8} ry={5} fill="#C8DCE4" opacity={0.85} />}

      {/* floating dust motes in the cold stairwell air */}
      <DustMotes id={sid('stair-dust')} rect={{ x: 200, y: 120, w: 1560, h: 820 }} count={28} color="#D4E8E4" />

      <EdgeOcclusion id={sid('eo-stair-ceil')} x1={STAIRWELL.minX} y1={STAIRWELL.ceilingY} x2={STAIRWELL.maxX} y2={STAIRWELL.ceilingY} width={40} opacity={0.45} />
    </g>
  );
};
