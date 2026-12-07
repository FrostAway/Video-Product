import React from 'react';
import { applySeatDrop, solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import {
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  Luc,
  lucDefinition,
  lucOutfits,
  Minh,
  minhDefinition,
  minhOutfits,
  Tuan,
  tuanDefinition,
  tuanOutfits,
} from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { TraDaStall } from '../../sets/TraDaStall';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { Scoreboard } from '../../shared/Scoreboard';
import { StageSpeakerTag } from '../../shared/StageSpeakerTag';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { HandFan } from '../../shared/props/HandFan';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { DialogueBeat } from '../../shared/types';
import { HEIGHT, WIDTH } from '../../series.config';
import { EP04_CHU_BAY_COUNTER } from '../ep04-do-goc-quay-thoi/poses';

/**
 * Viewport helper matching EP05's convention: centers `(x, y)` at `zoom`.
 */
export const stageViewport = (x: number, y: number, zoom: number) =>
  `${x - WIDTH / (2 * zoom)} ${y - HEIGHT / (2 * zoom)} ${WIDTH / zoom} ${HEIGHT / zoom}`;

export const EP06_MASTER_VIEWPORT = stageViewport(540, 1085, 1.06);

/**
 * CRITICAL CONTINUITY CAMERA shared unchanged between the end of S08 (Scene 3) and S09 (Scene 4).
 * Symmetrically frames Minh (Left, x=278), Tuấn's empty blue stool (Center, x=495), and
 * Lực (Right, x=712), while Tuấn exits completely off screen-right (visible X ≈ 13..977).
 */
export const EP06_S08_S09_LOCKED_VIEWPORT = stageViewport(495, 1085, 1.12);

export const EP06_FOREGROUND_BIKE_SHIFT = { x: -75, y: -40 } as const;

/**
 * Ground Y for standing/running/hugging characters at the tea-stall table depth.
 */
export const EP06_GROUND_Y = 1435;
/** Standing lane behind the foreground low table (clear space for the S08 standing group hug). */
export const EP06_HUG_LANE_GROUND_Y = 1405;

/**
 * Low aluminum table positioned slightly forward so all three characters seated behind/flanking it
 * (Left: Minh, Center: Tuấn, Right: Lực) can stand straight up and embrace without furniture obstruction.
 */
export const EP06_TABLE = { x: 495, y: 1285, scale: 1.24 } as const;
export const EP06_SEED_PLATE = { x: 495, y: EP06_TABLE.y + 32, scale: 1.16 } as const;

export const EP06_GLASSES = [
  { id: 'minh', x: 375, y: EP06_TABLE.y + 16, scale: 1.1, fill: 0.72 },
  { id: 'luc', x: 615, y: EP06_TABLE.y + 16, scale: 1.1, fill: 0.78 },
] as const;

/** Tuấn's served iced-tea glass (center of table, appears in Scene 2+ and spills in S05). */
export const EP06_TUAN_GLASS = {
  id: 'tuan',
  x: 495,
  y: EP06_TABLE.y + 6,
  scale: 1.1,
  fill: 0.78,
} as const;

/**
 * Center-back tabletop contact points (world coordinates) for Tuấn's hands on sudden stop in S01
 * when stopping at his designated center position (x = 495, view = 'front').
 */
export const EP06_TABLE_HAND_CONTACTS = {
  /** Tuấn's CHAR-LEFT palm (screen-right in front view) on center-right tabletop. */
  leftPalm: { x: 526, y: 1278 },
  /** Tuấn's CHAR-RIGHT palm (screen-left in front view) on center-left tabletop. */
  rightPalm: { x: 464, y: 1278 },
} as const;

/**
 * Seated rest for Minh (LEFT, x = 278, three_quarter_right, facing inward toward Tuấn & Lực).
 * Scaled to 1.16 to match Minh's taller, leaner proportions (`torsoHeight: 146, legLength: 166`)
 * cleanly alongside Tuấn (1.18) and Lực (1.22).
 */
function buildMinhSeated() {
  const base = {
    x: 278,
    y: 1178,
    scale: 1.16,
    view: 'three_quarter_right' as const,
    gesture: 'sit_low_stool' as const,
    emotion: 'neutral' as const,
    farArmOverFarLeg: true,
    stoolX: 258,
    stoolY: 1298,
    stoolScale: 1.12,
    stoolColor: '#D63A2F',
    handGesture: 'idle' as const,
  };
  const { appearance, performance } = buildCastState(minhDefinition, minhOutfits, base);
  const rig = computeCharacterRig(appearance, performance);
  const shoulder = rig.leftArm.start;
  const knee = rig.leftLeg.control;
  const kitElbow = rig.leftArm.control;
  return {
    ...base,
    rightArmTarget: { x: 52, y: 72, elbowBend: 0.58 },
    leftArmTarget: {
      x: knee.x + 2 - shoulder.x,
      y: knee.y - 9 - shoulder.y,
      elbowBend: 0.48,
      elbowPoint: { x: kitElbow.x - shoulder.x - 3, y: kitElbow.y - shoulder.y + 3 },
    },
  };
}

/**
 * Seated rest for Tuấn (CENTER, x = 495, front view, seated on blue stool between Minh & Lực).
 */
function buildTuanSeated() {
  const base = {
    x: 495,
    y: 1142,
    scale: 1.18,
    view: 'front' as const,
    gesture: 'sit_low_stool' as const,
    emotion: 'cold_pro' as const,
    stoolX: 495,
    stoolY: 1244,
    stoolScale: 1.08,
    stoolColor: '#2F6FD1',
  };
  const { appearance, performance } = buildCastState(tuanDefinition, tuanOutfits, base);
  const origin = applySeatDrop(base, performance);
  const rig = computeCharacterRig(appearance, performance);
  const handOnKnee = (side: 'left' | 'right') => {
    const knee = (side === 'left' ? rig.leftLeg : rig.rightLeg).control;
    return solveWorldArmTarget(
      appearance,
      performance,
      base,
      side,
      {
        x: origin.x + knee.x * base.scale,
        y: origin.y + knee.y * base.scale - 7,
      },
      naturalElbowBend('front', side, 0.18),
      { palmInset: 6 }
    );
  };
  return {
    ...base,
    leftArmTarget: handOnKnee('left'),
    rightArmTarget: handOnKnee('right'),
  };
}

/**
 * Seated rest for Lực (RIGHT, x = 712, three_quarter_left, facing inward toward Tuấn & Minh).
 */
function buildLucSeated() {
  const base = {
    x: 712,
    y: 1190,
    scale: 1.22,
    view: 'three_quarter_left' as const,
    gesture: 'sit_low_stool' as const,
    emotion: 'sleepy_heavy' as const,
    farArmOverFarLeg: true,
    stoolX: 732,
    stoolY: 1298,
    stoolScale: 1.12,
    stoolColor: '#D63A2F',
  };
  const { appearance, performance } = buildCastState(lucDefinition, lucOutfits, base);
  const rig = computeCharacterRig(appearance, performance);
  const shoulder = rig.rightArm.start;
  const knee = rig.rightLeg.control;
  const kitElbow = rig.rightArm.control;
  return {
    ...base,
    leftArmTarget: { x: -48, y: 66, elbowBend: -0.6 },
    rightArmTarget: {
      x: knee.x - 2 - shoulder.x,
      y: knee.y - 9 - shoulder.y,
      elbowBend: -0.48,
      elbowPoint: { x: kitElbow.x - shoulder.x + 3, y: kitElbow.y - shoulder.y + 3 },
    },
  };
}

const minh = buildMinhSeated();
const tuanSeated = buildTuanSeated();
const luc = buildLucSeated();

/**
 * Position Chú Bảy at x = 615 behind the counter (clear open window between Tuấn and Lực).
 */
const chuBay = { ...EP04_CHU_BAY_COUNTER, x: 615, y: 964 } as const;

export const EP06_CAST_POSES = {
  minh,
  tuanSeated,
  luc,
  chu_bay: chuBay,
} as const;

export interface Ep06StageActing {
  cast?: {
    minh?: Partial<CastComponentProps>;
    luc?: Partial<CastComponentProps>;
    tuan?: Partial<CastComponentProps>;
    chu_bay?: Partial<CastComponentProps>;
  };
  /** Table vibration offset (px) when Tuấn slams his hands down in S01. */
  tableJolt?: { x: number; y: number };
  /** Vertical glass jump offset (px) on impact. */
  glassJump?: number;
  /** Subtle glass tilt (deg) on impact. */
  glassTilt?: number;
  /** Render Tuấn's arms in front of the tabletop when his palms rest on it (S01/S05). */
  tuanArmsOverTable?: boolean;
  /** Render Tuấn in front of the table (used for S08 walk-off). */
  tuanInFrontOfTable?: boolean;
  /** Render Tuấn behind Minh & Lực while running along the counter-side aisle in S01. */
  tuanBehindSideCast?: boolean;
  /** Render Minh & Lực arms over Tuấn during S06 shoulder contact / S08 standing group hug. */
  hugArmsOverTuan?: boolean;
  /**
   * When true (Scene 2+), shows Tuấn's served iced-tea glass at table center.
   * Tuấn's blue stool always stays at center (`x = 495`), remaining empty between Minh & Lực in S09–S10.
   */
  tuanSeatedMode?: boolean;
  /** Vertical jump offset (px) for Tuấn's glass during the S05 horn reaction. */
  tuanGlassJump?: number;
  /** When true, tips Tuấn's glass over with a small amber spill puddle (S05 horn reaction). */
  tuanGlassSpilled?: boolean;
  /** Optional golden stadium-triumph or warm friendship backlight rendered behind Tuấn. */
  triumphAura?: React.ReactNode;
  /** Optional warm ambient color-wash overlay across the stage (S07/S08 sincerity emphasis). */
  warmWashOpacity?: number;
  /** Optional dust/skid puffs rendered at ground level in S01. */
  groundEffects?: React.ReactNode;
}

export interface Ep06MasterStageProps {
  frozen?: boolean;
  acting?: Ep06StageActing;
  speaker?: {
    beats: readonly DialogueBeat[];
    timeSec: number;
    fps: number;
    viewBox: string;
  };
}

/**
 * Canonical Quán Trà Đá stage for Episode 06 ("Tình bạn").
 * Seating arrangement (main camera view): Left = Minh, Center = Tuấn, Right = Lực; Chú Bảy behind counter.
 * Hùng does not appear in Episode 06.
 */
export const Ep06MasterStage: React.FC<Ep06MasterStageProps> = ({
  frozen = false,
  acting,
  speaker,
}) => {
  const jolt = acting?.tableJolt;
  const glassJump = acting?.glassJump ?? 0;
  const glassTilt = acting?.glassTilt ?? 0;
  const tuanArmsOverTable = acting?.tuanArmsOverTable ?? false;
  const tuanInFrontOfTable = acting?.tuanInFrontOfTable ?? false;
  const tuanBehindSideCast = acting?.tuanBehindSideCast ?? false;
  const hugArmsOverTuan = acting?.hugArmsOverTuan ?? false;
  const tuanSeatedMode = acting?.tuanSeatedMode ?? false;
  const tuanGlassJump = acting?.tuanGlassJump ?? 0;
  const tuanGlassSpilled = acting?.tuanGlassSpilled ?? false;

  const minhProps: CastComponentProps = {
    ...minh,
    freezePose: frozen,
    tshirtPrint: { component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 },
    ...acting?.cast?.minh,
  };

  const lucProps: CastComponentProps = {
    ...luc,
    freezePose: frozen,
    emotion: 'sleepy_heavy',
    ...acting?.cast?.luc,
  };

  const chuBayProps: CastComponentProps = {
    ...chuBay,
    freezePose: frozen,
    customSlots: { rightHand: <HandFan scale={0.78} rotationDeg={-12} /> },
    ...acting?.cast?.chu_bay,
  };

  const tuanProps: CastComponentProps = {
    ...tuanSeated,
    freezePose: frozen,
    leftHandGesture: 'idle',
    leftHandGripMode: undefined,
    tshirtPrint: { component: <DevilFacePrint />, wear: 0.5, scale: 0.95, offsetY: -6 },
    ...acting?.cast?.tuan,
  };

  const stools = [
    { x: minh.stoolX, y: minh.stoolY, color: minh.stoolColor, scale: minh.stoolScale },
    { x: tuanSeated.stoolX, y: tuanSeated.stoolY, color: tuanSeated.stoolColor, scale: tuanSeated.stoolScale },
    { x: luc.stoolX, y: luc.stoolY, color: luc.stoolColor, scale: luc.stoolScale },
  ];

  return (
    <g data-stage="ep06-master">
      <TraDaStall.Far lighting="day" />
      <Pavement lighting="day" />
      <ChuBay instanceId="ep06-chu-bay" {...chuBayProps} />
      <TraDaStall.Mid
        lighting="day"
        fanSpinning={!frozen}
        counterLayout={{
          cupTray: { x: 395, visible: true },
          teapot: { x: 413, visible: true },
          thermos: { x: 476, visible: true },
          candyJars: { x: 526, count: 2, visible: true },
        }}
        tvScreen={<Scoreboard id="ep06_tv_scoreboard" score="MU 3–1" opponent="FT 90'" />}
      />

      {/* Warm backlight / triumph aura behind the cast */}
      {acting?.triumphAura}

      {/* Tuấn walking/running behind Lực & stools in the counter-side aisle (S01 entry & S08 exit) */}
      {tuanBehindSideCast && !tuanInFrontOfTable && (
        <Tuan instanceId="ep06-tuan" {...tuanProps} renderLayer="all" />
      )}

      {/* Stools: Left (Minh red), Center (Tuấn blue — empty in S01–S03 and S09–S10), Right (Lực red) */}
      {stools.map((stool, idx) => (
        <PlasticStool
          key={idx}
          x={stool.x}
          y={stool.y}
          color={stool.color}
          scale={stool.scale}
        />
      ))}

      {/* Left: Minh, Center: Tuấn (when seated/standing behind table), Right: Lực */}
      <Minh
        instanceId="ep06-minh"
        {...minhProps}
        renderLayer={hugArmsOverTuan ? 'behind_desk' : 'all'}
      />
      <Luc
        instanceId="ep06-luc"
        {...lucProps}
        renderLayer={hugArmsOverTuan ? 'behind_desk' : 'all'}
      />
      {!tuanInFrontOfTable && !tuanBehindSideCast && (
        <Tuan
          instanceId="ep06-tuan"
          {...tuanProps}
          renderLayer={tuanArmsOverTable ? 'behind_desk' : 'all'}
        />
      )}
      {hugArmsOverTuan && (
        <>
          <Minh instanceId="ep06-minh-arms" {...minhProps} renderLayer="arms_front" />
          <Luc instanceId="ep06-luc-arms" {...lucProps} renderLayer="arms_front" />
        </>
      )}

      {/* Ground-level skid/dust effects */}
      {acting?.groundEffects}

      {/* Foreground low aluminum table + glassware */}
      <g
        data-table-jolt={jolt ? `${jolt.x.toFixed(1)} ${jolt.y.toFixed(1)}` : undefined}
        transform={jolt ? `translate(${jolt.x} ${jolt.y})` : undefined}
      >
        <LowTable {...EP06_TABLE} />
        <SeedPlate {...EP06_SEED_PLATE} />
        {EP06_GLASSES.map((glass, i) => {
          const dir = i === 0 ? -1 : 1;
          const gy = glass.y - glassJump;
          const rot = glassTilt * dir;
          return (
            <g
              key={glass.id}
              transform={rot !== 0 ? `rotate(${rot} ${glass.x} ${gy})` : undefined}
            >
              <TeaGlass x={glass.x} y={gy} scale={glass.scale} fill={glass.fill} />
            </g>
          );
        })}
        {tuanSeatedMode && (
          <TeaGlass
            x={EP06_TUAN_GLASS.x}
            y={EP06_TUAN_GLASS.y}
            scale={EP06_TUAN_GLASS.scale}
            fill={tuanGlassSpilled ? 0.25 : EP06_TUAN_GLASS.fill}
            jump={tuanGlassJump}
            spilled={tuanGlassSpilled}
          />
        )}
      </g>

      {/* Tuấn in front of table (S08 walk-off) */}
      {tuanInFrontOfTable && (
        <Tuan
          instanceId="ep06-tuan"
          {...tuanProps}
          renderLayer={tuanArmsOverTable ? 'behind_desk' : 'all'}
        />
      )}
      {tuanArmsOverTable && (
        <Tuan instanceId="ep06-tuan-arms" {...tuanProps} renderLayer="arms_front" />
      )}

      <TraDaStall.Foreground
        lighting="day"
        foregroundBikeJitter={EP06_FOREGROUND_BIKE_SHIFT}
      />

      {acting?.warmWashOpacity && acting.warmWashOpacity > 0.005 ? (
        <rect
          data-fx="ep06-warm-wash"
          x={-480}
          y={-220}
          width={2040}
          height={2360}
          fill="#FFB84D"
          opacity={acting.warmWashOpacity}
          pointerEvents="none"
        />
      ) : null}

      {speaker && !frozen && (
        <StageSpeakerTag
          {...speaker}
          heads={[
            { id: 'minh', definition: minhDefinition, outfits: minhOutfits, props: minhProps },
            { id: 'luc', definition: lucDefinition, outfits: lucOutfits, props: lucProps },
            { id: 'tuan', definition: tuanDefinition, outfits: tuanOutfits, props: tuanProps },
            { id: 'chu_bay', definition: chuBayDefinition, outfits: chuBayOutfits, props: chuBayProps },
          ]}
        />
      )}
    </g>
  );
};
