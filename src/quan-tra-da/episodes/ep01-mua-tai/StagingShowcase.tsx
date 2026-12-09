import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import {
  buildCastState,
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  Hung,
  hungDefinition,
  hungOutfits,
  Luc,
  TuanLegacy as Tuan,
} from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { Teapot, getTeapotSpoutTip } from '../../sets/Teapot';
import {
  TRA_DA_STALL_ANCHORS,
  TraDaStall,
} from '../../sets/TraDaStall';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { HandFan } from '../../shared/props/HandFan';
import {
  InstallmentNotebook,
  InstallmentNotebookCloseUp,
} from '../../shared/props/InstallmentNotebook';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SeedShells, SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { TeaStream } from './props/TeaStream';
import { PhoneReplay } from '../../shared/props/PhoneReplay';
import { TvScoreboard } from './screens/TvScoreboard';
import { EP01_STAGING } from './staging';

export const STAGING_SHOWCASE_DURATION = 300; // 10s @ 30fps

/**
 * Episode 1 static staging & prop showcase (`QuanTraDa-Ep01-StagingShowcase`, 1080x1920, 30fps, 10s):
 * - 0..89f (0–3s): Establishing staging on `TraDaStall` (`lighting="day"`, `<TvScoreboard />`)
 * - 90..134f (3–4.5s): Hùng cracks seeds (`seed_shells`)
 * - 135..179f (4.5–6s): Tuấn `table_slap_raise` -> `table_slap_down` (character's left hand) + glass jump
 * - 180..219f (6–7.3s): Chú Bảy picks teapot with character's right hand (screen-left) & `pour` overflow
 * - 220..254f (7.3–8.5s): All 4 switch to `speechless` + `devil_face_print` distorts
 * - 255..299f (8.5–10s, final 1.5s): Full-frame cut to `InstallmentNotebookCloseUp` (3 lines reveal)
 */
export const StagingShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  const isCrackSeeds = frame >= 90 && frame < 135;
  const isSlapRaise = frame >= 135 && frame < 150;
  const isSlapDown = frame >= 150 && frame < 180;
  const isPouring = frame >= 180 && frame < 220;
  const isSpeechless = frame >= 220 && frame < 255;
  const isCloseUp = frame >= 255;

  const a = TRA_DA_STALL_ANCHORS;
  const st = EP01_STAGING.characters;
  const tableCenterX = a.table_top.x + a.table_top.width * 0.5;

  // Compute Hùng's heel-contact point from `lean_back_feet_up` to place the blue footrest stool
  const hungState = buildCastState(hungDefinition, hungOutfits, {
    instanceId: 'ep01-stage-hung',
    x: st.hung.x,
    y: st.hung.y,
    scale: st.hung.scale,
    view: st.hung.view, // three_quarter_right: character's right side nearest camera
    gesture: 'lean_back_feet_up',
    emotion: isSpeechless ? 'speechless' : 'smug',
  });
  const footrestX = Math.round(
    (hungState.worldSockets.leftAnkle.x + hungState.worldSockets.rightAnkle.x) *
      0.5
  );
  const footrestY = Math.round(
    Math.max(
      hungState.worldSockets.leftAnkle.y,
      hungState.worldSockets.rightAnkle.y
    ) +
      10 * st.hung.scale
  );

  // Table-slap glass bounce right after frame 150
  const slapElapsed = frame - 150;
  const glassJump =
    slapElapsed >= 0 && slapElapsed < 22
      ? Math.abs(Math.sin((slapElapsed / 22) * Math.PI * 2)) *
        (1 - slapElapsed / 22) *
        34
      : 0;

  // Chú Bảy fanning cadence (frames 0..179) and pouring (180..219)
  const fanUp = Math.floor(frame / 10) % 2 === 0;
  const chuBayGesture = isPouring
    ? 'pour'
    : isSpeechless
      ? 'squat'
      : fanUp
        ? 'fan_self_up'
        : 'fan_self_down';

  const chuBayState = buildCastState(chuBayDefinition, chuBayOutfits, {
    instanceId: 'ep01-stage-chubay',
    x: st.chu_bay.x,
    y: st.chu_bay.y,
    scale: st.chu_bay.scale,
    view: st.chu_bay.view, // front: character's right = screen-left, character's left = screen-right
    gesture: chuBayGesture,
    seatDropOverride: 0,
    emotion: isSpeechless ? 'speechless' : 'cold_pro',
  });

  // Pour stream starts from teapot held in Chú Bảy's character-right hand (screen-left in front view)
  const pourProgress = isPouring
    ? interpolate(frame, [182, 218], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const chuBayRightPalm = chuBayState.worldSockets.rightPalm;
  const teapotSpout = getTeapotSpoutTip({
    x: chuBayRightPalm.x,
    y: chuBayRightPalm.y,
    scale: st.chu_bay.scale * 1.05,
    rotationDeg: -26,
    flipX: false,
    mode: 'held',
  });

  // Devil print distort (0 -> 1) during speechless beat
  const devilDistort = isSpeechless
    ? interpolate(frame, [220, 232], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Close-up line reveal progress (0 -> 1) over final 1.5s (45 frames)
  const closeUpProgress = isCloseUp
    ? interpolate(frame, [255, 294], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Show phone screen (PhoneReplay) during establishing shot, flip to "13" back during slap/speechless
  const phoneSide = frame < 110 ? 'screen' : 'back';
  const towelSway = Math.sin(frame * 0.14) * 0.4;
  const lucNodPitch = isSpeechless ? 0 : Math.sin(frame * 0.22) * 5;

  const phaseLabel = isCloseUp
    ? 'Cận cảnh: Sổ trả góp'
    : isSpeechless
      ? 'Đứng hình (speechless + devil distort)'
      : isPouring
        ? 'Chú Bảy rót trà (overflow)'
        : isSlapRaise || isSlapDown
          ? 'Tuấn đập bàn!'
          : isCrackSeeds
            ? 'Hùng cắn hướng dương'
            : 'Tập 1 — Bối cảnh & Nhân vật';

  return (
    <AbsoluteFill>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ display: 'block', backgroundColor: '#A9D6F5' }}
      >
        {/* 1. Far layer (sky, tube house, pole/wires, bàng tree) */}
        <TraDaStall.Far lighting="day" />

        {/* 2. Pavement base */}
        <Pavement lighting="day" />

        {/* 3. Chú Bảy behind counter at `counter_back_right` (front view: character's left = screen-right, character's right = screen-left)
            Z-order: back wall/shutter -> Chú Bảy -> counter front panel + counter items -> awning valance */}
        <ChuBay
          instanceId="ep01-stage-chubay"
          x={st.chu_bay.x}
          y={st.chu_bay.y}
          scale={st.chu_bay.scale}
          view={st.chu_bay.view}
          gesture={chuBayGesture}
          seatDropOverride={0}
          emotion={isSpeechless ? 'speechless' : 'cold_pro'}
          showSweatDrop={isSpeechless}
          secondary={{ towelSway }}
          customSlots={
            isPouring
              ? {
                  // Character's right hand (screen-left in front view) holds teapot to pour
                  rightHand: (
                    <Teapot mode="held" rotationDeg={-26} scale={1.15} />
                  ),
                }
              : {
                  // Character's left hand (screen-right in front view) holds bamboo hand fan above counter
                  leftHand: (
                    <HandFan rotationDeg={fanUp ? 14 : -24} scale={1.15} />
                  ),
                }
          }
        />

        {/* 4. Mid layer (counter, CRT TV with TvScoreboard, fan, counterLayout clear of Chú Bảy) */}
        <TraDaStall.Mid
          lighting="day"
          fanSpinning
          tvScreen={<TvScoreboard />}
          counterLayout={EP01_STAGING.counterLayout}
          hideTeapotOnCounter={isPouring}
        />
        {/* Debt ledger resting on counter to screen-left of Chú Bảy */}
        <DebtLedger x={662} y={884} scale={0.82} rotationDeg={-8} />

        {/* Target counter glass & overflow pour stream when Chú Bảy pours */}
        {isPouring && (
          <>
            <TeaStream
              fromX={teapotSpout.x}
              fromY={teapotSpout.y}
              toX={650}
              toY={a.counter_top.y - 38}
              tableY={a.counter_top.y + 4}
              progress={pourProgress}
              overflow
            />
            <TeaGlass
              x={650}
              y={a.counter_top.y}
              scale={0.95}
              fill={Math.min(1, 0.35 + pourProgress * 0.75)}
            />
          </>
        )}

        {/* 5. Back stool + Lực at `table_slot_back` (front view: character's left = screen-right) */}
        <PlasticStool
          x={a.table_slot_back.x}
          y={a.table_slot_back.y}
          color="#D63A2F"
          scale={1.3}
          shadow
        />
        <Luc
          instanceId="ep01-stage-luc"
          x={st.luc.x}
          y={st.luc.y}
          scale={st.luc.scale}
          view={st.luc.view}
          gesture="sit_low_stool"
          emotion={isSpeechless ? 'speechless' : 'sleepy'}
          headPitchOffset={lucNodPitch}
          showSweatDrop={isSpeechless}
        />

        {/* 6. Left & right stools + Low aluminum table + 4 tea glasses & seed plate */}
        <PlasticStool
          x={a.table_slot_left.x}
          y={a.table_slot_left.y}
          color="#D63A2F"
          scale={1.3}
          shadow
        />
        <PlasticStool
          x={a.table_slot_right.x}
          y={a.table_slot_right.y}
          color="#2F6FD1"
          scale={1.3}
          shadow
        />

        <LowTable
          x={tableCenterX}
          y={a.table_top.y}
          scale={1.3}
          lighting="day"
          showTableAccessories
        />
        <TeaGlass
          x={a.glass_positions[0].x}
          y={a.glass_positions[0].y}
          scale={1.3}
          fill={0.78}
          jump={glassJump}
        />
        <TeaGlass
          x={a.glass_positions[1].x}
          y={a.glass_positions[1].y}
          scale={1.3}
          fill={0.62}
          jump={glassJump * 0.78}
          spilled={isSlapDown && slapElapsed > 4}
        />
        <SeedPlate x={tableCenterX} y={a.table_top.y + 5} scale={1.3} />
        <TeaGlass
          x={a.glass_positions[2].x}
          y={a.glass_positions[2].y}
          scale={1.3}
          fill={0.85}
          jump={glassJump * 0.9}
        />
        <TeaGlass
          x={a.glass_positions[3].x}
          y={a.glass_positions[3].y}
          scale={1.3}
          fill={0.7}
          jump={glassJump * 0.84}
        />

        {/* 7. Blue footrest stool placed directly at Hùng's heel-contact point from `lean_back_feet_up` */}
        <PlasticStool
          x={footrestX}
          y={footrestY}
          color="#2F6FD1"
          scale={1.3}
          shadow
        />

        {/* 8. Hùng at `table_slot_left`: three_quarter_right (facing screen-right; character's right side nearest camera) */}
        <Hung
          instanceId="ep01-stage-hung"
          x={st.hung.x}
          y={st.hung.y}
          scale={st.hung.scale}
          view={st.hung.view}
          gesture="lean_back_feet_up"
          emotion={isSpeechless ? 'speechless' : 'smug'}
          showSweatDrop={isSpeechless}
          tshirtPrint={{
            // Barrel points to character's right (toward screen-right / Tuấn in three_quarter_right)
            component: <CannonPrint flipX />,
            scale: 1,
            wear: 0.3,
          }}
          // Character's right back pocket (`back_pocket` socket)
          backPocketSlot={<InstallmentNotebook state="pocket" scale={1.05} />}
          customSlots={{
            // Character's right hand (near camera in three_quarter_right) holds sunflower seeds
            rightHand: <SunflowerSeeds scale={1.05} />,
          }}
        />
        {isCrackSeeds && (
          <SeedShells
            originX={hungState.worldSockets.faceCenter.x + 18}
            originY={hungState.worldSockets.faceCenter.y + 24}
            frame={frame}
            direction={1}
            scale={1.15}
          />
        )}

        {/* 9. Tuấn at `table_slot_right`: three_quarter_left (facing screen-left; character's left side nearest camera) */}
        <Tuan
          instanceId="ep01-stage-tuan"
          x={st.tuan.x}
          y={st.tuan.y}
          scale={st.tuan.scale}
          view={st.tuan.view}
          gesture={
            isSlapRaise
              ? 'table_slap_raise'
              : isSlapDown
                ? 'table_slap_down'
                : 'sit_low_stool'
          }
          bodyLeanOffset={isSlapRaise || isSlapDown ? 0 : -8}
          leftHandGripMode={
            !isSlapRaise && !isSlapDown && phoneSide === 'screen'
              ? 'grip_palm_open'
              : undefined
          }
          emotion={
            isSpeechless
              ? 'speechless'
              : isSlapRaise || isSlapDown
                ? 'angry'
                : 'smug'
          }
          showSweatDrop={isSpeechless}
          tshirtPrint={{
            component: <DevilFacePrint distort={devilDistort} />,
            scale: 1,
            wear: 0.5,
          }}
          customSlots={{
            // Character's left hand (near camera in three_quarter_left) holds PhoneCase13 + PhoneReplay
            leftHand:
              !isSlapRaise && !isSlapDown ? (
                <PhoneCase13
                  side={phoneSide}
                  screen={<PhoneReplay />}
                  scale={1.0}
                />
              ) : undefined,
          }}
        />

        {/* 10. Foreground layer (screen-right motorbike wheel + scattered shells) */}
        <TraDaStall.Foreground lighting="day" />

        {/* Phase label pill inside top Shorts safe zone */}
        <g transform="translate(540, 150)">
          <rect
            x={-340}
            y={-28}
            width={680}
            height={54}
            rx={27}
            fill="rgba(15, 23, 42, 0.84)"
            stroke="#FACC15"
            strokeWidth={3}
          />
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={26}
            fontWeight={700}
          >
            {phaseLabel}
          </text>
        </g>

        {/* Final 1.5s: Full-frame cut to InstallmentNotebookCloseUp (3 lines appear sequentially) */}
        {isCloseUp && (
          <InstallmentNotebookCloseUp progress={closeUpProgress} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
