/**
 * Studio storytelling props (left-mid & plants & background coworkers):
 * - Pin-up wall: elevation drawings, site photos, colored sticky notes, printed "PROJECT TIMELINE"
 * - Model table: white foam-board & basswood architectural models, green cutting mat, scalpels, glue
 * - Plotter: printing a long architectural drawing very slowly (311 f)
 * - Plants: big monstera (109 f) & snake plant (137 f)
 * - Background coworkers: 2–3 flat silhouette figures (<Crowd>, out of focus; away at lunch in lunchBright)
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Crowd } from '../../../cast/crowd/Crowd';
import { DepthBlur } from '../../../craft/depth';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Sway } from '../../../craft/life/motion';
import { Lit, ObjectOcclusion } from '../../../craft/light';
import { MODEL_TABLE, MONSTERA, PINUP_WALL, PLOTTER, SNAKE_PLANT, STUDIO } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

export const StudioProps: React.FC<{ L: ArchOfficeLook }> = ({ L }) => {
  const f = useCurrentFrame();
  const sid = useSid();

  // Plotter paper feeds very slowly downward
  const plotT = ((f + phaseOf('plotter', PERIOD.plotter)) % PERIOD.plotter) / PERIOD.plotter;
  const paperLen = 70 + plotT * 110;
  useLifeMotion(sid('plotter'), PERIOD.plotter, PLOTTER);

  return (
    <g data-part="studio-props">
      {/* ---- Background coworkers (out of focus, flat silhouettes via Crowd; away at lunch in lunchBright) */}
      {L.coworkers > 0 && (
        <g data-part="coworkers" opacity={0.62}>
          <DepthBlur id={sid('coworkers-blur')} std={2.4} rect={{ x: 780, y: 740, w: 1200, h: 520 }}>
            <Crowd
              seed={`ao-coworkers-${L.coworkers > 1 ? 'busy' : 'calm'}`}
              palette={['#5B6470', '#7D685A', '#4D5C6A', '#8A7060']}
              x0={860}
              x1={1860}
              floorY={STUDIO.floorY + 12}
              counts={L.coworkers > 1 ? [2, 2, 0] : [1, 1, 0]}
              height={420}
              mode="walk"
              walkSpeed={0.35}
              rows={[0, 1]}
            />
          </DepthBlur>
        </g>
      )}

      {/* ---- Pin-up wall: elevation drawings, site photos, sticky notes, printed project timeline */}
      <Lit id={sid('pinup-wall')} bbox={{ x: PINUP_WALL.x - 20, y: PINUP_WALL.y - 20, w: PINUP_WALL.w + 40, h: PINUP_WALL.h + 40 }} keyGain={0.75}>
        <ObjectOcclusion id={sid('ao-pinup')} x={PINUP_WALL.x} y={PINUP_WALL.y} w={PINUP_WALL.w} h={PINUP_WALL.h} spread={14} opacity={0.35} />
        <rect x={PINUP_WALL.x} y={PINUP_WALL.y} width={PINUP_WALL.w} height={PINUP_WALL.h} rx={4} fill="#D8C8AE" stroke="#5A4632" strokeWidth={4} />
        {/* elevation drawing 1 */}
        <g transform={`translate(${PINUP_WALL.x + 24}, ${PINUP_WALL.y + 24})`}>
          <rect width={205} height={150} fill="#F6F2E9" stroke="#6E685C" strokeWidth={2} />
          <path d="M 18 118 H 188 M 34 118 V 54 L 102 26 L 170 54 V 118 M 62 118 V 72 H 92 V 118 M 114 72 H 146 V 98 H 114 Z" stroke="#36424E" strokeWidth={2} fill="none" />
          <text x={14} y={138} fontSize={10} fontFamily="Arial" fill="#5A626A">
            SOUTH ELEVATION 1:100
          </text>
        </g>
        {/* printed project timeline */}
        <g transform={`translate(${PINUP_WALL.x + 248}, ${PINUP_WALL.y + 24})`}>
          <rect width={230} height={140} fill="#F4F1EA" stroke="#6E685C" strokeWidth={2} />
          <text x={12} y={20} fontSize={11} fontFamily="Arial" fontWeight={700} fill="#2E3640">
            PROJECT TIMELINE
          </text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(12, ${34 + i * 24})`}>
              <line x1={0} y1={8} x2={206} y2={8} stroke="#D4CFC4" strokeWidth={2} />
              <rect x={i * 36} y={2} width={66} height={12} rx={3} fill={['#D9734E', '#5A8AB0', '#E8B84B', '#5E9A6E'][i]} />
            </g>
          ))}
        </g>
        {/* site photos */}
        {[
          { x: PINUP_WALL.x + 500, y: PINUP_WALL.y + 26, c: '#7C94A8' },
          { x: PINUP_WALL.x + 500, y: PINUP_WALL.y + 110, c: '#A67258' },
        ].map((ph, i) => (
          <g key={i} transform={`translate(${ph.x}, ${ph.y}) rotate(${i ? -2 : 2})`}>
            <rect width={114} height={72} fill="#F6F2EA" stroke="#6E685C" strokeWidth={1.5} />
            <rect x={6} y={6} width={102} height={54} fill={ph.c} />
          </g>
        ))}
        {/* second elevation sheet */}
        <g transform={`translate(${PINUP_WALL.x + 28}, ${PINUP_WALL.y + 196})`}>
          <rect width={260} height={198} fill="#F6F2EA" stroke="#6E685C" strokeWidth={2} />
          <path d="M 20 156 H 240 M 44 156 V 52 H 214 V 156 M 86 52 V 156 M 156 52 V 156 M 44 104 H 214" stroke="#42505E" strokeWidth={1.8} fill="none" />
          <text x={16} y={182} fontSize={10} fontFamily="Arial" fill="#5A626A">
            SECTION A-A · REV 04
          </text>
        </g>
        {/* colored sticky notes */}
        {[
          { x: 315, y: 205, c: '#F5D867', r: -3 },
          { x: 380, y: 215, c: '#F29A7E', r: 4 },
          { x: 445, y: 202, c: '#A8DCA8', r: -2 },
          { x: 340, y: 278, c: '#9CC8F0', r: 2 },
          { x: 412, y: 285, c: '#F5D867', r: -4 },
        ].map((s, i) => (
          <g key={i} transform={`translate(${PINUP_WALL.x + s.x}, ${PINUP_WALL.y + s.y}) rotate(${s.r})`}>
            <rect width={52} height={52} fill={s.c} stroke="#7A6A42" strokeWidth={1.5} />
            <line x1={8} y1={16} x2={42} y2={16} stroke="#4A4234" strokeWidth={1.8} opacity={0.5} />
            <line x1={8} y1={28} x2={36} y2={28} stroke="#4A4234" strokeWidth={1.8} opacity={0.5} />
          </g>
        ))}
      </Lit>

      {/* ---- Model table: white foam-board & basswood models, cutting mat, scalpels, glue */}
      <Lit id={sid('model-table')} bbox={{ x: MODEL_TABLE.x - 20, y: MODEL_TABLE.topY - 150, w: MODEL_TABLE.x2 - MODEL_TABLE.x + 40, h: STUDIO.floorY - MODEL_TABLE.topY + 170 }} keyGain={0.75}>
        <ObjectOcclusion id={sid('ao-model-table')} x={MODEL_TABLE.x} y={STUDIO.floorY - 18} w={MODEL_TABLE.x2 - MODEL_TABLE.x} h={36} spread={16} opacity={0.5} />
        {/* table legs & birch top */}
        <rect x={MODEL_TABLE.x + 22} y={MODEL_TABLE.topY + 20} width={22} height={STUDIO.floorY - MODEL_TABLE.topY - 14} fill="#5C4430" stroke="#281C12" strokeWidth={3} />
        <rect x={MODEL_TABLE.x2 - 44} y={MODEL_TABLE.topY + 20} width={22} height={STUDIO.floorY - MODEL_TABLE.topY - 14} fill="#5C4430" stroke="#281C12" strokeWidth={3} />
        <rect x={MODEL_TABLE.x} y={MODEL_TABLE.topY} width={MODEL_TABLE.x2 - MODEL_TABLE.x} height={24} rx={3} fill="#C6A67E" stroke="#4A3622" strokeWidth={3.5} />
        {/* green self-healing cutting mat */}
        <rect x={MODEL_TABLE.x + 210} y={MODEL_TABLE.topY - 6} width={190} height={10} rx={2} fill="#2E7856" stroke="#163E2C" strokeWidth={2} />
        {/* foam-board massing model */}
        <g transform={`translate(${MODEL_TABLE.x + 56}, ${MODEL_TABLE.topY})`}>
          <rect x={0} y={-78} width={54} height={78} fill="#F2EFE8" stroke="#6E6A60" strokeWidth={2.5} />
          <rect x={44} y={-112} width={58} height={112} fill="#EAE5DB" stroke="#6E6A60" strokeWidth={2.5} />
          <rect x={92} y={-52} width={44} height={52} fill="#F6F3EC" stroke="#6E6A60" strokeWidth={2.5} />
        </g>
        {/* basswood model */}
        <g transform={`translate(${MODEL_TABLE.x + 420}, ${MODEL_TABLE.topY})`}>
          <rect x={0} y={-64} width={78} height={64} fill="#D8B688" stroke="#6A4E2E" strokeWidth={2.5} />
          <path d="M -6 -64 L 39 -96 L 84 -64 Z" fill="#C49E6E" stroke="#6A4E2E" strokeWidth={2.5} />
        </g>
        {/* scalpel & glue bottle */}
        <line x1={MODEL_TABLE.x + 245} y1={MODEL_TABLE.topY - 8} x2={MODEL_TABLE.x + 305} y2={MODEL_TABLE.topY - 12} stroke="#B8BEC4" strokeWidth={3.5} strokeLinecap="round" />
        <rect x={MODEL_TABLE.x + 345} y={MODEL_TABLE.topY - 46} width={22} height={40} rx={4} fill="#F4F0E8" stroke="#5A5650" strokeWidth={2} />
        <path d={`M ${MODEL_TABLE.x + 351} ${MODEL_TABLE.topY - 46} L ${MODEL_TABLE.x + 356} ${MODEL_TABLE.topY - 62} L ${MODEL_TABLE.x + 361} ${MODEL_TABLE.topY - 46} Z`} fill="#D86A2A" />
      </Lit>

      {/* ---- Plotter (printing a long architectural drawing very slowly) */}
      <Lit id={sid('plotter')} bbox={{ x: PLOTTER.x - 16, y: PLOTTER.y - 20, w: PLOTTER.w + 32, h: PLOTTER.h + 40 }} keyGain={0.7}>
        <ObjectOcclusion id={sid('ao-plotter')} x={PLOTTER.x + 10} y={STUDIO.floorY - 16} w={PLOTTER.w - 20} h={30} spread={14} opacity={0.5} />
        <rect x={PLOTTER.x + 22} y={PLOTTER.y + 82} width={16} height={PLOTTER.h - 82} fill="#4A5058" stroke="#1E2226" strokeWidth={3} />
        <rect x={PLOTTER.x + PLOTTER.w - 38} y={PLOTTER.y + 82} width={16} height={PLOTTER.h - 82} fill="#4A5058" stroke="#1E2226" strokeWidth={3} />
        <rect x={PLOTTER.x} y={PLOTTER.y} width={PLOTTER.w} height={88} rx={10} fill="#D4D8DC" stroke="#363C42" strokeWidth={3.5} />
        <rect x={PLOTTER.x + 18} y={PLOTTER.y + 22} width={PLOTTER.w - 36} height={18} rx={4} fill="#2A3038" />
        {/* emerging blueprint sheet */}
        <rect x={PLOTTER.x + 28} y={PLOTTER.y + 74} width={PLOTTER.w - 56} height={paperLen} fill="#F5F3EE" stroke="#6E6A60" strokeWidth={2} />
        <path d={`M ${PLOTTER.x + 42} ${PLOTTER.y + 94} H ${PLOTTER.x + PLOTTER.w - 42} M ${PLOTTER.x + 48} ${PLOTTER.y + 112} H ${PLOTTER.x + PLOTTER.w - 60}`} stroke="#4E78A4" strokeWidth={1.8} opacity={0.65} />
      </Lit>

      {/* ---- Snake plant (frame-left near entrance door, sways 137 f) */}
      <Lit id={sid('snake-plant')} bbox={{ x: SNAKE_PLANT.x - 65, y: SNAKE_PLANT.y - 250, w: 130, h: 260 }} keyGain={0.7}>
        <Sway id={sid('snake-plant')} amplitude={1.5} period={PERIOD.snakePlant} phase={phaseOf('snake', PERIOD.snakePlant)} pivot={{ x: SNAKE_PLANT.x, y: SNAKE_PLANT.y - 82 }} bbox={{ x: SNAKE_PLANT.x - 50, y: SNAKE_PLANT.y - 240, w: 100, h: 170 }}>
          {[-24, -8, 10, 24].map((dx, i) => (
            <path key={i} d={`M ${SNAKE_PLANT.x + dx} ${SNAKE_PLANT.y - 78} Q ${SNAKE_PLANT.x + dx * 1.4} ${SNAKE_PLANT.y - 165} ${SNAKE_PLANT.x + dx * 0.9} ${SNAKE_PLANT.y - 210 - (i % 2) * 28} Q ${SNAKE_PLANT.x + dx + 14} ${SNAKE_PLANT.y - 150} ${SNAKE_PLANT.x + dx + 10} ${SNAKE_PLANT.y - 78} Z`} fill={i % 2 ? '#3C6E44' : '#4E8654'} stroke="#1A341E" strokeWidth={2.5} />
          ))}
        </Sway>
        <path d={`M ${SNAKE_PLANT.x - 36} ${SNAKE_PLANT.y - 84} H ${SNAKE_PLANT.x + 36} L ${SNAKE_PLANT.x + 28} ${SNAKE_PLANT.y} H ${SNAKE_PLANT.x - 28} Z`} fill="#C26E4A" stroke="#4E2616" strokeWidth={3} />
      </Lit>

      {/* ---- Big monstera (frame-right beside Mai's desk, sways 109 f) */}
      <Lit id={sid('monstera')} bbox={{ x: MONSTERA.x - 130, y: MONSTERA.y - 340, w: 260, h: 350 }} keyGain={0.75}>
        <Sway id={sid('monstera')} amplitude={1.8} period={PERIOD.monstera} phase={phaseOf('monstera', PERIOD.monstera)} pivot={{ x: MONSTERA.x, y: MONSTERA.y - 108 }} bbox={{ x: MONSTERA.x - 120, y: MONSTERA.y - 330, w: 240, h: 240 }}>
          {[
            { dx: -68, dy: -220, r: -28 },
            { dx: 12, dy: -285, r: 6 },
            { dx: 76, dy: -215, r: 30 },
            { dx: -28, dy: -185, r: -14 },
          ].map((lf, i) => (
            <g key={i}>
              <path d={`M ${MONSTERA.x} ${MONSTERA.y - 106} Q ${MONSTERA.x + lf.dx * 0.5} ${MONSTERA.y + lf.dy * 0.55} ${MONSTERA.x + lf.dx} ${MONSTERA.y + lf.dy}`} stroke="#234828" strokeWidth={5} fill="none" />
              <ellipse cx={MONSTERA.x + lf.dx} cy={MONSTERA.y + lf.dy} rx={44} ry={58} fill={i % 2 ? '#2D5E36' : '#3A7244'} stroke="#142C18" strokeWidth={3} transform={`rotate(${lf.r} ${MONSTERA.x + lf.dx} ${MONSTERA.y + lf.dy})`} />
            </g>
          ))}
        </Sway>
        <path d={`M ${MONSTERA.x - 48} ${MONSTERA.y - 112} H ${MONSTERA.x + 48} L ${MONSTERA.x + 38} ${MONSTERA.y} H ${MONSTERA.x - 38} Z`} fill="#D8CEBE" stroke="#5A5246" strokeWidth={3.5} />
      </Lit>
    </g>
  );
};
