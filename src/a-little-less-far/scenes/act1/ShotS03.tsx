import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import { PALETTE } from '../../constants';
import {
  buildCozyMugActing,
  CozyCoffeeMugOverlay,
  DeskLampAmberGlow,
  DeskSeatedCharacterB,
  INTRO_DESK_GEOMETRY,
} from './introDeskLayout';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * S03 (Global 234 - 390 | Local 0 - 155 | 7.8s - 13.0s | Guitar Instrumental + Opening Title)
 * Smooth pull-back wide shot (1.38 -> 1.0) in the exact same room continuing Character B's
 * cozy steaming coffee-mug pose seamlessly from S02, with "A LITTLE LESS FAR" title and golden match-cut.
 */
export const ShotS03: React.FC = () => {
  const frame = useCurrentFrame();

  // Pull back smoothly from 1.38 -> 1.0 across localFrame 0-125
  const camZoom = interpolate(frame, [0, 125], [1.38, 1.0], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  // Seamless continuity from end of S02 (headTiltOffset starts at 3.0 deg and drifts calmly)
  const breath = Math.sin((frame + 135) * 0.055);
  const breathOffsetY = breath * 1.1;
  const headTiltOffset =
    interpolate(frame, [0, 50], [3.0, -1.2], {
      ...clampOpts,
      easing: Easing.inOut(Easing.sin),
    }) +
    Math.sin(frame * 0.032) * 1.4;
  const mugLiftPx = Math.sin((frame + 135) * 0.048) * 2.6;

  // Opening title "A LITTLE LESS FAR" inside clear dark night sky of the window pane
  const titleFadeIn = interpolate(frame, [30, 55], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const titleFadeOut = interpolate(frame, [125, 142], [1, 0], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });
  const titleOpacity = titleFadeIn * titleFadeOut;
  const titleFloatY = interpolate(frame, [30, 55], [10, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // Warm golden-cream light match-cut bloom into morning S04 (localFrame 136-155)
  const matchCutBloom = interpolate(frame, [136, 155], [0, 0.95], {
    ...clampOpts,
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camZoom})`,
          transformOrigin: '54% 54%',
        }}
      >
        <ApartmentB
          angle="desk_window"
          lighting="act1_night"
          lampOn
          frame={frame + 234}
        />

        <DeskSeatedCharacterB
          shotId="s03"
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
              steamFrame={frame + 234}
              mugLiftPx={mugLiftPx}
              breathOffsetY={breathOffsetY}
            />
          }
        />

        <DeskLampAmberGlow opacity={1} />

        {/* Opening Title Card cleanly placed in upper-left/center night sky of window pane */}
        {titleOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: INTRO_DESK_GEOMETRY.windowBounds.clearSkyLeftX + 12,
              top: INTRO_DESK_GEOMETRY.windowBounds.y + 62,
              width: 560,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              opacity: titleOpacity,
              transform: `translateY(${titleFloatY.toFixed(2)}px)`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                color: PALETTE.morningSun,
                fontSize: 44,
                fontWeight: 300,
                letterSpacing: '0.28em',
                fontFamily: '"Inter", "Segoe UI", sans-serif',
                textShadow:
                  '0px 4px 16px rgba(9, 14, 24, 0.85), 0px 0px 22px rgba(244, 184, 96, 0.32)',
                whiteSpace: 'nowrap',
              }}
            >
              A LITTLE LESS FAR
            </div>
            <div
              style={{
                width: 190,
                height: 2,
                marginTop: 14,
                backgroundColor: PALETTE.honey,
                opacity: 0.78,
                boxShadow: '0px 0px 10px rgba(244, 184, 96, 0.55)',
              }}
            />
          </div>
        )}
      </AbsoluteFill>

      {/* Warm golden-cream light match-cut bloom into morning S04 (frames 136-155) */}
      {matchCutBloom > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 52% 48%, rgba(247, 241, 229, 1) 0%, rgba(244, 184, 96, 0.94) 58%, rgba(247, 241, 229, 0.9) 100%)',
            opacity: matchCutBloom,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
