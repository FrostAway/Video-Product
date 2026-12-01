import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CityStreets } from '../../backgrounds/CityStreets';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import { CharacterA } from '../../characters/CharacterA';
import { CharacterB } from '../../characters/CharacterB';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const PANEL_W = 960;

/**
 * Native 1920x1080 world layer rendered inside a narrower split-screen panel.
 * Offsetting by -(1920 - panelWidth) / 2 maps background SVG coordinates 1:1 to world px,
 * so characters, shadows and glows share the exact same coordinate space as the backgrounds.
 */
const PanelWorld: React.FC<{
  panelWidth: number;
  scale: number;
  originX: number;
  originY: number;
  children: React.ReactNode;
}> = ({ panelWidth, scale, originX, originY, children }) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: -(1920 - panelWidth) / 2,
      width: 1920,
      height: 1080,
      transform: `scale(${scale.toFixed(4)})`,
      transformOrigin: `${originX}px ${originY}px`,
    }}
  >
    {children}
  </div>
);

const WorldSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
  >
    {children}
  </svg>
);

/**
 * CityStreets `day_street_a` real geometry:
 * - Sidewalk top edge y = 795 (sidewalk band 795..991, curb 982)
 * - Cafe wooden door x = 945..1110, y = 510..795 (door height 285px)
 * Character A at scale 0.485 stands ~250px tall (~88% of the doorframe) -> realistic proportion.
 */
const STREET_SIDEWALK_FEET_Y = 860;
const A_SCALE = 0.485;
const A_LEG_OFFSET = 238; // pelvis -> sole distance at scale 1

/**
 * ApartmentB `desk_window` real geometry:
 * - Woven rug ellipse cx=835, cy=936 (rx 500, ry 52); B's slippers rest at y ~ 912
 * - Desk lamp bulb at (1135, 570)
 */
const B_WORLD_X = 900;
const B_WORLD_Y = 678;
const B_SCALE = 1.1;

/**
 * S04 (Global 390 - 660 | Local 0 - 269 | 13.0s - 22.0s)
 * Lyric: "Your day begins, mine fades to blue / I stay awake to talk to you"
 * 50/50 split-screen: A walks through the sunlit morning street (left) while B stands
 * calmly in her late-night apartment (right), both facing the center divider.
 */
export const ShotS04: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- Left Panel: Character A morning walk ----
  const streetCameraX = interpolate(frame, [0, 269], [0, 560], clampOpts);
  const aWorldX = interpolate(frame, [0, 269], [890, 1010], clampOpts);
  const aWorldY = STREET_SIDEWALK_FEET_Y - A_LEG_OFFSET * A_SCALE;
  const streetZoom = 1.6;

  // ---- Right Panel: Character B late night ----
  const nightZoom = interpolate(frame, [0, 269], [1.04, 1.1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const bBreath = Math.sin(frame * 0.045);
  const bHeadTilt = Math.sin(frame * 0.028) * 2.0;

  // Completing S03 golden light match-cut (0.9 -> 0 over localFrame 0-16)
  const bloomIn = interpolate(frame, [0, 16], [0.9, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#182438' }}>
      {/* Left 50%: Morning street */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: PANEL_W,
          height: 1080,
          overflow: 'hidden',
        }}
      >
        <PanelWorld panelWidth={PANEL_W} scale={streetZoom} originX={960} originY={780}>
          <CityStreets
            scene="day_street_a"
            timeOfDay="morning"
            cameraX={streetCameraX}
            frame={frame + 390}
          />
          <WorldSvg>
            {/* Soft ground contact shadow beneath A's shoes on the sidewalk */}
            <ellipse
              cx={aWorldX + 4}
              cy={STREET_SIDEWALK_FEET_Y + 2}
              rx={34}
              ry={6.5}
              fill="#2B3140"
              opacity={0.22}
            />
            <CharacterA
              view="side-right"
              outfit="work_commute"
              pose="walk_cycle"
              expression="happy_bright"
              hasEarbud
              acting={{
                bodyLeanOffset: 2.6 + Math.sin(frame * 0.16) * 0.8,
                headTiltOffset: -1.5 + Math.sin(frame * 0.16 + 0.6) * 1.2,
              }}
              x={aWorldX}
              y={aWorldY}
              scale={A_SCALE}
              idSuffix="s04-a"
            />
          </WorldSvg>
        </PanelWorld>

        {/* Bright morning sunlight wash from the top-left */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 8% 4%, rgba(247, 241, 229, 0.55) 0%, rgba(247, 241, 229, 0.16) 34%, rgba(247, 241, 229, 0) 62%)',
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Right 50%: Late night apartment */}
      <div
        style={{
          position: 'absolute',
          left: PANEL_W,
          top: 0,
          width: PANEL_W,
          height: 1080,
          overflow: 'hidden',
        }}
      >
        <PanelWorld panelWidth={PANEL_W} scale={nightZoom} originX={980} originY={700}>
          <ApartmentB angle="desk_window" lighting="act1_night" lampOn frame={frame + 390} />

          {/* B blended into night room shading */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              filter: 'brightness(0.88) saturate(0.96)',
              pointerEvents: 'none',
            }}
          >
            <WorldSvg>
              {/* Soft contact shadow beneath B's slippers on the rug */}
              <ellipse cx={B_WORLD_X + 2} cy={912} rx={52} ry={11} fill="#0D0B14" opacity={0.28} />
              <CharacterB
                view="3/4-left"
                outfit="home_lounge"
                hair="home_bun"
                pose="standing_idle"
                expression="soft_smile"
                hasEarbud
                acting={{
                  bodyLeanOffset: -1.0 + bBreath * 0.45,
                  squashYOffset: bBreath * 0.012,
                  headTiltOffset: bHeadTilt,
                }}
                x={B_WORLD_X}
                y={B_WORLD_Y}
                scale={B_SCALE}
                idSuffix="s04-b"
              />
            </WorldSvg>
          </div>

          {/* Soft warm amber side glow from the desk lamp (1135, 570) onto B's shoulder & cheek */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 59.1% 52.8%, rgba(244, 162, 97, 0.30) 0%, rgba(244, 162, 97, 0.10) 16%, rgba(244, 162, 97, 0) 32%)',
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        </PanelWorld>
      </div>

      {/* Thin warm ivory split divider */}
      <div
        style={{
          position: 'absolute',
          left: PANEL_W - 1,
          top: 0,
          width: 2,
          height: 1080,
          backgroundColor: 'rgba(247, 241, 229, 0.35)',
          pointerEvents: 'none',
        }}
      />

      {/* Golden-cream bloom completing S03's light match-cut */}
      {bloomIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 48%, rgba(247, 241, 229, 1) 0%, rgba(244, 184, 96, 0.92) 70%)',
            opacity: bloomIn,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
