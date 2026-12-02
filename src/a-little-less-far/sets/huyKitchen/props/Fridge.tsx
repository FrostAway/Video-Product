/**
 * The old small fridge (frame-left): slightly yellowed, humming (a 1 px vibration every 53 frames),
 * covered in magnets. On its door:
 *  - HERO PROP: a paper wall calendar from a local shop (big red month header); past days crossed out with
 *    red X marks, one Friday circled in red with Huy's handwriting "Mai ve!" (Caveat). Always readable;
 *  - a Toronto postcard and a photo of the two of them held by magnets.
 * `crossed` = how many days are crossed (shot 33 adds one per beat); `open` (0..1) swings the door open and
 * spills cold white light (#E6F0FF) across the floor.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Caveat';
import { moodSaturation } from '../../../craft/grade';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { HeroProp, Lit, ObjectOcclusion } from '../../../craft/light';
import { CALENDAR, FRIDGE, ROOM } from '../geometry';
import { useSid } from '../ids';
import { PERIOD } from '../motion';
import type { KitchenLook } from '../variants';

const { fontFamily: CAVEAT } = loadFont();

/** The month starts on a Tuesday (column 1); Fridays are column 4 → days 4, 11, 18, 25. */
const START_COL = 1;
export const CIRCLED_FRIDAY = 18;

export const PaperCalendar: React.FC<{ crossed: number; circled?: number }> = ({ crossed, circled = CIRCLED_FRIDAY }) => {
  const C = CALENDAR;
  const cw = (C.w - 16) / 7;
  const top = C.y + 64;
  const rh = (C.h - 74) / 5;
  return (
    <g data-part="paper-calendar">
      <rect x={C.x} y={C.y} width={C.w} height={C.h} fill="#F4EFE2" stroke="#7A7262" strokeWidth={2} />
      <rect x={C.x} y={C.y} width={C.w} height={40} fill="#C8302A" />
      <text x={C.x + C.w / 2} y={C.y + 30} textAnchor="middle" fontSize={24} fontFamily="Arial Black, Arial" fill="#FFF4E0">
        THANG 12
      </text>
      <text x={C.x + C.w / 2} y={C.y + 55} textAnchor="middle" fontSize={10} fontFamily="Arial" fill="#7A3A30">
        tap hoa co Lan · ngo 42
      </text>
      {Array.from({ length: 31 }, (_, i) => {
        const d = i + 1;
        const idx = i + START_COL;
        const col = idx % 7;
        const row = Math.floor(idx / 7);
        const x = C.x + 8 + col * cw;
        const y = top + row * rh;
        return (
          <g key={d}>
            <text x={x + cw / 2} y={y + rh * 0.62} textAnchor="middle" fontSize={12} fontFamily="Arial" fill={col === 6 ? '#C8302A' : '#3A3430'}>
              {d}
            </text>
            {d <= crossed && <path d={`M ${x + 4} ${y + 4} L ${x + cw - 4} ${y + rh - 4} M ${x + cw - 4} ${y + 4} L ${x + 4} ${y + rh - 4}`} stroke="#D8302A" strokeWidth={2.4} strokeLinecap="round" />}
            {d === circled && (
              <>
                <ellipse cx={x + cw / 2} cy={y + rh / 2} rx={cw * 0.62} ry={rh * 0.58} fill="none" stroke="#D8302A" strokeWidth={2.6} transform={`rotate(-8 ${x + cw / 2} ${y + rh / 2})`} />
                <text x={x + cw * 0.4} y={y + rh + 13} fontSize={17} fontFamily={CAVEAT} fill="#C8302A" transform={`rotate(-6 ${x} ${y + rh})`}>
                  Mai ve!
                </text>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Fridge: React.FC<{ L: KitchenLook; crossed: number; open: number }> = ({ L, crossed, open }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const F = FRIDGE;
  // hum: a 1 px vibration for 6 frames every 53
  const humming = f % PERIOD.fridgeHum < 6;
  useLifeMotion(sid('fridge-hum'), PERIOD.fridgeHum, F, true);
  const dx = humming ? (f % 2 ? 1 : -1) : 0;
  return (
    <g data-part="fridge">
      <ObjectOcclusion id={sid('ao-fridge')} x={F.x} y={F.y} w={F.w} h={F.h} spread={22} opacity={0.5} />
      {open > 0 && (
        // cold interior + light spilling across the floor
        <g>
          <rect x={F.x + 10} y={F.y + 10} width={F.w - 20} height={F.h - 20} fill="#E6F0FF" />
          {[0.3, 0.55, 0.78].map((k) => (
            <line key={k} x1={F.x + 12} x2={F.x + F.w - 12} y1={F.y + F.h * k} y2={F.y + F.h * k} stroke="#B8C8E0" strokeWidth={3} />
          ))}
          <path d={`M ${F.x} ${ROOM.floorY} L ${F.x + F.w} ${ROOM.floorY} L ${F.x + F.w + 260} ${ROOM.floorY + 200} L ${F.x - 80} ${ROOM.floorY + 200} Z`} fill="#E6F0FF" opacity={0.3 * open} style={{ mixBlendMode: 'screen' }} />
        </g>
      )}
      <g transform={`translate(${dx}, 0)`}>
        <Lit id={sid('fridge')} bbox={{ x: F.x - 10, y: F.y - 10, w: F.w + 20, h: F.h + 20 }} keyGain={0.7}>
          {open > 0 ? (
            // the door swung toward frame-left, seen edge-on
            <rect x={F.x - 60 * open} y={F.y + 4} width={60 * open + 6} height={F.h - 8} fill="#E2DCC4" stroke="#6A6450" strokeWidth={3} />
          ) : (
            <>
              <rect x={F.x} y={F.y} width={F.w} height={F.h} rx={16} fill="#E6DFC6" stroke="#6A6450" strokeWidth={4} />
              <line x1={F.x + 6} x2={F.x + F.w - 6} y1={F.y + 160} y2={F.y + 160} stroke="#8A8470" strokeWidth={3} />
              <rect x={F.x + F.w - 26} y={F.y + 200} width={10} height={90} rx={4} fill="#B8B09A" stroke="#6A6450" strokeWidth={2} />
              <path d={`M ${F.x + 20} ${F.y + F.h - 40} q 60 10 120 0`} stroke="#B8A880" strokeWidth={6} opacity={0.4} />
              {/* magnets */}
              {[[F.x + 30, F.y + 40, '#3A7AC8'], [F.x + 230, F.y + 60, '#E0B030'], [F.x + 60, F.y + 120, '#4A9A5A'], [F.x + 250, F.y + 470, '#C8443A'], [F.x + 40, F.y + 480, '#8A5AC8']].map(([x, y, c], i) => (
                <rect key={i} x={(x as number) - 10} y={(y as number) - 8} width={20} height={16} rx={4} fill={c as string} stroke="#2A2420" strokeWidth={1.5} />
              ))}
              {/* Toronto postcard + a photo of them under magnets */}
              <g transform={`translate(${F.x + 60}, ${F.y + 20}) rotate(-4)`}>
                <rect width={110} height={70} fill="#E8A070" stroke="#6A4A30" strokeWidth={2} />
                <rect y={46} width={110} height={24} fill="#3E5A7E" />
                <path d="M 58 46 L 56 14 L 54 14 L 53 6 L 55 0 L 57 6 L 56 14" stroke="#2A2030" strokeWidth={2.2} fill="#2A2030" />
              </g>
              <g transform={`translate(${F.x + 170}, ${F.y + 352}) rotate(5)`} data-part="photo-them">
                <rect width={72} height={88} fill="#F4F0E6" stroke="#6A6458" strokeWidth={1.5} />
                <rect x={6} y={6} width={60} height={62} fill="#8A90A8" />
                <circle cx={24} cy={30} r={10} fill="#2A3048" />
                <circle cx={46} cy={30} r={10} fill="#5A3428" />
                <rect x={14} y={42} width={18} height={26} fill="#4A5A80" />
                <rect x={38} y={42} width={18} height={26} fill="#F4B942" />
              </g>
            </>
          )}
        </Lit>
        {open < 0.5 && (
          <HeroProp id={sid('calendar')} bbox={CALENDAR} saturationBoost={1 / moodSaturation(L.mood)}>
            <PaperCalendar crossed={crossed} />
          </HeroProp>
        )}
      </g>
    </g>
  );
};
