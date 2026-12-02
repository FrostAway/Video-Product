/**
 * <HuyKitchen> — the narrow kitchen at the back of Huy's tube house (4th floor). One world canvas; cameras
 * frame its corners (cameras.ts). Same patterns as <HuyRoom>.
 *
 * Layers far → near: L0 sky strip [0.05] · L1 alley (opposite wall, neighbour cooking, balcony plants,
 * cables, dangling bulb) [0.2] · L2 louvre window + grille + chili plant [wall plane] · L3 kitchen (shell,
 * fridge + calendar, counter run + wall details, shelf wall, dining chair) · characters slot · dining table ·
 * `front` slot (his forearms / chopsticks over the table) · table items · L4 occluder [1.4].
 * Must sit inside a VirtualCamera (or a SplitStage half) and a LifeProvider; owns its LightProvider.
 * Calendar: `crossedThrough` follows the story (variant default, CALENDAR_STORY); in 'dayCycle' `dayIndex`
 * adds one red X per beat and `markProgress` (0..1) draws the newest one in (~6 frames).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { PhoneScreen } from '../../cast/props/Phone';
import { LightProvider, LightSource } from '../../craft/light';
import { KITCHEN_SETUPS, type HuyKitchenOccluder, type HuyKitchenSetup } from './cameras';
import { CALENDAR, COUNTER, FRIDGE, GECKO_ZONES, RICE_COOKER, SINK, STOVE, type GeckoZone } from './geometry';
import { KitchenIdProvider, useSid } from './ids';
import { Alley, SkyStrip } from './layers/Alley';
import { KitchenForeground } from './layers/Foreground';
import { Gecko, KitchenShell, LouvreWindow } from './layers/Shell';
import { Counter } from './props/Counter';
import { Bulb, DiningChair, DiningTable, Shelf, TableItems } from './props/Corner';
import { Fridge } from './props/Fridge';
import { MothShadow, StrayMoth, Wisps } from './props/LifeDetails';
import { kitchenLights, kitchenLook, type HuyKitchenVariant, type KitchenLook } from './variants';

export interface HuyKitchenProps {
  variant: HuyKitchenVariant;
  /** Day step for 'dayCycle' (one per beat in shot 33). */
  dayIndex?: number;
  /** 0..1 progress of the newest red X (dayCycle: frames since the beat / 6). */
  markProgress?: number;
  /** Override the story's last crossed day. */
  crossedThrough?: number;
  setup?: HuyKitchenSetup;
  framing?: 'full' | 'half';
  cameraBase?: { x: number; y: number };
  occluder?: { shape: HuyKitchenOccluder; side: 'frame-left' | 'frame-right' } | null;
  globalFrame?: number;
  fridgeOpen?: number;
  phoneAtKettle?: PhoneScreen | null;
  phoneOnTable?: PhoneScreen | null;
  /** Steam over the noodle bowl 0..1 (cold and untouched by shot 31). Default from the variant. */
  noodleSteam?: number;
  /** Where the gecko is (the shot picks the spot in frame). */
  gecko?: GeckoZone;
  uid?: string;
  characters?: React.ReactNode;
  front?: React.ReactNode;
}

const GECKO_FOR_SETUP: Record<HuyKitchenSetup, GeckoZone> = {
  wide: 'bulb',
  stove: 'bulb',
  fridgeCalendar: 'bulb',
  calendarECU: 'bulb',
  tableEat: 'shelfWall',
  floorCorner: 'sinkTiles',
};

/** Flame + rice-cooker lights (they register in the LightProvider for characters and <Lit> objects). */
const KitchenSmallLights: React.FC<{ L: KitchenLook }> = ({ L }) => {
  const sid = useSid();
  return (
    <>
      {L.flame > 0 && <LightSource id={sid('flame')} kind="candle" x={STOVE.burners[0]} y={COUNTER.topY - 30} color="#6FA8FF" intensity={0.55 * L.flame} radius={170} flicker="candle" />}
      {L.riceCooker > 0 && <LightSource id={sid('rice')} kind="candle" x={RICE_COOKER.x + 80} y={RICE_COOKER.y + 48} color="#FF9A40" intensity={0.35 * L.riceCooker} radius={60} />}
    </>
  );
};

export const HuyKitchen: React.FC<HuyKitchenProps> = ({
  variant,
  dayIndex = 0,
  markProgress = 1,
  crossedThrough,
  setup = 'wide',
  framing = 'full',
  cameraBase,
  occluder,
  fridgeOpen = 0,
  phoneAtKettle = null,
  phoneOnTable = null,
  noodleSteam,
  gecko,
  uid = 'main',
  characters,
  front,
}) => {
  const f = useCurrentFrame();
  const L = kitchenLook(variant, dayIndex);
  const spec = KITCHEN_SETUPS[setup];
  const occ = occluder === undefined ? spec.occluder : occluder;
  const base = cameraBase ?? (framing === 'half' ? spec.half : spec.full);
  const steam = noodleSteam ?? (variant === 'nightBright' ? 1 : variant === 'bottom' ? 0 : 0.6);
  const crossed = crossedThrough ?? L.crossedThrough;
  const zone = GECKO_ZONES[gecko ?? GECKO_FOR_SETUP[setup]];
  return (
    <KitchenIdProvider uid={uid}>
      <LightProvider ambient={L.ambient} lights={kitchenLights(L, f, uid)}>
        <g data-part={`huy-kitchen-${variant}`}>
          <SkyStrip L={L} />
          <Alley L={L} />
          <KitchenShell L={L} />
          <LouvreWindow L={L} />
          <Gecko x0={zone.x0} x1={zone.x1} y={zone.y} />
          <Fridge L={L} crossedThrough={crossed} markProgress={variant === 'dayCycle' && dayIndex > 0 ? markProgress : 1} open={fridgeOpen} />
          <MothShadow rect={CALENDAR} on={L.bulb > 0} />
          <Wisps x={FRIDGE.x + FRIDGE.w - 20} y={CALENDAR.y + 40} w={110} h={CALENDAR.h} />
          <Counter L={L} phoneAtKettle={phoneAtKettle} />
          <KitchenSmallLights L={L} />
          <Shelf today={crossed + 1} />
          <DiningChair />
          <Bulb L={L} />
          <StrayMoth x={SINK.tapX + 40} y={COUNTER.topY - 170} on={L.bulb > 0} />
          {characters}
          <DiningTable />
          {front}
          <TableItems steam={steam} phone={phoneOnTable} warm={L.warmBoost > 0} />
          {occ && <KitchenForeground shape={occ.shape} side={occ.side} base={base} framing={framing} rim={L.bulb > 0 ? '#FFC277' : '#C8D6FF'} />}
        </g>
      </LightProvider>
    </KitchenIdProvider>
  );
};
