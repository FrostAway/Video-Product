import React from 'react';
import { STALL_STYLE, TRA_DA_STALL_ANCHORS, type TraDaStallProps } from './anchors';
import { BangTree } from './BangTree';
import { Building } from './Building';
import { Counter } from './Counter';
import { CounterItems } from './CounterItems';
import { LowTable } from './LowTable';
import { Pavement } from './Pavement';
import { PowerPoleWires } from './PowerPoleWires';
import { SeedPlate } from './SeedPlate';
import { SmallTv } from './SmallTv';
import { StandFan } from './StandFan';
import { TeaGlass } from './TeaGlass';
import { StallAmbientScope } from './ambient';
import { ShopDog } from './dog/ShopDog';

export const LANDSCAPE_WIDTH = 1920;
export const LANDSCAPE_HEIGHT = 1080;

/**
 * Exact portrait-to-landscape mapping (LAYOUT V3):
 * - Portrait band: y = 27% (518.4px) .. 83% (1593.6px) -> height 56% (1075.2px)
 * - Landscape X: 420px + portrait_x
 * - Landscape Y: (portrait_y - 518.4) * (1080 / 1075.2)
 */
const OFFSET_X = 420;
const OFFSET_Y = -518.4;
const SCALE_Y = 1080 / 1075.2;

/**
 * Landscape (1920x1080) LAYOUT V3 of `TraDaStall`:
 * Reuses the exact portrait set components (`Building`, `PowerPoleWires`, `BangTree`, `Counter`,
 * `SmallTv`, `CounterItems`, `StandFan`, `Pavement`, `LowTable`, `TeaGlass`, `SeedPlate`)
 * at the same scale, cropped to portrait y=27%..83%, centered horizontally, and extended
 * 420px on both sides with matching yellow wall, stains, almond tree, and red tile sidewalk.
 * No motorbike in landscape mode.
 */
export const TraDaStallLandscape: React.FC<TraDaStallProps> = ({
  lighting = 'day',
  fanSpinning = true,
  fanStopFrame = 0,
  tvScreen,
  tvOff = false,
  counterLayout,
  camera,
  leafSeason = 'winter',
  ambient = true,
  showDog = true,
  dogPose,
  dogPlacement,
  dogActions,
  behindCounter,
  onTable,
  tableOffsetY = 0,
  overlay,
  children,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const centerClipId = React.useId();
  const behindCounterClipId = React.useId();
  const isNight = lighting === 'night';
  const a = TRA_DA_STALL_ANCHORS;
  const tableCenterX = a.table_top.x + a.table_top.width * 0.5;

  return (
    <svg
      width={LANDSCAPE_WIDTH}
      height={LANDSCAPE_HEIGHT}
      viewBox={`0 0 ${LANDSCAPE_WIDTH} ${LANDSCAPE_HEIGHT}`}
      style={{ display: 'block', backgroundColor: isNight ? '#14213D' : '#E9C46A' }}
      data-set="tra_da_stall_landscape_v3"
    >
      <defs>
        {/* Clip portrait Building to 0..1080 so neighbor houses in portrait overscan are replaced by clean wall extensions */}
        <clipPath id={centerClipId}>
          <rect x={0} y={0} width={1080} height={1920} />
        </clipPath>
        {/* Clip behind-counter characters strictly above counter bottom (y <= 1085) so no legs ever poke below */}
        <clipPath id={behindCounterClipId}>
          <rect x={-420} y={0} width={1920} height={1082} />
        </clipPath>
      </defs>

      <StallAmbientScope ambient={ambient}>
      {/* Mapped portrait coordinate space (x: 0..1080 -> 420..1500, y: 518.4..1593.6 -> 0..1080), wrapped by master camera */}
      <g
        data-camera="landscape_scene"
        transform={
          camera
            ? `scale(${camera.zoom}) translate(${-camera.x}, ${-camera.y})`
            : undefined
        }
      >
      <g transform={`translate(${OFFSET_X}, 0) scale(1, ${SCALE_Y}) translate(0, ${OFFSET_Y})`}>
        {/* 1. SIDE WALL EXTENSIONS (420px left: -420..0, 420px right: 1080..1500) */}
        <g data-layer="landscape_side_walls">
          {/* Left wall extension (-420..0, y 0..1060) */}
          <rect x={-420} y={0} width={425} height={1065} fill="#E9C46A" />
          <path d="M -320 620 Q -230 650, -250 780 Q -295 810, -340 760 Z" fill="#C9A24B" opacity={0.62} />
          <rect x={-420} y={990} width={425} height={75} fill="#C9A24B" opacity={0.55} />

          {/* Right wall extension (1080..1500, y 0..1060) */}
          <rect x={1075} y={0} width={425} height={1065} fill="#E9C46A" />
          <path d="M 1180 600 Q 1290 630, 1270 760 Q 1215 790, 1170 740 Z" fill="#C9A24B" opacity={0.58} />
          <rect x={1075} y={990} width={425} height={75} fill="#C9A24B" opacity={0.55} />
        </g>

        {/* 2. EXACT PORTRAIT BUILDING (clipped to 0..1080) + WIRES + LEFT ALMOND TREE EXTENSION */}
        <g clipPath={`url(#${centerClipId})`}>
          <Building lighting={lighting} />
        </g>

        {/* Left-side almond tree trunk & canopy extension into x -420..0 */}
        <g data-part="almond_tree_left_extension">
          <path
            d="M -420 518 L -280 518 C -292 720, -285 900, -268 1060 L -420 1060 Z"
            fill="#6B4F3A"
            stroke={stroke}
            strokeWidth={3.5}
          />
          <circle cx={-340} cy={540} r={96} fill="#4F8A3A" stroke={stroke} strokeWidth={3.5} />
          <circle cx={-230} cy={520} r={82} fill="#6FAE4F" stroke={stroke} strokeWidth={3.5} />
          <circle cx={-120} cy={545} r={70} fill="#4F8A3A" stroke={stroke} strokeWidth={3.5} />
        </g>

        <PowerPoleWires lighting={lighting} />
        <BangTree lighting={lighting} leafSeason={leafSeason} />

        {/* 3. EXACT PORTRAIT PAVEMENT (already spans -560..1640 across both sides!) */}
        <Pavement lighting={lighting} />
        {/* A few extra fallen leaves & seed shells on the extended sides */}
        <g data-part="side_floor_details">
          <ellipse cx={-190} cy={1260} rx={18} ry={8} transform="rotate(24 -190 1260)" fill="#B86B2B" stroke={stroke} strokeWidth={2} />
          <ellipse cx={1260} cy={1320} rx={16} ry={7} transform="rotate(-18 1260 1320)" fill="#B86B2B" stroke={stroke} strokeWidth={2} />
          <ellipse cx={-120} cy={1380} rx={5} ry={2.6} transform="rotate(30 -120 1380)" fill="#3B3632" stroke="#D6D1C7" strokeWidth={1} />
          <ellipse cx={1310} cy={1410} rx={5} ry={2.6} transform="rotate(-22 1310 1410)" fill="#3B3632" stroke="#D6D1C7" strokeWidth={1} />
        </g>

        {/* 4. BEHIND-COUNTER CHARACTERS (clipped above counter bottom so zero legs ever show) */}
        {behindCounter && (
          <g clipPath={`url(#${behindCounterClipId})`}>{behindCounter}</g>
        )}

        {/* 5. EXACT PORTRAIT COUNTER, TV, COUNTER ITEMS, AND STANDING FAN */}
        <Counter lighting={lighting} />
        {counterLayout?.tv?.visible !== false && (
          <SmallTv
            x={counterLayout?.tv?.x}
            y={counterLayout?.tv?.y}
            tvScreen={tvScreen}
            tvOff={tvOff}
            lighting={lighting}
          />
        )}
        <CounterItems counterLayout={counterLayout} lighting={lighting} />
        {/* Resident shop dog lying against the counter base (frame-RIGHT end) */}
        <ShopDog
          showDog={showDog}
          dogPose={dogPose}
          dogPlacement={dogPlacement}
          dogActions={dogActions}
          lighting={lighting}
        />
        <StandFan fanSpinning={fanSpinning} stopFrame={fanStopFrame} />

        {/* 6. IN-FRONT-OF-COUNTER STAGE CHILDREN (Chú Bảy @ bt_table_chubay, bt_walk_lane, bt_peek_left, bt_enter_right) */}
        {children}

        {/* 7. EXACT PORTRAIT FOLDING X-LEG ALUMINIUM TEA TABLE + 4 GLASSES + SEED PLATE + onTable */}
        <g transform={tableOffsetY !== 0 ? `translate(0, ${tableOffsetY})` : undefined}>
          <LowTable
            x={tableCenterX}
            y={a.table_top.y}
            scale={1.3}
            lighting={lighting}
            showTableAccessories={false}
          />
          <TeaGlass x={a.glass_positions[0].x} y={a.glass_positions[0].y} scale={1.3} fill={0.78} />
          <TeaGlass x={a.glass_positions[1].x} y={a.glass_positions[1].y} scale={1.3} fill={0.62} />
          <SeedPlate x={tableCenterX} y={a.table_top.y + 5} scale={1.3} />
          <TeaGlass x={a.glass_positions[2].x} y={a.glass_positions[2].y} scale={1.3} fill={0.85} />
          <TeaGlass x={a.glass_positions[3].x} y={a.glass_positions[3].y} scale={1.3} fill={0.7} />
          {onTable}
        </g>
      </g>
      </g>

      </StallAmbientScope>

      {/* 8. TOP-LEVEL LANDSCAPE OVERLAYS (NewsPanel, RentCounter, etc.) */}
      {overlay}
    </svg>
  );
};
