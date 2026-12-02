/**
 * Mai's desk (hero area of ArchOffice):
 * - Drawn in 3 layers so Mai sits naturally behind the desk with forearms on top:
 *   1) <MaiChair> (before Mai): swivel chair with her red knit scarf draped over the backrest (Sway 163 f)
 *   2) <MaiDeskTop> (after Mai): long warm timber desk surface + legs
 *   3) <MaiDeskItems> (after `front` forearms slot):
 *      - Two monitors with CAD/elevation drawings; photo-booth strip of Mai & Huy (HeroProp) taped to bezel
 *      - Her house model IN PROGRESS (unlit square windows — same small house she holds up in shot 27)
 *      - Vietnamese coffee PHIN filter on a glass, dripping slowly (73 f)
 *      - Small desk clock set to Hanoi time (<Clock city="hanoi">) with a yellow sticky note "HN"
 *      - Tiny potted succulent
 *      - Paper coffee cup + phone leaning against it (screen toward Mai)
 *      - Lunch container (visible in 'lunchBright', shot 25)
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { moodSaturation } from '../../../craft/grade';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { Clock, Sway } from '../../../craft/life/motion';
import { HeroProp, Lit, ObjectOcclusion } from '../../../craft/light';
import type { PhoneScreen } from '../../../cast/props/Phone';
import {
  MAI_CHAIR,
  MAI_CLOCK,
  MAI_CUP,
  MAI_DESK,
  MAI_HOUSE_MODEL,
  MAI_LUNCH,
  MAI_MONITORS,
  MAI_PHIN,
  MAI_PHONE,
  STUDIO,
} from '../geometry';
import { useSid } from '../ids';
import { PERIOD, phaseOf } from '../motion';
import type { ArchOfficeLook } from '../variants';

export const MAI_DESK_TOP = { back: MAI_DESK.topY - 24, front: MAI_DESK.topY };

/** Office chair behind Mai's desk, with her red knit scarf draped over the backrest. */
export const MaiChair: React.FC = () => {
  const sid = useSid();
  const x = MAI_CHAIR.x;
  const seat = MAI_CHAIR.seatY;
  return (
    <Lit id={sid('mai-chair')} bbox={{ x: x - 110, y: seat - 290, w: 220, h: STUDIO.standY - seat + 300 }} keyGain={0.75}>
      <ObjectOcclusion id={sid('ao-mai-chair')} x={x - 85} y={STUDIO.standY - 16} w={170} h={30} spread={14} opacity={0.5} />
      {/* swivel base */}
      <rect x={x - 10} y={seat + 14} width={20} height={STUDIO.standY - seat - 40} fill="#363A40" stroke="#181A1E" strokeWidth={3} />
      <path d={`M ${x - 74} ${STUDIO.standY - 18} L ${x} ${STUDIO.standY - 34} L ${x + 74} ${STUDIO.standY - 18}`} stroke="#2C3036" strokeWidth={10} strokeLinecap="round" fill="none" />
      {/* backrest */}
      <rect x={x - 82} y={seat - 270} width={164} height={210} rx={22} fill="#464E58" stroke="#1E2228" strokeWidth={3.5} />
      {/* red knit scarf draped over the chair back (gentle sway) */}
      <Sway id={sid('chair-scarf')} amplitude={1.4} period={PERIOD.scarfSway} phase={phaseOf('scarf', PERIOD.scarfSway)} pivot={{ x: x + 52, y: seat - 266 }} bbox={{ x: x + 16, y: seat - 270, w: 84, h: 170 }}>
        <path d={`M ${x + 18} ${seat - 268} Q ${x + 56} ${seat - 280} ${x + 84} ${seat - 262} L ${x + 92} ${seat - 118} Q ${x + 68} ${seat - 106} ${x + 48} ${seat - 122} L ${x + 42} ${seat - 228} Z`} fill="#B5332E" stroke="#5A1614" strokeWidth={3} />
        {[seat - 220, seat - 186, seat - 152].map((y) => (
          <line key={y} x1={x + 48} x2={x + 88} y1={y} y2={y + 4} stroke="#8E2522" strokeWidth={3} />
        ))}
      </Sway>
      <rect x={x - 90} y={seat} width={180} height={22} rx={8} fill="#3E454E" stroke="#1E2228" strokeWidth={3} />
    </Lit>
  );
};

/** Mai's desk surface + legs — drawn AFTER Mai so her lap sits behind the desk. */
export const MaiDeskTop: React.FC = () => {
  const sid = useSid();
  const { x, x2, topY } = MAI_DESK;
  return (
    <Lit id={sid('mai-desk')} bbox={{ x: x - 20, y: MAI_DESK_TOP.back - 10, w: x2 - x + 40, h: STUDIO.standY - MAI_DESK_TOP.back + 20 }} keyGain={0.8}>
      <ObjectOcclusion id={sid('ao-mai-desk')} x={x} y={STUDIO.standY - 22} w={x2 - x} h={42} spread={18} opacity={0.55} />
      <rect x={x + 22} y={topY + 20} width={22} height={STUDIO.standY - topY - 12} fill="#34383E" stroke="#16181C" strokeWidth={3} />
      <rect x={x2 - 44} y={topY + 20} width={22} height={STUDIO.standY - topY - 12} fill="#34383E" stroke="#16181C" strokeWidth={3} />
      {/* top plane seen slightly from above + front apron */}
      <path d={`M ${x + 12} ${MAI_DESK_TOP.back} H ${x2 - 12} L ${x2 + 6} ${topY} H ${x - 6} Z`} fill="#CFA97E" stroke="#4E3822" strokeWidth={3.5} />
      <rect x={x - 6} y={topY} width={x2 - x + 12} height={24} rx={2} fill="#B88E62" stroke="#4E3822" strokeWidth={3.5} />
    </Lit>
  );
};

/** Everything ON Mai's desk (drawn after her forearms). */
export const MaiDeskItems: React.FC<{ L: ArchOfficeLook; phone: PhoneScreen | null }> = ({ L, phone }) => {
  const f = useCurrentFrame();
  const sid = useSid();

  // Vietnamese coffee PHIN drip (73 f period)
  const pt = (f + phaseOf('phin', PERIOD.phinDrip)) % PERIOD.phinDrip;
  const dripY = MAI_PHIN.y - 46 + (pt < 28 ? 0 : Math.min(34, (pt - 28) ** 2 * 0.08));
  useLifeMotion(sid('phin-drip'), PERIOD.phinDrip, { x: MAI_PHIN.x - 24, y: MAI_PHIN.y - 84, w: 48, h: 90 });

  return (
    <g data-part="mai-desk-items">
      {/* ---- Two monitors with CAD / elevation drawings */}
      {[MAI_MONITORS.left, MAI_MONITORS.right].map((m, i) => (
        <g key={i} data-part={`monitor-${i}`}>
          <Lit id={sid(`mon-stand-${i}`)} bbox={{ x: m.x, y: m.y, w: m.w, h: MAI_DESK.topY - m.y }} keyGain={0.75}>
            <rect x={m.x + m.w / 2 - 12} y={m.y + m.h} width={24} height={MAI_DESK.topY - (m.y + m.h) - 6} fill="#343A42" stroke="#181C20" strokeWidth={2.5} />
            <rect x={m.x + m.w / 2 - 42} y={MAI_DESK.topY - 12} width={84} height={10} rx={3} fill="#343A42" stroke="#181C20" strokeWidth={2.5} />
          </Lit>
          <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={6} fill="#22262E" stroke="#101216" strokeWidth={3.5} />
          {/* emissive screen */}
          <rect x={m.x + 7} y={m.y + 7} width={m.w - 14} height={m.h - 16} rx={2} fill={L.monitors > 0 ? '#DCEAF6' : '#3C4652'} />
          <path d={`M ${m.x + 16} ${m.y + 78} H ${m.x + m.w - 16} M ${m.x + 30} ${m.y + 78} V ${m.y + 34} L ${m.x + 84} ${m.y + 20} L ${m.x + 138} ${m.y + 34} V ${m.y + 78}`} stroke="#426284" strokeWidth={2} fill="none" opacity={0.75} />
        </g>
      ))}

      {/* ---- Photo-booth strip of Mai & Huy taped to her left monitor bezel (HeroProp) */}
      <HeroProp id={sid('photo-strip')} bbox={{ x: MAI_MONITORS.left.x - 10, y: MAI_MONITORS.left.y + 6, w: 34, h: 92 }} saturationBoost={1 / moodSaturation(L.mood)}>
        <g transform={`translate(${MAI_MONITORS.left.x - 4}, ${MAI_MONITORS.left.y + 10}) rotate(-4)`} data-part="photo-booth-strip">
          <rect width={24} height={82} fill="#F8F4EC" stroke="#5E564C" strokeWidth={1.5} />
          {[6, 30, 54].map((y, i) => (
            <g key={i}>
              <rect x={3} y={y} width={18} height={20} fill={i === 1 ? '#F2B872' : '#9AA6BE'} />
              <circle cx={9} cy={y + 9} r={3.5} fill="#1E2438" />
              <circle cx={15} cy={y + 9} r={3.5} fill="#4A2A1E" />
            </g>
          ))}
          <rect x={4} y={-4} width={16} height={7} fill="#F2E4A8" opacity={0.75} />
        </g>
      </HeroProp>

      {/* ---- Vietnamese coffee PHIN filter on a glass (dripping slowly, 73 f) */}
      <Lit id={sid('phin')} bbox={{ x: MAI_PHIN.x - 28, y: MAI_PHIN.y - 96, w: 56, h: 102 }} keyGain={0.8}>
        {/* glass with condensed milk + dark coffee */}
        <path d={`M ${MAI_PHIN.x - 16} ${MAI_PHIN.y - 46} H ${MAI_PHIN.x + 16} L ${MAI_PHIN.x + 13} ${MAI_PHIN.y} H ${MAI_PHIN.x - 13} Z`} fill="#DDE6EC" fillOpacity={0.55} stroke="#4A545C" strokeWidth={2.5} />
        <rect x={MAI_PHIN.x - 12} y={MAI_PHIN.y - 12} width={24} height={11} fill="#F4ECDA" />
        <rect x={MAI_PHIN.x - 13} y={MAI_PHIN.y - 24} width={26} height={12} fill="#361E12" />
        {/* aluminium phin filter on top */}
        <rect x={MAI_PHIN.x - 20} y={MAI_PHIN.y - 52} width={40} height={6} rx={2} fill="#C6CCD0" stroke="#464C52" strokeWidth={2} />
        <rect x={MAI_PHIN.x - 15} y={MAI_PHIN.y - 78} width={30} height={26} rx={2} fill="#BCC2C6" stroke="#464C52" strokeWidth={2} />
        <rect x={MAI_PHIN.x - 18} y={MAI_PHIN.y - 84} width={36} height={6} rx={2} fill="#C6CCD0" stroke="#464C52" strokeWidth={2} />
        <circle cx={MAI_PHIN.x} cy={MAI_PHIN.y - 87} r={3.5} fill="#5A6066" />
      </Lit>
      {/* slow coffee drop */}
      <ellipse cx={MAI_PHIN.x} cy={dripY} rx={2.2} ry={3.4} fill="#361E12" opacity={0.9} />

      {/* ---- Small desk clock set to Hanoi time with yellow sticky note "HN" */}
      <Lit id={sid('hn-clock')} bbox={{ x: MAI_CLOCK.x - 36, y: MAI_CLOCK.y - 46, w: 84, h: 76 }} keyGain={0.8}>
        <Clock id={sid('desk-clock-hn')} x={MAI_CLOCK.x} y={MAI_CLOCK.y} r={MAI_CLOCK.r} city="hanoi" hanoiHoursAtStart={L.hanoiHours} face="#24304C" rim="#6A768C" hand="#F4EFE2" secondHand="#F4B942" icon="moon" />
        <g transform={`translate(${MAI_CLOCK.x + 14}, ${MAI_CLOCK.y - 36}) rotate(6)`}>
          <rect width={28} height={22} fill="#F6DC6B" stroke="#7A6824" strokeWidth={1.5} />
          <text x={14} y={15} textAnchor="middle" fontSize={12} fontFamily="Arial" fontWeight={700} fill="#2A2418">
            HN
          </text>
        </g>
      </Lit>

      {/* ---- Tiny potted succulent */}
      <Lit id={sid('succulent')} bbox={{ x: MAI_CLOCK.x + 48, y: MAI_DESK.topY - 64, w: 46, h: 64 }} keyGain={0.8}>
        <path d={`M ${MAI_CLOCK.x + 58} ${MAI_DESK.topY - 26} H ${MAI_CLOCK.x + 84} L ${MAI_CLOCK.x + 80} ${MAI_DESK.topY - 4} H ${MAI_CLOCK.x + 62} Z`} fill="#C66E4E" stroke="#4E2616" strokeWidth={2} />
        <ellipse cx={MAI_CLOCK.x + 71} cy={MAI_DESK.topY - 34} rx={12} ry={9} fill="#588C5E" stroke="#223E26" strokeWidth={2} />
        <ellipse cx={MAI_CLOCK.x + 64} cy={MAI_DESK.topY - 38} rx={7} ry={5} fill="#6CA472" stroke="#223E26" strokeWidth={1.5} />
        <ellipse cx={MAI_CLOCK.x + 78} cy={MAI_DESK.topY - 38} rx={7} ry={5} fill="#6CA472" stroke="#223E26" strokeWidth={1.5} />
      </Lit>

      {/* ---- Mai's house model IN PROGRESS (unlit square windows — same house as shot 27) */}
      <Lit id={sid('house-model')} bbox={{ x: MAI_HOUSE_MODEL.x - 56, y: MAI_HOUSE_MODEL.y - 90, w: 112, h: 96 }} keyGain={0.85}>
        <g data-part="mai-house-model-wip" transform={`translate(${MAI_HOUSE_MODEL.x}, ${MAI_HOUSE_MODEL.y})`}>
          {/* foam-board base */}
          <rect x={-48} y={-6} width={96} height={8} rx={2} fill="#EAE4D8" stroke="#645E54" strokeWidth={2} />
          {/* walls */}
          <rect x={-36} y={-54} width={72} height={48} fill="#F2EEE6" stroke="#5A544A" strokeWidth={2.5} />
          {/* gable roof */}
          <path d="M -42 -54 L 0 -84 L 42 -54 Z" fill="#D9D2C4" stroke="#5A544A" strokeWidth={2.5} />
          {/* two square UNLIT windows + tiny door */}
          <rect x={-26} y={-42} width={16} height={16} fill="#6C747E" stroke="#3A4048" strokeWidth={2} />
          <rect x={10} y={-42} width={16} height={16} fill="#6C747E" stroke="#3A4048" strokeWidth={2} />
          <rect x={-6} y={-24} width={12} height={18} fill="#A89E8E" stroke="#5A544A" strokeWidth={2} />
        </g>
      </Lit>

      {/* ---- Paper coffee cup + phone leaning against it */}
      <Lit id={sid('paper-cup')} bbox={{ x: MAI_CUP.x - 28, y: MAI_CUP.y - 70, w: 56, h: 74 }} keyGain={0.8}>
        <path d={`M ${MAI_CUP.x - 18} ${MAI_CUP.y - 52} H ${MAI_CUP.x + 18} L ${MAI_CUP.x + 14} ${MAI_CUP.y} H ${MAI_CUP.x - 14} Z`} fill="#F4F1EA" stroke="#5A544A" strokeWidth={2.5} />
        <path d={`M ${MAI_CUP.x - 16} ${MAI_CUP.y - 34} H ${MAI_CUP.x + 16} L ${MAI_CUP.x + 15} ${MAI_CUP.y - 14} H ${MAI_CUP.x - 15} Z`} fill="#B98A5A" stroke="#5E4224" strokeWidth={2} />
        <rect x={MAI_CUP.x - 20} y={MAI_CUP.y - 59} width={40} height={8} rx={3} fill="#FFFFFF" stroke="#5A544A" strokeWidth={2} />
      </Lit>

      {phone && (
        <g transform={`translate(${MAI_PHONE.x}, ${MAI_PHONE.y}) rotate(-10)`} data-part="phone-on-desk">
          <rect x={-11} y={-22} width={22} height={44} rx={4} fill="#2A2E38" stroke="#12141A" strokeWidth={2} />
          <path d="M 11 -20 V 18" stroke="#D2E6FF" strokeWidth={2.2} opacity={0.6 + 0.15 * Math.sin(f * 0.35)} />
        </g>
      )}

      {/* ---- Lunch container (visible in lunchBright, shot 25) */}
      {L.lunch && (
        <Lit id={sid('lunch-box')} bbox={{ x: MAI_LUNCH.x - 58, y: MAI_LUNCH.y - 42, w: 116, h: 48 }} keyGain={0.85}>
          <g data-part="lunch-container" transform={`translate(${MAI_LUNCH.x}, ${MAI_LUNCH.y})`}>
            <rect x={-44} y={-24} width={88} height={24} rx={5} fill="#E6EEF2" stroke="#4A5C68" strokeWidth={2.5} />
            <rect x={-38} y={-28} width={76} height={8} rx={3} fill="#E89C56" stroke="#6E441E" strokeWidth={2} />
            <line x1={-32} y1={-30} x2={46} y2={-36} stroke="#C8A070" strokeWidth={3.5} strokeLinecap="round" />
            <line x1={-30} y1={-26} x2={46} y2={-32} stroke="#B89060" strokeWidth={3.5} strokeLinecap="round" />
          </g>
        </Lit>
      )}
    </g>
  );
};
