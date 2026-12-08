import React from 'react';
import { HEIGHT, WIDTH } from '../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../shared/Subtitle';
import {
  DEFAULT_COUNTER_LAYOUT,
  getParallaxTransform,
  PARALLAX_FACTORS,
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
  type StallCamera,
  type StallLighting,
  type StallStoolPlacement,
  type StallTableItemsOptions,
  type TableSlotName,
  type TraDaStallProps,
} from './tra_da_stall/anchors';
import { BangTree } from './tra_da_stall/BangTree';
import { Building } from './tra_da_stall/Building';
import { Counter } from './tra_da_stall/Counter';
import { CounterItems } from './tra_da_stall/CounterItems';
import { ForegroundBike } from './tra_da_stall/ForegroundBike';
import { LowTable } from './tra_da_stall/LowTable';
import { Pavement } from './tra_da_stall/Pavement';
import { PlasticStool, StackedStools } from './tra_da_stall/PlasticStool';
import { PowerPoleWires } from './tra_da_stall/PowerPoleWires';
import { SeedPlate } from './tra_da_stall/SeedPlate';
import { SmallTv } from './tra_da_stall/SmallTv';
import { StandFan } from './tra_da_stall/StandFan';
import { TeaGlass } from './tra_da_stall/TeaGlass';
import { TraDaStallLandscape } from './tra_da_stall/TraDaStallLandscape';

export {
  DEFAULT_COUNTER_LAYOUT,
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
  type StallCamera,
  type StallLighting,
  type StallStoolPlacement,
  type StallTableItemsOptions,
  type TableSlotName,
  type TraDaStallProps,
};

export interface TraDaStallLayerProps {
  lighting?: StallLighting;
  camera?: StallCamera;
  farBlur?: number;
  fanSpinning?: boolean;
  fanStopFrame?: number;
  tvScreen?: React.ReactNode;
  tvOff?: boolean;
  tableItems?: StallTableItemsOptions;
  stools?: readonly StallStoolPlacement[];
  counterLayout?: CounterItemsLayout;
  hideTeapotOnCounter?: boolean;
  showForegroundBike?: boolean;
  /** Optional per-frame offset (px) for the foreground bike only (engine-idle shake). Default none. */
  foregroundBikeJitter?: { x: number; y: number };
}

const DEFAULT_STOOL_SCALE = 1.3;

interface ResolvedStool {
  x: number;
  y: number;
  color: string;
  scale: number;
  flip: boolean;
  shadow: boolean;
}

function resolveStoolPlacements(
  stools: readonly StallStoolPlacement[] | undefined,
  defaultShadow: boolean
): ResolvedStool[] {
  if (!stools || stools.length === 0) return [];
  return stools.map((item) => {
    const pos =
      'slot' in item
        ? TRA_DA_STALL_ANCHORS[item.slot]
        : { x: item.x, y: item.y };
    return {
      x: pos.x,
      y: pos.y,
      color: item.color ?? 'red',
      scale: item.scale ?? DEFAULT_STOOL_SCALE,
      flip: item.flip ?? false,
      shadow: item.shadow ?? defaultShadow,
    };
  });
}

/**
 * Far layer (0–45%): sky gradient, 3-storey tube house facade, concrete power pole & wires,
 * and bàng tree canopy + trunk hanging from screen-left. Parallax factor: 0.6.
 */
const FarLayer: React.FC<TraDaStallLayerProps> = ({
  lighting = 'day',
  camera,
  farBlur = 0,
}) => {
  const isNight = lighting === 'night';
  const skyId = React.useId();
  const blurId = React.useId();
  const transform = getParallaxTransform(camera, PARALLAX_FACTORS.far);

  return (
    <g
      data-layer="tra_da_stall_far"
      transform={transform}
      filter={farBlur > 0 ? `url(#${blurId})` : undefined}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isNight ? '#14213D' : '#A9D6F5'} />
          <stop offset="100%" stopColor={isNight ? '#1F2F55' : '#E8F4FB'} />
        </linearGradient>
        {farBlur > 0 && (
          <filter id={blurId}>
            <feGaussianBlur stdDeviation={farBlur} />
          </filter>
        )}
      </defs>

      <rect x={-520} y={-240} width={WIDTH + 1040} height={1340} fill={`url(#${skyId})`} />
      <Building lighting={lighting} />
      <PowerPoleWires lighting={lighting} />
      <BangTree lighting={lighting} />

      {!isNight && (
        <polygon
          points="-520,-240 580,-240 1560,680 -520,680"
          fill="#FFF3C4"
          opacity={0.08}
          pointerEvents="none"
        />
      )}
    </g>
  );
};

/**
 * Mid layer (25–55%): blue-white striped awning, low wooden counter, CRT TV,
 * stand fan, and configurable counter items (tray, teapot, thermos, candy jars, packets, calendar).
 * Parallax factor: 0.8.
 */
const MidLayer: React.FC<TraDaStallLayerProps> = ({
  lighting = 'day',
  camera,
  fanSpinning,
  fanStopFrame = 0,
  tvScreen,
  tvOff,
  counterLayout,
  hideTeapotOnCounter = false,
}) => {
  const isNight = lighting === 'night';
  const resolvedFanSpinning = fanSpinning ?? lighting === 'day';
  const resolvedTvOff = tvOff ?? lighting !== 'day';
  const transform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);

  return (
    <g data-layer="tra_da_stall_mid" transform={transform}>
      <Counter lighting={lighting} />
      <SmallTv tvScreen={tvScreen} tvOff={resolvedTvOff} />
      <CounterItems
        counterLayout={counterLayout}
        hideTeapot={hideTeapotOnCounter}
      />
      <StandFan
        fanSpinning={resolvedFanSpinning}
        stopFrame={fanStopFrame}
      />

      {/* Packed-up stacked stools beside the counter at night */}
      {isNight && (
        <StackedStools x={148} y={1088} colors={['blue', 'red', 'blue']} />
      )}

      {isNight && (
        <rect
          x={0}
          y={640}
          width={WIDTH}
          height={480}
          fill="#14213D"
          opacity={0.34}
          pointerEvents="none"
        />
      )}
    </g>
  );
};

/**
 * Near layer (50–85%): red-tile pavement, optional caller-provided stools (default none),
 * 1.3x low aluminum table with 4 tea glasses, seed plate, toothpick holder, and tissue box
 * (at night: empty table except 1 glass). Parallax factor: 1.0.
 */
const NearLayer: React.FC<TraDaStallLayerProps> = ({
  lighting = 'day',
  camera,
  tableItems,
  stools,
}) => {
  const isNight = lighting === 'night';
  const jump = tableItems?.glassJump ?? 0;
  const spill = Boolean(tableItems?.glassSpill);
  const transform = getParallaxTransform(camera, PARALLAX_FACTORS.near);
  const a = TRA_DA_STALL_ANCHORS;
  const tableCenterX = a.table_top.x + a.table_top.width * 0.5;

  const resolvedStools = resolveStoolPlacements(stools, !isNight);
  const backAndSideStools = resolvedStools.filter((s) => s.y < a.table_top.y + 150);
  const frontStools = resolvedStools.filter((s) => s.y >= a.table_top.y + 150);

  return (
    <g data-layer="tra_da_stall_near" transform={transform}>
      <Pavement lighting={lighting} />

      {/* Stools behind / beside the table */}
      {backAndSideStools.map((s, idx) => (
        <PlasticStool
          key={`back-stool-${idx}`}
          x={s.x}
          y={s.y}
          color={s.color}
          scale={s.scale}
          flip={s.flip}
          shadow={s.shadow}
        />
      ))}

      {/* Low aluminum table (1.3x scale) */}
      <LowTable
        x={tableCenterX}
        y={a.table_top.y}
        scale={DEFAULT_STOOL_SCALE}
        lighting={lighting}
        showTableAccessories={!isNight}
      />

      {/* Tableware (1.3x scale) */}
      {isNight ? (
        <TeaGlass
          x={a.glass_positions[0].x}
          y={a.glass_positions[0].y}
          scale={DEFAULT_STOOL_SCALE}
          fill={0.35}
        />
      ) : (
        <g>
          <TeaGlass
            x={a.glass_positions[0].x}
            y={a.glass_positions[0].y}
            scale={DEFAULT_STOOL_SCALE}
            fill={0.78}
            jump={jump}
          />
          <TeaGlass
            x={a.glass_positions[1].x}
            y={a.glass_positions[1].y}
            scale={DEFAULT_STOOL_SCALE}
            fill={0.62}
            jump={jump * 0.78}
            spilled={spill}
          />
          <SeedPlate
            x={tableCenterX}
            y={a.table_top.y + 5}
            scale={DEFAULT_STOOL_SCALE}
          />
          <TeaGlass
            x={a.glass_positions[2].x}
            y={a.glass_positions[2].y}
            scale={DEFAULT_STOOL_SCALE}
            fill={0.85}
            jump={jump * 0.9}
          />
          <TeaGlass
            x={a.glass_positions[3].x}
            y={a.glass_positions[3].y}
            scale={DEFAULT_STOOL_SCALE}
            fill={0.7}
            jump={jump * 0.84}
          />
        </g>
      )}

      {/* Stools in front of the table */}
      {frontStools.map((s, idx) => (
        <PlasticStool
          key={`front-stool-${idx}`}
          x={s.x}
          y={s.y}
          color={s.color}
          scale={s.scale}
          flip={s.flip}
          shadow={s.shadow}
        />
      ))}

      {isNight && (
        <rect
          x={0}
          y={1055}
          width={WIDTH}
          height={865}
          fill="#14213D"
          opacity={0.28}
          pointerEvents="none"
        />
      )}
    </g>
  );
};

/**
 * Foreground layer (85–100%, Shorts UI zone — secondary details only):
 * generic underbone motorbike front wheel peeking from screen-right + seed shells.
 * Parallax factor: 1.15.
 */
const ForegroundLayer: React.FC<TraDaStallLayerProps> = ({
  lighting = 'day',
  camera,
  showForegroundBike = true,
  foregroundBikeJitter,
}) => {
  const transform = getParallaxTransform(camera, PARALLAX_FACTORS.foreground);
  return (
    <g data-layer="tra_da_stall_foreground" transform={transform}>
      <ForegroundBike
        lighting={lighting}
        showBike={showForegroundBike}
        jitter={foregroundBikeJitter}
      />
    </g>
  );
};

/** Debug overlay labeling neutral suggested slots only. */
const AnchorMarkers: React.FC = () => {
  const a = TRA_DA_STALL_ANCHORS;
  const points: Array<{ label: string; x: number; y: number; color: string }> = [
    { label: 'table_slot_left', ...a.table_slot_left, color: '#EF4444' },
    { label: 'table_slot_right', ...a.table_slot_right, color: '#3B82F6' },
    { label: 'table_slot_back', ...a.table_slot_back, color: '#EF4444' },
    { label: 'table_slot_front_left', ...a.table_slot_front_left, color: '#3B82F6' },
    { label: 'table_slot_front_right', ...a.table_slot_front_right, color: '#3B82F6' },
    { label: 'counter_back_left', ...a.counter_back_left, color: '#F59E0B' },
    { label: 'counter_back_center', ...a.counter_back_center, color: '#F59E0B' },
    { label: 'counter_back_right', ...a.counter_back_right, color: '#F59E0B' },
    { label: 'teapot_position', ...a.teapot_position, color: '#EC4899' },
    ...a.glass_positions.map((g, i) => ({
      label: `glass[${i}]`,
      x: g.x,
      y: g.y,
      color: '#10B981',
    })),
  ];

  return (
    <g data-layer="tra_da_stall_anchors" pointerEvents="none">
      {/* table_top rect */}
      <rect
        x={a.table_top.x}
        y={a.table_top.y - 18}
        width={a.table_top.width}
        height={a.table_top.height}
        fill="rgba(56, 189, 248, 0.14)"
        stroke="#38BDF8"
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      <text
        x={a.table_top.x + 6}
        y={a.table_top.y - 24}
        fill="#38BDF8"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={16}
        fontWeight={800}
      >
        table_top (y={a.table_top.y})
      </text>

      {/* counter_top line */}
      <line
        x1={a.counter_top.x}
        y1={a.counter_top.y}
        x2={a.counter_top.x + a.counter_top.width}
        y2={a.counter_top.y}
        stroke="#F59E0B"
        strokeWidth={3}
        strokeDasharray="8 4"
      />
      <text
        x={a.counter_top.x + 6}
        y={a.counter_top.y - 8}
        fill="#F59E0B"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={16}
        fontWeight={800}
      >
        counter_top (y={a.counter_top.y})
      </text>

      {/* tv_screen_rect */}
      <rect
        x={a.tv_screen_rect.x}
        y={a.tv_screen_rect.y}
        width={a.tv_screen_rect.width}
        height={a.tv_screen_rect.height}
        fill="none"
        stroke="#A855F7"
        strokeWidth={2.5}
      />
      <text
        x={a.tv_screen_rect.x}
        y={a.tv_screen_rect.y - 6}
        fill="#A855F7"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={14}
        fontWeight={800}
      >
        tv_screen_rect
      </text>

      {/* Point markers */}
      {points.map((pt) => (
        <g key={pt.label} transform={`translate(${pt.x}, ${pt.y})`}>
          <circle cx={0} cy={0} r={7} fill={pt.color} stroke="#FFFFFF" strokeWidth={2.5} />
          <rect
            x={10}
            y={-13}
            width={pt.label.length * 8.4 + 14}
            height={22}
            rx={6}
            fill="rgba(15, 23, 42, 0.85)"
          />
          <text
            x={17}
            y={3}
            fill="#FFFFFF"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={14}
            fontWeight={700}
          >
            {pt.label}
          </text>
        </g>
      ))}
    </g>
  );
};

export interface TraDaStallComponent extends React.FC<
  TraDaStallProps & { hideDefaultFurniture?: boolean }
> {
  Far: React.FC<TraDaStallLayerProps>;
  Mid: React.FC<TraDaStallLayerProps>;
  Near: React.FC<TraDaStallLayerProps>;
  Foreground: React.FC<TraDaStallLayerProps>;
}

/**
 * Shared character-agnostic "Quán Trà Đá" street set (1080x1920).
 * Render `<TraDaStall />` directly or compose `<TraDaStall.Far />`, `<TraDaStall.Mid />`,
 * `<TraDaStall.Near />`, and `<TraDaStall.Foreground />` individually to layer figures between them.
 */
const TraDaStallBase: React.FC<
  TraDaStallProps & { hideDefaultFurniture?: boolean }
> = ({
  aspect = 'portrait',
  lighting = 'day',
  fanSpinning,
  fanStopFrame = 0,
  tvScreen,
  tvOff,
  farBlur = 0,
  tableItems,
  stools,
  counterLayout,
  camera,
  showAnchors = false,
  hideDefaultFurniture = false,
  showForegroundBike = true,
  foregroundBike,
  behindCounter,
  onTable,
  tableOffsetY = 0,
  overlay,
  children,
}) => {
  if (aspect === 'landscape') {
    return (
      <TraDaStallLandscape
        aspect="landscape"
        lighting={lighting}
        fanSpinning={fanSpinning}
        fanStopFrame={fanStopFrame}
        tvScreen={tvScreen}
        tvOff={tvOff}
        counterLayout={counterLayout}
        camera={camera}
        foregroundBike={foregroundBike}
        behindCounter={behindCounter}
        onTable={onTable}
        tableOffsetY={tableOffsetY}
        overlay={overlay}
      >
        {children}
      </TraDaStallLandscape>
    );
  }

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{
        display: 'block',
        backgroundColor: lighting === 'night' ? '#14213D' : '#A9D6F5',
      }}
    >
      <FarLayer lighting={lighting} camera={camera} farBlur={farBlur} />
      {!hideDefaultFurniture ? (
        <>
          <MidLayer
            lighting={lighting}
            camera={camera}
            fanSpinning={fanSpinning}
            fanStopFrame={fanStopFrame}
            tvScreen={tvScreen}
            tvOff={tvOff}
            counterLayout={counterLayout}
          />
          <NearLayer
            lighting={lighting}
            camera={camera}
            tableItems={tableItems}
            stools={stools}
          />
          {children}
          <ForegroundLayer
            lighting={lighting}
            camera={camera}
            showForegroundBike={showForegroundBike}
          />
        </>
      ) : (
        <>
          <Pavement lighting={lighting} />
          {children}
        </>
      )}
      {showAnchors && <AnchorMarkers />}
    </svg>
  );
};

export const TraDaStall = Object.assign(TraDaStallBase, {
  Far: FarLayer,
  Mid: MidLayer,
  Near: NearLayer,
  Foreground: ForegroundLayer,
}) as TraDaStallComponent;
