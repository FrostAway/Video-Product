/**
 * <HuyRoom> — Huy's rented room, 4th floor of an old tube house near Long Bien bridge (Ha Noi).
 * One world canvas (≈3600 × 1500); cameras frame its corners (see cameras.ts).
 *
 * Layer stack, far → near:
 *  L0 Sky [z 0.05] · L1 Skyline + Long Bien bridge [0.15] · L2 neighbour wall, cables, laundry [0.35]
 *  · L3 window, grille, pothos, curtain, fairy lights [wall plane] · L4 room shell + props + lights
 *  · characters (your `characters` slot) · duvet over Huy when `huyInBed` · `front` slot · L5 occluder [1.4].
 *
 * Must sit inside a VirtualCamera (or a SplitStage half) and a LifeProvider. Owns its LightProvider
 * (ambient + lights of the variant), so characters passed as children are lit by the room.
 * Frames: local frame from useCurrentFrame() (set life); `globalFrame` (film frame) for beat/energy.
 */
import React from 'react';
import type { PhoneScreen } from '../../cast/props/Phone';
import { LightProvider } from '../../craft/light';
import { CAMERA_SETUPS, type HuyRoomOccluder, type HuyRoomSetup } from './cameras';
import { SetIdProvider } from './ids';
import { FairyBokehTop, ForegroundL5 } from './layers/Foreground';
import type { LyingSockets } from '@pinla/character-kit/interaction';
import { HuyRoomAfterLights, HuyRoomLights } from './layers/Lights';
import { DepthBlur } from '../../craft/depth';
import { ROOM } from './geometry';
import { NeighborWall } from './layers/NeighborWall';
import { RoomShell } from './layers/RoomShell';
import { Sky } from './layers/Sky';
import { Skyline } from './layers/Skyline';
import { WindowL3 } from './layers/Window';
import { BedBack, Duvet } from './props/BedZone';
import { DeskZone } from './props/DeskZone';
import { DoorZone, type SweaterOnHook } from './props/DoorZone';
import { FloorZone } from './props/FloorZone';
import { VARIANTS, huyRoomLights, type HuyRoomVariant } from './variants';

export interface HuyRoomProps {
  variant: HuyRoomVariant;
  /** Camera setup in use: picks the L5 occluder and its parallax base. */
  setup?: HuyRoomSetup;
  /** 'full' or 'half' composition of the setup (the occluder's parallax base). */
  framing?: 'full' | 'half';
  /** The camera pose actually used, when it differs from the setup's static pose (computed framings). */
  cameraBase?: { x: number; y: number };
  /** Override / hide the setup's foreground occluder. */
  occluder?: { shape: HuyRoomOccluder; side: 'frame-left' | 'frame-right' } | null;
  /** Hanoi story time at frame 0 (defaults to the variant's). */
  hanoiHours?: number;
  /** Film frame for beat-synced reactions (defaults to 0 → no pulse). */
  globalFrame?: number;
  sweater?: SweaterOnHook;
  /** Phone lying on the nightstand (shot 39) and its screen, or null. */
  phoneOnStand?: PhoneScreen | null;
  /** Huy lies in bed: the duvet is drawn over the `characters` slot … */
  huyInBed?: boolean;
  /** … draped along his body (kit KR-10 getLyingSockets of the lying character). */
  duvetBody?: LyingSockets;
  /** Close shots under lit fairy lights: warm out-of-focus bokeh along the top edge of the frame. */
  fairyBokehTop?: boolean;
  /** Desk chair visible. */
  chair?: boolean;
  /** Background out of focus: Gaussian std (≤ 6) on the whole set behind the characters (reverse shots). */
  defocus?: number;
  /** Darken the set behind the characters (0..1) — e.g. deskReverse in 'crack', where the monitor is the only key. */
  backgroundDim?: number;
  /** Unique per on-screen instance (svg ids). */
  uid?: string;
  /** Characters (lit by the room). */
  characters?: React.ReactNode;
  /** Anything in front of the characters (props in hands are part of the characters). */
  front?: React.ReactNode;
}

export const HuyRoom: React.FC<HuyRoomProps> = ({ variant, setup = 'wide', framing = 'full', cameraBase, occluder, hanoiHours, globalFrame = 0, sweater = 'hanging', phoneOnStand = null, huyInBed = false, duvetBody, fairyBokehTop = false, chair = true, defocus = 0, backgroundDim = 0, uid = 'main', characters, front }) => {
  const v = VARIANTS[variant];
  const spec = CAMERA_SETUPS[setup];
  const occ = occluder === undefined ? spec.occluder : occluder;
  const base = cameraBase ?? (framing === 'half' ? spec.half : spec.full);
  return (
    <SetIdProvider uid={uid}>
      <LightProvider ambient={v.ambient} lights={huyRoomLights(v)}>
        <g data-part={`huy-room-${variant}`}>
          <DepthBlur id={`hr-${uid}-defocus`} std={defocus} rect={{ x: ROOM.minX - 300, y: ROOM.minY - 300, w: ROOM.maxX - ROOM.minX + 600, h: ROOM.maxY - ROOM.minY + 600 }}>
            <Sky v={v} />
            <Skyline v={v} />
            <NeighborWall v={v} />
            <RoomShell v={v} />
            <WindowL3 v={v} />
            <DoorZone v={v} sweater={sweater} />
            <BedBack v={v} phoneOnStand={phoneOnStand} />
            {!huyInBed && <Duvet v={v} />}
            <FloorZone />
            <DeskZone v={v} hanoiHours={hanoiHours ?? v.hanoiHours} chair={chair} />
            <HuyRoomLights v={v} globalFrame={globalFrame} />
            {backgroundDim > 0 && <rect x={ROOM.minX - 300} y={ROOM.minY - 300} width={ROOM.maxX - ROOM.minX + 600} height={ROOM.maxY - ROOM.minY + 600} fill="#0B0F1C" opacity={backgroundDim} style={{ mixBlendMode: 'multiply' }} />}
          </DepthBlur>
          {characters}
          {huyInBed && <Duvet v={v} body={duvetBody} />}
          {front}
          <HuyRoomAfterLights v={v} />
          {fairyBokehTop && v.fairy > 0 && <FairyBokehTop intensity={v.fairy} />}
          {occ && <ForegroundL5 shape={occ.shape} side={occ.side} base={base} framing={framing} rim={v.lamp > 0 ? '#FFC877' : v.fairy > 0 ? '#FFB86B' : '#9FB8FF'} />}
        </g>
      </LightProvider>
    </SetIdProvider>
  );
};
