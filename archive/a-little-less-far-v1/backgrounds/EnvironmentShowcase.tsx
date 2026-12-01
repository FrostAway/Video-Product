import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ApartmentA } from './ApartmentA';
import { ApartmentB } from './ApartmentB';
import { BuildingFacadeNight } from './BuildingFacadeNight';
import { CityStreets } from './CityStreets';
import { TransitAndOffice } from './TransitAndOffice';
import { PhoneScreenUI } from '../props/PhoneScreenUI';
import {
  BokehOverlay,
  CeramicBowl,
  CeramicCup,
  EarbudProp,
  FlowerVase,
  SuitcaseProp,
  TeaCupWithSteam,
} from '../props/HeroProps';

const CornerBadge: React.FC<{
  title: string;
  subtitle: string;
  frame: number;
}> = ({ title, subtitle, frame }) => (
  <div
    style={{
      position: 'absolute',
      top: 28,
      left: 36,
      right: 36,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      pointerEvents: 'none',
      zIndex: 20,
      fontFamily: '"Inter", "Segoe UI", sans-serif',
    }}
  >
    <div
      style={{
        padding: '12px 20px',
        borderRadius: 12,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        border: '1px solid rgba(247, 241, 229, 0.22)',
        color: '#F7F1E5',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '0.01em' }}>
        {title}
      </div>
      <div style={{ fontSize: 15, color: '#F4B860', marginTop: 3 }}>
        {subtitle}
      </div>
    </div>
    <div
      style={{
        padding: '10px 18px',
        borderRadius: 10,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        border: '1px solid rgba(244, 184, 96, 0.45)',
        color: '#F4B860',
        fontSize: 16,
        fontWeight: 700,
      }}
    >
      F{String(frame).padStart(3, '0')} / 240
    </div>
  </div>
);

const SplitPanelLabel: React.FC<{ text: string; side: 'left' | 'right' }> = ({
  text,
  side,
}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 30,
      left: side === 'left' ? 36 : undefined,
      right: side === 'right' ? 36 : undefined,
      padding: '8px 16px',
      borderRadius: 8,
      backgroundColor: 'rgba(15, 23, 42, 0.82)',
      border: '1px solid rgba(255,255,255,0.2)',
      color: '#F7F1E5',
      fontSize: 16,
      fontWeight: 600,
      fontFamily: '"Inter", "Segoe UI", sans-serif',
      zIndex: 20,
    }}
  >
    {text}
  </div>
);

export const EnvironmentShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame % 30;
  const pan = (local - 15) * 3.2;

  // 0–29: ApartmentB (desk_window + act1_night)
  if (frame < 30) {
    return (
      <AbsoluteFill>
        <ApartmentB
          angle="desk_window"
          lighting="act1_night"
          lampOn
          cameraX={pan}
          zoom={1.03}
          frame={frame}
        />
        <CornerBadge
          title="ApartmentB · desk_window (Act 1 Night)"
          subtitle="Parallax pan · Amber desk lamp glow #F4A261 · Deep indigo skyline #182438"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 30–59: ApartmentB (entry_door + sweaterOnHook + act4_honey_warm + doorOpen)
  if (frame < 60) {
    return (
      <AbsoluteFill>
        <ApartmentB
          angle="entry_door"
          lighting="act4_honey_warm"
          sweaterOnHook
          doorOpen
          cameraX={-pan * 0.8}
          zoom={1.02 + local * 0.001}
          frame={frame}
        />
        <BokehOverlay frame={frame} opacity={0.28} />
        <CornerBadge
          title="ApartmentB · entry_door (Act 4 Honey Warm · Door Open)"
          subtitle="Moss-green sweater #5D6E64 on wooden hook · Radiant hallway rim backlight"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 60–89: ApartmentB (kitchen + act2_cold_dark) & ApartmentA (panorama_shared_wall) split
  if (frame < 90) {
    return (
      <AbsoluteFill style={{ flexDirection: 'row', backgroundColor: '#121722' }}>
        <div style={{ width: 960, height: 1080, overflow: 'hidden', position: 'relative' }}>
          <ApartmentB
            angle="kitchen"
            lighting="act2_cold_dark"
            lampOn={false}
            cameraX={pan * 0.7}
            frame={frame}
          />
          <SplitPanelLabel text="ApartmentB · kitchen (act2_cold_dark)" side="left" />
        </div>
        <div
          style={{
            width: 960,
            height: 1080,
            overflow: 'hidden',
            position: 'relative',
            borderLeft: '3px solid rgba(247,241,229,0.5)',
          }}
        >
          <ApartmentA
            angle="panorama_shared_wall"
            cameraX={local * 14 - 160}
            frame={frame}
          />
          <SplitPanelLabel text="ApartmentA · panorama_shared_wall (S10)" side="right" />
        </div>
        <CornerBadge
          title="ApartmentB (Cold Kitchen) & ApartmentA (Shared-Wall Panorama)"
          subtitle="Act 2 dim blue-grey kitchen vs. S10 seamless double-room horizontal pan"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 90–119: TransitAndOffice (commuter_train_rain & office_night_cold split)
  if (frame < 120) {
    return (
      <AbsoluteFill style={{ flexDirection: 'row', backgroundColor: '#121722' }}>
        <div style={{ width: 960, height: 1080, overflow: 'hidden', position: 'relative' }}>
          <TransitAndOffice scene="commuter_train_rain" frame={frame} />
          <SplitPanelLabel text="TransitAndOffice · commuter_train_rain (S05)" side="left" />
        </div>
        <div
          style={{
            width: 960,
            height: 1080,
            overflow: 'hidden',
            position: 'relative',
            borderLeft: '3px solid rgba(247,241,229,0.5)',
          }}
        >
          <TransitAndOffice scene="office_night_cold" frame={frame} />
          <SplitPanelLabel text="TransitAndOffice · office_night_cold (S14)" side="right" />
        </div>
        <CornerBadge
          title="TransitAndOffice · Commuter Train Rain & Cold Night Office"
          subtitle="Fast scrolling cityscape + raindrop streaks | Cold fluorescent flicker + spilled puddle"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 120–149: TransitAndOffice (taxi_backseat_bokeh) & CityStreets (crosswalk_gods_eye) split
  if (frame < 150) {
    return (
      <AbsoluteFill style={{ flexDirection: 'row', backgroundColor: '#121722' }}>
        <div style={{ width: 960, height: 1080, overflow: 'hidden', position: 'relative' }}>
          <TransitAndOffice scene="taxi_backseat_bokeh" frame={frame} />
          <SplitPanelLabel text="TransitAndOffice · taxi_backseat_bokeh (S28)" side="left" />
        </div>
        <div
          style={{
            width: 960,
            height: 1080,
            overflow: 'hidden',
            position: 'relative',
            borderLeft: '3px solid rgba(247,241,229,0.5)',
          }}
        >
          <CityStreets scene="crosswalk_gods_eye" frame={frame} />
          <SplitPanelLabel text="CityStreets · crosswalk_gods_eye (S23)" side="right" />
        </div>
        <CornerBadge
          title="Taxi Highway Bokeh & God's-Eye Diagonal Split Crosswalk"
          subtitle="Golden-orange streaking highway bokeh | 90° bird's-eye 45° golden/night crosswalk"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 150–179: CityStreets (day_street_a golden hour & night_street_b split)
  if (frame < 180) {
    return (
      <AbsoluteFill style={{ flexDirection: 'row', backgroundColor: '#121722' }}>
        <div style={{ width: 960, height: 1080, overflow: 'hidden', position: 'relative' }}>
          <CityStreets
            scene="day_street_a"
            timeOfDay="golden_hour"
            cameraX={pan * 1.1}
            frame={frame}
          />
          <SplitPanelLabel text="CityStreets · day_street_a (golden_hour)" side="left" />
        </div>
        <div
          style={{
            width: 960,
            height: 1080,
            overflow: 'hidden',
            position: 'relative',
            borderLeft: '3px solid rgba(247,241,229,0.5)',
          }}
        >
          <CityStreets
            scene="night_street_b"
            cameraX={-pan * 1.1}
            frame={frame}
          />
          <SplitPanelLabel text="CityStreets · night_street_b (wet neon)" side="right" />
        </div>
        <CornerBadge
          title="CityStreets · Golden Hour Cafe Street & Wet Night Neon Street"
          subtitle="Foreground wipe lamp post & foliage | Post-rain asphalt cool/warm reflections"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 180–209: BuildingFacadeNight (silhouetteMode="hug")
  if (frame < 210) {
    return (
      <AbsoluteFill>
        <BuildingFacadeNight
          silhouetteMode="hug"
          showTitle
          zoom={1 + local * 0.0025}
          frame={frame}
        />
        <CornerBadge
          title="BuildingFacadeNight · silhouetteMode='hug' (S03 / S31)"
          subtitle="Deep-navy starry sky #0F172A · Central honey-lit window #F9C77B"
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // 210–239: Grid of PhoneScreenUI (all 4 modes) + all HeroProps
  const zipAnim = (local % 30) / 29;
  const chatFrame = 125 + local; // Shows all 3 conflict messages cleanly animated
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1E2430',
        fontFamily: '"Inter", "Segoe UI", sans-serif',
      }}
    >
      <CornerBadge
        title="PhoneScreenUI (All 4 Modes) & Symbolic Hero Props"
        subtitle="call_timer · missed_call · chat_conflict · flight_friday | Earbud · Ceramics · Vase · Suitcase · Steaming Tea"
        frame={frame}
      />

      {/* Top Row: 4 PhoneScreenUI Modes */}
      <div
        style={{
          position: 'absolute',
          top: 125,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}
      >
        {[
          { mode: 'call_timer' as const, caseColor: 'beige' as const, label: 'call_timer (S13)', f: local * 3 },
          { mode: 'missed_call' as const, caseColor: 'beige' as const, label: 'missed_call (S15)', f: local },
          { mode: 'chat_conflict' as const, caseColor: 'black' as const, label: 'chat_conflict (S16)', f: chatFrame },
          { mode: 'flight_friday' as const, caseColor: 'black' as const, label: 'flight_friday (S26)', f: local },
        ].map((item) => (
          <div
            key={item.mode}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <PhoneScreenUI
              mode={item.mode}
              caseColor={item.caseColor}
              localFrame={item.f}
              width={255}
              height={510}
            />
            <div style={{ color: '#F7F1E5', fontSize: 16, fontWeight: 600 }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Row: 6 Hero Props */}
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: 60,
          right: 60,
          height: 295,
          borderRadius: 18,
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '0 24px',
        }}
      >
        {[
          { label: 'EarbudProp', node: <EarbudProp size={135} frame={frame} /> },
          { label: 'CeramicBowl', node: <CeramicBowl size={150} /> },
          { label: 'CeramicCup', node: <CeramicCup size={130} /> },
          { label: 'FlowerVase', node: <FlowerVase size={145} frame={frame} /> },
          { label: 'SuitcaseProp', node: <SuitcaseProp size={155} zipProgress={zipAnim} /> },
          { label: 'TeaCupWithSteam', node: <TeaCupWithSteam size={150} frame={frame} /> },
        ].map((propItem) => (
          <div
            key={propItem.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 12,
              height: 235,
            }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              {propItem.node}
            </div>
            <div style={{ color: '#F4B860', fontSize: 15, fontWeight: 600 }}>
              {propItem.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
