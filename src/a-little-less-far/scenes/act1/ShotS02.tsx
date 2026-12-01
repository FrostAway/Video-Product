import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ApartmentB } from '../../backgrounds/ApartmentB';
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

/**
 * S02 (Global 99 - 234 | Local 0 - 134 | 3.3s - 7.8s | Lyric: "A little less far")
 * Tighter intimate Close-Up on Character B seated behind the desk, holding a warm steaming
 * ceramic coffee mug with relaxed natural arms and her warm soft_smile clearly visible.
 */
export const ShotS02: React.FC = () => {
  const frame = useCurrentFrame();

  // Tight intimate push-in (1.82 -> 1.94) anchored on B, steaming mug & glowing desk lamp
  const camZoom = interpolate(frame, [0, 134], [1.82, 1.94], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });

  // Calm organic breathing, affectionate head tilt drift (2 deg -> 5 deg -> 3 deg),
  // and subtle relaxed micro-lift/settle of the mug hand (~3-5 deg elbow micro-motion)
  const breath = Math.sin(frame * 0.055);
  const breathOffsetY = breath * 1.2;
  const headTiltOffset = interpolate(frame, [0, 68, 134], [2.0, 5.0, 3.0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const mugLiftPx = Math.sin(frame * 0.048) * 3.2;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camZoom})`,
          transformOrigin: '55% 53%',
        }}
      >
        <ApartmentB
          angle="desk_window"
          lighting="act1_night"
          lampOn
          frame={frame + 99}
        />

        <DeskSeatedCharacterB
          shotId="s02"
          pose="standing_idle"
          expression="soft_smile"
          hasEarbud
          breathOffsetY={breathOffsetY}
          upperBrightness={0.94}
          upperSaturate={0.99}
          lowerBrightness={0.54}
          lowerSaturate={0.8}
          acting={buildCozyMugActing({
            breath,
            headTiltOffset,
            mugLiftPx,
          })}
          upperOverlaySvg={
            <CozyCoffeeMugOverlay
              steamFrame={frame + 99}
              mugLiftPx={mugLiftPx}
              breathOffsetY={breathOffsetY}
            />
          }
        />

        <DeskLampAmberGlow opacity={1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
