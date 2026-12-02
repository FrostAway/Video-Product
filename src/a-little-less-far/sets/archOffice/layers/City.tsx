/**
 * L0 [z 0.05] — Sky over Toronto (overcast grey-blue in morning rain; pale winter sun at noon).
 * L1 [z 0.15] — Toronto King West skyline: red-brick and glass mid-rise buildings, rooftop water tower,
 * distant CN Tower silhouette with its blinking red beacon (67 f), streetcar overhead wires, and an
 * occasional red TTC streetcar roof sliding past below (seeded every ~15 s, 449 f).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DepthBlur, ParallaxLayer } from '../../../craft/depth';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { blink } from '../../../craft/life/motion';
import { rand } from '../../../craft/random';
import { VIEW_ANCHOR, WINDOW_SPAN } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

const SKY_RECT = { x: WINDOW_SPAN.x - 420, y: WINDOW_SPAN.y - 240, w: WINDOW_SPAN.w + 840, h: WINDOW_SPAN.h + 480 };

export const TorontoSkyAndCity: React.FC<{ L: ArchOfficeLook; blurCity?: boolean }> = ({ L, blurCity = false }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const beaconOn = blink(f, PERIOD.cnBlink, 12, phaseOf('cn-beacon', PERIOD.cnBlink));
  useLifeMotion(sid('cn-beacon'), PERIOD.cnBlink, { x: WINDOW_SPAN.x + 560, y: WINDOW_SPAN.y + 40, w: 60, h: 120 });

  // Occasional red streetcar roof sliding past on King St below (~15 s period)
  const scPhase = (f + phaseOf('streetcar', PERIOD.streetcar)) % PERIOD.streetcar;
  const scActive = scPhase < 130;
  const scT = scPhase / 130;
  const scX = WINDOW_SPAN.x - 220 + scT * (WINDOW_SPAN.w + 480);
  useLifeMotion(sid('streetcar'), PERIOD.streetcar, { x: WINDOW_SPAN.x, y: WINDOW_SPAN.y + WINDOW_SPAN.h - 90, w: WINDOW_SPAN.w, h: 90 });

  const cityContent = (
    <g data-part="toronto-skyline">
      {/* distant CN Tower silhouette */}
      <g data-part="cn-tower" transform={`translate(${WINDOW_SPAN.x + 585}, ${WINDOW_SPAN.y + 42})`}>
        <path d="M -3 380 L -14 380 L -6 140 L -16 128 L -16 112 L -5 104 L -3 22 L 0 0 L 3 22 L 5 104 L 16 112 L 16 128 L 6 140 L 14 380 Z" fill="#5A6878" opacity={0.72} />
        <ellipse cx={0} cy={120} rx={22} ry={8} fill="#4D5B6B" opacity={0.8} />
        <circle cx={0} cy={4} r={4.5} fill="#E63946" opacity={0.25 + 0.75 * beaconOn} />
        {beaconOn > 0 && <circle cx={0} cy={4} r={14} fill="#FF5A66" opacity={0.32} />}
      </g>

      {/* mid-rise brick & glass buildings */}
      {[
        { x: WINDOW_SPAN.x - 120, w: 220, h: 420, fill: '#7A544C', glass: false },
        { x: WINDOW_SPAN.x + 90, w: 190, h: 470, fill: '#637688', glass: true },
        { x: WINDOW_SPAN.x + 270, w: 240, h: 380, fill: '#88584A', glass: false },
        { x: WINDOW_SPAN.x + 650, w: 210, h: 450, fill: '#5F7385', glass: true },
        { x: WINDOW_SPAN.x + 850, w: 260, h: 410, fill: '#805246', glass: false },
        { x: WINDOW_SPAN.x + 1090, w: 220, h: 480, fill: '#647486', glass: true },
      ].map((b, bi) => {
        const top = WINDOW_SPAN.y + WINDOW_SPAN.h - b.h;
        return (
          <g key={bi}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 120} fill={b.fill} stroke="#3A363A" strokeWidth={2.5} />
            {/* building windows */}
            {Array.from({ length: 4 }, (_, col) =>
              Array.from({ length: 6 }, (_, row) => {
                const lit = rand('ao-city-win', bi, col, row) < (L.sun > 0 ? 0.12 : 0.28);
                return (
                  <rect
                    key={`${col}-${row}`}
                    x={b.x + 22 + col * ((b.w - 44) / 4)}
                    y={top + 28 + row * 54}
                    width={b.glass ? 34 : 24}
                    height={b.glass ? 40 : 32}
                    rx={2}
                    fill={lit ? '#F2D69A' : b.glass ? '#8AA0B4' : '#3C4652'}
                    opacity={lit ? 0.72 : 0.55}
                  />
                );
              })
            )}
          </g>
        );
      })}

      {/* rooftop water tower on the left brick mid-rise */}
      <g data-part="water-tower" transform={`translate(${WINDOW_SPAN.x + 365}, ${WINDOW_SPAN.y + WINDOW_SPAN.h - 460})`}>
        <line x1={-22} y1={84} x2={-16} y2={38} stroke="#3B3330" strokeWidth={4} />
        <line x1={22} y1={84} x2={16} y2={38} stroke="#3B3330" strokeWidth={4} />
        <line x1={0} y1={84} x2={0} y2={38} stroke="#3B3330" strokeWidth={3} />
        <rect x={-26} y={-8} width={52} height={48} rx={4} fill="#6E5848" stroke="#362820" strokeWidth={2.5} />
        <path d="M -30 -8 L 0 -30 L 30 -8 Z" fill="#52443A" stroke="#30241E" strokeWidth={2.5} />
      </g>

      {/* streetcar overhead wires */}
      <g stroke="#2C3440" strokeWidth={1.6} opacity={0.55}>
        <line x1={WINDOW_SPAN.x - 200} y1={WINDOW_SPAN.y + WINDOW_SPAN.h - 92} x2={WINDOW_SPAN.x + WINDOW_SPAN.w + 200} y2={WINDOW_SPAN.y + WINDOW_SPAN.h - 98} />
        <line x1={WINDOW_SPAN.x - 200} y1={WINDOW_SPAN.y + WINDOW_SPAN.h - 78} x2={WINDOW_SPAN.x + WINDOW_SPAN.w + 200} y2={WINDOW_SPAN.y + WINDOW_SPAN.h - 84} />
      </g>

      {/* occasional red streetcar roof sliding past on King St below */}
      {scActive && (
        <g data-part="streetcar-roof" transform={`translate(${scX}, ${WINDOW_SPAN.y + WINDOW_SPAN.h - 42})`}>
          <rect x={-130} y={0} width={260} height={36} rx={10} fill="#C6362E" stroke="#5A1814" strokeWidth={3} />
          <rect x={-90} y={-8} width={180} height={10} rx={4} fill="#B8BDC2" stroke="#484E54" strokeWidth={2} />
          <path d="M -10 -8 L 8 -40 L 22 -40" stroke="#2A2E34" strokeWidth={2.5} fill="none" />
        </g>
      )}
    </g>
  );

  return (
    <g data-part="toronto-outside">
      {/* L0 [0.05] Sky */}
      <ParallaxLayer z={0.05} anchor={VIEW_ANCHOR} rect={SKY_RECT}>
        <defs>
          <linearGradient id={sid('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.sky.top} />
            <stop offset="1" stopColor={L.sky.bottom} />
          </linearGradient>
        </defs>
        <rect x={SKY_RECT.x} y={SKY_RECT.y} width={SKY_RECT.w} height={SKY_RECT.h} fill={`url(#${sid('sky')})`} />
        {L.sun > 0 && (
          <circle cx={WINDOW_SPAN.x + 880} cy={WINDOW_SPAN.y + 130} r={110} fill="#FFF3D6" opacity={0.45 * L.sun} />
        )}
      </ParallaxLayer>

      {/* L1 [0.15] City */}
      <ParallaxLayer z={0.15} anchor={VIEW_ANCHOR} rect={SKY_RECT} atmosphere={L.sun > 0 ? 0.14 : 0.24} skyColor={L.sky.bottom}>
        {blurCity ? (
          <DepthBlur id={sid('city-blur')} std={4.5} rect={SKY_RECT}>
            {cityContent}
          </DepthBlur>
        ) : (
          cityContent
        )}
      </ParallaxLayer>
    </g>
  );
};
