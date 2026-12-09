import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  buildCastState,
  ChuBay,
  chuBayDefinition,
  chuBayOutfits,
  Hung,
  Luc,
  TuanLegacy as Tuan,
} from '../../characters';
import { Counter } from '../../sets/tra_da_stall/Counter';
import { getLowTableSurface, LowTable } from '../../sets/tra_da_stall/LowTable';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { SmallTv } from '../../sets/tra_da_stall/SmallTv';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { getTeapotSpoutTip, Teapot } from '../../sets/Teapot';
import { TraDaStall } from '../../sets/TraDaStall';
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

export const PROP_SHOWCASE_DURATION = 360; // 12s @ 30fps

/**
 * Vertical 1080x1920 Shorts showcase (`QuanTraDa-Ep01-PropShowcase`):
 * - 0..89f: Stall setup + all 4 characters in Tier 1 poses/items & Ep01 props
 * - 90..164f: Tuấn `table_slap_raise` -> `table_slap_down` with glasses jumping
 * - 165..239f: Chú Bảy `pour` with `Teapot` + `TeaStream` in `overflow` mode + `TeaPuddle`
 * - 240..299f: All 4 switch to `speechless` + Tuấn's `DevilFacePrint` distorts
 * - 300..359f: `InstallmentNotebookCloseUp` insert shot
 */
export const PropShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isSlapRaise = frame >= 90 && frame < 114;
  const isSlapDown = frame >= 114 && frame < 165;
  const isPouring = frame >= 165 && frame < 240;
  const isSpeechless = frame >= 240 && frame < 300;
  const isCloseUp = frame >= 300;

  // Table geometry (centered in lower-middle of 1080x1920 frame)
  const tableX = 540;
  const tableY = 1410;
  const tableSurface = getLowTableSurface(tableX, tableY, 1.0);

  // Table-slap glass jump physics (damped bounce right after frame 114)
  const slapElapsed = frame - 114;
  const glassJump =
    slapElapsed >= 0 && slapElapsed < 24
      ? Math.abs(Math.sin((slapElapsed / 24) * Math.PI * 2)) *
        (1 - slapElapsed / 24) *
        34
      : 0;

  // Pour progress 0..1 across frames 168..236
  const pourProgress = isPouring
    ? interpolate(frame, [168, 236], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Devil print distort 0..1 during "đứng hình" speechless beat
  const devilDistort = isSpeechless
    ? interpolate(frame, [240, 254], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Chú Bảy gentle fan oscillation when squatting behind counter (screen-left)
  const fanUp = Math.floor(frame / 10) % 2 === 0;
  const chuBayGesture = isPouring
    ? 'pour'
    : isSpeechless
      ? 'squat'
      : fanUp
        ? 'fan_self_up'
        : 'fan_self_down';

  // Chú Bảy squats behind counter (screen-left) or steps toward table to pour
  const chuBayX = isPouring ? 345 : 265;
  const chuBayY = isPouring ? 1270 : 1015;
  const chuBayScale = 1.05;
  // Facing screen-right (character's right arm is near-arm / foreground)
  const chuBayView = 'three_quarter_right' as const;

  const chuBayState = buildCastState(chuBayDefinition, chuBayOutfits, {
    instanceId: 'showcase-chubay',
    x: chuBayX,
    y: chuBayY,
    scale: chuBayScale,
    view: chuBayView,
    gesture: chuBayGesture,
    emotion: isSpeechless ? 'speechless' : 'cold_pro',
    showSweatDrop: isSpeechless,
  });

  // Compute teapot spout tip from Chú Bảy's character-right palm (screen-right foreground in 3/4-right)
  const pourPalm = chuBayState.worldSockets.rightPalm;
  const teapotSpout = getTeapotSpoutTip({
    x: pourPalm.x,
    y: pourPalm.y,
    scale: chuBayScale * 1.05,
    rotationDeg: 28,
    flipX: true,
    mode: 'held',
  });

  const lucNodPitch = isSpeechless ? 0 : Math.sin(frame * 0.25) * 6;
  const towelSway = Math.sin(frame * 0.14) * 0.45;

  const closeUpPop = isCloseUp
    ? spring({
        frame: frame - 300,
        fps,
        config: { damping: 14, stiffness: 180 },
      })
    : 0;

  const phaseLabel = isCloseUp
    ? 'Cận cảnh: Sổ trả góp'
    : isSpeechless
      ? 'Đứng hình (speechless)'
      : isPouring
        ? 'Chú Bảy rót trà (overflow)'
        : isSlapRaise || isSlapDown
          ? 'Tuấn đập bàn!'
          : 'Quán Trà Đá — Shorts Showcase';

  const tvScreen = (
    <g>
      <rect x={0} y={0} width={116} height={72} fill="#2F7F4B" />
      <rect x={0} y={0} width={116} height={18} fill="#1E293B" />
      <text
        x={58}
        y={13}
        textAnchor="middle"
        fill="#FACC15"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={10}
        fontWeight={800}
      >
        TRỰC TIẾP · 0 - 0
      </text>
      <line x1={58} y1={18} x2={58} y2={72} stroke="#E4F5E9" strokeWidth={1.8} />
      <circle cx={58} cy={45} r={11} fill="none" stroke="#E4F5E9" strokeWidth={1.8} />
      <circle cx={42} cy={44} r={3} fill="#DC2626" />
      <circle cx={74} cy={47} r={3} fill="#F8FAFC" />
    </g>
  );

  return (
    <AbsoluteFill>
      <TraDaStall hideDefaultFurniture>
        {/* Stall counter (screen-left background), TV, ledger, teapot */}
        <Counter x={65} y={1025} width={350} height={185} showAwning={false} />
        <SmallTv x={175} y={1025} tvScreen={tvScreen} />
        <DebtLedger x={285} y={1008} scale={0.95} rotationDeg={-8} />
        {!isPouring && <Teapot x={368} y={1025} mode="counter" scale={1.1} />}

        {/* Chú Bảy behind counter (or stepping to table to pour) */}
        <ChuBay
          instanceId="showcase-chubay"
          x={chuBayX}
          y={chuBayY}
          scale={chuBayScale}
          view={chuBayView}
          gesture={chuBayGesture}
          emotion={isSpeechless ? 'speechless' : 'cold_pro'}
          showSweatDrop={isSpeechless}
          secondary={{ towelSway }}
          customSlots={
            isPouring
              ? {
                  // Character's right hand (foreground arm when facing screen-right)
                  rightHand: (
                    <Teapot mode="held" flipX rotationDeg={28} scale={1.05} />
                  ),
                }
              : {
                  rightHand: (
                    <HandFan rotationDeg={fanUp ? -18 : 22} scale={0.95} />
                  ),
                }
          }
        />

        {/* Lực "Lọ Mọ" (mid-ground screen-right, front view: character's left = screen-right) */}
        <PlasticStool x={845} y={1280} color="blue" />
        <Luc
          instanceId="showcase-luc"
          x={845}
          y={1185}
          scale={1.02}
          view="front"
          gesture="sit_low_stool"
          emotion={isSpeechless ? 'speechless' : 'sleepy'}
          headPitchOffset={lucNodPitch}
          showSweatDrop={isSpeechless}
        />

        {/* Stools under Hùng (screen-left seat + footrest) and Tuấn (screen-right) */}
        <PlasticStool x={210} y={1450} color="red" />
        <PlasticStool x={355} y={1450} color="blue" />
        <PlasticStool x={820} y={1450} color="red" />

        {/* Hùng "Pháo": screen-left facing screen-right (character's right arm = foreground) */}
        <Hung
          instanceId="showcase-hung"
          x={210}
          y={1355}
          scale={1.08}
          view="three_quarter_right"
          gesture="lean_back_feet_up"
          emotion={isSpeechless ? 'speechless' : 'smug'}
          showSweatDrop={isSpeechless}
          tshirtPrint={{
            component: <CannonPrint />,
            scale: 1,
            wear: 0.12,
          }}
          backPocketSlot={<InstallmentNotebook state="pocket" scale={1.05} />}
          customSlots={{
            rightHand: <SunflowerSeeds scale={1.0} />,
          }}
        />
        {!isSpeechless && !isCloseUp && (
          <SeedShells
            originX={258}
            originY={1210}
            frame={frame}
            direction={1}
            scale={1.0}
          />
        )}

        {/* Tuấn "Xỉa": screen-right facing screen-left (character's left arm = foreground) */}
        <Tuan
          instanceId="showcase-tuan"
          x={820}
          y={1355}
          scale={1.08}
          view="three_quarter_left"
          gesture={
            isSlapRaise
              ? 'table_slap_raise'
              : isSlapDown
                ? 'table_slap_down'
                : 'sit_low_stool'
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
            // Character's left hand (foreground in three_quarter_left)
            leftHand:
              !isSlapRaise && !isSlapDown ? (
                <PhoneCase13 side="back" scale={0.92} />
              ) : undefined,
          }}
        />

        {/* Shared low table + tableware in foreground center */}
        <LowTable x={tableX} y={tableY} scale={1.0} />

        {/* Pour stream + spreading puddle during Phase 3 */}
        {isPouring && (
          <TeaStream
            fromX={teapotSpout.x}
            fromY={teapotSpout.y}
            toX={tableX - 82}
            toY={tableSurface.topY - 40}
            tableY={tableSurface.topY + 4}
            progress={pourProgress}
            overflow
          />
        )}

        {/* Glasses & seed plate on tabletop */}
        <TeaGlass
          x={tableX - 82}
          y={tableSurface.topY}
          fill={isPouring ? Math.min(1, 0.5 + pourProgress * 0.6) : 0.72}
          jump={glassJump}
        />
        <TeaGlass
          x={tableX - 24}
          y={tableSurface.topY}
          fill={0.64}
          jump={glassJump * 0.75}
          spilled={isSlapDown && slapElapsed > 4}
        />
        <SeedPlate x={tableX + 42} y={tableSurface.topY} />
        <TeaGlass
          x={tableX + 102}
          y={tableSurface.topY}
          fill={0.82}
          jump={glassJump * 0.9}
        />

        {/* Top phase label pill inside Shorts safe zone */}
        <g transform="translate(540, 155)">
          <rect
            x={-360}
            y={-30}
            width={720}
            height={58}
            rx={29}
            fill="rgba(15, 23, 42, 0.86)"
            stroke="#FACC15"
            strokeWidth={3}
          />
          <text
            x={0}
            y={9}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={28}
            fontWeight={700}
          >
            {phaseLabel}
          </text>
        </g>

        {/* Phase 5: Standalone Insert Shot — InstallmentNotebookCloseUp */}
        {isCloseUp && <InstallmentNotebookCloseUp progress={closeUpPop} />}
      </TraDaStall>
    </AbsoluteFill>
  );
};
