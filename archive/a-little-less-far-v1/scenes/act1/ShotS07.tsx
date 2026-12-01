import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ApartmentB } from '../../backgrounds/ApartmentB';
import { CharacterB } from '../../characters/CharacterB';
import { CeramicBowl } from '../../props/HeroProps';

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * ApartmentB `kitchen` real geometry:
 * - Kitchen counter top surface: tableTopY = 660 (x = 160..1680, height 28; cabinets y = 688..903)
 * - Lower upper wooden shelf: x = 920..1580, shelfY = 380 (open left spot around x = 925..992)
 * - Kitchen floor baseline: kitchenFloorY = 820
 */
const COUNTER_TOP_Y = 660;
const CHAR_SCALE = 1.1;
const CHAR_Y = 636;

/**
 * S07 (Global 1086 - 1245 | Local 0 - 158 | 36.2s - 41.5s)
 * Lyric: "You ask me how my day has been / I almost think you'll just walk in"
 * Wardrobe continuity: B stays in A's oversized moss-green sweater behind the left-center
 * kitchen counter, leaving the right half visibly empty. Beat 1 (0-42f): 2 ceramic bowls;
 * Beat 2 (42-72f): wistful pause; Beat 3 (72-142f): hand-synced lift of Bowl 2 onto the shelf.
 */
export const ShotS07: React.FC = () => {
  const frame = useCurrentFrame();

  // Gentle fade-in from S06 (0-12f) and slow cross-dissolve fade-out into S08 (140-158f)
  const fadeIn = interpolate(frame, [0, 12], [0, 1], clampOpts);
  const fadeOut =
    frame >= 140
      ? interpolate(frame, [140, 158], [1, 0], {
          ...clampOpts,
          easing: Easing.in(Easing.quad),
        })
      : 1;
  const masterOpacity = fadeIn * fadeOut;

  // Slow steady push-in (1.05 -> 1.11) framing B + counter with intentional right-side negative space
  const camZoom = interpolate(frame, [0, 158], [1.05, 1.11], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });

  // Beat 2 expression shift at frame 46 ("wistful_sad")
  const expression = frame >= 46 ? 'wistful_sad' : 'soft_smile';
  const breath = Math.sin(frame * 0.055);

  // Subtle step right as B lifts Bowl 2 so it lands squarely on the lower wooden shelf (x >= 920, y = 380)
  const charX = interpolate(frame, [72, 120], [820, 888], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const shoulderWorldX = charX - 16 * CHAR_SCALE;
  const shoulderWorldY = CHAR_Y - 134 * CHAR_SCALE;

  // Beat 3 hand choreography: Reach down (72-94f) -> Lift to shelf (94-126f) -> Lower & sigh (126-142f)
  const reachDownT = interpolate(frame, [72, 94], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const liftT = interpolate(frame, [94, 126], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const lowerT = interpolate(frame, [126, 142], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  let armX = 12;
  let armY = 118;
  let elbowBend = 0.22;
  if (frame < 94) {
    armX = interpolate(reachDownT, [0, 1], [12, 92], clampOpts);
    armY = interpolate(reachDownT, [0, 1], [118, 114], clampOpts);
    elbowBend = interpolate(reachDownT, [0, 1], [0.22, 0.3], clampOpts);
  } else if (frame < 126) {
    const arcOut = Math.sin(liftT * Math.PI) * 32;
    armX = interpolate(liftT, [0, 1], [92, 118], clampOpts) + arcOut;
    armY = interpolate(liftT, [0, 1], [114, -90], clampOpts);
    elbowBend = interpolate(liftT, [0, 1], [0.3, 0.26], clampOpts);
  } else {
    armX = interpolate(lowerT, [0, 1], [118, 16], clampOpts);
    armY = interpolate(lowerT, [0, 1], [-90, 118], clampOpts);
    elbowBend = interpolate(lowerT, [0, 1], [0.26, 0.22], clampOpts);
  }

  // Head gazes down at bowls (42-72f), follows Bowl 2 up to shelf (94-126f), then dips softly in a sigh
  const wistfulDown = interpolate(frame, [42, 66], [0, 5.5], {
    ...clampOpts,
    easing: Easing.inOut(Easing.sin),
  });
  const gazeFollowUp = interpolate(liftT, [0, 1], [0, -10.5], clampOpts);
  const sighDip = interpolate(lowerT, [0, 1], [0, 6.2], clampOpts);
  const headTiltOffset = wistfulDown + gazeFollowUp + sighDip;

  const sighLean = interpolate(lowerT, [0, 1], [0, 2.2], clampOpts);
  const bodyLeanOffset =
    interpolate(reachDownT, [0, 1], [0, 4.8], clampOpts) -
    interpolate(liftT, [0, 1], [0, 3.0], clampOpts) +
    sighLean;

  // Bowl 2 world position stays tightly synchronized to B's hand path from counter -> lower shelf (y=380)
  const counterStartX = 820 - 16 * CHAR_SCALE + 92 * CHAR_SCALE - 42;
  const counterStartY = 602;
  const shelfFinalX = 888 - 16 * CHAR_SCALE + 118 * CHAR_SCALE - 42;
  const shelfFinalY = CHAR_Y - 134 * CHAR_SCALE + -90 * CHAR_SCALE - 48;

  const bowl2X =
    frame < 94
      ? counterStartX
      : frame < 126
        ? shoulderWorldX + armX * CHAR_SCALE - 42
        : shelfFinalX;
  const bowl2Y =
    frame < 94
      ? counterStartY
      : frame < 126
        ? shoulderWorldY + armY * CHAR_SCALE - interpolate(liftT, [0, 1], [24, 48], clampOpts)
        : shelfFinalY;
  const bowl2Scale = interpolate(liftT, [0, 1], [1.0, 0.82], clampOpts);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0E17' }}>
      <AbsoluteFill style={{ opacity: masterOpacity }}>
        <AbsoluteFill
          style={{
            transform: `scale(${camZoom.toFixed(4)})`,
            transformOrigin: '54% 52%',
          }}
        >
          <ApartmentB angle="kitchen" lighting="act1_night" lampOn frame={frame + 1086} />

          {/* Character B behind the kitchen counter (clipped cleanly at tableTopY = 660) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              filter: 'brightness(0.88) saturate(0.96)',
              pointerEvents: 'none',
            }}
          >
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1920 1080"
              preserveAspectRatio="xMidYMid slice"
              style={{ position: 'absolute', inset: 0 }}
            >
              <defs>
                <clipPath id="s07-above-counter">
                  <rect x="0" y="0" width="1920" height={COUNTER_TOP_Y} />
                </clipPath>
              </defs>
              <g clipPath="url(#s07-above-counter)">
                <CharacterB
                  view="3/4-right"
                  outfit="home_oversized_sweater"
                  hair="home_bun"
                  pose="standing_idle"
                  expression={expression}
                  hasEarbud
                  acting={{
                    bodyLeanOffset,
                    headTiltOffset,
                    squashYOffset: breath * 0.01,
                    rightArmTarget: { x: armX, y: armY, elbowBend },
                    rightHand: frame >= 90 && frame <= 128 ? 'hold' : 'open',
                  }}
                  x={charX}
                  y={CHAR_Y}
                  scale={CHAR_SCALE}
                  idSuffix="s07-b"
                />
              </g>
            </svg>
          </div>

          {/* Bowl 1 staying alone on the kitchen counter (tableTopY = 660) */}
          <div
            style={{
              position: 'absolute',
              left: 724,
              top: 602,
              transform: 'scale(0.68)',
              transformOrigin: 'top left',
              filter: 'brightness(0.92)',
              pointerEvents: 'none',
            }}
          >
            <CeramicBowl size={150} />
          </div>

          {/* Bowl 2 lifted cleanly by B's hand from counter up onto the lower wooden shelf (y = 380) */}
          <div
            style={{
              position: 'absolute',
              left: bowl2X,
              top: bowl2Y,
              transform: `scale(${(0.68 * bowl2Scale).toFixed(4)})`,
              transformOrigin: 'top left',
              filter: 'brightness(0.92)',
              pointerEvents: 'none',
            }}
          >
            <CeramicBowl size={150} />
          </div>

          {/* Soft warm overhead kitchen light */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 48% 36%, rgba(244, 162, 97, 0.18) 0%, rgba(244, 162, 97, 0) 56%)',
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
