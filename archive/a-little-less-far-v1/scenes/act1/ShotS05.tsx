import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { TransitAndOffice } from '../../backgrounds/TransitAndOffice';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import { CharacterA } from '../../characters/CharacterA';
import { RainOverlay } from '../../props/HeroProps';
import {
  buildCozyMugActing,
  CozyCoffeeMugOverlay,
  DeskLampAmberGlow,
  DeskSeatedCharacterB,
} from './introDeskLayout';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const LEFT_PANEL_W = 1056; // 55%
const RIGHT_PANEL_W = 864; // 45%

/**
 * S05 (Global 660 - 894 | Local 0 - 233 | 22.0s - 29.8s)
 * Lyric: "You call me from a crowded train / Laughing in the rain"
 * 55/45 split-screen: A holding an overhead grab strap on a rainy commuter train (left)
 * while B listens and smiles warmly over her steaming coffee mug at her night desk (right),
 * ending with a foreground dark train-pillar wipe (frames 214-233) into S06.
 */
export const ShotS05: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- Left Panel (55%): Character A in rainy commuter train ----
  // TransitAndOffice `commuter_train_rain` coordinates:
  // - Overhead chrome rail y = 138..152
  // - Hanging grab straps at sx = [240, 480, 720, 1200, 1440, 1680], ring bottom grip at y = 316
  // - Train floor y = 817..1080
  const swayX = Math.sin(frame * 0.16) * 2.5;
  const swayY = Math.sin(frame * 0.32) * 0.8;

  // Joyful laugh bounce on "Laughing in the rain" (localFrame 85-150)
  const laughEnv = interpolate(frame, [85, 96, 138, 150], [0, 1, 1, 0], clampOpts);
  const laughPulse = Math.sin((frame - 85) * 0.45) * laughEnv;

  // ---- Right Panel (45%): Character B at night desk (seamless continuity from S02/S03) ----
  const bZoom = interpolate(frame, [0, 233], [1.45, 1.52], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const bBreath = Math.sin((frame + 660) * 0.055);
  const chuckleEnv = interpolate(frame, [88, 102, 142, 156], [0, 1, 1, 0], clampOpts);
  const chuckleWave = Math.sin((frame - 88) * 0.38) * chuckleEnv;
  const bBreathOffsetY = bBreath * 1.1 - Math.abs(chuckleWave) * 2.2;
  const bHeadTilt = 2.0 + Math.sin(frame * 0.04) * 1.5 + chuckleWave * 3.2;
  const bMugLift = Math.sin((frame + 660) * 0.048) * 2.4 + chuckleEnv * 2.0;

  // ---- Transition Out: Foreground dark train pillar wipe (localFrame 214-233) ----
  const wipeT =
    frame >= 214
      ? interpolate(frame, [214, 233], [0, 1], {
          ...clampOpts,
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  // Wide dark carriage/pillar silhouette sweeps left-to-right to fully cover 0..1920 by frame 233
  const wipeLeft = interpolate(wipeT, [0, 1], [-2350, -180], clampOpts);

  return (
    <AbsoluteFill style={{ backgroundColor: '#121822' }}>
      {/* Left 55%: Rainy Commuter Train + Character A */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: LEFT_PANEL_W,
          height: 1080,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: -(1920 - LEFT_PANEL_W) / 2,
            width: 1920,
            height: 1080,
          }}
        >
          <TransitAndOffice
            scene="commuter_train_rain"
            frame={frame + 660}
            cameraX={swayX}
            cameraY={swayY}
          />

          {/* Character A aligned to the sx=720 hanging strap ring (bottom grip y=316) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              filter: 'brightness(0.94) saturate(0.92)',
              pointerEvents: 'none',
            }}
          >
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            >
              <CharacterA
                view="3/4-right"
                outfit="work_commute"
                pose="train_hold_rail"
                expression="happy_bright"
                hasEarbud
                acting={{
                  bodyLeanOffset: -swayX * 0.45 + laughPulse * 1.4,
                  headTiltOffset: -swayX * 0.35 - laughEnv * 2.5 + laughPulse * 2.8,
                  squashYOffset: laughPulse * 0.018,
                }}
                x={664 - swayX * 0.85}
                y={665 + swayY - Math.abs(laughPulse) * 3.0}
                scale={1.15}
                idSuffix="s05-a"
              />
            </svg>
          </div>
        </div>

        {/* Cool rainy-blue window atmosphere + diagonal rain overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(108, 138, 168, 0.14) 0%, rgba(18, 28, 44, 0.06) 100%)',
            pointerEvents: 'none',
          }}
        />
        <RainOverlay frame={frame + 660} density={22} opacity={0.28} />
      </div>

      {/* Right 45%: Character B seated at night desk with cozy steaming coffee mug */}
      <div
        style={{
          position: 'absolute',
          left: LEFT_PANEL_W,
          top: 0,
          width: RIGHT_PANEL_W,
          height: 1080,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: -(1920 - RIGHT_PANEL_W) / 2,
            width: 1920,
            height: 1080,
            transform: `scale(${bZoom.toFixed(4)})`,
            transformOrigin: '1015px 605px',
          }}
        >
          <ApartmentB angle="desk_window" lighting="act1_night" lampOn frame={frame + 660} />

          <DeskSeatedCharacterB
            shotId="s05"
            pose="standing_idle"
            expression="soft_smile"
            hasEarbud
            breathOffsetY={bBreathOffsetY}
            upperBrightness={0.94}
            upperSaturate={0.99}
            lowerBrightness={0.54}
            lowerSaturate={0.8}
            acting={buildCozyMugActing({
              breath: bBreath,
              headTiltOffset: bHeadTilt,
              mugLiftPx: bMugLift,
            })}
            upperOverlaySvg={
              <CozyCoffeeMugOverlay
                steamFrame={frame + 660}
                mugLiftPx={bMugLift}
                breathOffsetY={bBreathOffsetY}
              />
            }
          />

          <DeskLampAmberGlow opacity={1} />
        </div>
      </div>

      {/* Clean 2px warm ivory split divider */}
      <div
        style={{
          position: 'absolute',
          left: LEFT_PANEL_W - 1,
          top: 0,
          width: 2,
          height: 1080,
          backgroundColor: 'rgba(247, 241, 229, 0.35)',
          pointerEvents: 'none',
        }}
      />

      {/* Foreground dark commuter train pillar wipe (localFrame 214-233) */}
      {wipeT > 0 && (
        <div
          style={{
            position: 'absolute',
            top: -40,
            bottom: -40,
            left: wipeLeft,
            width: 2300,
            background:
              'linear-gradient(90deg, #0D121A 0%, #141B26 78%, #1E2736 92%, rgba(20, 27, 38, 0) 100%)',
            filter: 'blur(6px)',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
