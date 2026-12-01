import React, { useMemo } from 'react';
import {
  CHARACTER_B_BASE_PROPORTIONS,
  CharacterB,
  CharacterBExpression,
  CharacterBPose,
} from '../../characters/CharacterB';
import type { CharacterActingOverrides } from '../../characters/CharacterA';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import { resolvePoseForView } from '@pinla/character-kit/presets/poses';
import { HandsAndFeet } from '@pinla/character-kit/parts/HandsAndFeet';
import type { CharacterAppearance, CharacterPerformance } from '@pinla/character-kit/types';

/**
 * Exact world-space geometry extracted from `ApartmentB.tsx` (`angle="desk_window"`):
 * - Desk tabletop: <rect x="310" y="685" width="1060" height="28" />
 * - Left desk leg: <rect x="350" y="713" width="26" height="205" /> -> right edge 376
 * - Right drawer unit: <rect x="1080" y="713" width="225" height="150" /> -> left edge 1080
 * - Desk lamp bulb/shade opening: <ellipse cx="1135" cy="570" rx="34" ry="10" />
 * - Window inner glass pane: x = 220..1280, y = 110..640 (clear sky between curtains: x = 310..1190)
 */
export const INTRO_DESK_GEOMETRY = {
  deskTopY: 685,
  deskBottomEdgeY: 713,
  kneeHoleLeftX: 376,
  kneeHoleRightX: 1080,
  lampHeadX: 1135,
  lampHeadY: 570,
  windowBounds: {
    x: 220,
    y: 110,
    width: 1060,
    height: 530,
    clearSkyLeftX: 310,
    clearSkyRightX: 1190,
  },
} as const;

/**
 * Locked world-space coordinates for Character B seated at her study desk
 * across ShotS01 -> ShotS02 -> ShotS03 (zero position/scale jump across cuts).
 */
export const INTRO_CHAR_B = {
  x: 945,
  y: 738,
  scale: 1.2,
  view: '3/4-left' as const,
  outfit: 'home_lounge' as const,
  hair: 'home_bun' as const,
  earWorldX: 983,
  earWorldY: 492,
} as const;

const STROKE = '#2E2836';

export interface DeskSeatedCharacterBProps {
  shotId: string;
  pose?: CharacterBPose;
  expression?: CharacterBExpression;
  hasEarbud?: boolean;
  acting?: CharacterActingOverrides;
  /** Slight vertical breathing offset (in world px) */
  breathOffsetY?: number;
  /** Upper-body lighting filter values (above deskTopY) */
  upperBrightness: number;
  upperSaturate: number;
  /** Under-desk shadow lighting filter values (below deskBottomEdgeY) */
  lowerBrightness: number;
  lowerSaturate: number;
  /** Optional extra SVG elements rendered inside the upper-body stage (e.g. earbud LED pulse) */
  upperOverlaySvg?: React.ReactNode;
}

/**
 * Reusable 2-Band Desk Occlusion wrapper for Character B seated behind ApartmentB's study desk:
 * - Band 1 (y <= deskTopY): Upper body above tabletop with active room/lamp brightness.
 * - Occlusion Gap (deskTopY < y < deskBottomEdgeY): Unrendered so ApartmentB's real wooden
 *   desk plank passes cleanly in front of her waist/lap (no fake extra planks).
 * - Band 2 (y >= deskBottomEdgeY, kneeHoleLeftX <= x <= kneeHoleRightX): Shadowed seated
 *   lower body/legs + subtle dark chair seat/legs silhouette inside the open knee-hole.
 */
export const DeskSeatedCharacterB: React.FC<DeskSeatedCharacterBProps> = ({
  shotId,
  pose = 'standing_idle',
  expression = 'soft_smile',
  hasEarbud = true,
  acting,
  breathOffsetY = 0,
  upperBrightness,
  upperSaturate,
  lowerBrightness,
  lowerSaturate,
  upperOverlaySvg,
}) => {
  const { deskTopY, deskBottomEdgeY, kneeHoleLeftX, kneeHoleRightX } = INTRO_DESK_GEOMETRY;
  const kneeHoleWidth = kneeHoleRightX - kneeHoleLeftX;
  const underDeskClipId = `${shotId}-under-desk`;
  const aboveDeskClipId = `${shotId}-above-desk`;

  const charY = INTRO_CHAR_B.y + breathOffsetY;

  return (
    <>
      {/* Band 2: Under-Desk Lower Body (strictly inside open knee-hole below deskBottomEdgeY) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: `brightness(${lowerBrightness.toFixed(3)}) saturate(${lowerSaturate.toFixed(3)})`,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <defs>
            <clipPath id={underDeskClipId}>
              <rect
                x={kneeHoleLeftX}
                y={deskBottomEdgeY}
                width={kneeHoleWidth}
                height={1080 - deskBottomEdgeY}
              />
            </clipPath>
          </defs>
          <g clipPath={`url(#${underDeskClipId})`}>
            {/* Subtle dark wooden study chair seat & legs silhouette behind B */}
            <rect
              x={INTRO_CHAR_B.x - 20}
              y={786}
              width={15}
              height={136}
              rx={3}
              fill="#2A1F1A"
              stroke={STROKE}
              strokeWidth="2.2"
            />
            <rect
              x={INTRO_CHAR_B.x + 54}
              y={786}
              width={15}
              height={136}
              rx={3}
              fill="#2A1F1A"
              stroke={STROKE}
              strokeWidth="2.2"
            />
            <rect
              x={INTRO_CHAR_B.x - 42}
              y={766}
              width={132}
              height={22}
              rx={7}
              fill="#3B2B23"
              stroke={STROKE}
              strokeWidth="2.4"
            />

            <CharacterB
              view={INTRO_CHAR_B.view}
              outfit={INTRO_CHAR_B.outfit}
              hair={INTRO_CHAR_B.hair}
              expression={expression}
              pose="sitting_chin_rest"
              hasEarbud={hasEarbud}
              acting={{
                bodyLeanOffset: acting?.bodyLeanOffset,
                squashYOffset: acting?.squashYOffset,
                // Keep arms matched to upper layer so no stray lower arm appears under the desk
                leftArmTarget: acting?.leftArmTarget,
                rightArmTarget: acting?.rightArmTarget ?? { x: -28, y: 92, elbowBend: -0.35 },
              }}
              x={INTRO_CHAR_B.x}
              y={charY}
              scale={INTRO_CHAR_B.scale}
              idSuffix={`${shotId}-b-lower`}
            />
          </g>
        </svg>
      </div>

      {/* Band 1: Upper Body (strictly above deskTopY) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: `brightness(${upperBrightness.toFixed(3)}) saturate(${upperSaturate.toFixed(3)})`,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <defs>
            <clipPath id={aboveDeskClipId}>
              <rect x="0" y="0" width="1920" height={deskTopY} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${aboveDeskClipId})`}>
            <CharacterB
              view={INTRO_CHAR_B.view}
              outfit={INTRO_CHAR_B.outfit}
              hair={INTRO_CHAR_B.hair}
              expression={expression}
              pose={pose}
              hasEarbud={hasEarbud}
              acting={acting}
              x={INTRO_CHAR_B.x}
              y={charY}
              scale={INTRO_CHAR_B.scale}
              idSuffix={`${shotId}-b-upper`}
            />
          </g>
          {upperOverlaySvg}
        </svg>
      </div>
    </>
  );
};

/**
 * Shared cozy coffee-mug holding configuration for ShotS02 & ShotS03 (100% S02 -> S03 continuity).
 * - Near (left) arm: relaxed natural bend with elbow angled down/back toward the desk
 *   and forearm sweeping forward to hold the warm ceramic mug at lower-chest / above-desk height.
 * - Far (right) arm: resting gently on the desk surface.
 */
export function buildCozyMugActing(options: {
  breath: number;
  headTiltOffset: number;
  mugLiftPx?: number;
  bodyLeanBase?: number;
}): CharacterActingOverrides {
  const { breath, headTiltOffset, mugLiftPx = 0, bodyLeanBase = -2.8 } = options;
  return {
    bodyLeanOffset: bodyLeanBase + breath * 0.45,
    squashYOffset: breath * 0.011,
    headTiltOffset,
    leftArmTarget: {
      x: -34,
      y: 42 - mugLiftPx,
      elbowBend: 0,
      elbowPoint: { x: 24, y: 52 + mugLiftPx * 0.35 },
    },
    leftHand: 'hold',
    rightArmTarget: { x: -30, y: 88, elbowBend: -0.35 },
    rightHand: 'open',
  };
}

const MUG_STROKE = '#5D341C';

/**
 * Cute rounded ceramic heart coffee mug with rich dark coffee surface and
 * 3 gently animated translucent warm-cream wavy steam wisps (S02, S03 & S05 continuity).
 */
export const CozyHeartCoffeeMug: React.FC<{ size?: number; frame?: number }> = ({
  size = 66,
  frame = 0,
}) => {
  const wisps = [
    { x: 46, h: 30, phase: 0.0 },
    { x: 64, h: 40, phase: 1.4 },
    { x: 82, h: 28, phase: 2.8 },
  ];

  return (
    <svg width={size} height={size} viewBox="0 0 150 150" style={{ display: 'block', overflow: 'visible' }}>
      {/* 3 gentle wavy vertical S-curved steam wisps (translucent warm cream for night readability) */}
      {wisps.map((w, idx) => {
        const floatY = ((frame * 0.55 + idx * 9) % 14) * 0.85;
        const sway = Math.sin(frame * 0.07 + w.phase) * 3.2;
        const opacity = 0.48 + 0.25 * Math.sin(frame * 0.08 + w.phase);
        const y0 = 56 - floatY;
        const yMid = y0 - w.h * 0.5;
        const yTop = y0 - w.h;
        return (
          <path
            key={`hwisp-${idx}`}
            d={`M ${w.x} ${y0.toFixed(1)} Q ${(w.x - 6 + sway).toFixed(1)} ${(y0 - w.h * 0.25).toFixed(1)} ${(w.x + sway * 0.5).toFixed(1)} ${yMid.toFixed(1)} Q ${(w.x + 6 + sway).toFixed(1)} ${(y0 - w.h * 0.75).toFixed(1)} ${(w.x - 1 + sway * 0.8).toFixed(1)} ${yTop.toFixed(1)}`}
            fill="none"
            stroke="#F7E3C6"
            strokeWidth="3.8"
            strokeLinecap="round"
            opacity={opacity}
          />
        );
      })}

      {/* Thick rounded C-shaped handle on the right */}
      <path
        d="M 99 86 C 129 84, 129 122, 95 119"
        fill="none"
        stroke={MUG_STROKE}
        strokeWidth="17.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 99 86 C 129 84, 129 122, 95 119"
        fill="none"
        stroke="#E8C5A5"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle inner handle shadow & top glossy highlight */}
      <path
        d="M 101 116 C 118 117, 122 104, 117 95"
        fill="none"
        stroke="#D5AC87"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 107 85 Q 116 86 119 92"
        fill="none"
        stroke="#F6E2CE"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Plump rounded ceramic mug body */}
      <path
        d="M 26 74 C 24 114, 38 134, 64 134 C 90 134, 104 114, 102 74 Z"
        fill="#E8C5A5"
        stroke={MUG_STROKE}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Soft curved cel-shaded shadow crescent along right/bottom-right */}
      <path
        d="M 94 82 C 95 112, 84 127, 56 130 C 82 132, 99 116, 100 78 Z"
        fill="#D5AC87"
      />

      {/* Subtle glossy cream highlight curve along upper-left */}
      <path
        d="M 35 88 C 34 102, 37 112, 43 119"
        fill="none"
        stroke="#F6E2CE"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Thin light-cream inner rim + rich dark-brown coffee surface */}
      <ellipse
        cx="64"
        cy="74"
        rx="38"
        ry="13"
        fill="#F3DBC4"
        stroke={MUG_STROKE}
        strokeWidth="4.2"
      />
      <ellipse cx="64" cy="75.8" rx="32" ry="9.2" fill="#6B3B20" />
      {/* Two small soft curved coffee sheen dashes near top-left */}
      <path
        d="M 42 74.5 Q 48 70.5 56 71"
        fill="none"
        stroke="#8C5B3D"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 61 70.6 Q 64 70.4 67 70.8"
        fill="none"
        stroke="#8C5B3D"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Cute hand-drawn outline heart centered on the front of the mug */}
      <path
        d="M 64 116 C 64 116, 52 108.5, 52 101.5 C 52 97.5, 55.2 95, 58.6 95 C 61 95, 62.9 96.4, 64 98.4 C 65.1 96.4, 67 95, 69.4 95 C 72.8 95, 76 97.5, 76 101.5 C 76 108.5, 64 116, 64 116 Z"
        fill="none"
        stroke={MUG_STROKE}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Warm ceramic heart coffee mug anchored cleanly to Character B's holding left hand
 * inside the upper-body SVG stage with strict Z-order:
 *   Thân người (CharacterB) < Cốc + Quai cốc (CozyHeartCoffeeMug) < Bàn tay nắm (HandsAndFeet)
 */
export const CozyCoffeeMugOverlay: React.FC<{
  steamFrame: number;
  mugLiftPx?: number;
  breathOffsetY?: number;
}> = ({ steamFrame, mugLiftPx = 0, breathOffsetY = 0 }) => {
  const charY = INTRO_CHAR_B.y + breathOffsetY;

  const { appearance, performance, rig } = useMemo(() => {
    const app: CharacterAppearance = {
      id: 'allf-char-b-mug-hand',
      strokeWidth: 2.4,
      strokeColor: '#2E2836',
      colors: {
        skin: '#F9DFD2',
        skinShadow: '#DFB6A6',
        hair: '#4A3731',
        hairShadow: '#2E211D',
        hairHighlight: '#8C6A58',
        eyeColor: '#4E3932',
        shirt: '#EFE9E1',
        accent: '#E2D8CA',
        pants: '#DFD5C7',
        shoes: '#EFE9E1',
      },
      proportions: CHARACTER_B_BASE_PROPORTIONS,
      styles: {
        headShape: 'round',
        hairStyle: 'low_bun',
        beardStyle: 'none',
        outfitStyle: 'lounge_set',
        footwearStyle: 'knit_socks',
      },
      accessories: {
        hat: null,
        glasses: null,
        earring: null,
        earbud: 'left',
        necklace: null,
        backpack: null,
        leftWrist: null,
        rightWrist: null,
      },
    };
    const basePose = resolvePoseForView('idle', -0.5, app.proportions, false, app.accessories);
    const acting = buildCozyMugActing({
      breath: 0,
      headTiltOffset: 0,
      mugLiftPx,
    });
    const perf: CharacterPerformance = {
      view: 'three_quarter_left',
      emotion: 'soft_smile',
      bodyLean: basePose.bodyLean + (acting.bodyLeanOffset ?? 0),
      squashY: basePose.squashY + (acting.squashYOffset ?? 0),
      headTilt: basePose.headTilt,
      leftArmTarget: acting.leftArmTarget ?? basePose.leftArmTarget,
      rightArmTarget: acting.rightArmTarget ?? basePose.rightArmTarget,
      leftLegTarget: basePose.leftLegTarget,
      rightLegTarget: basePose.rightLegTarget,
      leftHand: 'hold',
      rightHand: 'open',
    };
    return { appearance: app, performance: perf, rig: computeCharacterRig(app, perf) };
  }, [mugLiftPx]);

  // Exact world position of B's gripping left hand
  const handWorldX = INTRO_CHAR_B.x + rig.sockets.leftWrist.x * INTRO_CHAR_B.scale;
  const handWorldY = charY + rig.sockets.leftWrist.y * INTRO_CHAR_B.scale;

  // Shift mug cleanly left so gripping hand sits squarely on the C-handle & heart stays fully visible
  const mugX = handWorldX - 60;
  const mugY = handWorldY - 46.0;

  return (
    <>
      {/* Layer 2: Mug body + handle strictly behind the gripping hand */}
      <g transform={`translate(${mugX.toFixed(2)}, ${mugY.toFixed(2)})`}>
        <CozyHeartCoffeeMug size={66} frame={steamFrame} />
      </g>

      {/* Layer 3: Genuine Kit gripping left hand strictly in front of the mug handle */}
      <g
        transform={`translate(${INTRO_CHAR_B.x}, ${charY.toFixed(2)}) scale(${INTRO_CHAR_B.scale})`}
      >
        <HandsAndFeet
          appearance={appearance}
          performance={performance}
          rig={rig}
          handSides={['left']}
          renderFeet={false}
        />
      </g>
    </>
  );
};

/**
 * Soft warm amber directional lamp glow radiating from ApartmentB's real lamp head
 * (1135, 570) -> (59.1%, 52.8%) onto the desk and lamp-facing side of Character B.
 */
export const DeskLampAmberGlow: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const cxPct = ((INTRO_DESK_GEOMETRY.lampHeadX / 1920) * 100).toFixed(1);
  const cyPct = ((INTRO_DESK_GEOMETRY.lampHeadY / 1080) * 100).toFixed(1);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at ${cxPct}% ${cyPct}%, rgba(244, 162, 97, 0.32) 0%, rgba(244, 162, 97, 0.12) 28%, rgba(244, 162, 97, 0) 56%)`,
        mixBlendMode: 'screen',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};
