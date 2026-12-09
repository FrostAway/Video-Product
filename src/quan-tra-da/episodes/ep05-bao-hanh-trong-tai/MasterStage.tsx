import React from 'react';
import { NEUTRAL_MOUTH } from '@pinla/character-kit/lipsync';
import { applySeatDrop, solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import {
  ChuBay, chuBayDefinition, chuBayOutfits, Hung, hungDefinition, hungOutfits, Luc, lucDefinition, lucOutfits,
  Minh, minhDefinition, minhOutfits, TuanLegacy as Tuan, tuanLegacyDefinition as tuanDefinition, tuanLegacyOutfits as tuanOutfits,
} from '../../characters';
import { StageSpeakerTag } from '../../shared/StageSpeakerTag';
import type { DialogueBeat } from '../../shared/types';
import { buildCastState } from '../../characters/base';
import { TraDaStall } from '../../sets/TraDaStall';
import { TRA_DA_STALL_ANCHORS } from '../../sets/tra_da_stall/anchors';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { Scoreboard } from '../../shared/Scoreboard';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { CastComponentProps } from '../../characters/base';
import {
  EP04_CHU_BAY_COUNTER, EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST,
} from '../ep04-do-goc-quay-thoi/poses';
import { EP04_STAGING as geometry } from '../ep04-do-goc-quay-thoi/staging';
import type { NarrativeState } from './narrativeState';
import { expressions, luc_ep05_outfit } from './appearance';
import { ServiceNotebook } from './Props';

// Translate the validated seated rigs and their stools together.
const minh = { ...EP04_MINH_REST, x: 420, stoolX: 420 };
const lucEp04Scale = { ...EP04_LUC_REST, x: 590, stoolX: 590 };
/**
 * Lực's EP05 seated scale. The inherited 1.18 made him read larger than Minh (1.12) although his stool sits
 * deeper (y 1212 vs 1233), and larger than Chú Bảy (1.13) standing in front of the table. 1.10 is a uniform
 * 6.8 % reduction that keeps him a touch below Minh and below Chú Bảy at the table.
 */
export const LUC_EP05_SCALE = 1.1;
/**
 * Re-seats Lực at `LUC_EP05_SCALE` on the same stool, with the same method as EP04's seatedRest. The rig is
 * uniform-scaled and keeps the kit's seated leg pose; the placement y moves so his seat contact (the seat-dropped
 * origin) stays on the stool top. The feet stay on the floor, 5 px deeper (tucked toward the stool), and both
 * hands are re-solved onto the new knees.
 */
function reseatLuc() {
  const before = buildCastState(lucDefinition, lucOutfits, lucEp04Scale);
  const seat = applySeatDrop(lucEp04Scale, before.performance).y;
  const probe = { ...lucEp04Scale, scale: LUC_EP05_SCALE, leftArmTarget: undefined, rightArmTarget: undefined };
  const probeSeat = applySeatDrop(probe, buildCastState(lucDefinition, lucOutfits, probe).performance).y;
  const placement = { ...probe, y: probe.y + seat - probeSeat };
  const { appearance, performance } = buildCastState(lucDefinition, lucOutfits, placement);
  const origin = applySeatDrop(placement, performance);
  const rig = computeCharacterRig(appearance, performance);
  const handOnKnee = (side: 'left' | 'right') => {
    const knee = (side === 'left' ? rig.leftLeg : rig.rightLeg).control;
    return solveWorldArmTarget(appearance, performance, placement, side, {
      x: origin.x + knee.x * placement.scale, y: origin.y + knee.y * placement.scale - 7,
    }, naturalElbowBend('front', side, 0.18), { palmInset: 6 });
  };
  return { ...placement, leftArmTarget: handOnKnee('left'), rightArmTarget: handOnKnee('right') };
}
const luc = reseatLuc();
/**
 * Hùng (three_quarter_right): the far (left) hand rests ON TOP of the far knee instead of hiding behind the far
 * thigh. EP04 turned the kit's sit_low_stool `farArmOverFarLeg` off; EP05 turns it back on (far arm drawn over the
 * far leg, still behind the torso) and moves the palm up onto the kneecap. Elbow stays on the kit's low branch.
 */
function hungFarHandOnKnee() {
  const placement = { ...EP04_HUNG_REST, farArmOverFarLeg: true, leftArmTarget: undefined };
  const { appearance, performance } = buildCastState(hungDefinition, hungOutfits, placement);
  const rig = computeCharacterRig(appearance, performance);
  const shoulder = rig.leftArm.start;
  const knee = rig.leftLeg.control;
  const kitElbow = rig.leftArm.control;
  const hand = { x: knee.x + 2 - shoulder.x, y: knee.y - 9 - shoulder.y };
  return {
    ...placement,
    leftArmTarget: {
      ...hand, elbowBend: 0.48,
      elbowPoint: { x: kitElbow.x - shoulder.x - 3, y: kitElbow.y - shoulder.y + 3 },
    },
  };
}
const hung = hungFarHandOnKnee();
const tuan = EP04_TUAN_REST;
export const EP05_CAST_POSES = { hung, minh, luc, tuan, chu_bay: EP04_CHU_BAY_COUNTER };
/**
 * Table glasses at the EP05 seats. Minh and Lực sit at different x positions than in EP04, so each
 * keeps its EP04 offset from its owner's seat instead of the inherited EP04 coordinates.
 */
const seatShift: Partial<Record<string, number>> = { minh: minh.x - geometry.minh.x, luc: luc.x - geometry.luc.x };
/**
 * Layout pass: the inherited EP04 spots sit close to the tabletop's front edge (world y ≈ 1279; back edge ≈ 1212).
 * Each prop moves a little deeper into the surface. Front-row glasses move more than back-row ones and slide
 * slightly inward to follow the trapezoid's perspective. Order and ownership are unchanged.
 */
const tableDepth: Partial<Record<string, { x: number; y: number }>> = {
  hung: { x: 4, y: -12 }, tuan: { x: -3, y: -11 }, minh: { x: 0, y: -6 }, luc: { x: 0, y: -5 },
};
export const EP05_GLASSES = geometry.glasses.map((glass) => ({
  ...glass,
  x: glass.x + (seatShift[glass.id] ?? 0) + (tableDepth[glass.id]?.x ?? 0),
  y: glass.y + (tableDepth[glass.id]?.y ?? 0),
}));
/**
 * Static placement shift for the shared parked bike. Its default hub (1055, 1795) suits the wider EP01/EP02
 * camera; the EP05 master viewport ends at x ≈ 1005, so the wheel is moved in to sit at the lower-right
 * frame edge, still slightly cropped. Passed through the shared set's per-frame offset prop.
 */
export const EP05_FOREGROUND_BIKE_SHIFT = { x: -108, y: -58 } as const;
/**
 * Flat props Hùng leaves on the table, on his (screen-left) side of the corrected layout.
 * Both keep their in-hand scale (Hùng's rig scale × the 0.88 slot scale) and lie in the table plane
 * (`TABLE_FORESHORTEN`). The notebook lies closed behind Hùng's glass, between the phone and Minh's glass, so
 * the lane in front of Minh's glass stays clear for the S48–S50 slide. The phone lies left of Hùng's glass.
 * Both clear the glasses, the plate and the table edges.
 */
export const HELD_PROP_SCALE = hung.scale * 0.88;
export const TABLE_FORESHORTEN = 0.36;
export const EP05_TABLE_PROPS = {
  notebook: { x: 372, y: 1248, rotation: -6 },
  phone: { x: 327, y: 1252, rotation: 4 },
} as const;
const onTable = ({ x, y, rotation }: { x: number; y: number; rotation: number }) =>
  `translate(${x} ${y}) scale(1 ${TABLE_FORESHORTEN}) rotate(${rotation}) scale(${HELD_PROP_SCALE})`;
/** Seed plate nearer the table center, clear of the viewer-facing edge. */
export const EP05_SEED_PLATE = { ...geometry.seedPlate, x: geometry.seedPlate.x - 6, y: geometry.seedPlate.y - 14 };
export const EP05_TUAN_GLASS = EP05_GLASSES.find(({ id }) => id === 'tuan')!;
/** Counter-top rest spots for Chú Bảy's fan and debt ledger (EP04 Scene 3 counter layout). */
export const EP05_COUNTER_PROPS = {
  fan: { x: 731, y: TRA_DA_STALL_ANCHORS.counter_top.y - 4 },
  ledger: { x: 820, y: TRA_DA_STALL_ANCHORS.counter_top.y - 4 },
} as const;
/** World scale of the debt ledger at the counter; it grows with Chú Bảy's depth scale once he carries it. */
export const EP05_LEDGER_SCALE = 0.68;

export interface OpeningStageActing {
  cast: Partial<Record<keyof typeof EP05_CAST_POSES, CastComponentProps>>;
  tuanGlass?: React.ReactNode;
  tuanGlassOnTable?: boolean;
  /** Lực's glass while he holds it (left-hand slot content). Hides his table glass. */
  lucGlass?: React.ReactNode;
  seeds: boolean;
  /** Scene 5: offset applied to the table, its flat props and its glasses (knee bump). */
  tableJolt?: { x: number; y: number };
  /** Scene 5: Minh's glass while it slides, falls or lies broken. Replaces his table glass. */
  minhGlass?: React.ReactNode;
  /**
   * Scene 5: where Chú Bảy is drawn. `counter` (default) is behind the counter; `floor` is in front of it,
   * after the back-row cast and before the table and Tuấn, for the walk around the counter and his stop.
   */
  chuBayLayer?: 'counter' | 'floor';
  /** Scene 5: counter-top props. `fan` once he has set it down, `ledger` until he picks it up. */
  counterProps?: { fan: boolean; ledger: boolean; fanRotation?: number };
}

interface MasterStageProps {
  state: NarrativeState;
  reaction?: boolean;
  inner?: boolean;
  frozen?: boolean;
  opening?: OpeningStageActing;
  hungActing?: Pick<CastComponentProps, 'emotion' | 'mouthParams' | 'headTiltOffset' | 'headPitchOffset' |
    'eyeLookX' | 'eyeLookY' | 'browAsymmetry'>;
  minhActing?: Pick<CastComponentProps, 'eyeLookX' | 'eyeLookY' | 'headTiltOffset' | 'headPitchOffset' |
    'squashYOffset' | 'blinkOverride'>;
  /** Series speaker name tag (GEMINI.md). Pass the timeline beats, the time and this shot's stage viewBox. */
  speaker?: { beats: readonly DialogueBeat[]; timeSec: number; fps: number; viewBox: string };
}

export const MasterStage: React.FC<MasterStageProps> = ({
  state, reaction, inner, frozen, hungActing, minhActing, opening, speaker,
}) => {
  const phoneUp = state.phone === 'held' || state.phone === 'ending';
  const lucHolding = !!opening?.lucGlass;
  const lucProps = { ...luc, freezePose: frozen, emotion: 'sleepy_heavy' as const, outfit: luc_ep05_outfit,
    ...opening?.cast.luc, ...(lucHolding ? { customSlots: { leftHand: opening!.lucGlass } } : {}) };
  const notebookInHand = state.notebook === 'open' || state.notebook === 'offered';
  const phone = <PhoneCase13 scale={0.88} rotationDeg={hungActing ? -8 : -18} />;
  const notebook = <g transform="scale(.88)"><ServiceNotebook state={state.notebook === 'offered' ? 'held_out' : 'open'} /></g>;
  const jolt = opening?.tableJolt;
  const chuBayOnFloor = opening?.chuBayLayer === 'floor';
  const chuBayScale = EP04_CHU_BAY_COUNTER.scale;
  const chuBay = <ChuBay instanceId="ep05-chu-bay" {...EP04_CHU_BAY_COUNTER} freezePose={frozen}
    customSlots={{ rightHand: <HandFan scale={0.78} rotationDeg={-12} /> }} {...opening?.cast.chu_bay} />;

  return (
    <g data-stage="ep05-master" data-phone={state.phone} data-notebook={state.notebook} data-glass={state.glass}>
      <TraDaStall.Far lighting="day" />
      <Pavement lighting="day" />
      {!chuBayOnFloor && chuBay}
      <TraDaStall.Mid lighting="day" fanSpinning={!frozen}
        tvScreen={hungActing ? (
          <g data-screen="ep05_tv_scoreboard" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY}
            fill="#F5FAFF" fontWeight={900}>
            <rect width={100} height={68} fill="#162533" />
            <text x={50} y={18} fontSize={11}>CHELSEA</text>
            <text x={50} y={39} fontSize={19}>3–0</text>
            <text x={50} y={56} fontSize={11}>LIVERPOOL</text>
          </g>
        ) : <Scoreboard id="ep05_tv_scoreboard" score="CHELSEA 3–0" opponent="LIVERPOOL" />} />
      {opening?.counterProps?.ledger && <g data-prop-state="ledger_on_counter"
        transform={`translate(${EP05_COUNTER_PROPS.ledger.x} ${EP05_COUNTER_PROPS.ledger.y}) scale(1 .23)`}>
        <DebtLedger scale={EP05_LEDGER_SCALE} rotationDeg={-8} /></g>}
      {opening?.counterProps?.fan && <g data-prop-state="fan_on_counter"
        transform={`translate(${EP05_COUNTER_PROPS.fan.x} ${EP05_COUNTER_PROPS.fan.y}) scale(${chuBayScale} ${chuBayScale * 0.26})`}>
        <HandFan scale={0.78} rotationDeg={opening.counterProps.fanRotation ?? -86} /></g>}
      {[hung, tuan, minh, luc].map(({ stoolX, stoolY, stoolColor, stoolScale }) =>
        <PlasticStool key={stoolX} x={stoolX} y={stoolY} color={stoolColor} scale={stoolScale} />,
      )}
      <Minh instanceId="ep05-minh" {...minh} freezePose={frozen || reaction || inner}
        emotion={reaction ? 'surprised' : 'sad'} mouthParams={reaction || inner ? NEUTRAL_MOUTH : undefined}
        {...minhActing} {...opening?.cast.minh}
        tshirtPrint={{ component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 }} />
      <Luc instanceId="ep05-luc" {...lucProps} renderLayer={lucHolding ? 'behind_desk' : undefined} />
      {chuBayOnFloor && chuBay}
      <g data-table-jolt={jolt ? `${jolt.x} ${jolt.y}` : undefined} transform={jolt ? `translate(${jolt.x} ${jolt.y})` : undefined}>
      <LowTable {...geometry.table} />
      <SeedPlate {...EP05_SEED_PLATE} />
      {/* Flat table props sit under the upright glasses. */}
      {state.notebook === 'table' && <g data-prop-state="notebook_on_table" transform={onTable(EP05_TABLE_PROPS.notebook)}>
        <InstallmentNotebook state="closed" strokeWidth={1.1} /></g>}
      {state.phone === 'table' && <g data-prop-state="phone_on_table" transform={onTable(EP05_TABLE_PROPS.phone)}>
        <PhoneCase13 anchor="center" /></g>}
      {EP05_GLASSES.map(({ id, ...glass }) => (
        id === 'minh' && opening?.minhGlass ? <React.Fragment key={id}>{opening.minhGlass}</React.Fragment>
          : (id === 'minh' && state.glass !== 'intact') || (id === 'tuan' && opening?.tuanGlassOnTable === false)
          || (id === 'luc' && lucHolding) ? null : <TeaGlass key={id} {...glass} />
      ))}
      </g>
      {/* While Lực holds his glass, his arms render in front of the table so it never covers the hand. */}
      {lucHolding && <Luc instanceId="ep05-luc-arms" {...lucProps} renderLayer="arms_front" />}
      <Hung instanceId="ep05-hung" {...hung} freezePose={frozen || !!hungActing}
        {...(phoneUp ? expressions.hung.professional_helpful : expressions.hung.smug)}
        {...hungActing}
        rightArmTarget={phoneUp && hungActing
          ? { x: 68, y: 21, elbowBend: naturalElbowBend(hung.view, 'right'), elbowPoint: { x: -7, y: 46 } }
          : phoneUp
          ? { x: 8, y: -66, elbowBend: naturalElbowBend(hung.view, 'right', 0.8) }
          : hung.rightArmTarget}
        handGesture={phoneUp || notebookInHand ? 'hold' : 'idle'}
        rightHandGripMode={phoneUp || notebookInHand ? 'grip_back' : undefined}
        tshirtPrint={{ component: <CannonPrint flipX />, wear: 0.3 }}
        backPocketSlot={state.notebook === 'pocket' && !opening ? <InstallmentNotebook state="pocket" /> : undefined}
        customSlots={{ rightHand: phoneUp ? phone : notebookInHand ? notebook :
          opening?.seeds === false ? undefined : <SunflowerSeeds scale={0.52} /> }}
        {...opening?.cast.hung} />
      <Tuan instanceId="ep05-tuan" {...tuan} freezePose={frozen}
        leftHandGesture="idle" leftHandGripMode={undefined}
        tshirtPrint={{ component: <DevilFacePrint />, wear: 0.25, scale: 0.95, offsetY: -6 }}
        customSlots={opening?.tuanGlass ? { leftHand: opening.tuanGlass } : undefined} {...opening?.cast.tuan} />
      <TraDaStall.Foreground lighting="day" foregroundBikeJitter={EP05_FOREGROUND_BIKE_SHIFT} />
      {speaker && !frozen && <StageSpeakerTag {...speaker} heads={[
        { id: 'hung', definition: hungDefinition, outfits: hungOutfits, props: { ...hung, ...hungActing, ...opening?.cast.hung } },
        { id: 'minh', definition: minhDefinition, outfits: minhOutfits, props: { ...minh, ...minhActing, ...opening?.cast.minh } },
        { id: 'luc', definition: lucDefinition, outfits: lucOutfits, props: lucProps },
        { id: 'tuan', definition: tuanDefinition, outfits: tuanOutfits, props: { ...tuan, ...opening?.cast.tuan } },
        { id: 'chu_bay', definition: chuBayDefinition, outfits: chuBayOutfits, props: { ...EP04_CHU_BAY_COUNTER, ...opening?.cast.chu_bay } },
      ]} />}
    </g>
  );
};
