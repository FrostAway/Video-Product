/**
 * The old small fridge (frame-left): slightly yellowed, humming (a 1 px vibration every 53 frames),
 * covered in magnets. On its door:
 *  - HERO PROP: a paper wall calendar from a local shop — "DECEMBER", "Lan's Grocery · Alley 42", a weekday
 *    row MON…SUN (SUN in red). December 2026 starts on a Tuesday. Days 1…crossedThrough are crossed with red
 *    X marks (the newest one can be drawing in: `markProgress`), Friday 18 is circled with Huy's handwriting
 *    "Mai's back!" (Caveat) in the empty cells two rows below it — it covers no other date. The paper's
 *    bottom corner lifts slightly in the draft;
 *  - a Toronto postcard and a photo of the two of them held by magnets.
 * All on-screen text is English (CLAUDE.md rule 15).
 * `open` (0..1) swings the door open and spills cold white light (#E6F0FF) across the floor.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Caveat';
import { moodSaturation } from '../../../craft/grade';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { HeroProp, Lit, ObjectOcclusion } from '../../../craft/light';
import { CALENDAR, FRIDGE, ROOM } from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { KitchenLook } from '../variants';

const { fontFamily: CAVEAT } = loadFont();

/** December 2026: the 1st is a Tuesday (column 1 with MON = 0); Fridays are 4, 11, 18, 25. */
export const DEC_START_COL = 1;
export const CIRCLED_FRIDAY = 18;
export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
export const weekdayOf = (day: number) => WEEKDAYS[(DEC_START_COL + day - 1) % 7];

export const PaperCalendar: React.FC<{ crossedThrough: number; markProgress?: number; circled?: number }> = ({ crossedThrough, markProgress = 1, circled = CIRCLED_FRIDAY }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  const C = CALENDAR;
  const cw = (C.w - 16) / 7;
  const head = C.y + 74; // weekday row
  const top = head + 16;
  const rh = (C.y + C.h - 8 - top) / 5;
  const cell = (d: number) => {
    const idx = d - 1 + DEC_START_COL;
    return { x: C.x + 8 + (idx % 7) * cw, y: top + Math.floor(idx / 7) * rh, col: idx % 7 };
  };
  const circ = cell(circled);
  // the paper's bottom-right corner lifts in the draft
  useLifeMotion(sid('calendar-corner'), PERIOD.calendarCorner, C);
  const lift = 0.5 + 0.5 * Math.sin(((f + phaseOf('cal-corner', PERIOD.calendarCorner)) / PERIOD.calendarCorner) * Math.PI * 2);
  const k = 16 + 6 * lift;
  return (
    <g data-part="paper-calendar">
      <path d={`M ${C.x} ${C.y} H ${C.x + C.w} V ${C.y + C.h - k} L ${C.x + C.w - k} ${C.y + C.h} H ${C.x} Z`} fill="#F4EFE2" stroke="#7A7262" strokeWidth={2} />
      {/* the lifted corner: its back shows, with a soft shadow under it */}
      <path d={`M ${C.x + C.w} ${C.y + C.h - k} L ${C.x + C.w - k} ${C.y + C.h} L ${C.x + C.w - k * 0.2} ${C.y + C.h - k * 0.2} Z`} fill="#E2DCCC" stroke="#7A7262" strokeWidth={1.5} />
      <path d={`M ${C.x + C.w - k} ${C.y + C.h} L ${C.x + C.w} ${C.y + C.h - k}`} stroke="#3A3428" strokeWidth={3} opacity={0.15 + 0.1 * lift} />
      <rect x={C.x} y={C.y} width={C.w} height={40} fill="#C8302A" />
      <text x={C.x + C.w / 2} y={C.y + 30} textAnchor="middle" fontSize={22} fontFamily="Arial Black, Arial" fill="#FFF4E0">
        DECEMBER
      </text>
      <text x={C.x + C.w / 2} y={C.y + 56} textAnchor="middle" fontSize={10} fontFamily="Arial" fill="#7A3A30">
        {"Lan's Grocery · Alley 42"}
      </text>
      {WEEKDAYS.map((w, i) => (
        <text key={w} x={C.x + 8 + i * cw + cw / 2} y={head + 10} textAnchor="middle" fontSize={8} fontFamily="Arial" fontWeight={700} fill={i === 6 ? '#C8302A' : '#5A5248'}>
          {w}
        </text>
      ))}
      <line x1={C.x + 6} x2={C.x + C.w - 6} y1={head + 14} y2={head + 14} stroke="#B8B0A0" strokeWidth={1} />
      {Array.from({ length: 31 }, (_, i) => {
        const d = i + 1;
        const { x, y, col } = cell(d);
        const crossed = d <= crossedThrough;
        const p = d === crossedThrough ? Math.max(0, Math.min(1, markProgress)) : 1;
        // marker stroke: first diagonal, then the second (stroke-dash reveal)
        const L1 = Math.hypot(cw - 8, rh - 8);
        const a = Math.min(1, p * 2);
        const b = Math.max(0, p * 2 - 1);
        return (
          <g key={d}>
            <text x={x + cw / 2} y={y + rh * 0.62} textAnchor="middle" fontSize={11} fontFamily="Arial" fill={col === 6 ? '#C8302A' : '#3A3430'}>
              {d}
            </text>
            {crossed && (
              <g stroke="#D8302A" strokeWidth={2.4} strokeLinecap="round" fill="none">
                <path d={`M ${x + 4} ${y + 4} L ${x + cw - 4} ${y + rh - 4}`} strokeDasharray={L1} strokeDashoffset={L1 * (1 - a)} />
                <path d={`M ${x + cw - 4} ${y + 4} L ${x + 4} ${y + rh - 4}`} strokeDasharray={L1} strokeDashoffset={L1 * (1 - b)} />
              </g>
            )}
          </g>
        );
      })}
      {/* Friday 18 circled; "Mai's back!" in the empty cells two rows below (after the 31st), with a small
          arrow running down the cell border so no date is covered */}
      <ellipse cx={circ.x + cw / 2} cy={circ.y + rh / 2} rx={cw * 0.62} ry={rh * 0.56} fill="none" stroke="#D8302A" strokeWidth={2.6} transform={`rotate(-8 ${circ.x + cw / 2} ${circ.y + rh / 2})`} />
      <path d={`M ${circ.x + cw + 1} ${circ.y + rh * 0.9} Q ${circ.x + cw + 4} ${circ.y + rh * 1.6} ${circ.x + cw + 1} ${circ.y + rh * 2.25}`} stroke="#D8302A" strokeWidth={1.6} fill="none" />
      <path d={`M ${circ.x + cw - 3} ${circ.y + rh * 2.1} l 4 4 l 4 -5`} stroke="#D8302A" strokeWidth={1.6} fill="none" />
      <text x={circ.x + 2} y={circ.y + rh * 2 + rh * 0.78} fontSize={16} fontFamily={CAVEAT} fill="#C8302A" transform={`rotate(-4 ${circ.x} ${circ.y + rh * 2.5})`}>
        {"Mai's back!"}
      </text>
    </g>
  );
};

export const Fridge: React.FC<{ L: KitchenLook; crossedThrough: number; markProgress?: number; open: number }> = ({ L, crossedThrough, markProgress = 1, open }) => {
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
          {[0.3, 0.55, 0.78].map((kk) => (
            <line key={kk} x1={F.x + 12} x2={F.x + F.w - 12} y1={F.y + F.h * kk} y2={F.y + F.h * kk} stroke="#B8C8E0" strokeWidth={3} />
          ))}
          <path d={`M ${F.x} ${ROOM.floorY} L ${F.x + F.w} ${ROOM.floorY} L ${F.x + F.w + 260} ${ROOM.floorY + 200} L ${F.x - 80} ${ROOM.floorY + 200} Z`} fill="#E6F0FF" opacity={0.3 * open} style={{ mixBlendMode: 'screen' }} />
        </g>
      )}
      <g transform={`translate(${dx}, 0)`}>
        <Lit id={sid('fridge')} bbox={{ x: F.x - 10, y: F.y - 10, w: F.w + 20, h: F.h + 20 }} keyGain={0.7}>
          {open > 0 ? (
            <rect x={F.x - 60 * open} y={F.y + 4} width={60 * open + 6} height={F.h - 8} fill="#E2DCC4" stroke="#6A6450" strokeWidth={3} />
          ) : (
            <>
              <rect x={F.x} y={F.y} width={F.w} height={F.h} rx={16} fill="#E6DFC6" stroke="#6A6450" strokeWidth={4} />
              <line x1={F.x + 6} x2={F.x + F.w - 6} y1={F.y + 70} y2={F.y + 70} stroke="#8A8470" strokeWidth={3} />
              <rect x={F.x + F.w - 22} y={F.y + 380} width={10} height={90} rx={4} fill="#B8B09A" stroke="#6A6450" strokeWidth={2} />
              <path d={`M ${F.x + 20} ${F.y + F.h - 40} q 60 10 120 0`} stroke="#B8A880" strokeWidth={6} opacity={0.4} />
              {[[F.x + 22, F.y + 30, '#3A7AC8'], [F.x + 238, F.y + 40, '#E0B030'], [F.x + 26, F.y + 372, '#4A9A5A'], [F.x + 240, F.y + 520, '#C8443A'], [F.x + 40, F.y + 520, '#8A5AC8']].map(([x, y, c], i) => (
                <rect key={i} x={(x as number) - 10} y={(y as number) - 8} width={20} height={16} rx={4} fill={c as string} stroke="#2A2420" strokeWidth={1.5} />
              ))}
              {/* Toronto postcard (top) and a photo of the two of them (bottom) under magnets */}
              <g transform={`translate(${F.x + 74}, ${F.y + 8}) rotate(-3)`}>
                <rect width={110} height={58} fill="#E8A070" stroke="#6A4A30" strokeWidth={2} />
                <rect y={38} width={110} height={20} fill="#3E5A7E" />
                <path d="M 58 38 L 56 10 L 54 10 L 53 4 L 55 0 L 57 4 L 56 10" stroke="#2A2030" strokeWidth={2.2} fill="#2A2030" />
                <text x={6} y={52} fontSize={9} fontFamily={CAVEAT} fill="#F2E6D2">
                  Toronto
                </text>
              </g>
              <g transform={`translate(${F.x + 160}, ${F.y + 372}) rotate(5)`} data-part="photo-them">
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
            <PaperCalendar crossedThrough={crossedThrough} markProgress={markProgress} />
          </HeroProp>
        )}
      </g>
    </g>
  );
};
