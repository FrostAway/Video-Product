/**
 * The counter run under the alley window. Storytelling props:
 * - 2-burner gas stove, BLUE FLAME under the pot (flicker — emissive, not lit);
 * - small pot of boiling water: lid rattling gently (47 f), Steam;
 * - dented aluminium kettle (the phone gets propped against it in shots 5–6);
 * - rice cooker with a glowing orange "keep warm" light;
 * - cutting board leaning on the tiles, chopstick holder, fish-sauce and chili-sauce bottles;
 * - small sink with a dripping tap (59 f), plastic dish rack;
 * - below: a printed-cloth curtain half hiding the red gas cylinder, a plastic basin.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Steam } from '../../../craft/atmos';
import { useLifeMotion } from '../../../craft/life/LifeContext';
import { flicker } from '../../../craft/life/motion';
import { Lit, ObjectOcclusion } from '../../../craft/light';
import { Phone, type PhoneScreen } from '../../../cast/props/Phone';
import { COUNTER, DISH_RACK, KETTLE, POT, RICE_COOKER, ROOM, SINK, STOVE } from '../geometry';
import { useSid } from '../ids';
import { PERIOD } from '../motion';
import type { KitchenLook } from '../variants';

const TOP = COUNTER.topY;
/** Where the phone leans against the kettle, screen toward Huy (frame-left). */
export const KETTLE_PHONE = { x: KETTLE.x - 58, y: TOP - 30 };

const Flame: React.FC<{ x: number; level: number; seed: string }> = ({ x, level, seed }) => {
  const f = useCurrentFrame();
  if (level <= 0) return null;
  const k = flicker('candle', f, seed) * level;
  return (
    <g data-part="gas-flame" style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: 9 }, (_, i) => {
        const dx = (i - 4) * 9;
        const h = (10 + 6 * Math.sin(f * 0.9 + i * 1.7)) * k;
        return <path key={i} d={`M ${x + dx - 3} ${TOP - 18} Q ${x + dx} ${TOP - 18 - h * 1.4} ${x + dx + 3} ${TOP - 18} Z`} fill="#6FA8FF" opacity={0.85} />;
      })}
      <ellipse cx={x} cy={TOP - 18} rx={46} ry={6} fill="#A8C8FF" opacity={0.5 * k} />
    </g>
  );
};

export const Counter: React.FC<{ L: KitchenLook; phoneAtKettle: PhoneScreen | null }> = ({ L, phoneAtKettle }) => {
  const f = useCurrentFrame();
  const sid = useSid();
  // pot lid rattles while boiling
  const lidT = f % PERIOD.lid;
  const lidUp = L.boil > 0 && lidT < 8 ? Math.sin((lidT / 8) * Math.PI) * 3 * L.boil : 0;
  useLifeMotion(sid('lid'), PERIOD.lid, { x: POT.x - 70, y: TOP - 120, w: 140, h: 120 }, L.boil > 0);
  // tap drip every 59 f
  const dt = f % PERIOD.drip;
  const dripY = SINK.tapX ? 778 + (dt < 22 ? 0 : (dt - 22) ** 2 * 0.09) : 0;
  useLifeMotion(sid('drip'), PERIOD.drip, { x: SINK.tapX - 20, y: 760, w: 40, h: 120 });
  const flameLevel = L.flame;
  return (
    <g data-part="counter">
      {/* below the counter: cloth curtain + gas cylinder peeking out, basin */}
      <ObjectOcclusion id={sid('ao-under')} x={COUNTER.x} y={TOP + 20} w={COUNTER.x2 - COUNTER.x} h={ROOM.floorY - TOP - 20} spread={10} opacity={0.5} />
      <Lit id={sid('under')} bbox={{ x: COUNTER.x, y: TOP, w: COUNTER.x2 - COUNTER.x, h: ROOM.floorY - TOP + 20 }} keyGain={0.6}>
        <rect x={COUNTER.x} y={TOP + 24} width={COUNTER.x2 - COUNTER.x} height={ROOM.floorY - TOP - 24} fill="#5A4A3E" />
        <rect x={STOVE.x + 120} y={TOP + 120} width={110} height={210} rx={30} fill="#C83A2A" stroke="#5A1A10" strokeWidth={4} />
        <rect x={STOVE.x + 150} y={TOP + 96} width={50} height={30} rx={6} fill="#8A8A8A" stroke="#3A3A3A" strokeWidth={3} />
        {/* printed cloth curtain (a gap shows the cylinder) */}
        <path d={`M ${COUNTER.x + 10} ${TOP + 30} H ${STOVE.x + 130} Q ${STOVE.x + 140} ${TOP + 180} ${STOVE.x + 120} ${ROOM.floorY - 10} H ${COUNTER.x + 10} Z`} fill="#3E6A9A" stroke="#1E3450" strokeWidth={3} />
        <path d={`M ${STOVE.x + 220} ${TOP + 30} H ${COUNTER.x2 - 20} V ${ROOM.floorY - 10} H ${STOVE.x + 230} Q ${STOVE.x + 214} ${TOP + 200} ${STOVE.x + 220} ${TOP + 30} Z`} fill="#3E6A9A" stroke="#1E3450" strokeWidth={3} />
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={COUNTER.x + 40 + ((i * 97) % (COUNTER.x2 - COUNTER.x - 60))} cy={TOP + 60 + ((i * 53) % 240)} r={9} fill="#F2E6B0" opacity={0.7} />
        ))}
        <ellipse cx={(SINK.x + SINK.x2) / 2} cy={ROOM.floorY + 20} rx={110} ry={26} fill="#4E8ABF" stroke="#1E3A58" strokeWidth={3} />
        {/* counter top */}
        <rect x={COUNTER.x - 10} y={TOP} width={COUNTER.x2 - COUNTER.x + 20} height={26} fill="#8A8478" stroke="#3A3630" strokeWidth={4} />
      </Lit>
      {/* stove body + knobs */}
      <Lit id={sid('stove')} bbox={{ x: STOVE.x - 10, y: TOP - 40, w: STOVE.x2 - STOVE.x + 20, h: 80 }} keyGain={0.6}>
        <rect x={STOVE.x} y={TOP - 22} width={STOVE.x2 - STOVE.x} height={26} rx={4} fill="#3A3E44" stroke="#14161A" strokeWidth={3} />
        {STOVE.burners.map((bx) => (
          <ellipse key={bx} cx={bx} cy={TOP - 22} rx={52} ry={7} fill="#1E2024" />
        ))}
        {STOVE.burners.map((bx) => (
          <circle key={`k${bx}`} cx={bx} cy={TOP - 8} r={7} fill="#C8C4BA" stroke="#3A3630" strokeWidth={2} />
        ))}
      </Lit>
      <Flame x={STOVE.burners[0]} level={flameLevel} seed={sid('flame')} />
      {/* pot (boiling) + kettle */}
      <Lit id={sid('pot')} bbox={{ x: POT.x - 80, y: TOP - 140, w: 160, h: 130 }} keyGain={0.8}>
        <path d={`M ${POT.x - POT.w / 2} ${TOP - 22 - POT.h} L ${POT.x - POT.w / 2 + 6} ${TOP - 22} H ${POT.x + POT.w / 2 - 6} L ${POT.x + POT.w / 2} ${TOP - 22 - POT.h} Z`} fill="#A8A8A4" stroke="#3A3A38" strokeWidth={3} />
        <path d={`M ${POT.x - POT.w / 2 - 18} ${TOP - 20 - POT.h} h 18 M ${POT.x + POT.w / 2} ${TOP - 20 - POT.h} h 18`} stroke="#3A3A38" strokeWidth={6} strokeLinecap="round" />
        <g transform={`translate(0, ${-lidUp}) rotate(${lidUp * 0.8} ${POT.x} ${TOP - 22 - POT.h})`}>
          <ellipse cx={POT.x} cy={TOP - 24 - POT.h} rx={POT.w / 2 + 4} ry={8} fill="#B8B8B4" stroke="#3A3A38" strokeWidth={3} />
          <circle cx={POT.x} cy={TOP - 34 - POT.h} r={6} fill="#2A2A28" />
        </g>
        {/* kettle: dented aluminium */}
        <path d={`M ${KETTLE.x - 48} ${TOP - 22} Q ${KETTLE.x - 56} ${TOP - 90} ${KETTLE.x} ${TOP - 96} Q ${KETTLE.x + 56} ${TOP - 90} ${KETTLE.x + 48} ${TOP - 22} Z`} fill="#B8BCC0" stroke="#3A3E42" strokeWidth={3} />
        <path d={`M ${KETTLE.x + 44} ${TOP - 60} q 34 -10 44 -36`} stroke="#3A3E42" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M ${KETTLE.x - 30} ${TOP - 104} Q ${KETTLE.x} ${TOP - 140} ${KETTLE.x + 30} ${TOP - 104}`} stroke="#2A2A2A" strokeWidth={6} fill="none" />
        <path d={`M ${KETTLE.x - 20} ${TOP - 60} q 8 -6 16 0`} stroke="#7A7E82" strokeWidth={3} fill="none" />
      </Lit>
      {L.boil > 0 && <Steam id={sid('pot-steam')} anchor={{ x: POT.x, y: TOP - 30 - POT.h }} height={220} ribbons={5} setId="hk-kitchen" />}
      {phoneAtKettle && (
        // propped against the kettle, screen toward Huy (frame-left), leaning back ~20°
        <g transform={`translate(${KETTLE_PHONE.x}, ${KETTLE_PHONE.y}) rotate(-14) scale(0.7, 1)`} data-part="phone-at-kettle">
          <Phone screen={phoneAtKettle} width={22} frame={f} />
        </g>
      )}
      {/* rice cooker (keep-warm light is emissive), cutting board, chopstick holder */}
      <Lit id={sid('rice')} bbox={{ x: RICE_COOKER.x - 10, y: RICE_COOKER.y - 20, w: 290, h: 110 }} keyGain={0.7}>
        <path d={`M ${RICE_COOKER.x} ${TOP} L ${RICE_COOKER.x + 4} ${RICE_COOKER.y + 14} Q ${RICE_COOKER.x + 55} ${RICE_COOKER.y - 10} ${RICE_COOKER.x + RICE_COOKER.w - 4} ${RICE_COOKER.y + 14} L ${RICE_COOKER.x + RICE_COOKER.w} ${TOP} Z`} fill="#F2EEE6" stroke="#5A5650" strokeWidth={3} />
        <path d={`M ${RICE_COOKER.x + 6} ${RICE_COOKER.y + 30} H ${RICE_COOKER.x + RICE_COOKER.w - 6}`} stroke="#C8A070" strokeWidth={4} />
        <rect x={1160} y={TOP - 150} width={104} height={150} rx={14} fill="#C8A070" stroke="#6A4A24" strokeWidth={3} transform={`rotate(-6 1210 ${TOP})`} />
        <rect x={1272} y={TOP - 52} width={30} height={52} rx={4} fill="#4A8A5A" stroke="#1E3A24" strokeWidth={2.5} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={1278 + i * 6} y1={TOP - 50} x2={1276 + i * 7} y2={TOP - 96} stroke="#D8C8A0" strokeWidth={3} />
        ))}
      </Lit>
      {L.riceCooker > 0 && <circle cx={RICE_COOKER.x + 80} cy={RICE_COOKER.y + 48} r={4.5} fill="#FF9A40" opacity={0.6 + 0.4 * L.riceCooker} />}
      {/* sink + tap + drip, dish rack, sauces */}
      <Lit id={sid('sink')} bbox={{ x: SINK.x - 10, y: 740, w: 600, h: 130 }} keyGain={0.7}>
        <rect x={SINK.x} y={TOP - 4} width={SINK.x2 - SINK.x} height={16} rx={4} fill="#9AA0A4" stroke="#3A3E42" strokeWidth={3} />
        <path d={`M ${SINK.tapX} ${TOP - 4} V 770 Q ${SINK.tapX} 750 ${SINK.tapX + 22} 750 H ${SINK.tapX + 30} V 774`} stroke="#B8BCC0" strokeWidth={9} fill="none" strokeLinecap="round" />
        <rect x={SINK.tapX - 16} y={TOP - 28} width={22} height={10} rx={3} fill="#C8443A" />
        <g data-part="dish-rack">
          <rect x={DISH_RACK.x} y={TOP - 70} width={DISH_RACK.x2 - DISH_RACK.x} height={70} rx={6} fill="none" stroke="#4E9ABF" strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={DISH_RACK.x + 34 + i * 40} cy={TOP - 52} rx={20} ry={30} fill="#F2EEE6" stroke="#5A5650" strokeWidth={2.5} />
          ))}
        </g>
        <g data-part="sauces">
          <path d={`M 1826 ${TOP} V ${TOP - 70} q 0 -10 8 -16 V ${TOP - 108} h 12 V ${TOP - 86} q 8 6 8 16 V ${TOP} Z`} fill="#8A4E1E" opacity={0.85} stroke="#3A1E0A" strokeWidth={2.5} />
          <rect x={1824} y={TOP - 56} width={30} height={22} fill="#E8D8A0" />
          <path d={`M 1868 ${TOP} V ${TOP - 60} q 0 -8 8 -12 V ${TOP - 90} h 10 V ${TOP - 72} q 8 4 8 12 V ${TOP} Z`} fill="#C8302A" stroke="#5A1010" strokeWidth={2.5} />
        </g>
      </Lit>
      <ellipse cx={SINK.tapX + 30} cy={dripY} rx={3} ry={4.5} fill="#C8DCF0" opacity={0.85} />
    </g>
  );
};
