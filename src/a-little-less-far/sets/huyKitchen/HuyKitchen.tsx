/**
 * <HuyKitchen> — the narrow kitchen at the back of Huy's tube house (4th floor). One world canvas
 * (~2800 × 1500); cameras frame its corners (cameras.ts). Same patterns as <HuyRoom>.
 *
 * Layers far → near: L0 sky strip [0.05] · L1 alley (opposite wall, neighbour cooking, balcony plants,
 * cables, dangling bulb) [0.2] · L2 louvre window + grille + chili plant [wall plane] · L3 kitchen (shell,
 * fridge + calendar, counter, shelf, eating corner, bulb + moths, gecko) · characters slot · `front` slot ·
 * L4 occluder [1.4].
 * Must sit inside a VirtualCamera (or a SplitStage half) and a LifeProvider; owns its LightProvider.
 * `dayIndex` drives the 'dayCycle' variant (shot 33: one step per beat) and adds one red X per step.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { PhoneScreen } from '../../cast/props/Phone';
import { LightProvider, LightSource } from '../../craft/light';
import { KITCHEN_SETUPS, type HuyKitchenOccluder, type HuyKitchenSetup } from './cameras';
import { STOVE, GECKO_ZONE, RICE_COOKER, COUNTER } from './geometry';
import { KitchenIdProvider, useSid } from './ids';
import { Alley, SkyStrip } from './layers/Alley';
import { KitchenForeground } from './layers/Foreground';
import { Gecko, KitchenShell, LouvreWindow } from './layers/Shell';
import { Counter } from './props/Counter';
import { Bulb, EatingCorner, Shelf } from './props/Corner';
import { Fridge } from './props/Fridge';
import { kitchenLights, kitchenLook, type HuyKitchenVariant, type KitchenLook } from './variants';

export interface HuyKitchenProps {
  variant: HuyKitchenVariant;
  /** Day step for 'dayCycle' (one per beat in shot 33); also adds one crossed day per step. */
  dayIndex?: number;
  setup?: HuyKitchenSetup;
  framing?: 'full' | 'half';
  /** The camera pose actually used, when it differs from the setup's static pose. */
  cameraBase?: { x: number; y: number };
  occluder?: { shape: HuyKitchenOccluder; side: 'frame-left' | 'frame-right' } | null;
  globalFrame?: number;
  /** Days already crossed on the calendar before `dayIndex` steps (default 9). */
  crossed?: number;
  /** Fridge door open 0..1 (cold light spill). */
  fridgeOpen?: number;
  phoneAtKettle?: PhoneScreen | null;
  phoneOnTable?: PhoneScreen | null;
  /** Steam over the noodle bowl 0..1 (cold and untouched by shot 31). Default: the variant's warmth. */
  noodleSteam?: number;
  uid?: string;
  characters?: React.ReactNode;
  front?: React.ReactNode;
}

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

export const HuyKitchen: React.FC<HuyKitchenProps> = ({ variant, dayIndex = 0, setup = 'wide', framing = 'full', cameraBase, occluder, globalFrame = 0, crossed = 9, fridgeOpen = 0, phoneAtKettle = null, phoneOnTable = null, noodleSteam, uid = 'main', characters, front }) => {
  const f = useCurrentFrame();
  const L = kitchenLook(variant, dayIndex);
  const spec = KITCHEN_SETUPS[setup];
  const occ = occluder === undefined ? spec.occluder : occluder;
  const base = cameraBase ?? (framing === 'half' ? spec.half : spec.full);
  const steam = noodleSteam ?? (variant === 'nightBright' ? 1 : variant === 'bottom' ? 0 : 0.6);
  const days = Math.min(17, crossed + (variant === 'dayCycle' ? dayIndex : 0));
  return (
    <KitchenIdProvider uid={uid}>
      <LightProvider ambient={L.ambient} lights={kitchenLights(L, f, uid)}>
        <g data-part={`huy-kitchen-${variant}`}>
          <SkyStrip L={L} />
          <Alley L={L} />
          <KitchenShell L={L} />
          <LouvreWindow L={L} />
          <Gecko x0={GECKO_ZONE.x0} x1={GECKO_ZONE.x1} y={GECKO_ZONE.y} />
          <Fridge L={L} crossed={days} open={fridgeOpen} />
          <Counter L={L} phoneAtKettle={phoneAtKettle} />
          <KitchenSmallLights L={L} />
          <Shelf />
          <EatingCorner L={L} steam={steam} phoneOnTable={phoneOnTable} stool />
          <Bulb L={L} globalFrame={globalFrame} />
          {characters}
          {front}
          {occ && <KitchenForeground shape={occ.shape} side={occ.side} base={base} framing={framing} rim={L.bulb > 0 ? '#FFC277' : '#C8D6FF'} />}
        </g>
      </LightProvider>
    </KitchenIdProvider>
  );
};
