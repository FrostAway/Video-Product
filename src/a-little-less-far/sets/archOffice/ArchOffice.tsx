/**
 * <ArchOffice> — Toronto King West architecture studio (~3600 × 1500) + its emergency Stairwell sub-set.
 * Automatically renders the Stairwell sub-set for 'stairsCold' (or stairwell setups) and the Studio otherwise.
 * Must sit inside a VirtualCamera (or SplitStage half) and a LifeProvider; owns its LightProvider.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { PhoneScreen } from '../../cast/props/Phone';
import { DustMotes } from '../../craft/atmos';
import { LightProvider } from '../../craft/light';
import { ARCH_OFFICE_SETUPS_MAP, type ArchOfficeOccluder, type ArchOfficeSetup } from './cameras';
import { WINDOW_SPAN } from './geometry';
import { ArchOfficeIdProvider, useSid } from './ids';
import { TorontoSkyAndCity } from './layers/City';
import { ArchOfficeForeground } from './layers/Foreground';
import { StudioShell } from './layers/StudioShell';
import { FactoryWindows } from './layers/Windows';
import { MaiChair, MaiDeskItems, MaiDeskTop } from './props/MaiDesk';
import { StudioProps } from './props/StudioProps';
import { Stairwell } from './stairwell/Stairwell';
import { archOfficeLights, archOfficeLook, type ArchOfficeVariant } from './variants';

export interface ArchOfficeProps {
  variant: ArchOfficeVariant;
  setup?: ArchOfficeSetup;
  framing?: 'full' | 'half';
  cameraBase?: { x: number; y: number };
  occluder?: { shape: ArchOfficeOccluder; side: 'frame-left' | 'frame-right' } | null;
  globalFrame?: number;
  /** Glass entrance door open amount (studio) or fire door open amount (stairwell), 0..1. */
  doorOpen?: number;
  phoneOnDesk?: PhoneScreen | null;
  uid?: string;
  characters?: React.ReactNode;
  /** Forearms / props drawn on top of Mai's desk surface (behind monitors/items). */
  front?: React.ReactNode;
}

const StudioInterior: React.FC<{
  L: ReturnType<typeof archOfficeLook>;
  setup: ArchOfficeSetup;
  doorOpen: number;
  phoneOnDesk: PhoneScreen | null;
  characters?: React.ReactNode;
  front?: React.ReactNode;
}> = ({ L, setup, doorOpen, phoneOnDesk, characters, front }) => {
  const sid = useSid();
  const isGlassECU = setup === 'glassECU';
  return (
    <g data-part="arch-office-studio">
      <TorontoSkyAndCity L={L} blurCity={isGlassECU} />
      <StudioShell L={L} doorOpen={doorOpen} />
      <FactoryWindows L={L} heroDrop={isGlassECU} />
      <StudioProps L={L} />
      <MaiChair />
      {characters}
      <MaiDeskTop />
      {front}
      <MaiDeskItems L={L} phone={phoneOnDesk} />
      {L.sun > 0 && <DustMotes id={sid('sun-dust')} rect={{ x: WINDOW_SPAN.x - 100, y: 260, w: WINDOW_SPAN.w + 200, h: 720 }} count={24} color="#FFF0CC" />}
    </g>
  );
};

export const ArchOffice: React.FC<ArchOfficeProps> = ({
  variant,
  setup = 'officeWide',
  framing = 'full',
  cameraBase,
  occluder,
  doorOpen = 0,
  phoneOnDesk = null,
  uid = 'main',
  characters,
  front,
}) => {
  const f = useCurrentFrame();
  const L = archOfficeLook(variant);
  const spec = ARCH_OFFICE_SETUPS_MAP[setup];
  const occ = occluder === undefined ? spec.occluder : occluder;
  const base = cameraBase ?? (framing === 'half' ? spec.half : spec.full);
  const rim = L.isStairwell ? '#BFD8D2' : L.sun > 0 ? '#FFE8B8' : '#FFD6A0';

  return (
    <ArchOfficeIdProvider uid={uid}>
      <LightProvider ambient={L.ambient} lights={archOfficeLights(L, f, uid, doorOpen)}>
        <g data-part={`arch-office-${variant}`}>
          {L.isStairwell ? (
            <Stairwell L={L} doorOpen={doorOpen} characters={characters} />
          ) : (
            <StudioInterior L={L} setup={setup} doorOpen={doorOpen} phoneOnDesk={phoneOnDesk} characters={characters} front={front} />
          )}
          {occ && <ArchOfficeForeground shape={occ.shape} side={occ.side} base={base} framing={framing} rim={rim} />}
        </g>
      </LightProvider>
    </ArchOfficeIdProvider>
  );
};
